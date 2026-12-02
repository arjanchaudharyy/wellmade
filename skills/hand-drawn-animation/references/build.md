# Build the video

This file assembles drawings into the finished 1080x1920 post. There are two paths:

- **Remotion,** through the shared reel engine. Use it when you want code-driven effects (boil, sparks, title, impact frames) and fast re-renders. It is tested.
- **ffmpeg only.** Use it when the drawings already contain every effect, or when you have no Node setup. It was tested on this machine with an ffmpeg build that has no `drawtext`.

All numbers are at 1080x1920 and 30 fps. They come from `teardown.md`.

## The shape

```text
style bible + shot list
   |
   v
drawings (generated or hand-drawn), one PNG per drawing
   |  boil, sparks, title (code)
   v
timing sheet: [file, frames to hold] ... on threes at 30 fps
   |
   +--> Remotion: reel.json -> plan.json -> render      (path A)
   +--> ffmpeg: expand sheet -> one command             (path B)
   |
   v
letterboxed 1080x1920 post + caption bar + music at -14 LUFS
   |
   v
audit (rows, holds, black frames, loudness)
```

## Path A: Remotion and the shared reel engine

The shared engine is at `skills/collage-reels/template/`. It reads `reel.json`, runs `tools/plan.py`, and renders `src/Reel.tsx`. Every field it takes is in `skills/collage-reels/references/reel-json.md`.

The tested example is `skills/collage-reels/template/examples/hand-drawn.reel.json`. `examples/make_story_assets.py` draws its placeholder art. It renders a drawn shot on threes, a stepped zoom with impact frames, a red symbol shot with sparks and haze, a title that breaks up, and an end card.

### How this style uses the engine

- **No voice.** Give every scene a `start` in seconds and every item a numeric `at`. Set the top-level `duration`.
- **Cuts only.** Put `"in": "cut"` in the top-level `look`.
- **The letterbox and the caption** go in `look.letterbox`, so every scene gets them. Scene effects stay inside the picture band.

```json
"look": { "in": "cut",
  "letterbox": { "h": 876, "y": 960, "caption": "<line one>\n<line two>", "font": "NotoSerif", "weight": 500,
                 "size": 72, "lh": 1.24, "track": -0.02, "gap": 63 } }
```

`h: 876` is the measured 1.233:1 picture. Use `h: 608` for 16:9. The engine cannot load Noto Serif's width axis, so the caption is wider than the reference. `InstrumentSerif` is a condensed alternative.

### From the style to the engine

| What the style needs | Engine field |
| --- | --- |
| A drawn shot on threes | `frames` with `dir`, `count`, `hold: 3`. Add `loop: true` for a cycle. |
| A timing sheet with uneven holds | `frames` with `holds: [4, 3, 3, 3, 4]` (output frames per drawing) |
| Line boil | `boil: {"amp": 4.5, "cell": 48, "hold": 3, "loop": 4}` on any item. A 12-frame cycle, as measured. |
| Everything else on threes too | `step: 3` on the item. Its fades, keys, breathing, and drift step with it. |
| A flat red field with dark corners | `bg: {"kind": "flat", "color": "#a62000"}`, `vignette: 0.34`, `vignetteRGB: [0, 0, 0]`, `vignetteClear: 45` |
| The symbol | `frames` (or `layer`) with `boil`, `breathe: {"scale": 0.06, "period": 4}`, `fadeIn`, `out`, `outDur` |
| A glow (not in the reference) | `glow: {"color": "#ebc357", "r": 10}` |
| Haze or smoke | `layer` with `blur: 20`, `opacity: 0.5`, `drift: [6, 0]` |
| Sparks | `particles` with `style: "sparks"`, `count: [3, 9]`, `ring: {"cx", "cy", "r0", "r1"}`, `hold: 3` |
| The title that fades in, then breaks up | `title` with `mode: "fade"`, `dur: 0.7`, `font: "Caveat"`, `boil`, `out`, `outMode: "erode"`, `outDur: 0.6`. For a write-on, use `mode: "wipe"`. For a hand-lettered title, use a `layer` with the PNG and the same `out` fields. |
| The end card | `hand` with `text: "Animation\nby: <name>"`, `font: "Gaegu"`, `write: false`, `fadeIn: 0.5`, `boil`, `step: 3` |
| Impact flashes | `flash` with `frames: [{"color": "#e08a21", "opacity": 0.75}, {"color": "#fff3c4", "opacity": 0.95}]` (one per frame) |
| Negative frames | `flash` with `mode: "invert"` and `count: 3` |
| The stepped push into the eye | scene `camera.keys` with `"dur": 0` on each key: `[[0.1, {"scale": 1.3, "x": 540, "y": 960, "dur": 0}], [0.2, {"scale": 1.7, "dur": 0}], ...]`. New paintings for each step look better. |
| The hit, riser, and shimmer | top-level `sfx`: `[{"at": 3.2, "kind": "riser", "align": "end"}, {"at": 3.2, "kind": "hit"}]`. Make them with `tools/sound.py sfx --style hand`. See the `sound-design` skill. |

