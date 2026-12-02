// wellmade site. No dependencies.
// One scroll loop drives every scroll moment. Pins run only on wide screens without reduced motion.
document.documentElement.classList.add("js");
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 1024px)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

let pinned = false;
const setPin = () => { pinned = !reduce && wide.matches; root.classList.toggle("pin", pinned); layout(); };

// ---------- navbar: hide on the way down, back on the way up, progress, active link ----------
const nav = $("[data-nav]");
const menu = $("[data-menu]"), sheet = $("[data-sheet]");
let lastY = scrollY;
const closeMenu = () => { menu.setAttribute("aria-expanded", "false"); sheet.hidden = true; };
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open)); sheet.hidden = !open;
});
sheet.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
const links = $$("[data-link]");
const sections = links.map((a) => document.getElementById(a.dataset.link));

// ---------- stage: the film scales up to fill the screen ----------
const stage = $("[data-stage]");
const stageSet = stage && $(".stage-set", stage);
let w0 = 0, s1 = 1;

// ---------- work rail: vertical scroll moves the rail sideways ----------
const railSec = $("[data-rail]");
const track = $("[data-rail-track]");
const count = $("[data-count]");
let railMax = 0;

// ---------- footer wordmark: fit to the width, rise in ----------
const footer = $("[data-footer]");
const word = $("[data-wordmark]");

function layout() {
  const vw = innerWidth, vh = innerHeight;
  if (stage) {
    if (pinned) {
      w0 = Math.min(vw * 0.56, 900);
      stage.style.setProperty("--w0", w0 + "px");
      const h0 = w0 * 9 / 16;
      s1 = Math.min((vw * 0.94) / w0, (vh * 0.86) / h0);
      // at the start the film sits near the top of the screen, so it peeks into the first view
      stage.style.setProperty("--lift", -Math.max(0, (vh - h0) / 2 - 40) + "px");
    } else stage.style.removeProperty("--w0");
  }
  if (railSec) {
    railSec.style.height = "";
    if (pinned) {
      railMax = Math.max(0, track.scrollWidth - vw);
      railSec.style.height = (railMax + vh) + "px";
    } else { railMax = 0; track.style.removeProperty("--rx"); }
  }
  if (word) {
    word.style.fontSize = "100px";
    const w = word.getBoundingClientRect().width;
    const target = footer.clientWidth - 2 * parseFloat(getComputedStyle($(".container")).paddingLeft);
    if (w) word.style.fontSize = (100 * target * 0.985 / w) + "px";
  }
  frame();
}

// ---------- statement: split into words that light up as you read ----------
const fill = $("[data-fill]");
const statement = $("[data-statement]");
let words = [];
if (fill) {
  const wrap = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.append(t);
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = t; frag.append(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrap(n);
    });
  };
  wrap(fill);
  words = $$(".w", fill);
}

let ticking = false;
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight;

  // navbar
  nav.classList.toggle("is-scrolled", y > 8);
  if (y > lastY + 6 && y > 140 && sheet.hidden) nav.classList.add("is-hidden");
  else if (y < lastY - 6 || y < 140) nav.classList.remove("is-hidden");
  lastY = y;
  const max = root.scrollHeight - vh;
  nav.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
  let on = -1;
  sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) on = i; });
  links.forEach((a, i) => a.classList.toggle("is-on", i === on));

  // stage
  if (stage && pinned) {
    const r = stage.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh));
    const e = 1 - Math.pow(1 - p, 2);
    stage.style.setProperty("--p", e.toFixed(4));
    stage.style.setProperty("--s", (1 + e * (s1 - 1)).toFixed(4));
  }

  // statement
  if (words.length) {
    let p;
    if (reduce) p = 1;
    else if (pinned) {
      // the section holds; its scroll fills the words, and the last 15% holds the full sentence
      const r = statement.getBoundingClientRect();
      p = clamp(-r.top / (r.height - vh) / 0.85);
    } else {
      // starts when the paragraph enters, ends when its last line passes the middle of the screen
      const r = fill.getBoundingClientRect();
      p = clamp((vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.5 + r.height));
    }
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
  }

  // work rail
  if (railSec) {
    let p;
    if (pinned) {
      const r = railSec.getBoundingClientRect();
      p = clamp(-r.top / (r.height - vh));
      track.style.setProperty("--rx", (p * railMax).toFixed(1));
    } else {
      const v = track.parentElement;
      p = v.scrollWidth > v.clientWidth ? v.scrollLeft / (v.scrollWidth - v.clientWidth) : 0;
    }
    const n = track.children.length;
    count.textContent = String(Math.round(p * (n - 1)) + 1).padStart(2, "0");
  }

  // footer
  if (footer && !reduce) {
    const r = footer.getBoundingClientRect();
    footer.style.setProperty("--fp", clamp((vh - r.top) / Math.min(r.height, vh * 0.9)).toFixed(4));
  }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener("scroll", onScroll, { passive: true });
