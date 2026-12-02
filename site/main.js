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
    const r = fill.getBoundingClientRect();
    // starts when the paragraph enters, ends when its last line passes the middle of the screen
    const p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.5 + r.height));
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
if (!reduce) {
  const vio = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.preload = "auto"; }
        v.play().catch(() => {});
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
  if (!reduce) vids.forEach((v) => { const r = v.getBoundingClientRect(); if (v.src && r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {}); });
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

// ---------- comparisons: one tab list, one image ----------
const SHOTS = {
  email: [1149, "Without: eight paragraphs, an invented case study, and fake stats. With: four short lines, one ask, one link."],
  gpu: [696, "Without: invented social proof and a glow button. With: an honest trust signal, and a card that shows the real promise."],
  pricing: [948, "Without: adds a free trial and a Most popular badge that were not in the brief. With: only the facts given."],
  signup: [749, "Without: an invented testimonial. With: a clear error with two ways out."],
  dashboard: [752, "Both close. The default clips a chart tooltip. wellmade adds a plain-language summary."],
  notfound: [696, "Without: good, with a Did you mean link, but it claims All systems operational. With: calm, with search and a report link."],
  mobile: [1194, "Without: rich, with a fake status bar and a gradient card. With: one font, one accent, a plain next step."],
  features: [1169, "Without: invents product stats in a footer. With: the same four features, no invented numbers."],
  danger: [748, "A near tie. Without invents a refund policy. With: the buttons name the outcome."],
  onboarding: [748, "Both strong. Without invents a named support person. With invents a trial banner."],
  post: [857, "A near tie."],
  coupon: [2739, "A split decision. wellmade makes the redeem atomic and idempotent. The default resists code enumeration, and wellmade does not."],
};
const cmp = $("[data-compare]");
if (cmp) {
  const tabs = $$('[role="tab"]', cmp);
  const img = $("[data-shot]", cmp), link = $("[data-shot-link]", cmp), cap = $("[data-shot-cap]", cmp);
  const show = (btn) => {
    const key = btn.dataset.key, [h, text] = SHOTS[key], src = `/img/compare/${key}.jpg`;
    tabs.forEach((t) => { t.setAttribute("aria-selected", String(t === btn)); t.tabIndex = t === btn ? 0 : -1; });
    if (img.getAttribute("src") === src) return;
    img.classList.add("is-loading");
    const next = new Image();
    next.onload = next.onerror = () => {
      img.src = src; img.height = h; img.alt = `${btn.textContent}. ${text}`;
      link.href = src; cap.textContent = text; link.scrollTop = 0;
      img.classList.remove("is-loading");
    };
    next.src = src;
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); show(n);
    });
  });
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
