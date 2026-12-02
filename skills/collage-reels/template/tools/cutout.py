"""Photo -> die-cut sticker PNG: the subject cut out, a white sticker edge around it, transparent everywhere else.

    uv run --with "rembg[cpu]" --with scipy --with pillow python tools/cutout.py <photo> <public/name.png>
        [--crop x,y,w,h]    cut this box first (use it to make a separate head for a big-head sticker)
        [--stroke 18]       white edge in px at the output size (0 for none)
        [--max 1400]        longest side of the output
        [--model isnet-general-use]   rembg model; u2net_human_seg or birefnet-portrait for people

The first run downloads the model (about 170 MB). Check every cutout by eye: hair, fingers and gaps between arms fail most.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

if len(sys.argv) < 3: sys.exit(__doc__)
src, dst = sys.argv[1], sys.argv[2]
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
stroke, maxside, model = arg("--stroke", 18), arg("--max", 1400), arg("--model", "isnet-general-use")

im = Image.open(src).convert("RGB")
if "--crop" in sys.argv:
    x, y, w, h = map(int, arg("--crop", "").split(","))
    im = im.crop((x, y, x + w, y + h))

from rembg import new_session, remove   # imported late so --help works without the model
cut = remove(im, session=new_session(model), post_process_mask=True).convert("RGBA")

# trim to the subject, then scale so the edge width means the same thing on every sticker
a = np.array(cut)[:, :, 3]
ys, xs = np.where(a > 24)
if len(xs) == 0: sys.exit("no subject found: try another --model or a tighter --crop")
cut = cut.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
k = min(1.0, maxside / max(cut.size))
if k < 1: cut = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)

pad = stroke + 4
canvas = Image.new("RGBA", (cut.width + 2 * pad, cut.height + 2 * pad), (0, 0, 0, 0))
canvas.paste(cut, (pad, pad), cut)
if stroke > 0:
    alpha = np.array(canvas)[:, :, 3] > 110
    alpha = ndimage.binary_fill_holes(ndimage.binary_closing(alpha, iterations=3))   # no white specks inside, no notches
    dist = ndimage.distance_transform_edt(~alpha)
    edge = np.clip(stroke + 1 - dist, 0, 1)                                           # anti-aliased outer edge
    white = np.zeros((canvas.height, canvas.width, 4), np.uint8)
    white[..., :3] = 255; white[..., 3] = (edge * 255).astype(np.uint8)
    base = Image.fromarray(white, "RGBA")
    base.alpha_composite(canvas)
    canvas = base
canvas.save(dst)
print(f"{dst}: {canvas.width}x{canvas.height}, edge {stroke}px")
