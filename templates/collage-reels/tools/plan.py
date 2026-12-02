"""reel.json + voice/words.json -> src/plan.json (every scene and item on a spoken word) and the sound-effect cues.

    python3 tools/plan.py [--tail 1.6]

A scene starts on its "from" phrase. An item lands on its "at" phrase (searched from the scene's start), or on a number of
seconds after the scene starts. "sync": true on a text item makes each word appear on its own spoken time.
"""
import json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d

reel = json.load(open("reel.json"))
words = json.load(open("voice/words.json")) if os.path.exists("voice/words.json") else []
# keep letters, marks, and digits in any script, so Hindi, Arabic, or Japanese phrases match too
norm = lambda s: "".join(ch for ch in unicodedata.normalize("NFC", str(s).lower()) if unicodedata.category(ch)[0] in "LMN")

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

# "look": fields every scene gets unless it sets its own (grade, vignette, texture, letterbox, camera, in, bg ...)
look = reel.get("look", {})
scenes_in = [{**look, **sc} for sc in reel["scenes"]]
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
if "duration" in reel: out = float(reel["duration"])   # a reel with no voice sets its own length

SFX_OF = {"sticker": "pop", "note": "pop", "display": "pop", "pill": "tick", "counter": None, "stamp": "thump", "card": "paper", "window": "paper", "doodle": None, "hand": None, "serif": None,
          "layer": None, "frames": None, "caption": "paper", "route": None, "particles": None, "dateflip": "flip", "title": "hit", "flash": None,
          # product UI kinds (src/ui.tsx). A cursor, a wheel, a prompt, and a button also write their own cues below.
          "scramble": None, "cursor": None, "chip": "pop", "wheel": None, "prompt": None, "button": None, "progress": None, "marquee": None, "burst": "whoosh", "screen": None, "phrase": None}

PHRASE = re.compile(r"\[([^\]]+)\]|\{([^}]+)\}|\*([^*]+)\*|~~([^~]+)~~|\(\(([^)]+)\)\)|(\S+)")
def phrase_tokens(text):
    """'with your {Publish} *approval* [on its own] ~~not this~~ ((this))' -> tokens: plain words, *accent* words, [bar] groups,
    {chip}s (not spoken), ~~struck~~ and ((circled)) groups (a pen mark draws over them after they type)."""
    toks, bar, mk = [], 0, 0
    for m in PHRASE.finditer(text):
        if m.group(1):
            bar += 1
            toks += [{"w": w, "bar": bar} for w in m.group(1).split()]
        elif m.group(2): toks.append({"w": m.group(2), "chip": True})
        elif m.group(3): toks += [{"w": w, "accent": True} for w in m.group(3).split()]
        elif m.group(4) or m.group(5):
            mk += 1; kind = "strike" if m.group(4) else "circle"
            toks += [{"w": w, "mark": kind, "mk": mk} for w in (m.group(4) or m.group(5)).split()]
        elif toks and re.fullmatch(r"[.,;:!?)]+", m.group(6)) and text[m.start() - 1] in "]}*~)": toks.append({"w": m.group(6), "glue": True})   # "[none]." or "((taste))." the dot sits outside the bar or the mark
        else: toks.append({"w": m.group(6)})
    return toks

