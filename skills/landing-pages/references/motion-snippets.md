# Motion snippets

Small, framework-free code fragments for the motions and scroll moments a landing page uses. Each one respects reduced motion and leaves the page readable when the script does not run. They are fragments: section 5 shows the one `frame()` and `layout()` that the later sections plug into. Port them to your framework if you use one; the logic stays the same.

The CSS uses the tokens from `design-systems/references/starter-tokens.css`, plus three you define for the page: `--faint` (a lighter muted text), `--ghost` (unlit words, near the background), and `--gutter` (the page's side padding).

## 1. Navbar that hides on scroll down and returns on scroll up

```html
<header class="nav" data-nav>...</header>
```

```css
.nav {
  position: fixed; inset: 0 0 auto 0; z-index: 50;
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid transparent;
  transition: transform 320ms var(--ease), border-color 200ms;
}
.nav.is-scrolled { border-bottom-color: var(--line); }
.nav.is-hidden { transform: translateY(-100%); }
html { scroll-padding-top: 80px; } /* anchors land below the bar */
@media (prefers-reduced-motion: reduce) { .nav { transition: none; } }
```

```js
const nav = document.querySelector("[data-nav]");
let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY;
  nav.classList.toggle("is-scrolled", y > 8);
  // hide only after a real move down, and never near the top
  if (y > lastY + 6 && y > 120) nav.classList.add("is-hidden");
  else if (y < lastY - 6 || y < 120) nav.classList.remove("is-hidden");
  lastY = y;
}, { passive: true });
// keep the bar visible while it holds keyboard focus
nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
```

## 2. Reveal on scroll, one item at a time

Mark each item with `data-reveal`. Items in one group get a stagger from their order.

```css
.js [data-reveal] { opacity: 0; transform: translateY(12px); }
.js [data-reveal].is-in {
  opacity: 1; transform: none;
  transition: opacity 600ms var(--ease), transform 600ms var(--ease);
  transition-delay: calc(var(--i, 0) * 70ms);
}
@media (prefers-reduced-motion: reduce) {
  .js [data-reveal] { opacity: 1; transform: none; transition: none; }
}
```

Never put `data-reveal` on the hero headline or the hero image. An element at opacity 0 does not count as painted, so Largest Contentful Paint waits for the reveal. Add the `js` class from an inline script in `<head>`, so content does not show and then hide.

Where the browser supports it, CSS can drive the same reveal from the scroll with no script. Scroll-driven animations are Baseline since Firefox 159 (2026). Keep the script version as the fallback:

```css
@keyframes rise { from { opacity: 0; transform: translateY(12px); } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    [data-reveal-css] { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 70%; }
  }
}
```

```js
// the hidden state exists only when this script runs, so no-JS visitors see everything
document.documentElement.classList.add("js");
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("is-in");
    io.unobserve(e.target); // reveal once
  }
}, { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll("[data-reveal-group]").forEach((g) =>
  g.querySelectorAll("[data-reveal]").forEach((el, i) => el.style.setProperty("--i", i)));
document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
```

## 3. Hover reveal

Hover adds detail; it never hides the only way to do something.

```css
.card .more { opacity: 0; transform: translateY(4px); transition: opacity 240ms var(--ease), transform 240ms var(--ease); }
.card:hover .more, .card:focus-within .more { opacity: 1; transform: none; }
@media (hover: none) { .card .more { opacity: 1; transform: none; } } /* touch: always shown */
```

## 4. Copy button for a command

```html
<div class="cmd"><code id="install">/plugin marketplace add owner/repo</code>
  <button type="button" data-copy="#install">Copy<span class="sr-only"> the install command</span></button>
  <span class="sr-only" aria-live="polite" data-copy-status></span></div>
```

```css
/* visually hidden, still read by screen readers */
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
```

```js
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const code = document.querySelector(b.dataset.copy);
  const status = b.parentElement.querySelector("[data-copy-status]");
  let msg = "Copied";
  try { await navigator.clipboard.writeText(code.textContent.trim()); }
  catch { getSelection().selectAllChildren(code); msg = "Press Cmd+C or Ctrl+C"; } // clipboard can be blocked: select it and say what to do
  b.firstChild.textContent = msg; status.textContent = msg;
  setTimeout(() => (b.firstChild.textContent = "Copy"), 1600);
}));
```

## 5. One scroll loop, and when to pin

Every scroll moment below reads the scroll in one `requestAnimationFrame` loop. Pins switch on only on wide screens without reduced motion. The `pin` class on `<html>` turns the pinned CSS on, so phones and reduced motion get the plain layout.

```js
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 1024px)");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let pinned = false, ticking = false;
const setPin = () => { pinned = !reduce && wide.matches; root.classList.toggle("pin", pinned); layout(); };
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
function layout() { /* measure once: each section's layout() code from 6 to 11 goes here */ frame(); }
function frame() { ticking = false; /* each section's frame() code from 6 to 11 goes here */ }
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", () => requestAnimationFrame(layout));
wide.addEventListener("change", setPin);
document.fonts?.addEventListener("loadingdone", layout);
setPin();
// progress of a pinned section: 0 when its top reaches the top of the screen, 1 when its end does
const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
```

## 6. Pinned scrub: the film grows to fill the screen

```html
<section class="stage" data-stage>
  <div class="stage-sticky">
    <div class="stage-set">
      <a class="stage-film" href="/media/film.mp4" data-play="/media/film.mp4"><!-- video --></a>
      <!-- two .stage-reel links, .l and .r -->
    </div>
  </div>
</section>
```

```css
.pin .stage { height: 210svh; }
.pin .stage-sticky { position: sticky; top: 0; height: 100svh; display: grid; place-items: center; overflow: hidden; }
.pin .stage-set { width: var(--w0); transform: translateY(calc((1 - var(--p)) * var(--lift, 0px))); }
.pin .stage-film { transform: scale(var(--s, 1)); }
.pin .stage-reel.l { transform: translateX(calc(var(--p) * -34vw)) rotate(calc(-4deg - var(--p) * 8deg)); opacity: calc(1 - var(--p) * 1.6); }
```

```js
// layout(): start size, end scale, and a lift so the film peeks into the first screen
const w0 = Math.min(innerWidth * 0.56, 900), h0 = w0 * 9 / 16;
stage.style.setProperty("--w0", w0 + "px");
s1 = Math.min(innerWidth * 0.94 / w0, innerHeight * 0.86 / h0);
stage.style.setProperty("--lift", -Math.max(0, (innerHeight - h0) / 2 - 40) + "px");
// frame()
const e = 1 - Math.pow(1 - progress(stage), 2);   // ease out
stage.style.setProperty("--p", e);
stage.style.setProperty("--s", 1 + e * (s1 - 1));
```

## 7. Sideways rail: vertical scroll moves the work

On wide screens the section is as tall as the rail is wide, and a sticky child holds the rail while it slides. On phones the same markup is a native swipe rail with snap.

```css
.rail-view { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.rail { display: flex; gap: 24px; width: max-content; list-style: none; padding: 0 var(--gutter); }
.rail li { scroll-snap-align: center; flex: none; }
.pin .rail-view { overflow: visible; scroll-snap-type: none; }
.pin .rail-sticky { position: sticky; top: 0; height: 100svh; overflow: hidden; display: flex; flex-direction: column; justify-content: center; }
.pin .rail { transform: translate3d(calc(var(--rx, 0) * -1px), 0, 0); }
```

```js
// layout()
railMax = Math.max(0, track.scrollWidth - innerWidth);
railSec.style.height = pinned ? (railMax + innerHeight) + "px" : "";
// frame()
const p = pinned ? progress(railSec) : view.scrollLeft / (view.scrollWidth - view.clientWidth || 1);
if (pinned) track.style.setProperty("--rx", p * railMax);
count.textContent = String(Math.round(p * (track.children.length - 1)) + 1).padStart(2, "0");
```

## 8. Word fill (pinned: the scroll-stopper)

On wide screens the section is 230svh tall and its text is sticky in the middle, so the page stops while the scroll fills the words. On phones the words fill as the paragraph passes. With reduced motion every word is ink at once.

```css
.pin .statement { height: 230svh; padding: 0; }
.pin .statement-sticky { position: sticky; top: 0; height: 100svh; display: flex; align-items: center; }
```

```js
// split the text nodes into <span class="w"> words once
// frame(): starts when the paragraph enters, ends when its last line passes the middle
const r = para.getBoundingClientRect(), vh = innerHeight;
let p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.35 + r.height));
if (pinned) p = clamp(progress(statement) / 0.85);   // pinned: the last 15% of the pin holds the full sentence
const lit = Math.round(p * words.length);
words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
```

```css
.js .say .w { color: var(--ghost); transition: color 260ms var(--ease); }
.js .say .w.is-lit { color: var(--ink); }
```

## 9. Video tiles: loop on screen, play on click

```html
<a class="wi" href="/media/film.mp4" data-play="/media/film.mp4" data-title="Film title" data-sound="1" aria-label="Play Film title">
  <video muted loop playsinline preload="none" poster="/media/poster-film.jpg" data-src="/media/loop-film.mp4" width="960" height="540"></video>
</a>
<dialog class="player" data-player>
  <div class="pl-bar"><b data-pl-title></b><span data-pl-note></span><button type="button" data-pl-close>Close</button></div>
  <video controls playsinline data-pl-video></video>
</dialog>
```

```js
const vids = [...document.querySelectorAll("video[data-src]")];
let paused = reduce;   // the "Pause motion" button below sets this too
if (!reduce) {
  const vio = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!paused) v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.25 });
  vids.forEach((v) => vio.observe(v));
}
let opener = null;
document.querySelectorAll("[data-play]").forEach((a) => a.addEventListener("click", (e) => {
  if (!player.showModal) return;            // no <dialog>: the link opens the file
  e.preventDefault(); opener = a;
  title.textContent = a.dataset.title; note.textContent = a.dataset.sound ? "" : "Picture only";
  pv.src = a.dataset.play; vids.forEach((v) => v.pause());
  player.showModal(); pv.play().catch(() => {});
}));
player.addEventListener("click", (e) => { if (e.target === player) player.close(); });
player.addEventListener("close", () => { pv.pause(); pv.removeAttribute("src"); pv.load(); opener?.focus(); });
```

Loops longer than 5 seconds next to other content need a way to stop them (WCAG 2.2.2, Level A). The OS reduced-motion setting does not count. Add one "Pause motion" button that stops every loop on the page:

```html
<button type="button" class="motion-toggle" aria-pressed="false" data-motion-toggle>Pause motion</button>
```

```js
const mt = document.querySelector("[data-motion-toggle]");
const applyMotion = () => {
  mt.setAttribute("aria-pressed", String(paused));
  mt.textContent = paused ? "Play motion" : "Pause motion";
  const onScreen = (v) => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  vids.forEach((v) => (paused ? v.pause() : v.src && onScreen(v) && v.play().catch(() => {})));
};
mt.addEventListener("click", () => { paused = !paused; applyMotion(); });
```

Make the loops and posters with ffmpeg. Pick the start time and the poster time by looking at a contact sheet:

```bash
ffmpeg -nostdin -ss 15 -t 7 -i film.mp4 -an -vf "scale=960:540:flags=lanczos,format=yuv420p" \
  -c:v libx264 -crf 27 -preset slow -r 30 -g 60 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart loop-film.mp4
ffmpeg -nostdin -ss 18 -i film.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 poster-film.jpg
```

If the source is a Remotion render (`yuvj420p`, full range), add `scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,` at the start of the filter.

## 10. A component that steps through its states

The panel cycles loading, empty, error, and done while it is on screen. A click on a state stops the cycle. A 2 px bar under the tabs shows the time to the next state.

```js
const DUR = 2200; let idx = 0, auto = !reduce, t0 = 0, raf = 0, visible = false;
const tick = (now) => {
  if (!auto || !visible) { raf = 0; return; }
  t0 ||= now; const k = (now - t0) / DUR;
  panel.style.setProperty("--st", Math.min(1, k));
  if (k >= 1) { t0 = now; show((idx + 1) % tabs.length); }
  raf = requestAnimationFrame(tick);
};
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && auto && !raf) { t0 = 0; raf = requestAnimationFrame(tick); } },
  { threshold: 0.4 }).observe(panel);
tabs.forEach((t, i) => t.addEventListener("click", () => { auto = false; show(i); }));
```

## 11. Footer wordmark: fit the width, rise in

This example is this repo's own wordmark. Use your brand's name and its own hero detail.

```html
<div class="foot-mark" aria-hidden="true"><span class="fm" data-wordmark>well<span class="fm-made">made<span class="sel"><i></i><i></i><i></i><i></i></span></span></span></div>
```

```css
.foot-mark { overflow: hidden; line-height: 0.86; white-space: nowrap; text-align: center; }
.fm { display: inline-block; font-weight: 500; letter-spacing: -0.06em; color: var(--ink);
  font-size: 21vw; transform: translateY(calc((1 - var(--fp, 1)) * 55%)); }
.fm-made { position: relative; color: var(--accent); }
/* the hero's selection box, sized in em so it scales with the word */
.fm .sel { position: absolute; inset: 0.04em -0.03em 0.03em 0; border: max(1.5px, 0.008em) solid var(--accent); }
.fm .sel i { position: absolute; width: 0.06em; height: 0.06em; background: var(--bg); border: inherit; }
```

```js
// layout(), and again on document.fonts "loadingdone": measure at 100px, then scale to the container
word.style.fontSize = "100px";
word.style.fontSize = 100 * containerWidth * 0.985 / word.getBoundingClientRect().width + "px";
// frame()
const r = footer.getBoundingClientRect();
if (!reduce) footer.style.setProperty("--fp", clamp((innerHeight - r.top) / Math.min(r.height, innerHeight * 0.9)));
```

## 12. Command boxes that wrap

```css
.cmd code { font-family: var(--font-mono); white-space: pre-wrap; overflow-wrap: anywhere; padding-left: 1.3em; text-indent: -1.3em; }
.cmd code::before { content: "> "; color: var(--faint); }
```

## Checks

- Scroll down 300px: the bar hides. Scroll up 20px: it returns. At the top it always shows.
- Turn on reduced motion in the OS: every item is visible at load with no movement.
- Disable JavaScript: every item is visible.
- Tab through the page: the bar comes back when a link in it takes focus.
- Step through the page one screen at a time at 1440 and 390 px. Something must happen on each screen.
- At 320 px, `document.documentElement.scrollWidth` equals the window width (WCAG 1.4.10 reflow).
- "Pause motion" stops every loop, and the loops stay stopped while you scroll.
- Only the videos on screen play. Opening the player pauses them. Esc closes it and focus returns to the tile.
- With reduced motion, nothing is pinned and every section shows its final state.
- With the script removed, the rail scrolls by swipe, the films open as files, and every word is ink.
