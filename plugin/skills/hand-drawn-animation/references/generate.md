# Generate the frames

This file is for people who cannot draw every frame. It also shows where a real animator's frames go in the same pipeline. It names no tool or model, because they change each month. For model names, settings, limits, and prices, read the provider's current docs.

The rule for all of it: **AI makes the keyframes and the rough in-betweens. Code makes the boil, the sparks, and the title. A human picks, fixes, and times every drawing.**

## 1. Write a style bible first

Write one page before you generate any image. Every prompt and every check comes from it.

- **World:** where and when. Name the place, the event, and the season.
- **Cast:** each character, with a model sheet (front, profile, three-quarter). List fixed features: shirt colour, hair shape, mask details.
- **Palette:** 6 to 8 hex values for each look. Start from the values in `teardown.md`.
- **Line:** colour, weight at 1080 wide, texture (soft brush, ink, hatch).
- **Fill:** flat, painterly, or hatched. Say "no gradients" where you mean it.
- **Looks:** name each look and what it is for. The reference uses four: painterly (story), ink negative (shock), expressionist (feeling), gold line on red (meaning).
- **Cadence:** threes at 30 fps for drawn layers. Ones only for flash frames.
- **Shot list:** time, look, framing, and motion for each shot (see `SKILL.md`).
- **Do not:** 3D render, photo-real skin, lens flare, glossy plastic, text in the image, extra fingers, morphing features.

## 2. Keyframes from an image model

Make one keyframe for each drawing pose that matters. In a 19 s piece that is about 15 to 25 images, not 190.

### Prompt templates

Fill the brackets. Keep the fixed text the same for every shot of a look. That keeps the look consistent.

**Painterly story shot (establishing, reveal):**

```text
2D hand-painted animation still, [SUBJECT AND ACTION], [FRAMING: chest-up, centred / profile, right third],
digital gouache brush with visible dry-brush strokes, soft dark-brown outline, flat warm skin with one light rim,
muted grey-brown crowd painted loosely behind, [SETTING: wooden temple roofs, festival crowd], small cyan sky strip at the top,
palette #6a5f51 #5f4b38 #e2b23d #9b785a #57a1a2, aspect [5:4 / 16:9], no text, no 3D, no photo-real detail
```

**Ink negative (shock beat):**

```text
white ink line art on pure black, [SUBJECT] front-on, woodcut style, heavy cross-hatching,
flame curls around the head, thin speed lines radiating from the centre, two colours only #e9f8f8 and #010204,
no grey fills, no gradients, no text
```

Make the negative frame in code. Invert the ink frame (`ImageOps.invert`). Do not generate it.

**Expressionist close-up (feeling run):**

```text
expressionist painted animation frame, [SUBJECT] [FRAMING: full figure / face / both eyes / one eye / the pupil],
thick hatched brush strokes, flat saturated fills, wild flame-like hair, German Expressionist woodcut energy,
palette only #e60c0d #e44c0d #e19d0e #e5e034 #a6180a and one off-white #e5eed3,
no blue, no green, no realistic lighting, no gradients, no text
```

Generate the run as a set. Keep the subject and the palette fixed, and change only the framing. Each image is one step closer.

**Symbol on colour (meaning):**

```text
single-colour gold line drawing of [SYMBOL] front-on and centred, scratchy vertical hatching inside the shapes,
gold #ebc357 lines on flat red #a62000, the drawing fills 40 percent of the frame width,
no shading, no glow, no background detail, no text
```

Ask for the symbol on flat red. Then key out the red in code so you can boil and fade the line layer alone.

**Negative prompt (all looks):** `3d render, photo, glossy, plastic, lens flare, bokeh, watermark, text, letters, signature, extra fingers, deformed face, blurry`.

### Character consistency

1. Generate the model sheet first: front, profile, three-quarter, on a plain background.
2. Pick one sheet. It is the canon. Reject anything that drifts from it.
3. Feed the sheet to every later prompt as a reference image, if the model supports it. Read its docs for the feature name.
4. Keep the fixed prompt text, the seed, and the aspect the same inside a shot.
5. Check each keyframe against the sheet. Lay them side by side, or overlay at 50% opacity. Look at the face shape, the eye spacing, the shirt colour, and the mask details.
6. Repaint small drift by hand or with inpainting. Regenerate large drift. Never ship a face that changes between cuts.

## 3. In-betweens from an image-to-video model, then cut to threes

1. Give the video model a start keyframe and an end keyframe. Describe only the motion ("the dancer turns the head to face camera, mane swings").
2. Ask for a fixed camera unless the shot needs a move. Image-to-video models add camera drift by default.
3. Generate at the model's native rate. Then keep every third frame of a 30 fps clip. This makes the motion look drawn.

