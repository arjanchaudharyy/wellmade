---
name: interface-engineering
description: Build UI in code that is correct, responsive, accessible, and fast, not just pretty in a screenshot. Load when implementing components or pages in React, Next.js, Vue, Svelte, or plain HTML/CSS, when wiring up state, forms, dialogs, or data loading in a UI, or when a UI works on the happy path but breaks on real data, small screens, keyboards, or slow networks. Pairs with the design-systems skill, which owns the visual decisions.
---

# Interface engineering

A screenshot is not a shipped interface. Real UI handles empty data, errors, slow networks, small screens, keyboards, and screen readers. This skill is the engineering that makes a good-looking page actually hold up. Use it with `design-systems`, which owns how it looks.

## Always build every state

A component is not done until all of its states exist. The most common defect in AI-built UI is a happy-path-only component.

- **Loading:** show a skeleton or a spinner with layout reserved, so content does not jump. Avoid layout shift.
- **Empty:** a real empty state with one clear next action, not a blank box.
- **Error:** a human message and a retry, never a raw stack trace or a silent failure.
- **Partial / long content:** truncate, wrap, or scroll on purpose. Test with one word and with a paragraph, and with a string 40 percent longer for translations.
- **Success / done:** confirm the action visibly, and announce it to screen readers with `role="status"` (or `aria-live="polite"`). Errors and toasts that appear without focus need the same (WCAG 4.1.3).

For every list, form, and fetch, ask: what does this look like with zero items, one item, a thousand items, and a failed request?

## Responsive, mobile first

- Design and build for the small screen first, then add breakpoints up. Retrofitting desktop down is how things break.
- Test real widths: 320, 390, 768, 1024, 1440. WCAG reflow (1.4.10, AA) is tested at 320 CSS px: no sideways scroll there.
- Pointer targets are at least 24 by 24 CSS px, or spaced 24 px apart (WCAG 2.5.8, AA). On touch-first screens, aim for 44 by 44 (WCAG 2.5.5 and Apple's guideline). Inline text links are exempt.
- Do not rely on hover for anything essential; hover does not exist on touch.
- Watch for overflow: long strings, long labels, and wide tables are the usual culprits. Use `min-width: 0`, `overflow-wrap`, and horizontal scroll containers where needed.

## Accessibility is not optional

- Use semantic HTML first: `button` for actions, `a` for navigation, real `label` for inputs, one `h1` then ordered headings. Native elements bring keyboard and screen-reader support for free; a `div` with a click handler brings neither.
- Everything usable by mouse must be usable by keyboard. Test Tab, Shift+Tab, Enter, Space, Escape. Keep a visible focus ring.
- Provide `alt` text for meaningful images, `alt=""` for decorative ones, and an accessible name for icon-only buttons.
- Follow `prefers-reduced-motion`. If the product has a dark theme, follow `prefers-color-scheme` and set `color-scheme`. Do not add a dark theme nobody asked for.
- Contrast: text 4.5:1, large text 3:1 (WCAG 1.4.3). Icons, input borders, and the focus ring 3:1 (1.4.11). Do not convey meaning by color alone.
- **Dialogs:** prefer the native `<dialog>` with `showModal()`, which traps focus and closes on Escape. If you build one yourself: move focus inside on open, keep Tab inside, close on Escape, make the page behind `inert`, and return focus to the trigger on close.
- **Route changes** in a single-page app: move focus to the new page's `h1` or main region, and update the document title.

## Forms

- Label every field. Associate the label with the input. A placeholder is not a label.
- Validate on submit. On blur, validate only a field the user typed in; never flag an empty field the user only tabbed past. Once a field shows an error, re-check it on each input, so the error clears as soon as the value is fixed.
- On submit with errors, move focus to an error summary or to the first invalid field. Show each error next to its field, in words. Link it with `aria-describedby` and set `aria-invalid="true"`.
- Keep the submit button enabled until the request starts, because a disabled button gives no reason and has poor contrast. Then show a pending state and ignore repeat clicks.
- Preserve input on error. Never clear a form the user just filled. Never block paste.
- Use the right input types and `autocomplete` values so mobile keyboards and password managers work.
- Sign-in and password-reset errors must not say whether an account exists. For sign-up, follow the risk rule in `backend-correctness`: an "email already in use" error is the product owner's choice, and the form needs a rate limit. Wording is in `writing-that-ships`.

## Data and state

- Keep server state (fetched data) separate from UI state (open, selected, hovered). Do not stuff everything into one store.
- Handle the four fetch states explicitly: idle, loading, success, error. Cache and revalidate rather than refetch on every mount.
- Start independent requests in parallel. Do not `await` them one after another; a waterfall of three requests triples the wait.
- Debounce expensive inputs (search, resize). Cancel stale requests, so an old response cannot overwrite a new one.
- Put filters, tabs, sort, and pagination in the URL, so Back, reload, and shared links work.
- Format dates, numbers, and currency with `Intl` in the user's locale. Never hand-build "$1,000" or "MM/DD". Render the same string on server and client, or hydration fails.
- Make state the source of truth and render from it. Avoid reading and writing the DOM directly in a framework.
- Derive, do not duplicate. Compute values from state instead of storing copies that drift.
- An optimistic update must roll back and say so when the request fails.

## Performance

- Ship less JavaScript. Prefer server rendering or static where the framework allows. Lazy-load below-the-fold and heavy components.
- Images: give every `img` a `width` and `height`. Serve modern formats at the largest displayed size times 2. Use `loading="lazy"` only for images below the first screen. Give the Largest Contentful Paint image `fetchpriority="high"` and never lazy-load it.
- Never hide the LCP element (the hero headline or image) behind an entrance animation. An element at opacity 0 does not count, so LCP waits for the animation.
- Fonts: preconnect to the font file host with `crossorigin`, subset if possible. Use `font-display: swap` with a metric-matched fallback (`size-adjust`), or `optional`. Plain `swap` shifts the layout when the font arrives.
- Meet the Core Web Vitals at the 75th percentile: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less. Check them in Lighthouse or the browser's performance panel on a throttled mobile profile.
- Avoid unnecessary re-renders: stable keys, memoization only where measured, no new object or function identities passed as props in hot paths.

## Component discipline

- One component, one responsibility. Split it when it does two jobs, or when one file passes about 200 lines.
- Props in, events out. Keep components reusable by not hard-coding data or copy inside them.
- Co-locate styles with the component. Reuse the design tokens; never paste a hex or a pixel literal that belongs in the system.
- Name by role (`InvoiceRow`), not by look (`BlueBox`).

## Framework notes

- When a framework is involved, read its current docs before writing. APIs change. Do not rely on remembered patterns for routing, data fetching, caching, or rendering mode.
- Prefer the framework's native data and routing primitives over bolting on a second system.
- Keep the default server runtime unless there is a proven reason to change it.

## Before you call a UI done

- [ ] All states exist: loading, empty, error, success, long content. Success and errors are announced.
- [ ] Works at 320px and at 1440px with no sideways scroll or layout shift.
- [ ] Fully keyboard operable, visible focus, labels present. Text 4.5:1, UI parts 3:1.
- [ ] Dialogs trap focus, close on Escape, and return focus to the trigger.
- [ ] Forms keep input on error, focus the first error on submit, and block double submit.
- [ ] The hero image is not lazy-loaded and not hidden behind an animation.
- [ ] No console errors or warnings.
- [ ] You ran it and clicked through it, you did not just look at a render.
