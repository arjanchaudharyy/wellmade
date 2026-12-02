---
name: design-systems
description: Define and apply a real design system so an interface looks intentional, not templated. Load before designing or restyling any UI, choosing fonts or colors, building a landing page, dashboard, or marketing site, adding a dark theme, or when a draft looks generic, "AI-made", or "vibe-coded". Covers type scale, color and contrast, spacing, shape, interaction states, texture, motion, and the taste rules that separate crafted work from defaults.
---

# Design systems

Most AI-built UI fails the same way: it looks like a default template. The cause is not a missing feature. It is the absence of a system. A crafted interface is a small set of decisions applied consistently. This skill is how you make those decisions and hold them.

Work from a system, never from vibes. Before you place a single element, fix the decisions below. Then every screen reuses them. Consistency reads as quality.

**The brand wins.** If the product has brand guidelines, an existing design system, or a brief that names fonts or colors, use them. The rules below cover only the choices the brand leaves open.

Match the ambition to the scale. A small thing stays simple: one font, one accent, little motion, no decoration. A whole website can carry more: a second font family, more sections, richer motion. When the piece is small, strip it back. The biggest mistake on a small page is dressing it up.

## The anti-template test

Before you show any UI, it must pass all of these. If it fails one, it will read as generated.

- [ ] One typeface family (two at most), with a named scale, not browser defaults.
- [ ] One accent color by default, on a neutral base. More only if the brand defines them, each with a fixed role. Not a rainbow, not a full-bleed gradient.
- [ ] Every margin, padding, and gap is a step on the spacing scale. No 13px here, 17px there.
- [ ] All icons come from one set or one drawing, with one stroke width and one corner style. Not a stock set dropped in unchanged.
- [ ] One section gap from the scale, used on every section.
- [ ] No stock gradient hero, no center-everything-with-a-pill-button layout.

If it looks like the default of the framework you used, you have not designed anything yet.

## 1. Type

Type carries most of the perceived quality. Get it right first.

- Use at most two font families, and often one is enough. A single strong sans used with a confident scale looks cleaner and more intentional than a sans paired with a decorative second face.
- Be careful with monospace. Small uppercase letter-spaced mono eyebrows and labels have become a templated tell; used across a page they read as "vibe-coded". If you reach for mono at all, keep it to one tiny place (a code block, a data figure), not every label. When in doubt, set labels in your sans at a smaller size and a medium weight.
- A display serif is a valid second family for a hero, but it is the second family, not a third. Never run three faces.
- Build a type scale, do not pick sizes ad hoc: 12, 14, 16, 20, 26, 34, 48, 64, plus one fluid display step for a hero headline (`clamp(56px, 8vw, 120px)`). Use a named step, not a free number.
- Set line height by role: tight for display (1.0 to 1.1), comfortable for body (1.5 to 1.6).
- Control tracking: slightly negative on large display, zero on body and labels. Set labels in sentence case, not uppercase with wide tracking.
- Limit weights to two or three (for example 400, 500, 600). More weights look noisy.
- Body text is at least 15px and at least 4.5:1 against its background. Never gray text over a busy texture.

Pick the family for this product's subject and voice. Do not use the same default on every project, because the default family is the first thing that makes pages look alike. Free starting points: Geist, Inter, Funnel Sans, or a system stack (fine for app UI) for sans; Geist Mono, JetBrains Mono, IBM Plex Mono for mono; Instrument Serif or Fraunces for a serif accent.

## 2. Color

- Start neutral. A near-white or near-black base plus a full gray ramp is 80 percent of the UI.
- Add one accent for action and emphasis. A second accent only if the product truly needs a semantic split, or the brand defines one.
- Add semantic colors for success, warning, and danger, muted not neon.
- Define each color as a token, not a hex literal scattered in components.
- Meet WCAG AA: text 4.5:1, large text (24px, or 18.7px bold) 3:1 (1.4.3). Icons, input borders, and focus rings 3:1 against what is next to them (1.4.11).
- If you ship a dark theme, redefine every color token, the accent and the semantics included, and check each pair again. A blue that passes on white often fails on near-black. Set `color-scheme` so native controls follow.
- Avoid: multi-stop gradients as the default surface, pure `#000` on pure `#fff` for long text, and color used only for decoration.