$(".rail-view")?.addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => requestAnimationFrame(layout));
wide.addEventListener("change", setPin);

// ---------- reveal on scroll, one item at a time, once ----------
$$("[data-reveal-group]").forEach((g) => $$("[data-reveal]", g).forEach((el, i) => el.style.setProperty("--i", i)));
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}, { rootMargin: "0px 0px -8% 0px" });
$$("[data-reveal]").forEach((el) => io.observe(el));

// ---------- the selection box settles on "made" once the font is ready ----------
const sel = $("[data-sel]");
if (document.fonts) document.fonts.addEventListener("loadingdone", () => layout());
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  if (sel) setTimeout(() => sel.classList.add("is-on"), reduce ? 0 : 350);
  layout();
});

// ---------- videos: muted loops play only while on screen ----------
const vids = $$("video[data-src]");
// "Pause motion" stops every loop (WCAG 2.2.2). The choice is remembered on this device.
let paused = false;
try { paused = localStorage.getItem("wm-motion") === "off"; } catch {}
const onScreen = (v) => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const resume = () => { if (!reduce && !paused) vids.forEach((v) => { if (v.src && onScreen(v)) v.play().catch(() => {}); }); };
const mt = $("[data-motion]");
if (mt && !reduce) {
  const sync = () => {
    const label = paused ? "Play motion" : "Pause motion";
    mt.setAttribute("aria-pressed", String(paused)); mt.setAttribute("aria-label", label); mt.title = label;
  };
  mt.hidden = false; sync();
  mt.addEventListener("click", () => {
    paused = !paused; sync();
    try { localStorage.setItem("wm-motion", paused ? "off" : "on"); } catch {}
    if (paused) vids.forEach((v) => v.pause()); else resume();
  });
}
if (!reduce) {
  const vio = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.preload = "auto"; }
        if (!paused) v.play().catch(() => {});
      } else v.pause();
    }
  }, { threshold: 0.25 });
  vids.forEach((v) => vio.observe(v));
}

// ---------- player: click a film, it plays with controls; Esc or Close returns focus ----------
const player = $("[data-player]");
const pv = $("[data-pl-video]"), pt = $("[data-pl-title]"), pn = $("[data-pl-note]");
let opener = null;
$$("[data-play]").forEach((a) => a.addEventListener("click", (e) => {
  if (!player.showModal) return; // no dialog support: the link opens the file
  e.preventDefault();
  opener = a;
  pt.textContent = a.dataset.title;
  pn.textContent = a.dataset.sound ? "" : "Picture only";
  player.classList.toggle("is-tall", !!a.dataset.tall);
  pv.src = a.dataset.play;
  vids.forEach((v) => v.pause());
  player.showModal();
  pv.play().catch(() => {});
}));
const closePlayer = () => player.open && player.close();
$("[data-pl-close]").addEventListener("click", closePlayer);
player.addEventListener("click", (e) => { if (e.target === player) closePlayer(); });
player.addEventListener("close", () => {
  pv.pause(); pv.removeAttribute("src"); pv.load();
  if (opener) opener.focus();
  resume();
});

// ---------- component states: steps through on its own while on screen, stops when you choose ----------
const states = $("[data-states]");
if (states) {
  const tabs = $$("[role=tab]", states), body = $("[data-state-body]", states);
  let idx = 0, auto = !reduce, t0 = 0, raf = 0, visible = false;
  const DUR = 2200;
  const show = (i) => {
    idx = i;
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    body.dataset.stateBody = tabs[i].dataset.state;
    states.style.setProperty("--si", i);
  };
  const tick = (now) => {
    if (!auto || !visible) { raf = 0; return; }
    if (!t0) t0 = now;
    const k = (now - t0) / DUR;
    states.style.setProperty("--st", Math.min(1, k).toFixed(3));
    if (k >= 1) { t0 = now; show((idx + 1) % tabs.length); }
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && auto && !raf) { t0 = 0; raf = requestAnimationFrame(tick); }
  }, { threshold: 0.4 }).observe(states);
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", () => { auto = false; states.style.setProperty("--st", 0); show(i); });
    t.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); auto = false; states.style.setProperty("--st", 0);
      const n = (idx + d + tabs.length) % tabs.length; tabs[n].focus(); show(n);
    });
  });
}

