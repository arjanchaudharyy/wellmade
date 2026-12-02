// wellmade site: navbar, reveals, selection box, comparisons, copy buttons. No dependencies.
document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Navbar: hides on scroll down, returns on scroll up, always shown near the top.
const nav = document.querySelector("[data-nav]");
let lastY = scrollY;
const onScroll = () => {
  const y = scrollY;
  nav.classList.toggle("is-scrolled", y > 8);
  if (y > lastY + 6 && y > 120) nav.classList.add("is-hidden");
  else if (y < lastY - 6 || y < 120) nav.classList.remove("is-hidden");
  lastY = y;
};
addEventListener("scroll", onScroll, { passive: true });
nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
onScroll();

// Reveal on scroll, one item at a time, once.
document.querySelectorAll("[data-reveal-group]").forEach((g) =>
  g.querySelectorAll("[data-reveal]").forEach((el, i) => el.style.setProperty("--i", i)));
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  }
}, { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

// The selection box settles on "made" once the font is ready.
const sel = document.querySelector("[data-sel]");
if (sel) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() =>
  setTimeout(() => sel.classList.add("is-on"), reduce ? 0 : 350));

// Comparisons: one tab list, one image.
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
const cmp = document.querySelector("[data-compare]");
if (cmp) {
  const tabs = [...cmp.querySelectorAll('[role="tab"]')];
  const img = cmp.querySelector("[data-shot]");
  const link = cmp.querySelector("[data-shot-link]");
  const cap = cmp.querySelector("[data-shot-cap]");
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

// Copy buttons: copy one or more commands, say what happened.
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const text = b.dataset.copy.split(",").map((s) => document.querySelector(s).textContent.trim()).join("\n");
  const label = b.querySelector("[data-copy-label]");
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = "Copied"; b.classList.add("is-done");
  } catch {
    label.textContent = "Select it";
  }
  setTimeout(() => { label.textContent = "Copy"; b.classList.remove("is-done"); }, 1800);
}));

// Only one film plays at a time.
const vids = [...document.querySelectorAll("video")];
vids.forEach((v) => v.addEventListener("play", () => vids.forEach((o) => o !== v && o.pause())));
