# Motion snippets

Small, framework-free code for the three motions a landing page needs. Each one respects reduced motion and leaves the page readable when the script does not run. Port them to your framework if you use one; the logic stays the same.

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
  <button type="button" data-copy="#install" aria-label="Copy the install command">Copy</button></div>
```

```js
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const text = document.querySelector(b.dataset.copy).textContent.trim();
  try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
  catch { b.textContent = "Press Ctrl+C"; }   // clipboard can be blocked; say what to do
  setTimeout(() => (b.textContent = "Copy"), 1600);
}));
```

## Checks

- Scroll down 300px: the bar hides. Scroll up 20px: it returns. At the top it always shows.
- Turn on reduced motion in the OS: every item is visible at load with no movement.
- Disable JavaScript: every item is visible.
- Tab through the page: the bar comes back when a link in it takes focus.