def ui_cues(it):
    """Cues inside one UI item, as seconds after it lands: cursor clicks, wheel ticks, typed keys, a button press."""
    k, out = it.get("kind"), []
    if k == "phrase":   # a pop for each {chip}, a soft tick when each [bar] starts
        seen = set()
        for tk in it.get("tokens", []):
            if tk.get("chip"): out.append((tk["t"], "pop"))
            elif tk.get("bar") and tk["bar"] not in seen: seen.add(tk["bar"]); out.append((tk["t"], "tick"))
        marks = {}
        for tk in it.get("tokens", []):
            if tk.get("mk"): marks[tk["mk"]] = tk   # the last word of each mark group
        for tk in marks.values():   # the pen mark starts when its last word has typed, plus "markAfter"
            typing = min(it.get("typeMax", 0.18), len(tk["w"]) * it.get("perChar", 0.03))
            out.append((round(tk["t"] + typing + it.get("markAfter", 0.2), 3), "marker"))
    if k == "cursor":
        for p in it.get("path", []):
            if len(p) > 3 and p[3] in ("click", "grab", "drop"): out.append((p[0], "click"))
    if k == "button" and "press" in it: out.append((it["press"], "click"))
    if k == "prompt":
        n, cps, gap, t0 = len(str(it.get("text", ""))), it.get("cps", 22), 0.0, it.get("typeAt", 0.3)
        for c in range(1, n + 1):
            if c / cps >= gap: out.append((round(t0 + c / cps, 3), "key")); gap = c / cps + 0.07   # one key sound every 70 ms at most
        if "press" in it: out.append((it["press"], "click"))
    if k == "wheel":   # one tick each time a row crosses the arrow, with the same curve as ui.tsx
        n, land, spins, dur, start = len(it.get("items", [])), it.get("land", 0), it.get("spins", 1), it.get("dur", 2.4), it.get("start", 0)
        total, last, prev, f = land + spins * n - start, -1.0, 0, 0
        while f / 30 <= dur:
            x = min(1, f / 30 / dur); e = 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
            pos = int(round(total * e))
            if pos != prev and f / 30 - last >= 0.05: out.append((round(f / 30, 3), "tick")); last = f / 30
            prev = pos; f += 1
        out.append((dur, "click"))
    return out

def when(v, w0, s0, where):
    """A time given as seconds after s0, or as a phrase searched from word w0 -> absolute seconds."""
    if isinstance(v, (int, float)): return s0 + float(v)
    wi = find(str(v), w0, where)
    return words[wi]["s"] if wi is not None else s0

