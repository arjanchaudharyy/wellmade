"""One timing plan for picture and sound. brand.json + film.json + track.json -> src/plan.json

    python tools/plan.py [--max 25]

What it does:
- Lays the boards out on one canvas (a snake grid, three columns), so the camera always glides to a neighbour.
- Puts every scene on the track's beat grid: the drop lands as the camera arrives on the slate (the first "slate" scene;
  without one, the second scene), and every camera arrival lands on a half bar (an even number of beats after the drop).
- Keeps the film at or under --max seconds (default 25) by trimming holds, never below each scene's minimum.
- If the track has a final hit (track.json end_src), the music is spliced once, bar to bar, under a camera move after the drop,
  so that final hit lands on the click on the end card. The music is low-passed during camera moves, which hides the join.
- Warns about any word in film.json that is not on the site (brand.json words). The film may only use the site's own words.
"""
import json, os, re, sys

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MOVE = 0.95                       # seconds a camera move takes; it ends exactly on the beat
COLS, DX, DY = 3, 2150, 1250      # board grid on the canvas
# camera framing per scene type: zoom, slow push-in per second, vertical offset (canvas px)
CAM = {"hook": (1.04, 0.022, 0), "statement": (1.04, 0.03, 0), "list": (1.17, 0.02, -36), "slate": (1.0, 0.04, 0),
       "scale": (1.14, 0.02, -85), "verdicts": (1.14, 0.03, -87), "end": (1.18, 0.018, -22)}
ACCENT_DEFAULT = {"slate": True, "verdicts": True}


def hexrgb(h): h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def rgbhex(c): return "#%02x%02x%02x" % tuple(max(0, min(255, int(round(v)))) for v in c)
def mix(a, b, k): A, B_ = hexrgb(a), hexrgb(b); return rgbhex([A[i] + (B_[i] - A[i]) * k for i in range(3)])
def lum(h):
    def ch(v):
        v /= 255; return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = hexrgb(h); return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def need(sc, key, kind=str):
    if key not in sc or not isinstance(sc[key], kind) or not sc[key]: sys.exit(f"scene {sc['type']!r} needs {key!r}")