A full-picture SVG boil is slow to render. For a long hold, pre-bake 4 boiled PNGs with `boil_frames.py` (in `generate.md`). Then play them as a looping `frames` item.

### Render

```bash
cp examples/hand-drawn.reel.json reel.json     # or your own
python3 tools/plan.py                          # checks every frame file in each dir
npx remotion render src/index.ts Reel out/reel.mp4 --codec h264 --crf 16 --muted
uv run --with numpy --with scipy --with soundfile python tools/mix.py --music music/track.mp3 --music-db -8
sh tools/export.sh post.mp4
```

With no voice, the music is the lead, so set `--music-db` near -8, not the -17 used under a voice.

## Path B: ffmpeg only

Use this when every effect is already in the drawings. It needs Python 3 with Pillow, and ffmpeg with `libx264`. It does not need `drawtext`. The caption is a PNG overlay.

### 1. Draw the caption as a PNG

`drawtext` is missing from some ffmpeg builds, including the one used to test this file. Draw the caption with Pillow instead. Download the font file from Google Fonts first.

```python
"""Caption bar as a transparent 1080x1920 PNG, because some ffmpeg builds have no drawtext.
python3 caption_png.py "Line one" "Line two" font.ttf caption.png [--wdth 62.5 --wght 500]"""
import argparse
from PIL import Image, ImageDraw, ImageFont
p = argparse.ArgumentParser()
p.add_argument("l1"); p.add_argument("l2"); p.add_argument("font"); p.add_argument("out")
p.add_argument("--size", type=int, default=84)       # px; cap height about 60 px at 1080 wide
p.add_argument("--pitch", type=int, default=104)     # baseline to baseline, px
p.add_argument("--base1", type=int, default=347)     # first baseline y, px
p.add_argument("--track", type=float, default=-0.02) # letter spacing, em
p.add_argument("--wdth", type=float); p.add_argument("--wght", type=float)
a = p.parse_args()
f = ImageFont.truetype(a.font, a.size)
try:   # variable fonts: set axes by name, in the font's own axis order
    names = [ax["name"].decode() if isinstance(ax["name"], bytes) else ax["name"] for ax in f.get_variation_axes()]
    want = {"Width": a.wdth, "Weight": a.wght}
    vals = [want.get(n) if want.get(n) is not None else ax["default"] for n, ax in zip(names, f.get_variation_axes())]
    f.set_variation_by_axes(vals)
except OSError:
    pass   # a static font has no axes
img = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
def line(text, baseline):
    adv = [d.textlength(ch, font=f) + a.track * a.size for ch in text]
    x = (1080 - (sum(adv) - a.track * a.size)) / 2
    for ch, w in zip(text, adv):
        d.text((x, baseline), ch, font=f, fill=(255, 255, 255, 255), anchor="ls"); x += w
line(a.l1, a.base1); line(a.l2, a.base1 + a.pitch)
img.save(a.out); print("caption ->", a.out)
```

