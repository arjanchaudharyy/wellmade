---
name: hand-drawn-animation
description: Plan, generate, animate, assemble, and post a short hand-drawn 2D animation in the expressionist festival style (painterly story shots, an ink or expressionist burst on a music hit, a gold line symbol on red, a handwritten title, an artist credit), reposted as a letterboxed 9:16 post with a serif caption bar. Load when someone asks for 2D animation, hand-drawn animation, frame-by-frame or cel animation, an animated short, a festival or culture animation (a dance, a mask, a ritual, a folk story), "animate this drawing", "make my drawings move", line boil, animating on twos or threes, a letterboxed repost with a caption on top, or "make a video like this" about a drawn animation. Covers the shot grammar, AI keyframes and in-betweens for people who cannot draw every frame, real animator exports, boil, impact frames, the title write-on, the letterbox frame, sound, cultural respect, artist credit, and an audit.
---

# Hand-drawn animation

A hand-drawn short works because it looks made by a person. Every drawing holds for a few frames, every line breathes, and the timing has a pulse. Most AI-made "animation" fails in the opposite ways. Motion is smooth at 30 fps, so it looks like software. Lines swim and faces morph between frames. Every shot moves the same amount. The subject, often a sacred or cultural one, turns into a generic monster.

This skill is the method that avoids that. It comes from a frame-by-frame teardown of one reference: a 19 s hand-drawn animation of Lakhey at Indra Jatra (Kathmandu) by the artist `pukar._joshi`. That video is the artist's work. Use its numbers, not its art. See `references/teardown.md`.

## When to use this style

Use it for:

- A festival, a ritual, a dance, a mask, a folk tale, a place. A subject with one strong image at its centre.
- A short piece of 15 to 30 s that must feel personal and made by hand.
- An artist's portfolio repost ("I made this 2 years ago").
- A drawing someone wants to bring to life.

Do not use it for:

- A product demo or a launch film. Use `launch-videos`.
- A talking or word-timed reel with stickers and captions. Use `collage-reels`.
- Anything longer than about 60 s. The boil and the threes get tiring without a story team.

## The shot grammar

The reference tells a full story in six beats. Use the same order. Change the subject.

| Beat | Time in the reference | What it does | Look |
| --- | --- | --- | --- |
| 1. Establishing character | 0.0-2.1 s | A witness looks at something we cannot see yet. The viewer borrows the awe. | Painterly. Almost still. |
| 2. Reveal | 2.1-5.1 s | We see what the witness sees. It moves, but slowly. | Painterly. |
| 3. Turn and impact | 5.1-5.5 s | The subject turns to the camera on the music hit. Two flash frames. | Two smear frames, then two flash frames, each 1 frame. |
| 4. Expressionist close-ups | 5.5-7.3 s | How it feels. Ink, a negative frame, then painted frames that step closer to the eye. | White ink on black, then red, orange, yellow. |
| 5. Symbol | 7.3-12.6 s | What it means. One gold line drawing on flat red, 40% of the picture width, centred. It does not move. Sparks. Stillness after chaos. | Gold line on red. |
| 6. Title, then credit | 12.8-19.2 s | The name, written by hand. Then who made it. | Gold or orange hand lettering on red. |

The climax lands at 27% of the runtime. The first quarter is calm. The last half is calm. Only about 2 s is fast.

## The method, in order

1. **Pick the subject and the one image.** Name the subject. Name the single image at its centre (a mask, a face, a flame). That image becomes the symbol in beat 5.
2. **Research the subject.** Collect real photos and accounts of the festival, mask, or ritual. If you can, ask someone from the community. See "Rights and culture".
3. **Write the style bible.** One page: world, cast, palette per look, line, fill, cadence, do-nots. See `references/generate.md`.
4. **Write the shot list.** Six beats, with times, framing, look, motion, and the music hit. Aim for 15 to 25 s.
5. **Pick the music.** One licensed track with a clear hit. Mark the hit time. Beat 3 goes on it.
6. **Make the keyframes.** Draw them, or generate them with an image model and fix them by hand. Build a model sheet first. See `references/generate.md`.
7. **Make the in-betweens.** Draw them, or generate them with an image-to-video model and keep every third frame. Delete any frame that morphs.
8. **Add boil, sparks, and the title in code.** See `references/generate.md`.
9. **Write the timing sheet.** Each drawing with its hold in frames. Mostly 3. Smear and flash frames 1.
10. **Assemble.** Remotion with the shared reel engine, or ffmpeg only. Add the letterbox and the caption. See `references/build.md`.
11. **Audit, then fix.** Rows, holds, black frames, loudness. Watch the whole export on a phone.
12. **Post with credit.** Credit the animator and the subject's source in the caption.

## Look rules

- **Four looks, each with a job.** Painterly for the story. White ink on black for shock. Expressionist red, orange, and yellow for feeling. Gold line on flat red for meaning. Do not mix two looks in one shot.
- **Palette per look.** Painterly: muted browns `#6a5f51` `#5f4b38` `#9b785a`, one hero colour (the yellow shirt `#e2b23d`), a small cyan sky `#57a1a2`. Expressionist: only `#e60c0d` `#e44c0d` `#e19d0e` `#e5e034` `#a6180a` plus off-white. Symbol: red `#a62000` and gold `#ebc357`.
- **Warm wins.** After the reveal, use no blue and no green. The only cool colour in the whole piece is the small sky in the first two shots.
- **Line.** Painterly: a soft dark-brown brush line. Ink: woodcut white on black with heavy hatching. Symbol and title: scratchy vertical hatching, not a clean vector stroke.
- **Texture over gradient.** Use dry-brush strokes and hatching. Reject smooth airbrush gradients, glossy highlights, and 3D shading on sight.
- **Vignette on flat fields.** The red field is 34% darker at the corners than at the centre. A flat field without it looks like a placeholder.
- **One idea per frame.** One subject, centred or on a third. Empty space is part of the design.