def beats_for(sc):
    """Default length of a scene in beats (always even, so the next arrival stays on a half bar), and its minimum."""
    t = sc["type"]
    if t == "hook": d, m = 6, 4
    elif t == "statement": d, m = 6, 4
    elif t == "slate": d, m = 8, 6
    elif t == "list": n = len(sc["rows"]); d, m = max(6, 0.5 * n + 5.5), 0.5 * n + 3.5
    elif t == "scale": n = len(sc["steps"]); d, m = 2 * n + 6, 2 * n + 4
    elif t == "verdicts": n = len(sc["rows"]); d, m = max(6, n + 4), n + 3
    else: d, m = 0, 0
    ev = lambda x: int(2 * -(-x // 2))
    d = ev(sc.get("beats", d)); return d, min(d, ev(m))


def check_words(film, brand):
    corpus = " ".join([brand.get("name", ""), brand.get("domain", "")] + [json.dumps(v, ensure_ascii=False) for v in brand.get("words", {}).values()]).lower()
    have = set(re.findall(r"[\w'’]+", corpus))
    bad = set()
    def walk(v):
        if isinstance(v, str):
            for w in re.findall(r"[\w'’]+", v.lower()):
                if w not in have and not w.isdigit(): bad.add(w)
        elif isinstance(v, list): [walk(x) for x in v]
        elif isinstance(v, dict): [walk(x) for k, x in v.items() if k not in ("type", "icon", "accent", "beats", "pass", "id")]
    walk(film["scenes"])
    if bad: print("WARNING: these words are not on the site:", ", ".join(sorted(bad)), "\n  Use the site's own words, or confirm each one with the owner.")


def main(maxlen):
    brand = json.load(open(os.path.join(R, "brand.json")))
    film = json.load(open(os.path.join(R, "film.json")))
    T = json.load(open(os.path.join(R, "track.json")))
    P = T["period"]
    scenes = film["scenes"]
    if not scenes or scenes[-1]["type"] != "end": sys.exit("the last scene must be type 'end'")
    for i, sc in enumerate(scenes):
        t = sc["type"]
        if t not in CAM: sys.exit(f"unknown scene type {t!r}; use one of {sorted(CAM)}")
        if t in ("hook", "statement"): need(sc, "line1"); need(sc, "line2")
        if t == "list":
            need(sc, "title"); need(sc, "rows", list)
            if not 2 <= len(sc["rows"]) <= 5: sys.exit("a list scene takes 2 to 5 rows")
        if t == "scale":
            need(sc, "title"); need(sc, "steps", list)
            if not 2 <= len(sc["steps"]) <= 5: sys.exit("a scale scene takes 2 to 5 steps")
        if t == "verdicts":
            need(sc, "title"); need(sc, "rows", list)
            if not 1 <= len(sc["rows"]) <= 3: sys.exit("a verdicts scene takes 1 to 3 rows")
        sc["id"] = f"{t}{i}"; sc["index"] = i
        sc["accent"] = sc.get("accent", ACCENT_DEFAULT.get(t, False))
    check_words(film, brand)

    beats = [beats_for(sc) for sc in scenes]
    dur = [b[0] for b in beats[:-1]]
    di = next((i for i, sc in enumerate(scenes) if sc["type"] == "slate"), min(1, len(scenes) - 1))

    def layout(dur, pad=0):
        arr = [0] * len(scenes); arr[di] = 0
        for i in range(di - 1, -1, -1): arr[i] = arr[i + 1] - dur[i]
        for i in range(di, len(scenes) - 1): arr[i + 1] = arr[i] + dur[i]
        D = -arr[0] * P
        click_k = arr[-1] + 3 + pad
        return arr, D, click_k, D + click_k * P + 3.5

    def splice_pad(arr, click_k):
        if T.get("end_src") is None: return 0
        end_k = round((T["end_src"] - T["drop_src"]) / P); J = end_k - click_k
        return J % 4                                  # delay the click so the jump is a whole number of bars

    arr, D, click_k, out = layout(dur)
    pad = splice_pad(arr, click_k); arr, D, click_k, out = layout(dur, pad)
    while out > maxlen + 1e-6:                        # trim holds, two beats at a time, from the scene with the most slack
        slack = [(dur[i] - beats[i][1], i) for i in range(len(dur))]
        s, i = max(slack)
        if s <= 0: sys.exit(f"the film is {out:.1f} s even at minimum holds; drop a scene or raise --max")
        dur[i] -= 2
        arr, D, click_k, out = layout(dur); pad = splice_pad(arr, click_k); arr, D, click_k, out = layout(dur, pad)

    b = lambda k: round(D + k * P, 3)
    boards, shots, punch = {}, [], []
    for i, sc in enumerate(scenes):
        row, col = divmod(i, COLS); col = col if row % 2 == 0 else COLS - 1 - col
        boards[sc["id"]] = [col * DX, row * DY]
        s, drift, dy = CAM[sc["type"]]
        if sc["type"] == "list": dy += int((5 - len(sc["rows"])) * 0)
        land = b(arr[i])
        shots.append({"at": 0.0 if i == 0 else round(land - MOVE, 3), "dur": 0 if i == 0 else MOVE, "board": sc["id"], "s": s, "drift": drift, "dy": dy})
        a = arr[i]; first = i == 0; t = sc["type"]
        head = 0.05 if first else round(land - 0.22, 3)
        if t in ("hook", "statement"):
            q = {"l1": head, "l2": 0.36 if first else b(a + 1), "sel": b(a + 2)}
        elif t == "list":
            n = len(sc["rows"]); q = {"head": head, "rows": [b(a + 0.5 + 0.5 * j) for j in range(n)], "bracket": b(a + 0.5 * n + 0.5)}; punch.append(q["bracket"])
        elif t == "slate":
            q = {"lock": b(a), "line": b(a + 2), "select": b(a + 4)}; punch.append(q["select"]) if sc.get("select") else None
        elif t == "scale":
            n = len(sc["steps"]); q = {"head": head, "bar": b(a + 1), "steps": [b(a + 2 + 2 * j) for j in range(n)], "strongLast": bool(sc.get("strongLast"))}; punch.append(q["steps"][-1])
        elif t == "verdicts":
            n = len(sc["rows"]); q = {"head": head, "rows": [b(a + 1 + j) for j in range(n)]}; punch.append(q["rows"][-1])
        else:   # end
            q = {"lock": round(land - 0.15, 3), "link": b(a + 1), "cursor": [b(click_k - 1.5), b(click_k - 0.4)], "click": b(click_k), "note": b(click_k + 1.5)}
            if sc.get("button"): punch.append(q["click"])
        sc["cues"] = q

    OFF = T["drop_src"] - D
    music = {"src": T["src"], "off": round(OFF, 4), "drop": round(D, 3), "period": P, "splice": None, "jump": 0.0, "end_film": None,
             "tonic": T.get("tonic", 9), "mode": T.get("mode", "minor"), "groove_src": T.get("groove_src"), "hit_src": T.get("hit_src"),
             "beats": [round(D + k * P, 4) for k in range(-200, 400) if 0 <= D + k * P <= out + 0.5]}
    if T.get("end_src") is not None:
        end_k = round((T["end_src"] - T["drop_src"]) / P); J = end_k - click_k
        if J != 0:
            moves = [arr[i] for i in range(di + 1, len(scenes) - 1)] or [arr[-1]]   # arrivals after the drop, before the end card
            sk = moves[-1] - 2                                                      # two beats before the camera lands: mid-move
            if sk <= 0: sk = arr[-1] - 2
            music.update({"splice": b(sk), "jump": round(J * P, 4)})
        music["end_film"] = b(click_k)
    src_end = out + OFF + music["jump"]
    if src_end > T["duration"] + 0.01: print(f"note: the track runs out {src_end - T['duration']:.1f} s before the film ends; mix.py fades it and carries the end with a pad")

    c = brand["colors"]; dark = lum(c["bg"]) < 0.25
    colors = dict(c, grey=mix(c["ink"], c["bg"], 0.42), faint=mix(c["ink"], c["bg"], 0.6), line=mix(c["ink"], c["bg"], 0.86),
                  wash=mix(c["accent"], c["bg"], 0.9), studio=mix(c["bg"], c["ink"], 0.05 if not dark else 0.04), studio2=mix(c["bg"], c["ink"], 0.11 if not dark else 0.08))
    fonts = brand["fonts"]
    ls = fonts["heading"].get("letterSpacing", "normal"); size = float(re.sub(r"[^\d.]", "", str(fonts["heading"].get("size", "48"))) or 48)
    tr = float(re.sub(r"[^\d.\-]", "", ls)) / size if "px" in str(ls) else -0.01
    fonts["heading"]["tracking"] = round(max(-0.05, min(0.02, tr)), 4)
    logo = dict(brand.get("logo", {})); logo["wordmark"] = film.get("wordmark", logo.get("hasWordmark", False))
    plan = {"out": round(out, 3), "fps": 30, "brand": {"name": film.get("name", brand["name"]), "domain": brand["domain"], "colors": colors, "fonts": fonts, "logo": logo},
            "boards": boards, "shots": shots, "scenes": scenes, "punch": punch, "music": music}
    json.dump(plan, open(os.path.join(R, "src", "plan.json"), "w"), indent=1, ensure_ascii=False)
    print(f"out {out:.2f} s | drop on film {D:.2f} s ({scenes[di]['type']}) | {60 / P:.1f} BPM | arrivals",
          {sc["id"]: b(arr[i]) for i, sc in enumerate(scenes)}, "| click", b(click_k),
          "| splice", music["splice"], "jump", music["jump"])


if __name__ == "__main__":
    a = sys.argv[1:]
    mx = float(a[a.index("--max") + 1]) if "--max" in a else 25.0
    main(mx)
