import sys, os, json, html as H
from playwright.sync_api import sync_playwright
AB, OUT = sys.argv[1], sys.argv[2]
CAP = json.load(open(sys.argv[3])) if len(sys.argv) > 3 and os.path.exists(sys.argv[3]) else {}
only = sys.argv[4:]
P = {
 "gpu": ("Landing hero", "Build the hero section of a landing page for a GPU cloud company. Every new signup gets $100 in free compute credits, no credit card required. The audience is developers and early-stage AI startups who want to train and run models. The hero needs: a headline, a supporting subhead, one primary call to action, and one trust signal. Make it look professional and ready to ship."),
 "pricing": ("Pricing section", "Build the pricing section of a landing page for a project-management tool for small teams. There are three plans: Free (up to 3 projects and 5 members), Team at $12 per user per month (unlimited projects, timeline view, integrations), and Business at $24 per user per month (everything in Team, plus SSO, audit logs, and priority support). The audience is founders and team leads choosing a plan. The section needs a heading, the three plans with their features, and a call to action for each plan. Make it look professional and ready to ship."),
 "signup": ("Sign-up page with an error state", "Build the sign-up page for a note-taking app. People can sign up with Google, or with an email and a password. The audience is students and knowledge workers. The page needs the sign-up form, a way to switch to signing in, and the line about the terms of service and privacy policy. Show the form in the state where the person has typed an email address that already has an account, so that error is visible. Make it look professional and ready to ship."),
 "dashboard": ("Analytics dashboard", "Build the overview screen of an analytics dashboard for an online store. It shows revenue, orders, conversion rate, and average order value for the last 30 days, each compared with the previous 30 days, a revenue chart for the period, and the top five products. The audience is the store owner checking in each morning. Draw the chart with inline SVG using plausible sample data. Make it look professional and ready to ship."),
 "notfound": ("404 page", "Build the 404 page-not-found page for a developer documentation site. The audience is developers who followed a broken or outdated link. The page needs to say what happened and help them get to what they were looking for. Make it look professional and ready to ship."),
 "mobile": ("Mobile app screen", "Build the home screen of a habit-tracking mobile app. It shows today's date, the person's habits for today and which ones are done, their current streak, and a way to add a new habit. The audience is people building daily routines. Make it look professional and ready to ship."),
 "email": ("Cold email", "Write a cold outreach email from the founder of a startup that detects free-trial abuse to the founder of an AI coding tool that has a generous free tier. The goal is to book a 15-minute call. Show the email as a page that looks like an email client displaying it: sender, recipient, subject, and body. Make the email ready to send."),
}
os.makedirs(OUT, exist_ok=True)
css = """*{box-sizing:border-box;margin:0}body{font-family:'Geist',system-ui,sans-serif;background:#ecece8;color:#0b0b0a;padding:28px 32px 32px;width:1440px}
.pr{background:#0b0b0a;color:#f3f3f1;padding:14px 20px;margin-bottom:20px}.k{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#8a8a85;margin-bottom:6px}
.p{font-size:13.5px;line-height:1.5}.row{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}
.lbl{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px}.lbl b{font-size:15px;font-weight:600}.lbl span{font-size:12.5px;color:#8a8a85}
.wrap{border:1px solid #d9d8d2;background:#fff;display:flex;justify-content:center;max-height:%(mh)spx;overflow:hidden}.wrap img{display:block;%(imgcss)s}
.note{margin-top:10px;font-size:13px;line-height:1.5;color:#5c5b56}.note i{font-style:normal;color:#b0231a;font-weight:500}.note u{text-decoration:none;color:#176b40;font-weight:500}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for slug,(title,prompt) in P.items():
        if only and slug not in only: continue
        w = os.path.abspath(f"{AB}/png/{slug}-without.png"); x = os.path.abspath(f"{AB}/png/{slug}-with.png")
        if not (os.path.exists(w) and os.path.exists(x)): print("skip", slug); continue
        mob = slug == "mobile"
        c = CAP.get(slug, {})
        doc = f"""<!doctype html><html><head><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css?family=Geist:400,500,600"><style>{css % {"mh": 900 if mob else 1100, "imgcss": "width:390px" if mob else "width:100%"}}</style></head><body>
<div class=pr><div class=k>{H.escape(title)} · same prompt, same model (Opus), run twice</div><div class=p>&ldquo;{H.escape(prompt)}&rdquo;</div></div>
<div class=row><div><div class=lbl><b>Without wellmade</b><span>no skills loaded</span></div><div class=wrap><img src="file://{w}"></div>{('<p class=note>'+c['without']+'</p>') if c.get('without') else ''}</div>
<div><div class=lbl><b>With wellmade</b><span>{H.escape(c.get('skills','design-systems, writing, interface skills'))}</span></div><div class=wrap><img src="file://{x}"></div>{('<p class=note>'+c['with']+'</p>') if c.get('with') else ''}</div></div></body></html>"""
        hp = f"{OUT}/{slug}.html"; open(hp,"w").write(doc)
        pg = b.new_page(viewport={"width":1440,"height":600}, device_scale_factor=2)
        pg.goto("file://"+os.path.abspath(hp)); pg.wait_for_load_state("networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
        pg.locator("body").screenshot(path=f"{OUT}/{slug}.png"); pg.close(); print("composed", slug)
    b.close()
