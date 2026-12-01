# Render generated pages identically: inject Google Fonts (CSS v1, lenient) for every named family, full-page screenshot.
import re, sys, os, urllib.parse
from playwright.sync_api import sync_playwright
AB = sys.argv[1]
PAIRS = {"gpu":(1440,1),"pricing":(1440,1),"signup":(1440,1),"dashboard":(1440,1),"notfound":(1440,1),"mobile":(390,2),"email":(1000,1),"features":(1440,1),"danger":(1440,1),"onboarding":(1440,1),"post":(1000,1),"coupon":(1200,1)}
SKIP = {s.lower() for s in ["serif","sans-serif","monospace","cursive","fantasy","system-ui","ui-sans-serif","ui-serif","ui-monospace","ui-rounded","-apple-system","blinkmacsystemfont","segoe ui","helvetica","helvetica neue","arial","menlo","monaco","consolas","sf mono","sf pro display","sf pro text","georgia","times","times new roman","courier","courier new","inherit","initial","apple color emoji","segoe ui emoji","segoe ui symbol","noto color emoji","emoji","math","liberation mono","dejavu sans mono","roboto mono"]} - {"roboto mono"}
def families(html):
    out=[]
    for m in re.finditer(r'([\w-]*font[\w-]*)\s*:\s*([^;}{]+)', html, re.I):
        for tok in m.group(2).split(','):
            t=tok.strip().strip('"\'').strip()
            if not t or t.startswith('var(') or re.match(r'^[\d.]', t) or t.lower() in SKIP: continue
            if re.search(r'\b(bold|italic|normal|\d+px|\d+%)\b', t, re.I): 
                # shorthand "font: 600 16px/1.5 Inter" -> take last word group
                t=re.split(r'\s(?=[A-Z"\'])', t)[-1].strip('"\' ')
                if t.lower() in SKIP or not t: continue
            if t not in out: out.append(t)
    return out
os.makedirs(f"{AB}/render", exist_ok=True); os.makedirs(f"{AB}/png", exist_ok=True)
only = sys.argv[2:] or list(PAIRS)
with sync_playwright() as p:
    b = p.chromium.launch()
    for slug in only:
        w,dsf = PAIRS[slug]
        for side in ("without","with"):
            src=f"{AB}/{slug}-{side}.html"
            if not os.path.exists(src): print("MISSING",src); continue
            html=open(src).read()
            fams=families(html)
            links="".join(f'<link rel="stylesheet" href="https://fonts.googleapis.com/css?family={urllib.parse.quote(f)}:300,400,500,600,700,800&display=block">' for f in fams)
            html2 = re.sub(r'(<head[^>]*>)', r'\1'+links.replace('\\','\\\\'), html, count=1, flags=re.I) if re.search(r'<head', html, re.I) else links+html
            rp=f"{AB}/render/{slug}-{side}.html"; open(rp,"w").write(html2)
            VH={"mobile":844,"danger":900,"onboarding":900,"dashboard":900,"signup":860}
            pg=b.new_page(viewport={"width":w,"height":VH.get(slug,800)}, device_scale_factor=dsf)
            pg.goto("file://"+rp); pg.wait_for_load_state("networkidle"); pg.evaluate("document.fonts.ready")
            pg.wait_for_timeout(400)
            pg.screenshot(path=f"{AB}/png/{slug}-{side}.png", full_page=True)
            h=pg.evaluate("document.documentElement.scrollHeight"); pg.close()
            print(f"{slug}-{side}: {w}x{h} fonts={fams}")
    b.close()
