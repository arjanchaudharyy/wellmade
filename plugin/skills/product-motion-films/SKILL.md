---
name: product-motion-films
description: 'Plan, build, score, and audit a 15 to 40 s product launch film in the cursor-led motion-design style: the real product UI driven by big cursors with name tags, scrambled type that settles letter by letter, a slot-reel menu wheel, dashed stickers that slam in, a prompt box that types, a progress chip, a marquee select with a flash reveal, a burst of result cards, multiplayer drags, and a final click. Load when someone asks for a motion-design launch video, a SaaS or app promo, a product teaser with cursors, a UI animation video, scrambled or glitch text, multiplayer cursors in a video, or "make a video like this" about a fast motion-design product film. Covers the shot grammar, stepped cadence, the UI item kinds on the shared Remotion engine, sound, and an audit. A narrated film, an archive film, or a film from a website link belongs to launch-videos. A voice-led film with every spoken word typeset on its time belongs to kinetic-type-films.'
---

# Product motion films

This is the launch film where the product does the talking. A big cursor picks a tool, types a prompt, drags a card, and clicks publish. Type scrambles in and settles. Labels slam in. There is no voice. Music keeps the pace, and every cut lands on an action.

Most AI-made product videos fail in the same ways:
- The product appears as a fake mockup, or not at all.
- Everything glides at 30 fps with the same ease, so it looks like a template.
- Text fades in. Nothing happens on screen that a person did.
- Every cut is forced onto a beat, or there is no rhythm at all.

This skill is the method that avoids that. It comes from a frame-by-frame teardown of one reference, a 38 s launch film for an AI canvas app made by an independent motion studio. That film is the studio's work. Use its numbers, not its art. See `references/teardown.md`.

## When to use this style

Use it for:
- A software product with a visible UI: an app, an editor, a dashboard, a canvas, an AI tool.
- A launch post on X or LinkedIn, a product page hero, or a changelog video.
- 15 to 40 s, with no narration.

Do not use it for these. Use `launch-videos` instead:
- A narrated film or a manifesto (the archive cinematic or editorial manifesto style).
- An archive-footage film.
- A film made fast from one website link.
- A filmed founder video.

Use `collage-reels` for a 9:16 talking reel. Use `kinetic-type-films` when a voice leads and every word types on in time.

## The shot grammar

The reference has 17 sections in 38 s, one new idea every 2.2 s. A shorter film keeps the order and drops sections.

| Beat | What it does | Kinds |
| --- | --- | --- |
| 1. Intro word | "introducing" scrambles in and out. | `scramble` |
| 2. Name | The logo and the name scramble in. | `layer`, `scramble` |
| 3. Card cut-in | A real screenshot cuts in at 58% width, drifts to 73% with an ease-in, then hard cuts to full bleed. | `screen` with `keys` and `keyEase: "in"` |
| 4. Hero | The full-bleed hero, a slow camera push, and one sticker slam. | `screen`, `chip`, scene `camera` |
| 5. Pick | A menu wheel spins and lands on one tool. A cursor clicks it. | `wheel`, `cursor` |
| 6. Do | A marquee selects, a prompt types, a cursor clicks send, a progress chip counts, a flash reveals the result. | `marquee`, `prompt`, `progress`, `flash`, `screen` with `swap` |
| 7. Results | The outputs burst out as cards. | `scramble`, `burst` |
| 8. Together | Two or more cursors with name tags drag cards. | `cursor` with `carry` |
| 9. Ship | A cursor clicks the final button. A full-frame flash in the accent colour. | `prompt` or `button`, `cursor`, `flash` |
| 10. End | The logo and the name scramble in and hold. A URL under it. | `layer`, `scramble` |

## The method, in order