```bash
mkdir -p shot03
# one image per drawing: frames 0, 3, 6, ... of a 30 fps clip
ffmpeg -i gen_shot03.mp4 -vf "select='not(mod(n\,3))'" -fps_mode vfr shot03/%04d.png
```

4. For a 24 fps clip, keep every second frame for twos at 12 drawings per second. Assemble that on a 24 fps timeline (see `build.md`).
5. Look at every drawing. Delete frames where a face morphs, a hand melts, or a line swims. Hold the previous drawing in its place.
6. Fast moves need smears. Keep the blurry in-between the model gives you, or paint one: stretch the shape along the move and drop its detail. Hold a smear for 1 frame. The reference turn holds 2, 1, 2, 1, 3 frames.
7. A shot that only holds a pose needs no video model. Use one keyframe plus code boil.

## 4. Line boil in code

The reference boils with four real redrawn drawings. Code can fake it with a smooth displacement field. The field changes once per drawing, and the loop repeats after 4 drawings. This script was tested.

```python
"""Line boil: one drawing in, a looping set of boiled drawings out.
python3 boil_frames.py drawing.png outdir --amp 4.5 --scale 48 --loop 4 --seed 7
amp   = peak displacement in px at the drawing's size
scale = size of one noise cell in px (bigger = slower, wavier wobble)
loop  = number of distinct boiled drawings (4 in the reference)"""
import argparse, os, numpy as np
from PIL import Image
p = argparse.ArgumentParser()
p.add_argument("src"); p.add_argument("out")
p.add_argument("--amp", type=float, default=4.5); p.add_argument("--scale", type=int, default=48)
p.add_argument("--loop", type=int, default=4); p.add_argument("--seed", type=int, default=7)
a = p.parse_args(); os.makedirs(a.out, exist_ok=True)
img = Image.open(a.src).convert("RGBA"); W, H = img.size; src = np.asarray(img)
rng = np.random.default_rng(a.seed)
gw, gh = W // a.scale + 2, H // a.scale + 2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def field():
    f = rng.uniform(-1, 1, (gh, gw)).astype(np.float32)
    big = Image.fromarray(f).resize((gw * a.scale, gh * a.scale), Image.BICUBIC)
    return np.asarray(big)[:H, :W] * a.amp
for k in range(a.loop):
    dx, dy = field(), field()
    sx = np.clip(np.rint(xx + dx), 0, W - 1).astype(np.int32)
    sy = np.clip(np.rint(yy + dy), 0, H - 1).astype(np.int32)
    Image.fromarray(src[sy, sx]).save(os.path.join(a.out, f"boil_{k:02d}.png"))
print(f"{a.loop} drawings, amp {a.amp}px, cell {a.scale}px -> {a.out}")
```

- **Calibration:** with this field, the median frame-to-frame displacement is 0.81 x `amp`. The 90th percentile is 1.43 x `amp`.
- **Target:** the reference credit line moves a median 3.0 to 4.2 px at 1080 wide. So use `--amp 4.5` on a 1080-wide drawing. Scale `amp` with the drawing width.
- **Cell size:** 40 to 60 px at 1080 wide. A smaller cell makes the line crawl. A larger cell makes the whole drawing sway.
- Hold each boiled drawing for 3 frames. Play the 4 in a loop: 0, 1, 2, 3, 0, 1, ...
- Boil the line layer only. Do not boil flat colour fields or the letterbox.
- For hatched art, a better fake is to regenerate or redraw the hatching 4 times. A displacement field moves hatching. It does not redraw it.

## 5. Sparks and glow in code

Sparks are re-placed on every drawing, like flickering embers. Glow is off by default, because the reference has no measurable bloom. This script was tested.