## 3. Spacing and layout

- Use one spacing scale, ideally a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Every margin and pad is a step on it.
- Constrain content width. Set prose to 45 to 75 characters a line (`max-width: 65ch`), never past 80 (WCAG 1.4.8). Use a max container (for example 1080 to 1280px) for marketing.
- Align to a grid. No vertical gap is larger than the largest spacing step, unless a pinned scroll section needs the room.
- Keep elements off the hard edge. Give the layout consistent gutters.

## 4. Shape and surface

- Pick a corner radius philosophy and hold it: either consistently sharp, or one consistent small radius. Do not mix sharp, pill, and large-round on one screen.
- Prefer thin, crisp 1px borders over heavy drop shadows for structure. Use shadow for true elevation only (menus, modals), not on every card.
- Backdrop blur on a sticky header reads modern and costs little.

## 5. Interaction states

- Define focus, hover, active, and disabled as tokens, and use them in every component. A component that invents its own hover color breaks the system.
- Every interactive element has a visible focus ring, at least 2px and 3:1 against its background. Never remove the outline without a replacement.
- Hover, active, and focus are more visible than rest, never less.

## 6. Texture and marks

- Flat and clean beats decorated. When in doubt, remove the effect. Neat reads as premium.
- If you add texture, make it almost invisible: a fine grain you only notice up close. Avoid loud dot grids, cursor-following particle fields, and anything that draws the eye for no reason.
- Avoid glows. A visible glow blob reads as slop and rarely matches the rest of the page. If you ever use one, it must be so faint it is barely there and a single color, or skip it.
- The one-accent rule has one exception: a quiet semantic color for outcomes (green for success or "paid", red for danger) is fine, because it carries meaning, not decoration. Keep it muted, not neon, and use it only where it means something.
- Icons should come from one coherent set, sized and weighted to match the type. Custom SVG marks beat a generic icon library dropped in unchanged.
- Never use AI-generated photos of people. They read as fake and cheapen the page.

## 7. Motion

- Motion should clarify, not perform. Animate to show state change and hierarchy.
- Tasteful patterns: a list or grid reveals its items one at a time on scroll; a header hides on scroll down and returns on scroll up; hover reveals detail.
- Use entrance motion sparingly. A fade-and-rise on every section and a hover lift on every card is the generic default and reads as generated.
- Never put an entrance animation on the hero headline or hero image. An element at opacity 0 does not count as painted, so the page's Largest Contentful Paint waits for the animation.
- Durations: 150 to 250ms for UI state changes (`--dur-ui`), 500 to 700ms for a scroll reveal (`--dur-reveal`). Ease-out for enters. Respect `prefers-reduced-motion`.
- Avoid stroboscopic, bouncing, or constant ambient motion. It distracts and ages badly.

## Using references without copying

- Study references for rhythm, density, and restraint, not to clone a layout. A 1:1 copy is obvious and reads as theft or laziness.
- If a tool like a UI reference library is available, use it to gather patterns, then translate them into your own system.
- When asked to "make it like site X", match the feel (its spacing discipline, its type confidence), not its exact sections.

## Deliverables

- Capture the system as tokens (CSS variables or a theme file), not as repeated literals. Start from `templates/design-systems/starter-tokens.css` in the wellmade repository (https://github.com/arjanchaudharyy/wellmade/tree/main/templates/design-systems) and replace every value marked "placeholder".
- Write the decisions down in one short file so the next screen stays consistent.
- When you hand UI back, state the system you used in two lines so a reviewer can check it.

## Anti-patterns to reject on sight

Stock gradient hero. More than two font families. Random spacing. A stock icon set as the identity. AI photos of people. Dot-grid or particle backgrounds. A different look on every page. Decorative color with no meaning. Gray text no one can read. A dark theme that reuses the light theme's accent. A removed focus outline.