def word_index(t):
    return next((i for i, w in enumerate(words) if w["s"] >= t - 0.01), len(words))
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
        if it.get("kind") == "phrase":
            # each spoken word lands on its own time, "lead" seconds early (0.07 = 2 frames); a {chip} lands just after the word before it
            toks = phrase_tokens(str(it.get("text", "")))
            spoken = [k for k in toks if not k.get("chip") and not k.get("glue")]
            if words and spoken and not isinstance(it.get("at"), (int, float)): st = word_times(" ".join(k["w"] for k in spoken), wi if wi is not None else w0)
            else: st = [t + it.get("per", 0.22) * k for k in range(len(spoken))]
            lead, prev, n = float(it.get("lead", 0.07)), t, 0
            for k in toks:
                if k.get("chip"): k["t"] = prev + it.get("chipAfter", 0.12)
                elif k.get("glue"): k["t"] = prev + 0.1
                else: k["t"] = st[n] - lead; n += 1
                prev = k["t"]
            t0 = min(k["t"] for k in toks) if toks else t
            for k in toks: k["t"] = round(k["t"] - t0, 3)
            it["tokens"], t = toks, t0
        if it.get("sync") and "text" in it and it.get("kind") != "phrase":
            base = wi if wi is not None else w0
            it["wt"] = [round(x - t, 3) for x in word_times(it["text"], base)] if words else [0.18 * k for k in range(len(it["text"].split()))]
        it["t"] = round(t, 3)
        wi_it = wi if wi is not None else word_index(t)
        rel = lambda v, name: round(when(v, wi_it, t, f"scene {i} item {j} {name}") - t, 3)   # seconds after the item lands
        if isinstance(it.get("values"), list) and it.get("kind") == "dateflip": it["values"] = [[rel(a, "values"), v] for a, v in it["values"]]
        if isinstance(it.get("swap"), list): it["swap"] = [[rel(e[0], "swap")] + list(e[1:]) for e in it["swap"]]
        if isinstance(it.get("keys"), list): it["keys"] = [[rel(a, "keys"), v] for a, v in it["keys"]]
        if isinstance(it.get("strike"), dict) and "at" in it["strike"]: it["strike"] = {**it["strike"], "at": rel(it["strike"]["at"], "strike")}
        if isinstance(it.get("out"), str): it["out"] = rel(it["out"], "out")
        if it.get("outBefore") and it.get("out") is not None: it["out"] = round(it["out"] - float(it["outBefore"]), 3)   # leave this many seconds before "out"
        if it.get("kind") == "stamp" and it.get("shake"): sc.setdefault("shake", []); sc["shake"] = sc["shake"] + [[round(t - s0, 3), it["shake"], 4]]
        if it.get("kind") == "caption" and len(str(it.get("text", ""))) > it.get("maxChars", 40): warns.append(f"scene {i} item {j}: caption is {len(it['text'])} characters; split it so it stays on 2 lines")
        if t > s1 + 0.01: warns.append(f"scene {i} item {j} lands at {t:.2f}s, after its scene ends ({s1:.2f}s)")
        for key in ("src",):
            if key in it and not os.path.exists(os.path.join("public", it[key])): errors.append(f"scene {i} item {j}: public/{it[key]} is missing")
        for sub in ("follower", "along"):
            if isinstance(it.get(sub), dict) and not os.path.exists(os.path.join("public", it[sub].get("src", ""))): errors.append(f"scene {i} item {j}: public/{it[sub].get('src')} is missing")
        for e in it.get("swap", []) if isinstance(it.get("swap"), list) else []:
            if not os.path.exists(os.path.join("public", e[1])): errors.append(f"scene {i} item {j}: public/{e[1]} is missing")
        if it.get("kind") == "frames":   # an image sequence: dir/0001.png ... dir/<count>.png
            first, n = it.get("first", 1), it.get("count", 1)
            gone = [k for k in range(first, first + n) if not os.path.exists(os.path.join("public", it.get("dir", ""), f"{k:0{it.get('pad', 4)}d}.{it.get('ext', 'png')}"))]
            if gone: errors.append(f"scene {i} item {j}: {len(gone)} of {n} frames missing in public/{it.get('dir')}/ (first missing: {gone[0]:0{it.get('pad', 4)}d})")
        if isinstance(it.get("head"), dict) and not os.path.exists(os.path.join("public", it["head"]["src"])): errors.append(f"scene {i} item {j}: public/{it['head']['src']} is missing")
        items.append(it)
        kind = it.get("sfx", SFX_OF.get(it.get("kind")))
        if kind: sfx.append({"t": it["t"], "kind": kind, "scene": i})
        if it.get("sfx", True) is not False:
            for at, k2 in ui_cues(it): sfx.append({"t": round(it["t"] + at, 3), "kind": k2, "scene": i})
    bg = sc.get("bg", {"kind": "paper"})
    if isinstance(bg, str): bg = {"kind": bg}
    if bg.get("src") and not os.path.exists(os.path.join("public", bg["src"])): errors.append(f"scene {i}: public/{bg['src']} is missing")
    tr = sc.get("in", "cut" if i == 0 else "whip-left")
    if tr.startswith("whip") and i > 0: sfx.append({"t": round(s0, 3), "kind": "whoosh", "dir": tr, "scene": i})   # the whoosh peaks on the cut
    extra = {k: v for k, v in sc.items() if k not in ("from", "start", "items", "bg", "in")}   # camera, grade, vignette, texture, letterbox
    srel = lambda v, name: round(when(v, w0, s0, f"scene {i} {name}") - s0, 3)   # seconds after the scene starts
    if isinstance(extra.get("camera"), dict) and isinstance(extra["camera"].get("keys"), list): extra["camera"] = {**extra["camera"], "keys": [[srel(a, "camera key"), v] for a, v in extra["camera"]["keys"]]}
    if isinstance(extra.get("gradeKeys"), list): extra["gradeKeys"] = [[srel(a, "gradeKeys"), v] for a, v in extra["gradeKeys"]]
    if isinstance(extra.get("shake"), list): extra["shake"] = [[srel(e[0], "shake")] + list(e[1:]) for e in extra["shake"]]
    if isinstance(extra.get("tear"), dict): extra["tear"] = {**extra["tear"], "at": srel(extra["tear"].get("at", 0), "tear")}
    if extra.get("tear"): sfx.append({"t": round(s0 + extra["tear"]["at"], 3), "kind": "tear", "scene": i})
    if tr == "rip": sfx.append({"t": round(s0, 3), "kind": "tear", "scene": i})
    if tr == "pixels" and i > 0: sfx.append({"t": round(s0 - float(sc.get("pixDur", 0.35)), 3), "kind": "pixels", "dur": float(sc.get("pixDur", 0.35)), "scene": i})
    scenes.append({**extra, "start": round(s0, 3), "end": round(s1, 3), "bg": bg, "in": tr, "items": items})

