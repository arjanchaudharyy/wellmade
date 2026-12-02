---
name: landing-pages
description: Build a landing page or marketing site that looks made, not generated. Load when someone asks for a landing page, a homepage, a product or launch page, a waitlist page, a site for an open-source project, a hero section, or "a website for X", or when a page looks like a template, feels long and empty, or reads as AI-made. Covers page structure and section order, the hero, section rhythm, scroll moments, copy density, the navbar, motion, video and portfolio sections, real product visuals, icons, OG image and meta, performance, responsive checks, the footer, and how to use references without copying. Pairs with design-systems (the visual system), interface-engineering (correct UI code), and writing-that-ships (the words).
---

# Landing pages

A landing page has one job: a stranger arrives, understands what this is in five seconds, believes it, and takes one action. Most AI-built landing pages fail the same way. They follow the same template: a gradient hero, a pill badge, three feature cards with stock icons, a fake logo wall, invented testimonials, and a pricing table nobody asked for. Every section looks like every other site, so nothing is remembered.

This skill is the method for a page that is short, true, and specific to its product. Use `design-systems` for the tokens, `interface-engineering` for the code, and `writing-that-ships` for every word.

## Before you design: the page brief

Write these five lines first. If you cannot fill one, ask, or the page will fill it with something invented.

```
Product:     what it is, in plain words, in one sentence
Visitor:     who arrives, and from where (a launch post, search, a friend's link)
One claim:   the single thing the visitor must believe
One action:  the one thing to do next (install, sign up, book, download)
Proof:       the real things that back the claim (product UI, a demo, real numbers, real users)
```

The proof list is the content budget. A section exists only if it shows a real item from that list. If the product has no customers yet, the page has no logo wall. If there are no numbers, there is no stats row.

## Structure and section order

A good default for a product or tool. Cut any section the brief cannot fill.

| Order | Section | Its job |
| --- | --- | --- |
| 1 | Navbar | Name, three to five links, one action |
| 2 | Hero | The claim, one line under it, the action, and the product |
| 3 | Proof | The product working: a demo, a before and after, the real UI |
| 4 | How it works | Three steps or the core features, each shown, not only told |
| 5 | Detail | The list (features, integrations, skills), dense and scannable |
| 6 | Second proof | A different kind of proof: video, a real example, a case |
| 7 | Action again | The same action as the hero, with the install or sign-up inline |
| 8 | Footer | The name, license, who made it, and a few links |

- Five to seven sections is enough for most products. A serious page is short.
- Do not add a section because templates have one. FAQ, pricing, testimonials, and stats appear only when they are real and needed.
- Put the strongest proof directly under the hero. Most visitors never scroll past the second screen.

## The hero

- **One claim.** A headline of five to ten words that says what the visitor gets. Not the product category, not a slogan. "Your first $100 of GPU time is on us" beats "The future of compute".
- **One line under it.** Who it is for and how it works, in 15 to 25 words. No second paragraph.
- **One action.** One primary button that names its outcome ("Install the skills", "Claim $100 in credits"). One quiet secondary link at most.
- **The product, visible and moving.** Real output must be on the first screen: a muted looping video, a real demo, or a real screenshot. If the product makes things (films, pages, images), show the things it made. Let the top of the work peek above the fold, so the first scroll pays off at once. A checklist card, a code excerpt, or an abstract panel is not the product, unless the product is code (a CLI or a library). Then show a real command and its real output.
- **Proof that is true.** If you show a trust signal, it must be a fact from the brief ("MIT licensed", "No card needed"). Never invent a user count, a star rating, a logo, or a quote.
- Avoid the template hero: a pill badge above a centered gradient headline, two buttons, and a blurred blob behind. Also avoid the developer-tool template: a headline on the left and a code or checklist card on the right, with nothing moving.
- Make the headline big enough to own the screen: the design system's display step (about 56 to 120 px), left-aligned. Shorten the claim until it fits in two lines at the container width. Put the one line under it and the action in a row below, not in a narrow column.
- Show the hero at once. No reveal or fade on the hero headline or hero media: Largest Contentful Paint waits for an element at opacity 0.

## Rhythm: change the visual every couple of scrolls

A page feels designed when each screen looks different from the last, inside one system.

- Alternate the kind of content: text and image side by side, then a full-width image, then a dense list, then a colored band, then a quiet action.
- Alternate the surface: the base, then a light surface tint, then one full-bleed accent band at most. Never more than one accent band per page.
- Alternate the density: a calm section, then a dense one.
- Hold the system while you vary: the same type scale, the same spacing steps, the same corner and border rules, the same container width.
- No big empty gaps. Section padding comes from the spacing scale (for example 96px desktop, 64px mobile), not from an extra empty screen.

