---
name: interface-engineering
description: Build UI in code that is correct, responsive, accessible, and fast, not just pretty in a screenshot. Load when implementing components or pages in React, Next.js, Vue, Svelte, or plain HTML/CSS, when wiring up state, forms, or data loading in a UI, or when a UI works on the happy path but breaks on real data, small screens, or slow networks. Pairs with the design-systems skill, which owns the visual decisions.
---

# Interface engineering

A screenshot is not a shipped interface. Real UI handles empty data, errors, slow networks, small screens, keyboards, and screen readers. This skill is the engineering that makes a good-looking page actually hold up. Use it with `design-systems`, which owns how it looks.

## Always build every state

A component is not done until all of its states exist. The most common defect in AI-built UI is a happy-path-only component.

- **Loading:** show a skeleton or a spinner with layout reserved, so content does not jump. Avoid layout shift.
- **Empty:** a real empty state with one clear next action, not a blank box.
- **Error:** a human message and a retry, never a raw stack trace or a silent failure.
- **Partial / long content:** truncate, wrap, or scroll on purpose. Test with one word and with a paragraph.
- **Success / done:** confirm the action visibly.

For every list, form, and fetch, ask: what does this look like with zero items, one item, a thousand items, and a failed request?

## Responsive, mobile first

- Design and build for the small screen first, then add breakpoints up. Retrofitting desktop down is how things break.
- Test real widths: 360, 390, 768, 1024, 1440. Use the device toolbar.
- Touch targets at least 44px. Do not rely on hover for anything essential; hover does not exist on touch.
- Watch for overflow: long strings, long labels, and wide tables are the usual culprits. Use `min-width: 0`, `overflow-wrap`, and horizontal scroll containers where needed.

## Accessibility is not optional

- Use semantic HTML first: `button` for actions, `a` for navigation, real `label` for inputs, one `h1` then ordered headings.
- Everything usable by mouse must be usable by keyboard. Test Tab, Shift+Tab, Enter, Space, Escape. Keep a visible focus ring.
- Provide `alt` text for meaningful images and `aria-label` for icon-only buttons.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Check color contrast meets WCAG AA. Do not convey meaning by color alone.
- Manage focus on route change and when opening or closing dialogs.

## Forms

- Label every field. Associate the label with the input.
- Validate on submit and on blur, not on every keystroke. Show errors next to the field, in words.
- Keep the submit button disabled only with a reason the user can see. Show a pending state during submit; prevent double submit.
- Preserve input on error. Never clear a form the user just filled.
- Use the right input types and `autocomplete` so mobile keyboards and password managers work.

## Data and state

- Keep server state (fetched data) separate from UI state (open, selected, hovered). Do not stuff everything into one store.
- Handle the four fetch states explicitly: idle, loading, success, error. Cache and revalidate rather than refetch on every mount.
- Debounce expensive inputs (search, resize). Cancel stale requests.
- Make state the source of truth and render from it. Avoid reading and writing the DOM directly in a framework.
- Derive, do not duplicate. Compute values from state instead of storing copies that drift.

## Performance

- Ship less JavaScript. Prefer server rendering or static where the framework allows. Lazy-load below-the-fold and heavy components.
- Images: correct dimensions, modern formats, `loading="lazy"`, and a width and height to reserve space. Do not ship a 4000px hero image.
- Fonts: preconnect, subset if possible, and set `font-display: swap`. Do not block render on fonts.
- Measure Core Web Vitals: LCP, CLS, INP. A beautiful page that shifts and janks is not done.
- Avoid unnecessary re-renders: stable keys, memoization only where measured, no new object or function identities passed as props in hot paths.

## Component discipline

- One component, one responsibility. Split when it grows past what you can read at a glance.
- Props in, events out. Keep components reusable by not hard-coding data or copy inside them.
- Co-locate styles with the component. Reuse the design tokens; never paste a hex or a pixel literal that belongs in the system.
- Name by role (`InvoiceRow`), not by look (`BlueBox`).

## Framework notes

- When a framework is involved, read its current docs before writing. APIs change. Do not rely on remembered patterns for routing, data fetching, caching, or rendering mode.
- Prefer the framework's native data and routing primitives over bolting on a second system.
- Keep the default server runtime unless there is a proven reason to change it.

## Before you call a UI done

- [ ] All states exist: loading, empty, error, success, long content.
- [ ] Works at 360px and at 1440px with no overflow or shift.
- [ ] Fully keyboard operable, visible focus, labels present, AA contrast.
- [ ] Forms keep input on error and block double submit.
- [ ] No console errors or warnings. No layout shift on load.
- [ ] You ran it and clicked through it, you did not just look at a render.
