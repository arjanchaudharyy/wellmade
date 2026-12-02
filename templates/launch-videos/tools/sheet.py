"""A contact sheet of an export: one frame every 0.5 s, 7 across, each labelled with its time. Read it before you ship.

    python tools/sheet.py <film.mp4> <sheet.jpg> [--step 0.5]
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
step = float(sys.argv[sys.argv.index("--step") + 1]) if "--step" in sys.argv else 0.5
tmp = tempfile.mkdtemp()
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={1 / step},scale=480:-1", os.path.join(tmp, "f%04d.png")], check=True)
files = sorted(os.listdir(tmp)); cols = 7; w, h = Image.open(os.path.join(tmp, files[0])).size; pad = 4
rows = -(-len(files) // cols)
sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad) + pad), "white")
for i, f in enumerate(files):
    im = Image.open(os.path.join(tmp, f)).convert("RGB"); d = ImageDraw.Draw(im)
    label = f"{i * step:.1f}s"; d.rectangle([0, 0, 8 + 9 * len(label), 22], fill=(0, 0, 0)); d.text((5, 5), label, fill=(255, 255, 255))
    r, c = divmod(i, cols); sheet.paste(im, (pad + c * (w + pad), pad + r * (h + pad)))
    os.remove(os.path.join(tmp, f))
os.rmdir(tmp); sheet.save(out, quality=88); print(out)
