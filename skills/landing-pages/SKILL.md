---
name: landing-pages
description: Build a landing page or marketing site that looks made, not generated. Load when someone asks for a landing page, a homepage, a product or launch page, a waitlist page, a site for an open-source project, a hero section, or "a website for X", or when a page looks like a template, feels long and empty, or reads as AI-made. Covers page structure and section order, the hero, section rhythm, copy density, the navbar, scroll and hover motion, real product visuals, icons, OG image and meta, performance, responsive checks, the footer, and how to use references without copying. Pairs with design-systems (the visual system), interface-engineering (correct UI code), and writing-that-ships (the words).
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
| 8 | Footer | Links, license or legal, who made it |

- Five to seven sections is enough for most products. A serious page is short.
- Do not add a section because templates have one. FAQ, pricing, testimonials, and stats appear only when they are real and needed.
- Put the strongest proof directly under the hero. Most visitors never scroll past the second screen.

## The hero

- **One claim.** A headline of five to ten words that says what the visitor gets. Not the product category, not a slogan. "Your first $100 of GPU time is on us" beats "The future of compute".
- **One line under it.** Who it is for and how it works, in 15 to 25 words. No second paragraph.
- **One action.** One primary button that names its outcome ("Install the skills", "Claim $100 in credits"). One quiet secondary link at most.
- **The product, visible.** A real screenshot, a real demo, a real command, or a short real video. The visitor must see the thing, not an abstract shape.
- **Proof that is true.** If you show a trust signal, it must be a fact from the brief ("MIT licensed", "No card needed"). Never invent a user count, a star rating, a logo, or a quote.
- Avoid the template hero: a pill badge above a centered gradient headline, two buttons, and a blurred blob behind.

## Rhythm: change the visual every couple of scrolls

A page feels designed when each screen looks different from the last, inside one system.

- Alternate the kind of content: text and image side by side, then a full-width image, then a dense list, then a colored band, then a quiet action.
- Alternate the surface: the base, then a light surface tint, then one full-bleed accent band at most. Never more than one accent band per page.
- Alternate the density: a calm section, then a dense one.
- Hold the system while you vary: the same type scale, the same spacing steps, the same corner and border rules, the same container width.
- No big empty gaps. Section padding comes from the spacing scale (for example 96px desktop, 64px mobile), not from an extra empty screen.

## Copy density

- Each section gets a heading of three to eight words and at most two short lines under it. Let the visual carry the rest.
- Cut every sentence that would fit on a competitor's page.
- Buttons name the outcome. Links say where they go.
- No hype adjectives, no em dashes, no "unlock", "supercharge", "seamless", or "revolutionary". Run every line through `writing-that-ships`.
- Never invent product facts: no numbers, customers, reviews, prices, or features the brief did not give you.

## The navbar

- Transparent at the top, with a backdrop blur and a thin bottom border once the page scrolls.
- It hides when the visitor scrolls down and returns when they scroll up. It is always visible at the very top.
- The name or mark on the left, three to five links, one action on the right. The action can repeat the hero action.
- It is identical on every page of the site: same height, same links, same order.
- On a phone, keep the name and the action visible. Fold the links into a menu only if there are more than three.
- Links jump to sections with `scroll-margin-top` so the heading is not hidden under the bar.

Code for the hide-on-scroll navbar and the reveal is in `references/motion-snippets.md`.

## Motion

Motion shows order and state. It never performs.

- **Reveal on scroll, one at a time.** Items fade in and rise 8 to 16px as they enter the viewport, staggered by 60 to 90ms. Reveal each item once, not on every scroll.
- **Hover reveals detail.** A card shows its second line, an arrow moves 2 to 4px, a border takes the accent. Nothing essential hides behind hover, because touch screens have no hover.
- **Timing.** 200 to 400ms for UI, 500 to 700ms for a reveal, ease-out for entering. Slow and smooth beats fast and bouncy.
- **One signature motion at most.** For example a selection box that settles on the key word of the headline. Use it once, in the hero.
- **Reduced motion.** Under `prefers-reduced-motion: reduce`, show everything at once with no movement.
- **Content without JavaScript.** Items hidden for a reveal must still show if the script fails. Add the hidden state from the script, not from the CSS alone.

Avoid: parallax on every section, cursor-following effects, particle fields, constant ambient loops, scroll-jacking, and text that types itself letter by letter.

## Real product over mockups

- Show the real product: real screenshots, a real terminal command, a real recording, a real output. Crop it tight so the important part reads at phone size.
- A real screenshot in a thin 1px frame beats a fake browser chrome with three colored dots.
- Blur or replace private data. Do not invent rows of fake data that look real.
- Video: short, muted, looping, with `playsinline`, a poster image, and under about 3 MB for anything that autoplays. Link to the full version.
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

- **LCP.** The hero must render fast. Do not lazy-load the hero image. Give it `fetchpriority="high"`. Keep it under about 200 KB.
- **CLS.** Every image and video has `width` and `height` (or `aspect-ratio`), so nothing jumps.
- **Fonts.** One family, two or three weights, `display=swap`, and `preconnect` to the font host.
- **Images.** Resize to the largest size shown at 2x, compress (WebP or quality-80 JPEG), and lazy-load everything below the fold.
- **JavaScript.** A landing page needs very little. A static page with a few small scripts is often the right answer. Do not ship a framework only for a scroll effect.

## Responsive

- Build for 390px first, then widen.
- Check 360, 390, 768, 1024, and 1440. Nothing overflows sideways at 360.
- The hero claim reads in two to four lines on a phone. Shorten it if it needs more.
- Side-by-side sections stack on a phone, with the visual under the text.
- Tap targets are at least 44px. Long commands scroll inside their box, they do not widen the page.

## The footer

- Short: the name, the main links, the license or legal line, and who made it.
- No newsletter box, social icon row, or sitemap unless the brief needs them.

## Using references without copying

- Look at real sites for patterns. If a UI reference library is available (for example the Mobbin MCP: `search_sections` for "developer tool hero section", "pricing section", "footer"), search per section type, not per site.
- Write down what you take from each reference in one line: "the install command in a box with a copy icon", "a selection box around the key word". Take two or three ideas in total.
- Never rebuild a reference's layout, sections, and copy one to one. Match the feel (density, restraint, rhythm), then build it in your own system.

## Anti-patterns to reject on sight

Gradient hero with a glow blob. Pill badge above a centered headline as the only idea. Three identical feature cards with stock icons. A logo wall, a star rating, a user count, or a testimonial that is not real. A stats row of invented numbers. A dark section, a gradient, or a second accent nobody asked for. Uppercase letter-spaced mono labels on every section. Dot grids and particles. A navbar that changes between pages. Big empty gaps. A hero with no product in it. A 4 MB hero image.

## Before you ship

- [ ] The page brief exists, and every section shows a real item from the proof list.
- [ ] The hero has one claim, one line, one action, and the real product.
- [ ] No invented number, customer, quote, logo, or feature anywhere.
- [ ] The visual changes every one or two screens, inside one system.
- [ ] Navbar: blur, hides on scroll down, returns on scroll up, same on every page.
- [ ] Reveals are one at a time, and everything shows under reduced motion and without JavaScript.
- [ ] Title, description, OG image (1200x630), and favicon are set; a shared link previews correctly.
- [ ] No horizontal scroll at 360px; checked at 390, 768, and 1440.
- [ ] Hero image is not lazy-loaded; all media have dimensions; no layout shift.
- [ ] You served it locally, scrolled it top to bottom at phone and desktop width, clicked every link and button, and saw no console errors.
