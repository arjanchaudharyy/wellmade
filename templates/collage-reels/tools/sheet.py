"""A contact sheet of an export: one frame every 0.5 s, labelled with its time. Read it before you ship.

    python tools/sheet.py <reel.mp4> <sheet.jpg> [--step 0.5] [--cols 12]
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
step, cols = arg("--step", 0.5), arg("--cols", 12)
tmp = tempfile.mkdtemp()
# take the exact frame at 0, step, 2*step ... (the fps filter would shift each pick by up to half a step)
rate = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "default=nw=1:nk=1", src], check=True, capture_output=True, text=True).stdout.strip().strip(",")
num, den = (rate.split("/") + ["1"])[:2]; every = max(1, round(step * float(num) / float(den))); step = every * float(den) / float(num)
subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"select='not(mod(n\\,{every}))',scale=-1:400", "-fps_mode", "vfr", os.path.join(tmp, "f%04d.png")], check=True)
files = sorted(os.listdir(tmp)); w, h = Image.open(os.path.join(tmp, files[0])).size; pad = 4
rows = -(-len(files) // cols)
sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad) + pad), "white")
for i, f in enumerate(files):
    im = Image.open(os.path.join(tmp, f)).convert("RGB"); d = ImageDraw.Draw(im)
    label = f"{i * step:.1f}s"; d.rectangle([0, 0, 8 + 7 * len(label), 18], fill=(0, 0, 0)); d.text((4, 3), label, fill=(255, 255, 255))
    r, c = divmod(i, cols); sheet.paste(im, (pad + c * (w + pad), pad + r * (h + pad)))
    os.remove(os.path.join(tmp, f))
os.rmdir(tmp); sheet.save(out, quality=88); print(out)
