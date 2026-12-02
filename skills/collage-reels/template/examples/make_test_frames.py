"""Writes 12 test frames to public/frames/ (a glowing line mask that breathes), for examples/engine-features.reel.json.

    uv run --with pillow python examples/make_test_frames.py
"""
import math, os
from PIL import Image, ImageDraw

os.makedirs("public/frames", exist_ok=True)
for i in range(12):
    im = Image.new("RGBA", (900, 900), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    a = i / 12 * 2 * math.pi; r = 300 + 20 * math.sin(a); gold = (255, 205, 90, 255)
    d.ellipse([450 - r, 450 - r, 450 + r, 450 + r], outline=gold, width=10)
    for k in range(8):
        b = a + k * math.pi / 4
        d.line([450 + 120 * math.cos(b), 450 + 120 * math.sin(b), 450 + 260 * math.cos(b), 450 + 260 * math.sin(b)], fill=gold, width=9)
    d.ellipse([370, 380, 420, 430], fill=gold); d.ellipse([480, 380, 530, 430], fill=gold)
    im.save(f"public/frames/{i + 1:04d}.png")
print("public/frames/0001.png ... 0012.png")
