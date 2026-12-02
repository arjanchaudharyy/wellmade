---
name: kinetic-type-films
description: 'Plan, voice, build, score, and audit a 15 to 40 s voice-led kinetic typography film for a product: every spoken phrase is typeset on its own word, highlight bars type on with a scrambled leading edge, UI chips sit inside the sentence, and a pixel-block wipe moves between scenes. Load when someone asks for kinetic typography, text synced to a voice-over, an animated explainer where the narration is the picture, typed-on highlight bars, a pixel or block transition, or "make a video like this" about a narrated type-led launch film. Covers the script, the voice and its word times, the phrase markup, the pixel wipe, a quiet music bed, sound, and an audit. A music-led motion-graphics film with few words belongs to launch-videos. A fast cursor-led product film with no voice belongs to product-motion-films.'
---

# Kinetic type films

This is the launch film where the narration is the picture. The voice talks without a break. Each word appears on screen on its own spoken time, a frame or two before it is said. Key words sit in highlight bars that type on. Small UI chips sit inside the sentence. A grid of blocks wipes one scene into the next. The music is only a quiet bed.

Most AI-made narrated videos fail in the same ways:
- The text and the voice drift apart, or a whole line fades in at once.
- The screen holds still while the voice talks.
- Every line is the same size, in the same place, with the same fade.
- The music fights the voice.

This skill is the method that avoids that. It comes from a frame-by-frame teardown of one reference, a 22 s narrated launch film for an AI agent feature, made by an independent motion designer. That film is the designer's work. Use its numbers, not its art. See `references/teardown.md`.

## When to use this style

Use it for:
- A product with one clear claim that a voice can say in 40 to 60 words.
- A launch post, a feature announcement, or a product page video.
- 15 to 40 s, 16:9 or 9:16.

Use another skill for these:
- Music leads and there are few words on each board: `launch-videos` (motion graphics).
- Small captions that a pen strikes and circles, over engravings or screenshots: `launch-videos` (editorial manifesto).
- No voice, and big cursors drive the real UI: `product-motion-films`.
- A 9:16 talking reel with stickers: `collage-reels`.

## The shot grammar

The reference has about 15 sections in 22 s, one new idea every 1.5 s. The voice never stops.

| Beat | What it does | Kinds |
| --- | --- | --- |
| 1. Intro word | "Introducing" types on a colour field. | `phrase` |
| 2. Name | The name, big, on the same field. | `phrase` |
| 3. Wipe | A pixel-block wipe opens the light field. | scene `in: "pixels"` |
| 4. Claim | The claim, two lines, one key phrase in a bar, one chip inside the sentence. An agent cursor clicks the chip. | `phrase`, `cursor` |
| 5. Setup | The test or the problem, with one number in a bar. | `phrase` |
| 6. Proof | A real screenshot. A marquee on the bad part. The line under it scrambles out, and the answer line types on. The screenshot swaps. | `screen`, `marquee`, `phrase`, `flash` |
| 7. Call to act | A coloured pixel wipe, the install line, a prompt that types, a click. | `phrase`, `prompt`, `cursor` |
| 8. End | The mark and the name. | `layer`, `phrase` |

## The method, in order

1. **Write the script.** Write 2.4 to 2.8 words a second: about 40 words for 16 s. One claim. Every number must be true and checkable. Write numbers as words when the voice must say them that way ("eleven").
2. **Make the voice.** Run `tools/voice.py elevenlabs script.txt --pad 0.15`. It writes `public/voice.wav` and `voice/words.json`. Check every name in `words.json`, and fix any mishearing there.
3. **Mark up the phrases.** In `reel.json`, each spoken line is one `phrase` item. `[words]` go in a bar. `*word*` is an accent word. `{chip}` is a UI chip that is not spoken. See `references/kinds.md`.
4. **Start each scene on its words.** Use `from` with the first words of the scene, and set the top-level `lead` to 0.1. Then the scene is on screen before its first word types.
5. **Plan and render.** Run `tools/plan.py`, render, and look at a contact sheet. See `references/build.md`.
6. **Make the bed.** Generate a quiet track with no drums. Check that it plays to the end. Generated tracks often fade out early.
7. **Mix and audit.** Run the checklist below.

## Look rules

- **The brand wins.** The reference uses one hot accent on a warm white field. The wellmade example uses white, ink, one blue `#2A3FFF`, sharp corners, and Funnel Sans.
- **One font, two weights.** 100 to 120 px for a claim line at 1080p, 72 px for a line under a screenshot, 200 px or more for the name.
- **Bars are the emphasis.** One bar in a line, two at most. The bar is the accent colour, and its text is white.
- **Chips are UI, not words.** A chip names a real thing in the product: a file, a button, a setting. It is not spoken.
- **No gradients, no glow.** A colour field is flat.
- **True claims only.** Every number in a bar must be true today.

## Motion rules

- **Type on the word.** Each word appears 0 to 3 frames before it is spoken, never after. The engine sets 0.07 s.
- **Reserve the line.** Untyped letters hold their space, so nothing moves while a line builds.
- **A scrambled head.** Each word types left to right in 0.1 to 0.2 s, with one or two glyphs ahead of the settled letters.
- **Bars grow with the type.** The bar's width follows the typed letters.
- **Scramble out.** A line leaves left to right as glyphs on a grey ground. Then the next line types in the same place.
- **Always drift.** The reference changes on every frame, even on a held line. Set `look.camera` to `{"from": 1, "to": 1.05, "ease": "linear"}`. An eased push stops at each end and repeats frames.
- **Pixel wipes, not fades.** 120 px cells at 1920 wide, in random order, over 0.35 s. Use a coloured phase (`pixColor`) for the last wipe.

## Sound

- **The voice leads.** Keep it wall to wall. A gap longer than 0.6 s reads as a mistake.
- **A quiet bed.** No drums and no big hits. The reference bed has no clear beat, so there is no beat rule. The engine ducks the bed under the voice.
- **Small sounds.** A tick when a bar starts, a pop for a chip, a key sound while a prompt types, a click on a click, a block burst on a pixel wipe.
- **Keys go after the voice.** A prompt that types under a spoken line fights it. Start the typing after the last word.
- **Loudness:** -14 LUFS integrated, -1 dBTP. The reference is -18.8 LUFS. That is quiet for a feed. Do not copy it.

## Rights

- **The reference is someone else's work.** Never copy its frames, its product, its words, or its layout. Never feed it to a model. Keep only numbers and structure.
- **Use your own product.** Every screenshot must be of a product you own or have permission to show.
- **Voice and music.** A generated voice and track from your own account are fine. Never clone a real person's voice without their written consent.

## References in this skill

- `references/teardown.md`: the measured sections, the sync, the wipe, the motion, and the sound.
- `references/kinds.md`: the `phrase` kind, the pixel wipe, and the linear drift.
- `references/build.md`: the tested build of the 20 s wellmade example, with commands, fixes, and the audit.

## Before you ship

- [ ] Every claim and number is true today. Every screenshot is the real product.
- [ ] Each word appears 0 to 0.1 s before it is spoken. Measure two words on the render.
- [ ] No two frames in a row are the same.
- [ ] No line overlaps another line or runs off the frame. Checked on a contact sheet.
- [ ] The bed plays to the end. The end card is not silent.
- [ ] Each bar, chip, click, key run, and wipe has a sound, and none is buried under the voice.
- [ ] -14 LUFS integrated (within 1 LU), true peak at or below -1 dBTP.
- [ ] No frame, word, or asset of the reference is in the project.
