"""Read a website's brand and words. -> brand.json, public/logo.png, public/fonts/*

    python tools/extract_brand.py https://example.com

What it takes, all from the live page (computed styles, not guesses):
- colors: page background, ink (the h1 color), accent (the most saturated filled button or link near the top),
  and a contrast-safe text color for the accent.
- fonts: the heading and body families as the browser computes them. Each font file the site itself serves for
  those families is saved to public/fonts. If the site serves none, the script tries Google Fonts by name.
  If that also fails, the film uses Helvetica Neue.
- logo: the header logo, captured as a transparent PNG at 3x. Falls back to the apple-touch-icon or favicon.
- words: site name, domain, title, meta description, h1, h2s, h3s, button labels, short paragraphs. Raw text only.
  film.json may only use these words (see README).
"""
import colorsys, json, os, re, sys, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
GENERIC = {"serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace",
           "-apple-system", "blinkmacsystemfont", "segoe ui", "roboto", "helvetica", "helvetica neue", "arial", "emoji",
           "apple color emoji", "segoe ui emoji", "noto color emoji", "segoe ui symbol", "inherit", "initial"}
SYSTEM_OK = {"helvetica neue", "helvetica", "arial", "georgia", "times new roman", "menlo", "avenir", "avenir next", "futura", "gill sans"}


def rgb(s):
    m = re.findall(r"[\d.]+", s or "")
    if len(m) < 3: return None
    a = float(m[3]) if len(m) > 3 else 1.0
    return [int(float(m[0])), int(float(m[1])), int(float(m[2])), a]

def hexc(c): return "#%02x%02x%02x" % tuple(int(round(v)) for v in c[:3])

def lum(c):
    def ch(v):
        v /= 255; return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = c[:3]; return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)

def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)

def sat(c):
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in c[:3])); return s * (1 - abs(2 * l - 1))   # chroma: high only for vivid colors


def first_family(stack):
    for f in (stack or "").split(","):
        f = f.strip().strip('"').strip("'")
        if f: return f
    return ""

def fetch(url, binary=True):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r: return r.read() if binary else r.read().decode("utf-8", "ignore")