## Scroll moments: plan them, do not sprinkle them

On a full marketing site, a visitor who scrolls should get a reward for each scroll. Plan one moment for each screen, and write the list down before you build. Make one moment the strongest and keep the rest quiet. A one-screen or two-screen page needs no scroll moments: a fade-and-rise on every section is the generic default and reads as generated.

| Moment | What happens | Good for |
| --- | --- | --- |
| Pinned scrub | The section holds while the scroll drives one change: a film grows to fill the screen, pieces move apart | The hero's product, once per page |
| Sideways rail | Vertical scroll moves a row of work sideways, with a counter (01 / 07) | A portfolio, a gallery, a timeline |
| Pinned word fill | The page stops. The statement holds in the middle of the screen and goes from pale to ink, word by word, as the visitor scrolls. The page moves on only when the sentence is full | One sentence that carries the argument: the scroll-stopper |
| Live state | A component steps through its states while on screen (loading, empty, error, done) | A system or UI section |
| Build-up | Bars, swatches, or items grow in, one at a time | Tokens, numbers, lists |
| Wordmark rise | The footer wordmark rises into place | The end of the page |
| Reveal | Items fade in and rise 8 to 16 px, staggered | A list or grid where order matters. Not every heading and paragraph |

Rules:
- Pin three sections at most. A pin must change something on every step of its scroll, or it reads as a broken page. Hold the finished state for the last 10 to 15% of the pin, so the visitor sees it complete before the page moves on.
- A pin that stops the page (a "scroll-stopper") is the strongest moment on the page. Use it for the one sentence or the one piece of work the visitor must not skip.
- Pin only on wide screens (1024 px and up) with no reduced-motion setting. On phones, a rail is a native swipe rail with scroll snap, and a scrub section is a plain stack.
- Never take over the wheel or slow the scroll. The scroll position drives the effect, never the other way.
- Animate `transform` and `opacity` only. Read layout once per frame in one `requestAnimationFrame` loop.
- Where the browser supports it, drive a reveal or a scrub with CSS scroll-driven animations (`animation-timeline: view()` or `scroll()`, inside `@supports`). They are Baseline since Firefox 159 (2026). Keep the script loop for pins that need measured sizes, and as the fallback.
- Size pinned sections with `svh`, so mobile browser bars do not make them jump.
- Every moment must still read with no JavaScript and with reduced motion: the content shows in its final state.

Code fragments for each moment, and the one loop they plug into, are in `references/motion-snippets.md`.

## Showing video and work

When the product makes videos, animation, or visuals, the page is a portfolio. Show the work, not text about the work. Read `references/video-and-work.md` before you build a video grid, a rail, or a player. The rules that always apply:

- Tiles play a short muted loop only while on screen. The hero video's poster is the Largest Contentful Paint: preload it with `<link rel="preload" as="image" fetchpriority="high">`, so it never waits for a lazy loader.
- A loop longer than 5 seconds next to other content needs a visible "Pause motion" control (WCAG 2.2.2, Level A). The OS reduced-motion setting does not count.
- Label tests honestly. Mark placeholder art, engine tests, and audio no person has listened to.

## Copy density

- Each section gets a heading of three to eight words and at most two short lines under it. Let the visual carry the rest.
- Write for a reader who skims. Use short, common words and one idea per sentence. "We gave the same 12 tasks to the same model twice" beats "a controlled comparison across twelve briefs".
- Cut every sentence that would fit on a competitor's page.
- Buttons name the outcome. Links say where they go.
- No hype adjectives, no em dashes, no "unlock", "supercharge", "seamless", or "revolutionary". Run every line through `writing-that-ships`.
- Never invent product facts: no numbers, customers, reviews, prices, or features the brief did not give you.

## Proof that convinces: same task, with and without

A before-and-after is the strongest proof for a tool that changes output. Build it so a skimmer gets it in one look.

- **Run it fairly.** The same task, the same model, the same constraints, run twice. Change only one thing. Edit nothing. Publish every prompt and output.
- **Lead with one true count.** For example "made something up: 9 of 11 without, 0 of 11 with". Count it by reading every output yourself. If the count is not flattering, show it anyway or do not show a count.
- **Show the prompt as text** above the two results, so the reader judges the same thing you did.
- **Two framed columns, labeled.** "Without" and "With", each a scrollable frame of the real render, each with one short verdict under it: a bold two-word judgment, then the specific thing, quoted. Stack the columns on a phone.
- **One row of tabs** for the tasks, with short names. Never a separate page per task.
- **Say where it is a tie.** A near tie reported honestly makes the wins believable.

