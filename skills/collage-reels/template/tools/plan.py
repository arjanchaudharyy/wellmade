"""reel.json + voice/words.json -> src/plan.json (every scene and item on a spoken word) and the sound-effect cues.

    python3 tools/plan.py [--tail 1.6]

A scene starts on its "from" phrase. An item lands on its "at" phrase (searched from the scene's start), or on a number of
seconds after the scene starts. "sync": true on a text item makes each word appear on its own spoken time.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d

reel = json.load(open("reel.json"))
words = json.load(open("voice/words.json")) if os.path.exists("voice/words.json") else []
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

# one long normalized string with a map back to the word index, so "Ish" + "ita" still matches "Ishita"
flat, owner = "", []
for i, w in enumerate(words):
    n = norm(w["w"]); flat += n; owner += [i] * len(n)

errors, warns = [], []
def find(phrase, from_word=0, where=""):
    """Index of the first word of `phrase` at or after word `from_word`, or None. "and this#2" means the second time it is said."""
    nth = 1
    if "#" in phrase: phrase, nth = phrase.rsplit("#", 1)[0], int(phrase.rsplit("#", 1)[1])
    p = norm(phrase)
    if not p: return None
    start = next((c for c, o in enumerate(owner) if o >= from_word), len(flat))
    k = start - 1
    for _ in range(nth):
        k = flat.find(p, k + 1)
        if k < 0: break
    if k < 0:
        errors.append(f'{where}: "{phrase}" is not in the voice after word {from_word}'); return None
    return owner[k]

def word_times(text, first):
    """Start time of each word of `text`, matched in order from word index `first`."""
    out, cur = [], first
    for tok in text.split():
        p = norm(tok)
        if not p: out.append(out[-1] if out else words[first]["s"]); continue
        start = next((c for c, o in enumerate(owner) if o >= cur), len(flat))
        k = flat.find(p, start)
        if k < 0 or owner[k] - cur > 6:   # not spoken nearby: keep the previous time
            out.append(out[-1] + 0.15 if out else words[first]["s"]); continue
        cur = owner[k]; out.append(words[cur]["s"])
    return out

scenes_in = reel["scenes"]
starts, cursor = [], 0
for i, sc in enumerate(scenes_in):
    if i == 0 and "from" not in sc:
        starts.append((0.0, 0)); continue
    if "start" in sc:   # a scene with no voice under it can give its own time
        starts.append((float(sc["start"]), cursor)); continue
    wi = find(sc.get("from", ""), cursor, f"scene {i}")
    if wi is None: starts.append((starts[-1][0] + 2.0 if starts else 0.0, cursor)); continue
    cursor = wi
    starts.append((0.0 if i == 0 else max(0.0, words[wi]["s"] - reel.get("lead", 0.06)), wi))

tail = arg("--tail", float(reel.get("tail", 1.6)))
end_voice = words[-1]["e"] if words else (starts[-1][0] + 3.0)
out = max(end_voice + tail, starts[-1][0] + 2.0)

SFX_OF = {"sticker": "pop", "note": "pop", "display": "pop", "pill": "tick", "counter": None, "stamp": "thump", "card": "paper", "window": "paper", "doodle": None, "hand": None, "serif": None,
          "layer": None, "frames": None, "caption": "paper", "route": None, "particles": None}
scenes, sfx = [], []
for i, sc in enumerate(scenes_in):
    s0, w0 = starts[i]
    s1 = starts[i + 1][0] if i + 1 < len(starts) else out
    items = []
    for j, it in enumerate(sc.get("items", [])):
        it = dict(it)
        at = it.get("at")
        if isinstance(at, (int, float)): t, wi = s0 + float(at), None
        elif isinstance(at, str):
            wi = find(at, w0, f"scene {i} item {j} ({it.get('kind')})")
            t = words[wi]["s"] if wi is not None else s0 + 0.15 * j
        else: t, wi = s0 + 0.12 + 0.08 * j, None
        t += float(it.get("delay", 0))
        if it.get("sync") and "text" in it:
            base = wi if wi is not None else w0
            it["wt"] = [round(x - t, 3) for x in word_times(it["text"], base)] if words else [0.18 * k for k in range(len(it["text"].split()))]
        it["t"] = round(t, 3)
        if t > s1 + 0.01: warns.append(f"scene {i} item {j} lands at {t:.2f}s, after its scene ends ({s1:.2f}s)")
        for key in ("src",):
            if key in it and not os.path.exists(os.path.join("public", it[key])): errors.append(f"scene {i} item {j}: public/{it[key]} is missing")
        if isinstance(it.get("head"), dict) and not os.path.exists(os.path.join("public", it["head"]["src"])): errors.append(f"scene {i} item {j}: public/{it['head']['src']} is missing")
        items.append(it)
        kind = it.get("sfx", SFX_OF.get(it.get("kind")))
        if kind: sfx.append({"t": it["t"], "kind": kind, "scene": i})
    bg = sc.get("bg", {"kind": "paper"})
    if isinstance(bg, str): bg = {"kind": bg}
    if bg.get("src") and not os.path.exists(os.path.join("public", bg["src"])): errors.append(f"scene {i}: public/{bg['src']} is missing")
    tr = sc.get("in", "cut" if i == 0 else "whip-left")
    if tr.startswith("whip") and i > 0: sfx.append({"t": round(s0 - 0.12, 3), "kind": "whoosh", "dir": tr, "scene": i})
    extra = {k: v for k, v in sc.items() if k not in ("from", "start", "items", "bg", "in")}   # camera, grade, vignette, texture, letterbox
    scenes.append({**extra, "start": round(s0, 3), "end": round(s1, 3), "bg": bg, "in": tr, "items": items})

if errors:
    print("plan: fix these first:\n  " + "\n  ".join(errors)); sys.exit(1)

COLORS = {"ink": "#1b1a17", "pink": "#ff4f8b", "shadow": "#5b1631", "blue": "#2747d8", "yellow": "#ffd23f", "red": "#e8452c", "green": "#2f9e5b", "white": "#ffffff", "cream": "#f6f1e6"}
FONTS = {"display": "BagelFatOne", "serif": "InstrumentSerif", "hand": "CaveatBrush", "mono": "SpaceMono"}
voice = "voice.wav" if os.path.exists("public/voice.wav") else None
plan = {"out": round(out, 3), "voice": voice, "colors": {**COLORS, **reel.get("colors", {})}, "fonts": {**FONTS, **reel.get("fonts", {})},
        "scenes": scenes, "sfx": sorted(sfx, key=lambda x: x["t"]), "music": reel.get("music"), "boil": reel.get("boil", 2.2)}
json.dump(plan, open("src/plan.json", "w"), indent=1)

print(f"out {out:.2f} s | {len(scenes)} scenes | {sum(len(s['items']) for s in scenes)} items | {len(sfx)} sound cues | voice: {voice or 'none'}")
for i, s in enumerate(scenes):
    print(f"  {s['start']:6.2f}-{s['end']:6.2f}  {s['bg'].get('kind'):8s} {s['in']:10s} " + ", ".join(f"{it['kind']}@{it['t']:.2f}" for it in s["items"]))
for w in warns: print("warn:", w)
if out > 60: print("warn: longer than 60 s; most reels that hold attention run 25 to 45 s")