def font_faces(css, base):
    """@font-face blocks -> [(family, weight, style, absolute url)]"""
    out = []
    for block in re.findall(r"@font-face\s*{([^}]*)}", css, re.S):
        fam = re.search(r"font-family\s*:\s*([^;]+)", block)
        if not fam: continue
        family = fam.group(1).strip().strip('"').strip("'")
        w = re.search(r"font-weight\s*:\s*([^;]+)", block); st = re.search(r"font-style\s*:\s*([^;]+)", block)
        srcs = re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)\s*(?:format\(['\"]?([\w-]+)['\"]?\))?", block)
        best = None
        for u, fmt in srcs:
            if u.startswith("data:"): continue
            rank = {"woff2": 0, "woff": 1, "truetype": 2, "opentype": 2}.get(fmt or u.rsplit(".", 1)[-1].split("?")[0], 3)
            if best is None or rank < best[0]: best = (rank, urllib.parse.urljoin(base, u))
        if best: out.append((family, (w.group(1).strip() if w else "400"), (st.group(1).strip() if st else "normal"), best[1]))
    return out

def weight_range(w):
    nums = [int(x) for x in re.findall(r"\d+", w)] or [400]
    return (nums[0], nums[-1])


def google_faces(family, weights):
    q = urllib.parse.quote(family) + ":wght@" + ";".join(str(w) for w in sorted(set(weights)))
    try: css = fetch(f"https://fonts.googleapis.com/css2?family={q}&display=swap", binary=False)
    except Exception:
        try: css = fetch(f"https://fonts.googleapis.com/css2?family={urllib.parse.quote(family)}&display=swap", binary=False)
        except Exception: return []
    faces = font_faces(css, "https://fonts.googleapis.com/")
    # Google splits each weight into unicode-range subsets; keep the latin one (the last block per weight)
    keep = {}
    for blk, f in zip(re.findall(r"/\*\s*([\w-]+)\s*\*/\s*@font-face", css) or [None] * len(faces), faces):
        if blk in (None, "latin"): keep[(f[1], f[2])] = f
    return list(keep.values()) or faces


def key_out_background(path):
    """Many logos sit on a solid header color, so the capture is opaque. If all four corners share one color, make that
    color transparent (with a soft edge), so the logo can sit on any board and be tinted on the accent slate."""
    try:
        from PIL import Image
    except ImportError:
        print("pillow not installed: logo keeps its background"); return
    im = Image.open(path).convert("RGBA"); w, h = im.size; px = im.load()
    border = [px[x, 0] for x in range(w)] + [px[x, h - 1] for x in range(w)] + [px[0, y] for y in range(h)] + [px[w - 1, y] for y in range(h)]
    if sum(c[3] < 250 for c in border) > 0.3 * len(border): return       # already transparent
    ref = max(set(border), key=border.count)                              # the most common border color is the background
    near = sum(max(abs(c[i] - ref[i]) for i in range(3)) < 20 for c in border)
    if near < 0.4 * len(border): return                                   # no single background color: leave the logo as it is
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]; d = max(abs(r - ref[0]), abs(g - ref[1]), abs(b - ref[2]))
            if d < 60: px[x, y] = (r, g, b, int(a * max(0, (d - 12) / 48)))
    im.save(path)


def main(url):
    if not url.startswith("http"): url = "https://" + url
    sheets = []   # (css text, base url)
    with sync_playwright() as p:
        br = p.chromium.launch()
        pg = br.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=3, user_agent=UA)
        def on_resp(r):
            try:
                if r.request.resource_type == "stylesheet" or "text/css" in (r.headers.get("content-type") or ""):
                    sheets.append((r.text(), r.url))
            except Exception: pass
        pg.on("response", on_resp)
        try: pg.goto(url, wait_until="load", timeout=45000)          # busy sites never reach "networkidle"
        except Exception as ex: print("page load slow, continuing:", str(ex).splitlines()[0])
        try: pg.wait_for_load_state("networkidle", timeout=6000)
        except Exception: pass
        pg.wait_for_timeout(1500)
        for s in pg.eval_on_selector_all("style", "els => els.map(e => e.textContent)"): sheets.append((s, pg.url))
        # dismiss cookie banners where a button says accept, so they never get picked as the accent
        info = pg.evaluate(r"""() => {
          const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
          const txt = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim();
          const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return 'rgb(255, 255, 255)'; };
          const inCookie = (e) => !!e.closest('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[aria-label*=cookie i]');
          const h1 = [...document.querySelectorAll('h1')].find(vis);
          const bodyText = [...document.querySelectorAll('p, li')].find((e) => vis(e) && txt(e).length > 30);
          const ctas = [...document.querySelectorAll('a, button, [role=button], input[type=submit]')].filter((e) => vis(e) && !inCookie(e)).map((e) => {
            const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
            return { text: txt(e).slice(0, 60), bg: cs.backgroundColor, color: cs.color, top: r.top + scrollY, area: r.width * r.height, border: cs.borderTopColor, bw: parseFloat(cs.borderTopWidth) || 0, radius: cs.borderTopLeftRadius };
          });
          const words = (sel, n) => [...document.querySelectorAll(sel)].filter(vis).map(txt).filter((s) => s && s.length < 160).slice(0, n);
          const logoEl = (() => {
            // score every visible svg/img (or link holding one) in the top band: "logo" or the domain's name in its label,
            // a link to the home page, and a position near the left edge all count. A language or menu icon scores low.
            const stem = location.hostname.replace(/^www\./, '').split('.')[0].toLowerCase();
            const c = [...document.querySelectorAll('a, svg, img, [class*=logo i], [id*=logo i]')].filter((e) => vis(e) && e.getBoundingClientRect().top < 160 && (e.matches('svg, img') || e.querySelector('svg, img')));
            const score = (e) => {
              const r = e.getBoundingClientRect(), a = e.closest('a');
              const lab = [e.getAttribute('aria-label'), e.getAttribute('alt'), e.getAttribute('class'), e.id, a && a.getAttribute('aria-label'), a && a.getAttribute('class'), e.querySelector && (e.querySelector('title') || {}).textContent, e.querySelector && e.querySelector('img') && e.querySelector('img').alt].filter(Boolean).join(' ').toLowerCase();
              let s = 0;
              if (lab.includes('logo')) s += 4;
              if (stem && lab.includes(stem)) s += 4;
              if (a && (a.getAttribute('href') === '/' || a.href === location.origin + '/' || a.href === location.origin)) s += 3;
              if (/language|locale|menu|search|close|github|twitter|discord|lang/.test(lab)) s -= 6;
              s += Math.max(0, 2 - r.left / 300);
              if (r.width < 14 || r.height < 10) s -= 3;
              return s;
            };
            const el = c.sort((x, y) => score(y) - score(x))[0] || null; if (!el || score(el) < 2) return null;
            const inner = el.matches('img, svg') ? el : (el.querySelector('svg') || el.querySelector('img'));
            const r = (inner || el).getBoundingClientRect();
            const target = (r.width > 8 && r.height > 8) ? (inner || el) : el;
            target.setAttribute('data-brand-logo', '1'); const rr = target.getBoundingClientRect();
            return { w: rr.width, h: rr.height, label: (el.getAttribute('aria-label') || (inner && inner.getAttribute && inner.getAttribute('alt')) || txt(el) || '').trim() };
          })();
          const icons = [...document.querySelectorAll('link[rel*=icon]')].map((l) => ({ rel: l.rel, href: l.href, sizes: l.sizes ? l.sizes.value : '' }));
          return {
            title: document.title, desc: (document.querySelector('meta[name=description]') || {}).content || '',
            ogSite: (document.querySelector('meta[property="og:site_name"]') || {}).content || '',
            ogTitle: (document.querySelector('meta[property="og:title"]') || {}).content || '',
            pageBg: bgOf(document.body), h1: h1 ? txt(h1) : '', h1Color: h1 ? getComputedStyle(h1).color : getComputedStyle(document.body).color,
            h1Font: h1 ? getComputedStyle(h1).fontFamily : getComputedStyle(document.body).fontFamily, h1Weight: h1 ? getComputedStyle(h1).fontWeight : '600',
            h1Spacing: h1 ? getComputedStyle(h1).letterSpacing : 'normal', h1Size: h1 ? getComputedStyle(h1).fontSize : '48px',
            bodyFont: getComputedStyle(bodyText || document.body).fontFamily, bodyColor: getComputedStyle(bodyText || document.body).color,
            linkColor: (() => { const a = [...document.querySelectorAll('main a, p a, a')].find((e) => vis(e) && !inCookie(e)); return a ? getComputedStyle(a).color : ''; })(),
            ctas, h2: words('h2', 12), h3: words('h3', 16), buttons: [...new Set(ctas.map((c) => c.text).filter((t) => t && t.length < 32))].slice(0, 16),
            paras: words('main p, section p, p', 14).filter((s) => s.length > 20), logo: logoEl, icons, url: location.href,
          };
        }""")
        if re.search(r"just a moment|attention required|access denied|verify you are human|captcha", info["title"], re.I):
            br.close(); sys.exit(f"The site showed a bot check ({info['title']!r}). Open it in a normal browser, or fill brand.json by hand.")
        logo_file = None
        if info.get("logo"):
            try:
                el = pg.locator("[data-brand-logo='1']").first
                el.screenshot(path=os.path.join(R, "public", "logo.png"), omit_background=True, timeout=8000); logo_file = "logo.png"
            except Exception as ex: print("logo capture failed:", ex)
        br.close()
    if logo_file: key_out_background(os.path.join(R, "public", logo_file))

    # ---- colors
    bg = rgb(info["pageBg"]) or [255, 255, 255, 1]
    ink = rgb(info["h1Color"]) or [11, 11, 10, 1]
    if contrast(ink, bg) < 4.5: ink = [11, 11, 10, 1] if lum(bg) > 0.4 else [245, 245, 242, 1]
    cands = []
    for c in info["ctas"]:
        b = rgb(c["bg"]); fg = rgb(c["color"])
        if b and b[3] > 0.6 and sat(b) > 0.18:
            cands.append((sat(b) * min(1.0, c["area"] / 6000) * (1.6 if c["top"] < 1200 else 1.0), b, fg))
        bd = rgb(c["border"])
        if bd and c["bw"] >= 1 and sat(bd) > 0.25: cands.append((0.4 * sat(bd), bd, None))
    lk = rgb(info.get("linkColor"))
    if lk and sat(lk) > 0.25: cands.append((0.3 * sat(lk), lk, None))
    cands.sort(key=lambda x: -x[0])
    accent = cands[0][1] if cands else ink
    # text on the accent: the site's own button text color if it reads at large-text contrast (3:1), else the stronger of white and near-black
    site_fg = cands[0][2] if cands else None
    if site_fg and contrast(site_fg, accent) >= 3.0: on = site_fg
    else: on = [255, 255, 255, 1] if contrast([255, 255, 255], accent) >= contrast([11, 11, 10], accent) else [11, 11, 10, 1]

    # ---- fonts
    faces = []
    for css, base in sheets: faces += font_faces(css, base)
    os.makedirs(os.path.join(R, "public", "fonts"), exist_ok=True)
    def pick(stack, weights):
        """Return (css family name used in the film, [files], source)."""
        names = [first_family(stack)] + [f.strip().strip('"').strip("'") for f in (stack or "").split(",")[1:]]
        for name in names:
            if not name: continue
            low = name.lower()
            mine = [f for f in faces if f[0].lower() == low and f[2] == "normal"]
            src = "site"
            if not mine and low not in GENERIC: mine = google_faces(name, weights); src = "google"
            if mine:
                files = []
                for want in sorted(set(weights)):
                    best = min(mine, key=lambda f: 0 if weight_range(f[1])[0] <= want <= weight_range(f[1])[1] else min(abs(want - x) for x in weight_range(f[1])))
                    ext = best[3].split("?")[0].rsplit(".", 1)[-1][:6]
                    fn = re.sub(r"[^a-z0-9]+", "-", name.lower()) + f"-{want}.{ext if ext in ('woff2', 'woff', 'ttf', 'otf') else 'woff2'}"
                    try:
                        open(os.path.join(R, "public", "fonts", fn), "wb").write(fetch(best[3]))
                        files.append({"file": "fonts/" + fn, "weight": want})
                    except Exception as ex: print("font download failed:", name, want, ex)
                if files: return name, files, src
            if low in SYSTEM_OK: return name, [], "system"
        return "Helvetica Neue", [], "fallback"
    hw = int(re.sub(r"\D", "", str(info["h1Weight"])) or 600)
    head = pick(info["h1Font"], [hw])
    body = pick(info["bodyFont"], [400, 500]) if first_family(info["bodyFont"]).lower() != first_family(info["h1Font"]).lower() else (head[0], [], head[2])
    if body[0] == head[0] and head[1]:
        have = {f["weight"] for f in head[1]}
        extra = pick(info["h1Font"], [w for w in (400, 500) if w not in have])
        body = (head[0], extra[1], head[2])

    # ---- logo fallback: apple-touch-icon or the biggest favicon
    if not logo_file and info.get("icons"):
        ic = sorted(info["icons"], key=lambda i: (("apple" in " ".join(i["rel"]) if isinstance(i["rel"], list) else "apple" in str(i["rel"])), int((re.findall(r"\d+", i["sizes"]) or [0])[0])), reverse=True)
        for i in ic:
            try:
                data = fetch(i["href"]); ext = "svg" if i["href"].split("?")[0].endswith(".svg") else "png"
                open(os.path.join(R, "public", f"logo.{ext}"), "wb").write(data); logo_file = f"logo.{ext}"; break
            except Exception: pass
    lw = (info.get("logo") or {}).get("w", 1); lh = (info.get("logo") or {}).get("h", 1)

    dom = urllib.parse.urlparse(info["url"]).netloc.removeprefix("www.")
    stem = dom.split(".")[0]
    parts = [s.strip() for s in re.split(r"\s*[|–—·:]\s*|\s+-\s+", info["title"]) if s.strip()]
    name = info["ogSite"] or next((s for s in parts if s.lower().replace(" ", "") == stem.lower()), None) \
        or next((s for s in parts if stem.lower() in s.lower().replace(" ", "") and len(s) <= len(stem) + 12), None) or stem.title()
    brand = {
        "url": info["url"], "domain": dom, "name": name,
        "colors": {"bg": hexc(bg), "ink": hexc(ink), "accent": hexc(accent), "onAccent": hexc(on),
                   "accentContrast": round(contrast(accent, on), 2), "inkContrast": round(contrast(ink, bg), 2)},
        "fonts": {"heading": {"family": head[0], "weight": hw, "files": head[1], "source": head[2], "letterSpacing": info["h1Spacing"], "size": info["h1Size"]},
                  "body": {"family": body[0], "weight": 400, "files": body[1], "source": body[2]}},
        # hasWordmark is a guess from the shape. Look at public/logo.* and set "wordmark" in film.json yourself.
        "logo": {"file": logo_file, "aspect": round(lw / max(1, lh), 2), "hasWordmark": lw / max(1, lh) > 2.6, "label": (info.get("logo") or {}).get("label", "")},
        "words": {"title": info["title"], "description": info["desc"], "ogTitle": info["ogTitle"], "h1": info["h1"],
                  "h2": info["h2"], "h3": info["h3"], "buttons": info["buttons"], "paragraphs": info["paras"]},
        "accentCandidates": [{"color": hexc(c[1]), "score": round(c[0], 3)} for c in cands[:5]],
    }
    json.dump(brand, open(os.path.join(R, "brand.json"), "w"), indent=1, ensure_ascii=False)
    print(json.dumps({k: brand[k] for k in ("name", "domain", "colors")}, indent=1))
    print("heading font:", head[0], f"({head[2]}, {len(head[1])} files)", "| body font:", body[0], f"({body[2]})", "| logo:", logo_file)


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit("usage: extract_brand.py <url>")
    main(sys.argv[1])