## Install: steps, not a code dump

- Number the steps. One command per step, each with its own copy button. The last step shows what to ask for next, with two or three real example requests.
- If there are two ways to install, use two tabs. Without JavaScript, show both, each with its own title.

## The navbar

- A floating bar, inset from the edges and the top, with a translucent background and a backdrop blur. It gets a thin border once the page scrolls.
- The current section's link is marked (a 2 px accent underline), and a 2 px accent line along the bar's bottom edge shows how far down the page the visitor is.
- It hides when the visitor scrolls down and returns when they scroll up. It is always visible at the very top.
- The name or mark on the left, three to five links, one action on the right. The action can repeat the hero action.
- It is identical on every page of the site: same height, same links, same order.
- On a phone, keep the name and the action visible. Fold the links into a menu button that opens a sheet with large tap targets (aim for 44 px). The sheet closes when a link is tapped.
- Links jump to sections with `scroll-margin-top` so the heading is not hidden under the bar.

Code for the hide-on-scroll navbar and the reveal is in `references/motion-snippets.md`.

## Motion

Motion shows order and state, and it rewards the scroll. Plan it per screen with the table in "Scroll moments".

- **Reveal on scroll, one at a time.** Items in a list or grid fade in and rise 8 to 16px as they enter the viewport, staggered by 60 to 90ms. Reveal each item once, not on every scroll. Never the hero.
- **Hover reveals detail.** A card shows its second line, an arrow moves 2 to 4px, a border takes the accent. Nothing essential hides behind hover, because touch screens have no hover.
- **Timing.** 150 to 250ms for UI state changes (`--dur-ui`), 500 to 700ms for a scroll reveal (`--dur-reveal`), ease-out for entering. Slow and smooth beats fast and bouncy.
- **One signature detail, used on purpose.** For example a selection box that settles on the key word of the headline. Use it in the hero, and repeat it only where it means the same thing (for example as the hover state of a work tile).
- **Reduced motion.** Under `prefers-reduced-motion: reduce`, show everything at once with no movement.
- **Content without JavaScript.** Items hidden for a reveal must still show if the script fails. Add the hidden state from the script, not from the CSS alone.

Avoid: parallax on every section, more than three pinned sections, cursor-following effects, particle fields, wheel hijacking or scroll smoothing libraries that fight native scroll, and text that types itself letter by letter.

## Real product over mockups

- Show the real product: real screenshots, a real terminal command, a real recording, a real output. Crop it tight so the important part reads at phone size.
- A real screenshot in a thin 1px frame beats a fake browser chrome with three colored dots.
- Blur or replace private data. Do not invent rows of fake data that look real.
- Video: short, muted, looping, with `playsinline`, a poster image, and under about 1 MB for anything that autoplays. Open the full version in a player. See "Showing video and work".
- Never use AI-generated photos of people.

## Icons and marks

- Draw icons as inline SVG for this product: one stroke width (1.5 or 2px at 24px), one corner style, sized to the text beside them.
- Do not use a stock icon set as the look of the page. A stock icon dropped in unchanged reads as a template.
- Use an icon only when it helps the eye find something. A list of words often needs no icons.
- Make the favicon from the same mark, as an SVG.

## OG image and meta

Every page needs these, or links shared on X, Slack, and iMessage look broken.

- `<title>`: the product name and the claim, under 60 characters.
- `<meta name="description">`: one sentence, under 160 characters.
- Open Graph and Twitter tags: `og:title`, `og:description`, `og:image`, `og:url`, `twitter:card` set to `summary_large_image`.
- The OG image is 1200x630 PNG with an absolute URL. Make it from HTML with the page's own type and colors, and render it with a headless browser. Keep text large: it is seen at about 500px wide.
- A canonical URL, `lang` on `<html>`, and a theme color.

## Performance

