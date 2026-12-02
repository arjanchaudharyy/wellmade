"""Draws plain placeholder art for the two story examples, so you can test the engine before you have real art.

    uv run --with pillow python examples/make_story_assets.py

paper-cutout.reel.json uses public/pc/ (a stall, a map, a walker, a puppet with two faces).
hand-drawn.reel.json uses public/hd/ (a boiling line drawing, a painting for the stepped zoom, haze) and public/frames/.
Everything here is drawn by this script. Replace it with your own art.
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter

INK, CREAM, MUSTARD, TEAL, BRICK, NAVY, BROWN = (24, 28, 40), (244, 226, 198), (214, 160, 60), (46, 120, 120), (178, 72, 48), (34, 44, 70), (110, 72, 44)
os.makedirs("public/pc", exist_ok=True); os.makedirs("public/hd/look", exist_ok=True); os.makedirs("public/frames", exist_ok=True)

def canvas(w, h): return Image.new("RGBA", (w, h), (0, 0, 0, 0))
def save(im, name): im.save(name); print(name)

# ---------- paper cutout ----------
sky = Image.new("RGBA", (1080, 1920), (226, 200, 160, 255)); d = ImageDraw.Draw(sky)
d.ellipse([700, 260, 880, 440], fill=(240, 214, 120, 255)); save(sky, "public/pc/sky.png")
stall = canvas(1080, 1100); d = ImageDraw.Draw(stall)
d.rectangle([140, 300, 940, 1100], fill=TEAL + (255,)); d.polygon([(100, 300), (980, 300), (900, 140), (180, 140)], fill=BRICK + (255,))
for x in range(180, 900, 120): d.rectangle([x, 160, x + 60, 300], fill=CREAM + (255,))
d.rectangle([220, 420, 520, 700], fill=(30, 70, 70, 255)); save(stall, "public/pc/stall.png")
counter = canvas(1080, 520); d = ImageDraw.Draw(counter); d.rectangle([0, 120, 1080, 520], fill=BROWN + (255,)); d.rectangle([0, 100, 1080, 140], fill=(140, 96, 60, 255))
save(counter, "public/pc/counter.png")
card = canvas(300, 380); d = ImageDraw.Draw(card); d.rectangle([0, 0, 299, 379], fill=CREAM + (255,))
rng = random.Random(4)
for gx in range(8):
    for gy in range(8):
        if rng.random() < 0.5: d.rectangle([40 + gx * 28, 60 + gy * 28, 40 + gx * 28 + 24, 60 + gy * 28 + 24], fill=INK + (255,))
for (x, y) in [(40, 60), (208, 60), (40, 228)]: d.rectangle([x, y, x + 52, y + 52], outline=INK + (255,), width=10)
save(card, "public/pc/card.png")
land = Image.new("RGBA", (1300, 2100), (200, 214, 196, 255)); d = ImageDraw.Draw(land)
d.polygon([(80, 200), (900, 120), (1220, 700), (1100, 1600), (600, 2000), (120, 1500)], fill=(226, 206, 160, 255))
d.line([(300, 900), (700, 1100), (1100, 1000)], fill=(120, 170, 190, 255), width=26)
save(land, "public/pc/land.png")
def tag(text_w, name):
    im = canvas(260, 110); d = ImageDraw.Draw(im); d.rounded_rectangle([0, 10, 259, 109], radius=8, fill=CREAM + (255,)); d.ellipse([20, 45, 40, 65], fill=MUSTARD + (255,))
    for k in range(text_w): d.rectangle([60 + k * 34, 48, 86 + k * 34, 70], fill=NAVY + (255,))
    save(im, name)
tag(5, "public/pc/tag-village.png"); tag(4, "public/pc/tag-city.png")
walker = canvas(120, 200); d = ImageDraw.Draw(walker)
d.ellipse([35, 0, 85, 50], fill=(230, 190, 150, 255)); d.rectangle([30, 50, 90, 140], fill=BRICK + (255,)); d.rectangle([35, 140, 55, 200], fill=NAVY + (255,)); d.rectangle([65, 140, 85, 200], fill=NAVY + (255,))
save(walker, "public/pc/walker.png")
pole = canvas(40, 120); d = ImageDraw.Draw(pole); d.rectangle([16, 10, 24, 120], fill=BROWN + (255,)); d.rectangle([2, 14, 38, 22], fill=BROWN + (255,)); save(pole, "public/pc/pole.png")
# a puppet: every part is drawn on the same 600x900 canvas, so they line up when placed at the same x, y
body = canvas(600, 900); d = ImageDraw.Draw(body)
d.polygon([(200, 330), (400, 330), (460, 780), (140, 780)], fill=MUSTARD + (255,)); d.rectangle([200, 780, 270, 890], fill=NAVY + (255,)); d.rectangle([330, 780, 400, 890], fill=NAVY + (255,))
save(body, "public/pc/body.png")
arm = canvas(600, 900); d = ImageDraw.Draw(arm); d.rounded_rectangle([380, 340, 430, 600], radius=24, fill=(196, 140, 50, 255)); d.ellipse([376, 580, 436, 640], fill=(230, 190, 150, 255)); save(arm, "public/pc/arm.png")
for mood in ("happy", "sad"):
    head = canvas(600, 900); d = ImageDraw.Draw(head)
    d.ellipse([200, 90, 400, 330], fill=(230, 190, 150, 255)); d.pieslice([190, 70, 410, 250], 180, 360, fill=INK + (255,))
    d.ellipse([255, 200, 275, 220], fill=INK + (255,)); d.ellipse([325, 200, 345, 220], fill=INK + (255,))
    if mood == "happy": d.arc([265, 230, 335, 290], 20, 160, fill=INK + (255,), width=6)
    else: d.arc([265, 260, 335, 320], 200, 340, fill=INK + (255,), width=6); d.ellipse([268, 226, 278, 244], fill=(120, 170, 220, 255))
    save(head, f"public/pc/head-{mood}.png")
room = Image.new("RGBA", (1080, 1920), (120, 84, 56, 255)); d = ImageDraw.Draw(room)
d.rectangle([0, 1300, 1080, 1920], fill=(90, 60, 40, 255)); d.rectangle([640, 380, 940, 700], fill=(60, 80, 110, 255)); d.line([(790, 380), (790, 700)], fill=(120, 84, 56, 255), width=12)
save(room, "public/pc/room.png")

# ---------- hand drawn ----------
# a face drawn 6 times with a little wobble each time: a drawn shot on threes
for i in range(6):
    im = Image.new("RGBA", (1080, 1920), (20, 22, 30, 255)); d = ImageDraw.Draw(im); r = random.Random(i)
    j = lambda v: v + r.uniform(-6, 6)
    d.ellipse([j(340), j(640), j(740), j(1120)], outline=(235, 225, 200, 255), width=9)
    d.line([(j(450), j(820)), (j(500), j(830))], fill=(235, 225, 200, 255), width=9); d.line([(j(590), j(830)), (j(640), j(820))], fill=(235, 225, 200, 255), width=9)
    d.arc([j(460), j(900), j(620), j(1010)], 10 + i * 4, 170 - i * 4, fill=(235, 225, 200, 255), width=9)
    save(im, f"public/hd/look/{i + 1:04d}.png")
paint = Image.new("RGBA", (1080, 1920), (0, 0, 0, 255)); d = ImageDraw.Draw(paint)
for k, c in enumerate([(230, 12, 13), (228, 76, 13), (225, 157, 14), (229, 224, 52), (166, 24, 10)]):
    rr = 900 - k * 170; d.ellipse([540 - rr, 960 - rr, 540 + rr, 960 + rr], fill=c + (255,))
d.ellipse([500, 920, 580, 1000], fill=(10, 10, 10, 255)); save(paint, "public/hd/eye.png")
haze = canvas(1080, 500); d = ImageDraw.Draw(haze)
for k in range(14): x = 60 + k * 72; d.ellipse([x, 160 + (k % 3) * 40, x + 180, 420], fill=(235, 195, 87, 120))
save(haze.filter(ImageFilter.GaussianBlur(12)), "public/hd/haze.png")
for i in range(12):   # a line mask that breathes, for the symbol shot
    im = canvas(900, 900); d = ImageDraw.Draw(im)
    a = i / 12 * 2 * math.pi; r = 300 + 20 * math.sin(a); gold = (235, 195, 87, 255)
    d.ellipse([450 - r, 450 - r, 450 + r, 450 + r], outline=gold, width=10)
    for k in range(8):
        b = a + k * math.pi / 4
        d.line([450 + 120 * math.cos(b), 450 + 120 * math.sin(b), 450 + 260 * math.cos(b), 450 + 260 * math.sin(b)], fill=gold, width=9)
    d.ellipse([370, 380, 420, 430], fill=gold); d.ellipse([480, 380, 530, 430], fill=gold)
    im.save(f"public/frames/{i + 1:04d}.png")
print("public/frames/0001.png ... 0012.png")