## Motion rules

- **Animate on threes.** At 30 fps, hold every drawing for 3 frames (10 drawings per second). The reference does this for every drawn layer. For twos (12 per second), build on a 24 fps timeline. 12 per second does not divide 30 evenly.
- **Ones only for smears and impact.** Smear frames, flash frames, and a moving background can hold 1 frame. A character on ones for a whole shot looks like software.
- **Boil every hold.** Never freeze a drawing for more than 0.5 s. Use a 4-drawing loop on threes (a 0.40 s cycle). Clean lines move a median 3 to 4 px at 1080 wide. Even the title and the end card boil.
- **Hold for weight.** The boy's stare is 2.1 s of near-stillness. The red hold after the fastest cuts is 0.3 s. Stillness makes the fast part feel fast.
- **Smears on fast moves.** The head turn is the only place the cadence speeds up: 5 images in 9 frames, held 2, 1, 2, 1, 3. The two 1-frame images are blurred smears, not sharp poses.
- **Impact frames.** On the hit: an orange bloom frame, then a near-white frame, each 1 frame. Later, a 3-frame negative (invert the ink). Use each trick once.
- **Stepped zoom, not a camera push.** In the close-up run, each cut is a closer framing, every 3 to 4 frames. No smooth zoom.
- **Match cut into colour.** The last close-up is the pupil. It fills the frame and becomes the flat red field of the symbol shot.
- **Glow is optional.** The reference has no measurable bloom on its lines. Its glow is the vignette plus a blurred haze layer. If you add bloom, say so in the style bible.
- **Sparks flicker.** About 3 to 9 small gold commas per drawing, re-placed each drawing. They do not fly on paths.
- **The title fades and erodes.** The reference title fades in whole (0.7 s), holds and boils (1.5 s), then breaks into hatch fragments (0.6 s). A stroke write-on is a valid variant. Quantize it to drawings.

## Post format

- **Canvas:** 1080x1920, pure black.
- **Picture:** centred on the vertical axis. The reference picture is 1080x876 (1.233:1) at y 522. A 16:9 picture is 1080x608 at y 656. Pick one and keep it for the whole piece.
- **Caption bar:** two centred lines in white on the top black bar. A condensed serif: Noto Serif at width 62.5, weight 500, 84 px, 104 px line pitch, first baseline at y 347. The ink ends about 63 px above the picture.
- **The caption is static.** It shows on every frame. It has no box, no shadow, and no animation. It says what this is in plain words ("Animation of [festival] I made [when]").
- **Effects stay inside the picture.** A flash or a negative never touches the caption bar.

## Sound

- **Music only.** The reference has no voice and no sound effect that can be told apart from its one track.
- **Calm, hit, rush, decay.** A quiet bed for the first quarter. A low-end hit on the turn (5.20 s, 0.23 s before the flash). Dense onsets under the close-ups. A slow decay under the title and the credit.
- **Cut to the music, not the reverse.** Find the hit first. Then place the turn on it.
- **Loudness:** -14 LUFS integrated, -1 dBTP true peak. The reference peaks at 0.0 dBFS. Do not copy that.
- **A human must listen.** Metadata cannot tell you if a track fits a sacred subject.

## Rights and culture

- **The reference is someone else's work.** Never copy its frames, trace its art, or feed it to an image model as a style source. Keep only numbers and structure.
- **Do not prompt with a living artist's name.** Describe the look in plain words: brush, palette, line, texture.
- **Credit every animator.** Put the credit on the end card and in the post text. If you repost someone's animation, get permission first.
- **Respect sacred subjects.** Masks, deities, and ritual dancers belong to living communities. Lakhey is a masked figure from Newar tradition. Show the real mask design, colours, and dress from research. Do not turn a sacred figure into a horror monster or a joke.
- **Ask when you can.** A member of the community can tell you what must not be shown, worn, or changed.
- **Name the place and the event correctly.** Spell the names the way the community spells them.
- **Label AI help.** If an image or video model made keyframes or in-betweens, say so in the post. Never present generated frames as fully hand-drawn.
- **License the music.** A trending platform sound is fine on that platform. It is not cleared for other uses.

## References in this skill

- `references/teardown.md`: the shot-by-shot table, letterbox geometry, palette, cadence, boil, title timing, loudness.
- `references/generate.md`: the style bible, image-model prompt templates, character consistency, in-betweens cut to threes, boil and sparks code, title options, real animator exports.
- `references/build.md`: how the style maps onto the shared Remotion engine (tested), the tested ffmpeg-only path, the caption PNG script, and the audit.

## Before you ship

- [ ] The six beats are present, in order. The climax sits near a quarter of the runtime.
- [ ] Drawn layers hold 3 frames at 30 fps. Only planned smear and flash frames hold 1 or 2.
- [ ] No hold longer than 0.5 s is frozen. Everything boils, including the title and the credit.
- [ ] No face or mask morphs between drawings. Each matches the model sheet.
- [ ] Each look keeps its own palette. No blue or green after the reveal.
- [ ] The music hit lands on the turn, within 2 frames.
- [ ] The picture box and the caption sit at the planned rows. The audit shows no black frames.
- [ ] The caption is two lines, readable on a phone, and static.
- [ ] -14 LUFS integrated, true peak at or below -1 dBTP.
- [ ] The animator is credited on the end card and in the post. AI help is labelled.
- [ ] The cultural subject is shown with respect, from real research. Someone from the community has seen it, if possible.
- [ ] The music is licensed. No frame of another artist's work is in the project.