- **LCP.** The hero must render fast: Largest Contentful Paint within 2.5 s at the 75th percentile. Do not lazy-load the hero image. Give it `fetchpriority="high"`. Keep it under about 200 KB. Do not hide it behind a reveal.
- **CLS.** Every image and video has `width` and `height` (or `aspect-ratio`), so nothing jumps.
- **Fonts.** One or two families, as the design system sets, and two or three weights. Use a free family the page may embed (Google Fonts is the safe default). On a brand page, avoid a system stack: Helvetica Neue looks different on each device. If the product's films or brand use a free font, use the same one on the page.
- **Font loading.** `preconnect` to the font file host with `crossorigin` (for Google Fonts, `fonts.gstatic.com`), or self-host WOFF2 files. Use `display=swap` with a fallback `@font-face` that sets `size-adjust`, so the swap does not shift the layout. Or use `display=optional`.
- **Images.** Resize to the largest size shown at 2x, compress (AVIF or WebP, or quality-80 JPEG), serve sizes through `srcset` and `sizes`, and lazy-load only what is below the first screen.
- **JavaScript.** A landing page needs very little. A static page with a few small scripts is often the right answer. Do not ship a framework only for a scroll effect.

## Responsive

- Build for 390px first, then widen.
- Check 320, 390, 768, 1024, and 1440. Nothing overflows sideways at 320 (WCAG 1.4.10 reflow is tested at 320 CSS px).
- The hero claim reads in two to four lines on a phone. Shorten it if it needs more.
- Side-by-side sections stack on a phone, with the visual under the text.
- Tap targets aim for 44 by 44px. Never go under 24 by 24px (WCAG 2.5.8, Level AA).
- Long commands wrap inside their box with a hanging indent (`white-space: pre-wrap; overflow-wrap: anywhere; padding-left: 1.3em; text-indent: -1.3em`). Never show a horizontal scrollbar inside a command box, and never let it widen the page.

## The footer

The footer is the last screen. Give it the same care as the hero.

- **Keep it brief: two layers.** The name as a wordmark across the full width, then one thin row with the license, who made it, and three or four links ("GitHub", "Contribute", "License", "Top").
- **Make the wordmark the brand's own.** Reuse one detail from the hero, for example the accent color on half the word, or the same selection box. Size its details in `em`, so they scale with the word.
- **The wordmark fits the width exactly.** Measure it once the font has loaded and set the font size so it spans the container. Give it a CSS fallback in `vw`. It can rise into place as the footer enters.
- **Responsive.** The base row wraps on a phone. Every link is about 44 px tall.
- Add link groups only when a site has many pages that people look for. A small product does not need a sitemap.
- No closing paragraph, newsletter box, social icon row, or dark slab unless the brief needs them.

## Using references without copying

- Look at real sites for patterns. If a UI reference library is available (for example the Mobbin MCP: `search_sections` for "developer tool hero section", "pricing section", "footer"), search per section type, not per site.
- Write down what you take from each reference in one line: "the install command in a box with a copy icon", "a selection box around the key word". Take two or three ideas in total.
- Never rebuild a reference's layout, sections, and copy one to one. Match the feel (density, restraint, rhythm), then build it in your own system.

## Anti-patterns to reject on sight

Gradient hero with a glow blob. Pill badge above a centered headline as the only idea. A hero with a code or checklist card and nothing moving. Native video controls on every tile in a grid. A poster frame caught mid-transition. A paragraph under every video. A horizontal scrollbar inside a command box. A footer with a paragraph and three link columns for a one-page product. A long page where nothing happens when you scroll. A fade-and-rise on every section. Three identical feature cards with stock icons. A logo wall, a star rating, a user count, or a testimonial that is not real. A stats row of invented numbers. A dark section, a gradient, or a second accent nobody asked for. Uppercase letter-spaced mono labels on every section. Dot grids and particles. A navbar that changes between pages. Big empty gaps. A hero with no product in it. A 4 MB hero image.

## Before you ship

- [ ] The page brief exists, and every section shows a real item from the proof list.
- [ ] The hero has one claim, one line, one action, and the real product.
- [ ] No invented number, customer, quote, logo, or feature anywhere.
- [ ] The visual changes every one or two screens, inside one system.
- [ ] The navbar is the same on every page and never covers focused content. If it hides on scroll down, it returns on scroll up.
- [ ] Reveals are one at a time, never on the hero, and everything shows under reduced motion and without JavaScript.
- [ ] Every loop longer than 5 s can be paused from the page.
- [ ] Title, description, OG image (1200x630), and favicon are set; a shared link previews correctly.
- [ ] No horizontal scroll at 320px; checked at 390, 768, and 1440.
- [ ] Hero image is not lazy-loaded; all media have dimensions; no layout shift.
- [ ] You served it locally, scrolled it top to bottom at phone and desktop width, clicked every link and button, and saw no console errors.