```bash
python3 caption_png.py "Animation of a festival" "I made 2 years ago." "NotoSerif[wdth,wght].ttf" caption.png --wdth 62.5 --wght 500
```

Axis values in Pillow go in the font's own axis order. The script sets them by name, so the order cannot go wrong.

### 2. Expand the timing sheet into frames

A timing sheet lists each drawing and how many frames it holds. The script writes one PNG per output frame. Then ffmpeg needs no timing logic, and mixed holds (3, 4, and 1-frame flashes) come out exact.

```python
"""Timing sheet -> one PNG per output frame at 30 fps, so ffmpeg needs no timing logic.
python3 expand.py sheet.json timeline/ [--size 1080x876]
sheet.json: [["shots/boy/0001.png", 3], ["fx/flash1.png", 1], ...]   (file, frames to hold)
Every frame is written as RGB at one size. Mixed sizes or modes make ffmpeg reset its filters and drop frames."""
import json, os, shutil, sys
from PIL import Image
sheet, out = json.load(open(sys.argv[1])), sys.argv[2]
size = tuple(map(int, sys.argv[sys.argv.index("--size") + 1].split("x"))) if "--size" in sys.argv else (1080, 876)
os.makedirs(out, exist_ok=True)
cache, n = {}, 0
for src, frames in sheet:
    if src not in cache:   # cover-fit to the picture size, once per drawing
        im = Image.open(src).convert("RGB"); k = max(size[0] / im.width, size[1] / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (im.width - size[0]) // 2, (im.height - size[1]) // 2
        cache[src] = os.path.join(out, f"_d{len(cache):04d}.png"); im.crop((x, y, x + size[0], y + size[1])).save(cache[src])
    for _ in range(int(frames)):
        n += 1; shutil.copyfile(cache[src], os.path.join(out, f"{n:05d}.png"))
for f in cache.values(): os.remove(f)
print(f"{n} frames = {n / 30:.2f} s at 30 fps, {size[0]}x{size[1]} -> {out}")
```

```bash
python3 expand.py sheet.json timeline --size 1080x876     # use 1080x608 for 16:9
```

The script converts every frame to RGB at one size. This is not optional. In the test, one RGB frame among RGBA frames reset the ffmpeg filter graph, and 2 black frames appeared in the output.

### 3. One command: letterbox, caption, music, loudness

```bash
N=$(ls timeline | wc -l | tr -d ' ')
DUR=$(python3 -c "print($N/30)")
ffmpeg -y -framerate 30 -i timeline/%05d.png -i caption.png -i music.wav \
  -filter_complex "color=c=black:s=1080x1920:r=30[bg];\
[bg][0:v]overlay=x=0:y=522:shortest=1[v1];\
[v1][1:v]overlay=0:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[v];\
[2:a]loudnorm=I=-14:TP=-1:LRA=11,aresample=48000,apad[a]" \
  -map "[v]" -map "[a]" -t "$DUR" \
  -c:v libx264 -crf 18 -preset medium -r 30 \
  -c:a aac -b:a 192k -movflags +faststart post.mp4
```

- `y=522` places a 1080x876 picture. For 16:9, use `y=656` with a 1080x608 timeline.
- `-t "$DUR"` sets the exact length. `-shortest` overshot by 2 frames in the test. `apad` fills silence if the music is shorter than the picture.
- `scale=out_color_matrix=bt709` converts the RGB frames with the bt709 matrix. Without it, ffmpeg uses bt601, the bt709 tags lie, and WhatsApp or Instagram shift the colours.
- `setparams` tags the colour space. The plain `-color_primaries` output flags came out as `unknown` in the test. Untagged video can show a colour tint in some apps.
- `loudnorm` in one pass lands close to -14 LUFS (the test gave -14.0). For an exact master, run its two-pass mode. Read the ffmpeg docs.

