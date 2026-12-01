---
name: design-systems
description: Define and apply a real design system so an interface looks intentional, not templated. Load before designing or restyling any UI, choosing fonts or colors, building a landing page, dashboard, or marketing site, or when a draft looks generic, "AI-made", or "vibe-coded". Covers type scale, color, spacing, shape, texture, motion, and the taste rules that separate crafted work from defaults.
---

# Design systems

Most AI-built UI fails the same way: it looks like a default template. The cause is not a missing feature. It is the absence of a system. A crafted interface is a small set of decisions applied consistently. This skill is how you make those decisions and hold them.

Work from a system, never from vibes. Before you place a single element, fix the six tokens below. Then every screen reuses them. Consistency reads as quality.

## The anti-template test

Before you show any UI, it must pass all of these. If it fails one, it will read as generated.

- [ ] One typeface family (two at most), with a real scale, not browser defaults.
- [ ] One accent color, used sparingly, on a neutral base. Not a rainbow, not a full-bleed gradient.
- [ ] A spacing scale applied consistently. No random 13px here, 17px there.
- [ ] Marks and icons that feel drawn for this product, not a stock set dropped in.
- [ ] Deliberate density. Either generous and calm, or tight and dense, never accidental.
- [ ] No stock gradient hero, no center-everything-with-a-pill-button layout.

If it looks like the default of the framework you used, you have not designed anything yet.

## 1. Type

Type carries most of the perceived quality. Get it right first.

- Choose one sans for the interface. Add one mono for labels, data, code, and eyebrows. That is two families, the maximum. A display serif is allowed only as a single accent for a hero, never for body text.
- Build a scale, do not pick sizes ad hoc. A simple modular scale works: 12, 14, 16, 20, 26, 34, 48, 64. Use a named step, not a free number.
- Set line height by role: tight for display (1.0 to 1.1), comfortable for body (1.5 to 1.6).
- Control tracking: slightly negative on large display, slightly positive and uppercase on small mono labels.
- Limit weights to two or three (for example 400, 500, 600). More weights look noisy.
- Body text must be readable: at least 15px, real contrast, never gray text over a busy texture.

Good default families that read as crafted and are free: Geist, Inter, and system stacks for sans; Geist Mono, JetBrains Mono, IBM Plex Mono for mono; Instrument Serif or Fraunces for a serif accent.

## 2. Color

- Start neutral. A near-white or near-black base plus a full gray ramp is 80 percent of the UI.
- Add one accent for action and emphasis. One. A second accent only if the product truly needs a semantic split.
- Add semantic colors for success, warning, and danger, muted not neon.
- Define each color as a token, not a hex literal scattered in components.
- Ensure text and interactive elements meet WCAG AA contrast (4.5:1 for body, 3:1 for large text and UI).
- Avoid: multi-stop gradients as the default surface, pure `#000` on pure `#fff` for long text, and color used only for decoration.

## 3. Spacing and layout

- Use one spacing scale, ideally a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Every margin and pad is a step on it.
- Constrain content width. Long measure (65 to 90 characters) for prose; a max container (for example 1080 to 1280px) for marketing.
- Align to a grid. Let elements breathe, but do not leave large accidental empty gaps. Empty space must feel chosen.
- Keep elements off the hard edge. Give the layout consistent gutters.

## 4. Shape and surface

- Pick a corner radius philosophy and hold it: either consistently sharp, or one consistent small radius. Do not mix sharp, pill, and large-round on one screen.
- Prefer thin, crisp 1px borders over heavy drop shadows for structure. Use shadow for true elevation only (menus, modals), not on every card.
- Backdrop blur on a sticky header reads modern and costs little.

## 5. Texture and marks

- Flat is fine. If you add texture, make it quiet: fine grain, a subtle dither, a faint noise layer over a color block adds richness the way print does. Avoid loud dot grids and cursor-following particle fields; they are the tell of a template.
- A soft radial glow behind a hero element or inside a dark card can add depth. Keep it faint and single-colored. This is not the rainbow gradient fill that marks slop; it is one quiet light source.
- The one-accent rule has one exception: a semantic second color for outcomes (green for success or "paid", red for danger) is fine, because it carries meaning, not decoration. Use it only where it means something.
- Icons should come from one coherent set, sized and weighted to match the type. Custom SVG marks beat a generic icon library dropped in unchanged.
- Never use AI-generated photos of people. They read as fake and cheapen the page.

## 6. Motion

- Motion should clarify, not perform. Animate to show state change and hierarchy.
- Common tasteful patterns: elements reveal on scroll one at a time; a header hides on scroll down and returns on scroll up; hover reveals detail; content fades and rises a few pixels on mount.
- Keep durations short (150 to 300ms) and easing natural (ease-out for enters). Respect `prefers-reduced-motion`.
- Avoid stroboscopic, bouncing, or constant ambient motion. It distracts and ages badly.

## Using references without copying

- Study references for rhythm, density, and restraint, not to clone a layout. A 1:1 copy is obvious and reads as theft or laziness.
- If a tool like a UI reference library is available, use it to gather patterns, then translate them into your own system.
- When asked to "make it like site X", match the feel (its spacing discipline, its type confidence), not its exact sections.

## Deliverables

- Capture the system as tokens (CSS variables or a theme file), not as repeated literals. See `references/starter-tokens.css`.
- Write the six decisions down in one short file so the next screen stays consistent.
- When you hand UI back, state the system you used in two lines so a reviewer can check it.

## Anti-patterns to reject on sight

Stock gradient hero. More than two font families. Random spacing. A stock icon set as the identity. AI photos of people. Dot-grid or particle backgrounds. A different look on every page. Decorative color with no meaning. Gray text no one can read.