```python
"""Gold sparks around a symbol, plus an optional glow, drawn per drawing (not per frame).
python3 sparks_glow.py lines.png outdir --drawings 12 --glow 0"""
import argparse, math, os, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter
p = argparse.ArgumentParser()
p.add_argument("lines"); p.add_argument("out")
p.add_argument("--drawings", type=int, default=12)
p.add_argument("--glow", type=float, default=0.0)   # 0 = off (the reference has no measurable bloom)
p.add_argument("--color", default="#ebc357")
a = p.parse_args(); os.makedirs(a.out, exist_ok=True)
base = Image.open(a.lines).convert("RGB"); W, H = base.size
cx, cy, r0, r1 = W / 2, H * 0.45, W * 0.24, W * 0.36   # ring around the symbol
for k in range(a.drawings):
    rnd = random.Random(1000 + k)                       # new layout every drawing
    img = base.copy()
    if a.glow > 0:
        halo = base.filter(ImageFilter.GaussianBlur(W * 0.02))
        img = Image.blend(img, ImageChops.screen(img, halo), a.glow)
    d = ImageDraw.Draw(img)
    for _ in range(rnd.randint(3, 9)):
        ang = rnd.uniform(-math.pi * 0.95, -math.pi * 0.05)   # upper half, like rising embers
        r = rnd.uniform(r0, r1); x, y = cx + r * math.cos(ang), cy + r * math.sin(ang)
        L = rnd.uniform(0.011, 0.028) * W; tilt = rnd.uniform(-0.6, 0.6)
        pts = [(x + L * 0.5 * math.sin(tilt + t * 0.9), y - L * (t - 0.5)) for t in (0, 0.25, 0.5, 0.75, 1)]
        d.line(pts, fill=a.color, width=max(2, int(L * 0.35)), joint="curve")
    img.save(os.path.join(a.out, f"{k + 1:04d}.png"))
print(a.drawings, "drawings ->", a.out)
```

- Spark length is 1.1 to 2.8% of the picture width (12 to 30 px at 1080). That matches the reference, judged by eye.
- 3 to 9 sparks per drawing, judged by eye. More looks like a screensaver.
- If you add glow, keep it at 0.3 to 0.4 and say in the style bible that it is your choice.
- The soft haze at the bottom of the reference is a separate layer: a mane drawing, blurred about 3% of the width, at 40 to 60% opacity, drifting slowly.

## 6. The handwritten title

The reference title fades in whole, holds with a boil, then erodes into hatch fragments. Pick one of three ways. The first matches the reference.

**A. Fade in, then erode (as measured).**

1. Draw or letter the word once in hatch strokes. A brush font gives a start. Caveat and Kalam (both Google Fonts) are good bases. Then add vertical hatches inside the letters.
2. Make 4 boiled versions (section 4).
3. Fade in over 0.70 s, in steps of 3 frames (7 steps).
4. Hold 1.5 s on the 4-drawing loop.
5. Erode over 0.60 s: on each drawing, delete a growing random share of the hatch strokes (20%, 45%, 70%, 90%, 100%). Fade the rest a little at the same time.

**B. Stroke write-on (SVG).**

1. Get the word as single-line strokes. Use a single-line (engraving) font, or trace the lettering by hand in a vector tool.
2. Animate `stroke-dashoffset` from the path length to 0 for each stroke, in writing order.
3. Quantize the progress to drawings: `p = floor(frame / 3) * 3 / total_frames`. A smooth 30 fps write-on looks like software, not a hand.
4. Give about 0.12 to 0.20 s to each letter.

**C. Font plus a mask wipe.**

1. Set the word in Caveat or Kalam.
2. Reveal it with a mask that moves left to right, in steps of 3 frames.
3. Make the mask edge rough (a noise edge), not a straight line.
4. This is the cheapest. It is also the least convincing on a long word.

## 7. A real animator's frames

The same pipeline takes hand-drawn frames. Only the source of the drawings changes.

| Tool | Export |
| --- | --- |
| Procreate (Animation Assist) or Procreate Dreams | Export the animation as a PNG sequence or a video. |
| Krita | Render the animation as an image sequence (PNG). |
| Blender Grease Pencil | Set the output to a PNG sequence and render the animation. |
| Toon Boom Harmony | Render a PNG image sequence from the write node. |
| OpenToonz, TVPaint, Clip Studio | Export a PNG image sequence. |

Menu names change between versions. Read the tool's current docs.

Rules for the export:

- Export **one PNG per drawing** when you can. Name them `0001.png`, `0002.png`, ... with no gaps.
- If the tool exports one PNG per frame (with repeated holds), drop the repeats:

```bash
mkdir -p drawings
ffmpeg -i shot.mp4 -vf mpdecimate -fps_mode vfr drawings/%04d.png
```

- If holds vary (some 3, some 4 frames), keep a timing sheet: a list of `[file, frames]`. The build reads it.
- Export at 1080 wide or more for the picture area (1080x876 for the measured aspect, 1080x608 for 16:9).
- Keep the line and colour layers apart if you can. Then code can boil the line alone.
- Credit the animator on the end card and in the post text.

## 8. Check before you build

- [ ] Every drawing matches the model sheet.
- [ ] Each look uses only its own palette.
- [ ] No frame has text that you did not put there.
- [ ] Holds are 3 frames at 30 fps. Only smear and flash frames hold 1 or 2.
- [ ] Boil runs on every hold longer than 0.5 s.
- [ ] The cultural subject looks like the real thing, not a caricature (see `SKILL.md`).