**Variant for one shot with an even cadence.** If every drawing holds 3 frames and all PNGs share one size and one mode, skip the expander. Use `-framerate 10 -i drawings/%04d.png` and add `scale=1080:876:force_original_aspect_ratio=increase,crop=1080:876,setsar=1,fps=30` before the first overlay. In the test this gave exact holds of 3.

### What the test showed

The commands above ran on 2026-12-02 with ffmpeg 9.0.1 (no `drawtext`) and Pillow 11.3. The test used generated shapes, not the reference art.

- Output: 1080x1920, 30 fps, H.264 yuv420p, bt709 tags, AAC 48 kHz.
- Rows with content: caption ink at y 282-470, picture at y 522-1397. Black everywhere else.
- Holds came out exactly as the sheet: 3-frame holds, one 1-frame flash, one 4-frame hold, no black frames.
- The audit script ran on a 19.2 s, 576-frame test post: 192 drawings, all held 3 frames.
- Loudness: -14.0 LUFS integrated.

## Sound in the build

- Use one music track you have a licence for. Do not take the reference's audio.
- Put the strongest low-end hit on the turn (the reference: 5.20 s, 0.23 s before the flash).
- Let the onsets get dense under the expressionist run. Let the track decay under the title and the credit.
- Master to -14 LUFS integrated, true peak -1 dBTP. The reference peaks at 0.0 dBFS. Do not copy that.
- Do not add a sound effect on every cut. The reference has none that can be told apart from the music.

## Audit

Run this on every export. It checks the letterbox rows, the holds, and black frames. It was tested on the output above.

```python
"""Check a finished post: letterbox rows, drawing holds, black frames. Streams frames, so memory stays small.
python3 audit_post.py post.mp4 [--pic 522:1398]"""
import subprocess, sys
import numpy as np
src = sys.argv[1]
y0, y1 = map(int, sys.argv[sys.argv.index("--pic") + 1].split(":")) if "--pic" in sys.argv else (522, 1398)
W, H = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height",
                                 "-of", "csv=p=0", src], capture_output=True, text=True, check=True).stdout.strip().split(","))
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
rowmax, prev, n, cuts, black = np.zeros(H, np.uint8), None, 0, [0], 0
while True:
    buf = p.stdout.read(W * H)
    if len(buf) < W * H: break
    f = np.frombuffer(buf, np.uint8).reshape(H, W)
    rowmax = np.maximum(rowmax, f.max(axis=1))
    pic = f[y0:y1].astype(np.float32)
    if pic.mean() < 3: black += 1
    if prev is not None and np.abs(pic - prev).mean() > 0.5: cuts.append(n)
    prev, n = pic, n + 1
p.wait()
bright = np.where(rowmax > 20)[0]
runs, start = [], bright[0]
for a, b in zip(bright, bright[1:]):
    if b != a + 1: runs.append((int(start), int(a))); start = b
runs.append((int(start), int(bright[-1])))
holds = np.diff(cuts + [n])
u, c = np.unique(holds, return_counts=True)
print(f"{n} frames, {n / 30:.2f} s at 30 fps")
print("rows with content:", runs, "(expect caption lines, then the picture", (y0, y1 - 1), ")")
print("drawings:", len(cuts), "| holds (frames: count):", {int(k): int(v) for k, v in zip(u, c)})
print("black picture frames:", black)
```

It streams the frames, so memory stays small. On a 19.2 s test post it used about 180 MB.

Then check the loudness and the stream tags:

```bash
ffmpeg -nostats -i post.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
ffprobe -v error -show_entries stream=width,height,r_frame_rate,pix_fmt,color_primaries -of compact post.mp4
```

What to look for:

- [ ] Content rows are the caption lines and the picture box only.
- [ ] Holds are mostly 3. Holds of 1 or 2 appear only at planned smear and flash frames. Anywhere else, they mean a dropped or doubled frame.
- [ ] Zero black picture frames, unless you put one there.
- [ ] Integrated loudness is -14 LUFS (plus or minus 1). True peak is at or below -1 dBTP.
- [ ] 1080x1920, 30/1, yuv420p, bt709.