1. **Collect real material.** Take screenshots of the real product at 1920x1080 or larger. Use real outputs, real names, real numbers. A fake UI breaks the whole film.
2. **Write one sentence per beat.** Say what the cursor does in each beat. If a beat has no action, cut it.
3. **Set the brand.** One font, the brand colours, and the corner shape. Put them in `colors`, `fonts`, and `fontFiles`. The brand wins over the reference.
4. **Write `reel.json`.** Start from `templates/collage-reels/examples/product-motion.reel.json` in `collage-reels`. Set `size: [1920, 1080]` and `look.step: 2`. See `references/kinds.md` for every UI kind.
5. **Plan and render.** Run `tools/plan.py`, render, and look at a contact sheet. Fix positions from the sheet, not from guesses. See `references/build.md`.
6. **Make the sound.** Generate or license a track. Generate a UI palette (click, key, tick, pop, whoosh). Trim each take to its first transient. Then mix.
7. **Audit.** Check the cadence, the layout, the claims, and the loudness. See the checklist below.

## Look rules

- **The brand wins.** The reference uses a pale grey-green field and six glyph colours. Your film uses your brand. In the wellmade example that is white, ink, one blue `#2A3FFF`, sharp corners, and Funnel Sans.
- **One font.** Two weights at most.
- **No gradients, no glow.** Colour comes from the product images and the accent.
- **Real UI only.** Screenshots, posters, real outputs. Never draw a fake product.
- **Big cursors.** About 100 px tall at 1080p. The cursor is a character. A white halo and a dark outline keep it readable on any image. Tags have a thin white edge.
- **One idea per section.** A section has one action and at most one sticker.
- **True claims only.** Every number and label on a sticker must be true for the product today.

## Motion rules

- **Step the UI.** `look.step: 2` holds every picture for 2 frames at 30 fps, camera included. That is 15 pictures a second, the measured rate of the reference.
- **Smooth the hero.** Set `step: 0` on the card cut-in and the hero push. The contrast between stepped UI and a smooth push is part of the look.
- **Hard cuts.** Use `in: "cut"`. No whips and no dissolves. The scramble is the transition for type.
- **Scramble, do not fade.** Letters settle left to right in about 0.6 s for one word. A word leaves by scrambling out.
- **Slam, then settle.** A chip starts at 3x scale and -12 degrees and settles at -3 degrees in 0.5 s.
- **Slow, fast, soft.** A wheel starts slow, spins fast, and lands with a long ease.
- **A dwell before a click.** The cursor stops for 0.2 s, then clicks. A click that happens mid-move reads as a miss.
- **Speed up into a cut.** The card drift uses an ease-in, so the hard cut feels earned.

## Sound

- **Music carries the pace.** Pick or generate a track with a clear pulse, about 120 to 130 bpm.
- **Cut on the action, not the beat.** In the reference, only 8 of 17 section changes land within 50 ms of a beat. The rest land on a click or a slam.
- **One sound per action.** A click on every click, a key sound while typing (at most one every 70 ms), a tick as each wheel row passes, a pop for a sticker, a whoosh for a burst, a hit on a reveal.
- **Watch the end.** Generated music often stops dead before the end card. Land the final click on the stop and ring it out with `mix.py --ring`.
- **Loudness:** -14 LUFS integrated, -1 dBTP. The reference peaks at 0.0 dBFS. Do not copy that.

## Rights

- **The reference is someone else's work.** Never copy its frames, its product, its words, or its exact layout. Never feed it to a model. Keep only numbers and structure.
- **Use your own product.** Every screenshot in the film must be of a product you own or have permission to show.
- **License the music.** A generated track from your own account is fine. A trending sound is cleared only on its platform.

## References in this skill

- `references/teardown.md`: the measured shot list, cadence, scramble, card, wheel, sticker, cursor, and sound numbers.
- `references/kinds.md`: every field of the ten UI kinds.
- `references/build.md`: the tested build of the 22 s wellmade example, with commands, fixes, and the audit.

## Before you ship

- [ ] Every screenshot is the real product. Every claim on a sticker is true today.
- [ ] Each section has one action, and a cursor or a scramble drives it.
- [ ] UI scenes change only on even frames (`step: 2`). The hero push is smooth.
- [ ] Cursors are big, readable on every background, and dwell before each click.
- [ ] No text overlaps another text or runs off the frame. Checked on a contact sheet.
- [ ] Each click, key, wheel tick, slam, and reveal has a sound. The end card is not silent.
- [ ] -14 LUFS integrated, true peak at or below -1 dBTP.
- [ ] No frame, word, or asset of the reference is in the project.
