# Teardown: a cursor-led product launch film

This file has the numbers from one reference: a 37.9 s launch film for an AI canvas app, made by an independent motion studio. It is 1920x1080 at 59.94 fps. The film is the studio's work. Keep its numbers and its structure. Do not keep its frames, its art, its product, or its words.

The measurements came from:
- frames at 2 fps, on contact sheets
- frame-to-frame differences at 192x108 for every frame, checked at full size where they were small
- the audio, with ffmpeg `ebur128` and an onset detector

## The shot list

Times are the start of each section, in seconds.

| Time | Section | What happens |
| --- | --- | --- |
| 0.00 | Intro word | One intro word scrambles in on a pale field, then scrambles out. |
| 1.00 | Name | The logo, and the product name scrambles in beside it. |
| 2.55 | Card | A screenshot card cuts in at 58% of the frame width and drifts larger. |
| 3.40 | Hero | A hard cut to the hero image at full bleed. The title scrambles in over it. |
| 7.14 | Menu wheel | A list of tools spins like a slot reel and lands on one item. |
| 10.4 | Sticker | A dashed label slams in big and tilted, then settles small. |
| 11.0 | Canvas | One node on the canvas. A cursor works it. |
| 12.71 | Progress | A progress chip with a percentage counts up. |
| 14.2 | Burst | The results fly out from the centre as a spread of cards. |
| 15.52 | Product shot | A full-bleed result, with a sticker slam. |
| 17.48 | Commands | Two portraits, each with a command pill typed over it. |
| 20.0 | Call to try | A short call-to-try line scrambles in. |
| 21.04 | The app | The app UI sits in a frame on a colour field. The camera pushes into the sidebar. |
| 27.51 | Edit | A marquee selects part of an image. A prompt types. A flash reveals the change (31.1 to 31.4). |
| 32.6 | Multiplayer | Cards are dragged by several cursors, each with a coloured name tag. |
| 34.73 | Publish | A cursor clicks the publish button. |
| 35.94 | End | The logo and name scramble in, and hold. |

The film has 17 sections in 38 s. That is one new idea about every 2.2 s.

## Cadence

- **The UI sections step.** The whole picture changes about 15 to 16 times a second, together. In between, the frames only differ by codec noise (1 to 79 pixels at full size). That is the look of animation on fours at 60 fps. The build uses `step: 2` at 30 fps for the same 15 pictures a second.
- **The card and the hero are smooth.** They move on every frame at 60 fps. The contrast between stepped UI and a smooth push is part of the style.
- **Scramble ticks.** While a word scrambles, the glyphs change every 4 frames at 59.94 fps (a few gaps are 3 frames). That is 15 changes a second, the same rate as the stepped UI. The build changes them on every stepped picture.

## Scrambled type

- The glyphs are `< > # $ @ * % ^ & !` and similar.
- Each glyph takes one of six colours: green, purple, blue, yellow, orange-red, or the ink colour.
- The letters settle left to right. A settled letter is in the ink colour.
- A word leaves the same way. It scrambles out, then the next word scrambles in.
- The build uses one accent colour for the glyphs, because the house look allows one. The colour list is a parameter.

## Layout and colour

- The background is a pale grey-green, `#f5f7f6`.
- Most type is one sans family in two weights.
- There is no gradient on any surface. The colour comes from the product images and the glyphs.

## The card cut-in

- The card cuts in at 58% of the frame width. There is no fade.
- It grows to 73% in 0.87 s. The move speeds up toward the end (an ease-in).
- Then a hard cut to full bleed. The speed-up sells the cut.

## The menu wheel

- It behaves like a slot reel.
- The first two items take 0.62 s each. Then it speeds up to 0.12 to 0.25 s per item.
- It lands at 9.39 s and eases out over about 0.9 s.
- The landed item is a black pill. An arrow in an accent colour points at it.
- Items far from the centre blur and fade.

## The sticker

- A light pill with an icon and a two-colour dashed edge. The dashes march.
- It slams in about 3 times its final size, tilted about -12 degrees.
- It settles small at about -3 degrees in about 0.6 s.

## Cursors

- The hand cursor is about 180 px tall at 1080p. It is big on purpose: it is a character, not a pointer.
- It has a thick dark outline and a white halo, so it reads on any image.
- While it grabs, it becomes a filled fist in its tag colour.
- Each cursor has a coloured name tag, a little tilted, below and to the right of it.

## Sound

- Integrated loudness -15.4 LUFS, loudness range 5.4 LU, sample peak 0.0 dBFS. Do not copy the peak. Master to -14 LUFS and -1 dBTP.
- Music with a clear pulse: 126.0 bpm (one beat every 0.476 s, first beat at 0.367 s).
- The cuts do not follow the beat. Only 8 of the 17 section changes land within 50 ms of a beat or a half beat. The rest land on the action: a click, a landing, a slam. Only 74 of 151 detected onsets sit on the beat grid.
- So the rule is: cut on the action, and let the music carry the pace. Do not force every cut onto a beat.

## What makes it work

1. **The product is the star.** Most sections show the product doing something.
2. **A cursor is the actor.** It points, picks, drags, and clicks. The viewer follows the cursor, so the eye always knows where to look.
3. **Two speeds.** Stepped UI at 15 pictures a second. Smooth camera moves on the hero.
4. **Hard cuts.** There are no dissolves and no whips. The scramble is the transition for type.
5. **One small surprise per section.** A slam, a burst, a flash, a wheel landing.