# the caption track: cards above every scene. Each card stays until the next one comes in.
captions, cur = [], 0
style = reel.get("captionStyle", {})
for j, c in enumerate(reel.get("captions", [])):
    c = {"kind": "caption", **style, **c}
    at = c.get("at")
    if isinstance(at, (int, float)): t, wi = float(at), None
    else:
        wi = find(str(at if at is not None else c.get("text", "").split()[0]), cur, f"caption {j}")
        t = words[wi]["s"] if wi is not None else 0.0
        if wi is not None: cur = wi
    t += float(c.get("delay", 0))
    if c.get("sync") and words: c["wt"] = [round(x - t, 3) for x in word_times(c["text"], wi if wi is not None else cur)]
    c["t"] = round(t, 3)
    if len(str(c.get("text", ""))) > c.get("maxChars", 40): warns.append(f"caption {j} is {len(c['text'])} characters; split it so it stays on 2 lines")
    captions.append(c)
for a, b in zip(captions, captions[1:]): a.setdefault("out", round(b["t"] - a["t"], 3)); a.setdefault("outDur", 0)

# extra sound cues: "sfx": [{"at": "phrase or seconds", "kind": "riser", "align": "end"}, ...]
for j, c in enumerate(reel.get("sfx", [])):
    t = when(c.get("at", 0), 0, 0.0, f"sfx {j}") + float(c.get("delay", 0))
    sfx.append({**c, "t": round(t, 3), "scene": next((k for k in range(len(scenes)) if scenes[k]["start"] <= t < scenes[k]["end"]), 0)})

if errors:
    print("plan: fix these first:\n  " + "\n  ".join(errors)); sys.exit(1)

COLORS = {"ink": "#1b1a17", "pink": "#ff4f8b", "shadow": "#5b1631", "blue": "#2747d8", "yellow": "#ffd23f", "red": "#e8452c", "green": "#2f9e5b", "white": "#ffffff", "cream": "#f6f1e6"}
FONTS = {"display": "BagelFatOne", "serif": "InstrumentSerif", "hand": "CaveatBrush", "mono": "SpaceMono"}
voice = "voice.wav" if os.path.exists("public/voice.wav") else None
for f in reel.get("fontFiles", []):
    if not os.path.exists(os.path.join("public", f.get("file", ""))): errors.append(f"font file public/{f.get('file')} is missing")
if errors:
    print("plan: fix these first:\n  " + "\n  ".join(errors)); sys.exit(1)
plan = {"out": round(out, 3), "voice": voice, "size": reel.get("size", [1080, 1920]), "fontFiles": reel.get("fontFiles", []), "colors": {**COLORS, **reel.get("colors", {})}, "fonts": {**FONTS, **reel.get("fonts", {})},
        "scenes": scenes, "captions": captions, "sfx": sorted(sfx, key=lambda x: x["t"]), "music": reel.get("music"), "boil": reel.get("boil", 2.2)}
json.dump(plan, open("src/plan.json", "w"), indent=1)

print(f"out {out:.2f} s | {len(scenes)} scenes | {sum(len(s['items']) for s in scenes)} items | {len(captions)} caption cards | {len(sfx)} sound cues | voice: {voice or 'none'}")
for i, s in enumerate(scenes):
    print(f"  {s['start']:6.2f}-{s['end']:6.2f}  {s['bg'].get('kind'):8s} {s['in']:10s} " + ", ".join(f"{it['kind']}@{it['t']:.2f}" for it in s["items"]))
for w in warns: print("warn:", w)
if out > 60: print("warn: longer than 60 s; most reels that hold attention run 25 to 45 s")