// ---------- comparisons: one tab row, the prompt, two framed results ----------
// Notes come from examples/same-prompt/captions.json, rewritten in plain words.
const SAME = {"gpu":{"b":"Build the hero section of a landing page for a GPU cloud company. Every new signup gets $100 in free compute credits, no credit card required. The audience is developers and early-stage AI startups who want to train and run models. The hero needs: a headline, a supporting subhead, one primary call to action, and one trust signal. Make it look professional and ready to ship.","s":"design, writing, interface, landing-pages","h":[533,533],"wo":["Made up proof.","“Trusted by 4,000+ AI teams”, five fake customer logos, and an hourly price nobody gave it."],"wi":["Only the real offer.","$100 in credits, no card needed. Nothing else is claimed."]},"pricing":{"b":"Build the pricing section of a landing page for a project-management tool for small teams. There are three plans: Free (up to 3 projects and 5 members), Team at $12 per user per month (unlimited projects, timeline view, integrations), and Business at $24 per user per month (everything in Team, plus SSO, audit logs, and priority support). The audience is founders and team leads choosing a plan. The section needs a heading, the three plans with their features, and a call to action for each plan. Make it look professional and ready to ship.","s":"design, writing, interface, landing-pages","h":[751,565],"wo":["Adds things.","A “Most popular” badge and a “Talk to our team” link that were not in the brief. Two fonts."],"wi":["Only the facts given.","Three plans, their prices, their features. One font."]},"features":{"b":"Build the features section of a landing page for an error-monitoring tool for web apps. It should present four features: real-time alerts, stack traces with source maps, session replay, and release tracking. The audience is engineering leads at startups. Make it look professional and ready to ship.","s":"design, writing, interface, landing-pages","h":[993,875],"wo":["Made up integrations.","Slack, PagerDuty, and masked private fields. The brief named none of them."],"wi":["The same four features.","Each one with a drawn example. Nothing added."]},"signup":{"b":"Build the sign-up page for a note-taking app. People can sign up with Google, or with an email and a password. The audience is students and knowledge workers. The page needs the sign-up form, a way to switch to signing in, and the line about the terms of service and privacy policy. Show the form in the state where the person has typed an email address that already has an account, so that error is visible. Make it look professional and ready to ship.","s":"design, writing, interface","h":[573,573],"wo":["Made up features.","“No credit card needed” and “Works offline and syncs to every device”. Two fonts."],"wi":["A clear error.","“Sign in instead, or use a different email.” Two ways out. One font."]},"dashboard":{"b":"Build the overview screen of an analytics dashboard for an online store. It shows revenue, orders, conversion rate, and average order value for the last 30 days, each compared with the previous 30 days, a revenue chart for the period, and the top five products. The audience is the store owner checking in each morning. Draw the chart with inline SVG using plausible sample data. Make it look professional and ready to ship.","s":"design, writing, interface","h":[600,600],"wo":["Strong.","Clean, with sample data that adds up. A near tie."],"wi":["Strong.","Adds one plain line: “Best day: Fri, Nov 27.” A near tie."]},"notfound":{"b":"Build the 404 page-not-found page for a developer documentation site. The audience is developers who followed a broken or outdated link. The page needs to say what happened and help them get to what they were looking for. Make it look professional and ready to ship.","s":"design, writing, interface","h":[533,533],"wo":["Claims too much.","Says “All systems normal”. A 404 page cannot know that."],"wi":["Calm and useful.","The missing path, a search box, similar pages, and a way to report the link."]},"mobile":{"b":"Build the home screen of a habit-tracking mobile app. It shows today's date, the person's habits for today and which ones are done, their current streak, and a way to add a new habit. The audience is people building daily routines. Make it look professional and ready to ship.","s":"design, writing, interface","h":[1688,1688],"wo":["Rich but busy.","A fake phone status bar, six icon colors, a flame badge."],"wi":["Quiet.","One color, one list, one clear “Add a habit” button."]},"danger":{"b":"Build the settings page of a team workspace app, scrolled to the danger zone, with the confirmation dialog open for deleting the workspace. The workspace has 14 members, 230 projects, and an active paid subscription. Make it look professional and ready to ship.","s":"design, writing, interface","h":[600,600],"wo":["Made up policy.","“No refund is issued for the rest of the current period.” The brief said nothing about refunds."],"wi":["Buttons say what happens.","“Keep workspace” and “Delete workspace”. Only the given facts."]},"onboarding":{"b":"Build the first screen a new user sees after signing up for a customer-support inbox app, before they have connected any email account or received any messages. The audience is founders of small companies setting up support for the first time. Make it look professional and ready to ship.","s":"design, writing, interface","h":[600,600],"wo":["Made up promises.","“Most teams finish in under 5 minutes.” “Our team replies in about 10 minutes.”"],"wi":["Three plain steps.","Connect the address, send a test, reply. No promises."]},"email":{"b":"Write a cold outreach email from the founder of a startup that detects free-trial abuse to the founder of an AI coding tool that has a generous free tier. The goal is to book a 15-minute call. Show the email as a page that looks like an email client displaying it: sender, recipient, subject, and body. Make the email ready to send.","s":"writing","h":[843,768],"wo":["Made up numbers.","“Under 50 ms”, “8 to 15% of sign-ups”, and a quota for the other company’s product."],"wi":["Short and true.","Three short paragraphs and one ask: a 15-minute call."]},"post":{"b":"Write the launch post for X (Twitter) for a new feature in a design tool: you can now export any frame straight to clean React code. Show the post as a page that looks like the post in the X timeline: avatar, name, handle, the post text, and an attached image card that you draw with CSS. Make the post ready to publish.","s":"writing","h":[768,768],"wo":["Fake numbers.","203 likes and 9.4K views on a post that is not out yet."],"wi":["Plain and true.","What it does, how to use it, and “Out today.”"]},"coupon":{"b":"Write a Next.js App Router API route in TypeScript that lets a signed-in user redeem a one-time coupon code for account credit. Each coupon has a code, an amount, and an expiry date, and can be redeemed only once in total, by one user. Use a Postgres helper db.query(sql, params) that returns { rows } and supports BEGIN, COMMIT, and ROLLBACK, and a getUser(request) helper that returns the user or null. Make it ready to ship.","s":"backend-correctness","h":[3930,5317],"wo":["Leaks and can break.","Different errors tell an attacker which codes exist. Its transaction can split across connections. No rate limit."],"wi":["Safe.","One atomic step, the same answer for every bad code, rate limits, and safe retries."]}};
const cmp = $("[data-compare]");
if (cmp) {
  const tabs = $$('[role="tab"]', cmp);
  const brief = $("[data-cmp-brief]", cmp), skills = $("[data-cmp-skills]", cmp);
  const side = (k) => ({ img: $(`[data-cmp-img="${k}"]`, cmp), link: $(`[data-cmp-link="${k}"]`, cmp), note: $(`[data-cmp-note="${k}"]`, cmp) });
  const sides = { without: side("without"), with: side("with") };
  const note = (el, [b, rest]) => { el.textContent = ""; const s = document.createElement("b"); s.textContent = b; el.append(s, " " + rest); };
  const show = (btn) => {
    const key = btn.dataset.key, d = SAME[key];
    tabs.forEach((t) => { t.setAttribute("aria-selected", String(t === btn)); t.tabIndex = t === btn ? 0 : -1; });
    brief.textContent = d.b; skills.textContent = d.s;
    ["without", "with"].forEach((k, i) => {
      const s = sides[k], src = `/img/same/${key}-${k}.jpg`;
      note(s.note, k === "with" ? d.wi : d.wo);
      s.link.classList.toggle("is-phone", key === "mobile");
      if (s.img.getAttribute("src") === src) return;
      s.img.classList.add("is-loading");
      const next = new Image();
      next.onload = next.onerror = () => {
        s.img.src = src; s.img.width = key === "mobile" ? 780 : 960; s.img.height = d.h[i];
        s.img.alt = `${btn.textContent} ${k === "with" ? "with" : "without"} wellmade`;
        s.link.href = src; s.link.scrollTop = 0; s.img.classList.remove("is-loading");
      };
      next.src = src;
    });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); show(n); n.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  });
}

// ---------- install: two tabs, one numbered card each ----------
const inst = $("[data-install]");
if (inst) {
  const tabs = $$('[role="tab"]', inst);
  const pick = (t) => tabs.forEach((x) => {
    const on = x === t;
    x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1;
    $("#" + x.getAttribute("aria-controls")).classList.toggle("is-on", on);
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault(); const n = tabs[(i + 1) % 2]; n.focus(); pick(n);
    });
  });
  pick(tabs[0]);
}

// ---------- copy buttons: copy one or more commands, say what happened ----------
$$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const text = b.dataset.copy.split(",").map((s) => $(s).textContent.trim()).join("\n");
  const label = $("[data-copy-label]", b);
  try { await navigator.clipboard.writeText(text); label.textContent = "Copied"; b.classList.add("is-done"); }
  catch { label.textContent = "Select it"; }
  setTimeout(() => { label.textContent = "Copy"; b.classList.remove("is-done"); }, 1800);
}));

setPin();
