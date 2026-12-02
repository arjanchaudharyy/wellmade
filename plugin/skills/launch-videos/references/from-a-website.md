# From a website link to a launch film

The user gives one URL. You make a 20 to 25 second motion launch film in that site's brand: its color, its font, its logo, and its own words. The result looks like the short example ([`motion-graphics-short-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/motion-graphics-short-example.mp4)), but in a different brand.

The starter project is in [`templates/launch-videos`](https://github.com/arjanchaudharyy/wellmade/tree/main/templates/launch-videos) in the wellmade repository. Its README has the exact commands. This page explains the decisions behind each step, so the film fits the brand and does not come out as a template.

## 1. Read the site (brand)

Open the site in a real browser (Playwright) and read the computed styles. Do not guess from a screenshot.

**Color.** You need four values:
- **Background:** the page's `body` background. It is almost always white or near-white. If the site is dark, the film is dark.
- **Ink:** the color of the main heading text.
- **Accent:** the background of the primary button. If there is none, use the most-used link color. Ignore grays and pure black or white. The accent fills the slates, so it must be the brand color, not a passing highlight.
- **On-accent:** the text color on top of the accent. Pick white or ink, whichever has the higher contrast (at least 4.5:1).

Examples: an orange product gets orange slates with white text. A yellow product gets yellow slates with black text. A black-and-white brand uses ink as the accent and white text.

**Font.** Read the computed `font-family` of the h1 and of the body. Use the h1 family for everything. If it is a Google Font, load it by name. If it is a custom or paid font, use the nearest free match (a geometric sans for a geometric sans), or Helvetica Neue. Never add a second family for labels, and never use monospace for labels.

**Font license.** The extractor can download the site's own font files so the film matches exactly. That is fine for the site owner. Anyone else must check the font license before publishing, or use the free match.

**Logo.** Take the inline SVG in the header, or the header `<img>`, or the site icon. Prefer SVG. Check it on both the accent and the background: if the logo is a single color that disappears on the accent, draw it in the on-accent color there.

**Words.** Collect, as raw text: the site name, the domain, the title, the meta description, the h1, the h2s, the button labels, and the feature headings. These are the only words the film may use.

## 2. Write the film (copy and scenes)

**Copy comes only from the site.** Pick lines from the collected words. You may cut words and split a line in two. You may not invent a claim, a number, a customer, a price, or a feature. If the site says "Free forever", the film may say it. If it does not, the film may not. This is the same rule as `writing-that-ships`: never invent product facts.

**Pick five or six scenes.** Each scene is one board on the canvas.

| Scene | Use it for | Source on the site |
| --- | --- | --- |
| Hook | The problem, in one line, split in two, with one key word in the accent | The h1 if it names a problem, or an h2 that does |
| List | Several rows that become one point (many accounts, many tools, many steps) | A feature list or a "how it works" section |
| Slate | The logo plus the promise, on the accent color. **The music drops here.** | The tagline or the h1 |
| Scale or steps | A marker moving across three to five labeled steps | Plans, stages, statuses, a workflow |
| Verdicts | Two or three rows, each with a pass or fail chip | Before and after, allowed and blocked, a comparison |
| Statement | One short promise | A strong h2 |
| End | Logo, domain, the primary button label, one small reassurance line, a cursor click | The header button and the line under it |

Hook, slate, and end are required. Choose the others by what the site actually says. Do not force a scene the site has no words for.

**Timing.** At most about four words per second on screen. A board holds at least 0.6 s after its last element lands. Total length is 20 to 25 s.

## 3. Music and the beat

- Use an original track: make one with the ElevenLabs music API (`templates/launch-videos/tools/gen_music.py`), or use one the team has a license for. Never use a commercial recording.
- Measure the track once: the beat period, the drop, the first hit, and the final hit (`templates/launch-videos/tools/measure_track.py`). The detector is a first guess: on test tracks it was one beat off, or picked an early hit instead of the drop. Check the drop and the final hit by ear, and pass `--drop` and `--end` to override.
- The drop lands as the camera arrives on the slate (about 5 to 6 s). Every other arrival lands on a half bar. The final hit lands on the cursor click.
- To make the film fit, join the track once, bar to bar, under a camera move.

## 4. Sound

Use the sound map in `style-motion-graphics.md`. In the template, every effect is synthesized in code, so the film has no third-party audio. `tools/gen_sfx.py` can make richer versions with the ElevenLabs sound-generation API. Tune the pops to the track's key.

## 5. Render, then audit

- Export at 1920x1080, 30 fps, H.264 with bt709 tags, AAC 48 kHz, at -14 LUFS with a true peak below -1 dBTP.
- Make a contact sheet with one frame every 0.5 s. Look at full-resolution stills of every board.
- Check that the colors match the site side by side, that the font rendered (not a fallback), that no text overlaps or is cut off, and that the smallest text is at least 40 px tall.
- Run `quality-checklist.md`.
- Give the team the film and say what came from where: which words came from which part of the site, and which font replaced a paid one.

## What goes wrong

- **The accent is a gray or a link blue that is not the brand.** Check the primary button first. If the site has no clear accent, ask the user.
- **The font is a paid custom font.** The browser shows it, but Remotion cannot load it. Use the nearest free match and say so.
- **The site blocks bots.** The extractor stops with a message on a bot-check page. Ask the user for the brand values or a saved copy of the page.
- **The logo is a raster image with a white box.** Use the SVG or the site icon, or place the logo on the background board only.
- **The site has marketing words but no problem line.** Lead with the strongest h2 instead. Do not write a new problem.
- **Dark sites.** Swap background and ink. The slates stay on the accent.
