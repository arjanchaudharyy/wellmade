---
name: paper-cutout-stories
description: Plan, generate, build, and edit a narrated vertical story video in a paper-cutout, stop-motion look, with layered flat illustrations with paper texture, puppet characters, parallax, torn-paper caption cards that show words one by one with key words in red, maps with a dotted route, calendars, stamps, vignette, grain, and a warm grade. Load when someone asks for a story explainer, a history short, an "origin of X" reel, a brand story, a founder story, a tribute video (Men's Day, Mother's Day, an anniversary), a paper cutout or stop motion look, a narrated reel in Hindi, Hinglish, English, or another language, or says "make a video like this" about a video in this style. Also load to restyle someone's existing narrated footage into this look. Covers the story structure, the method, look, motion, caption and sound rules, AI generation of the art, the Remotion build, and a ship checklist.
---

# Paper-cutout stories

A paper-cutout story is a 60 to 90 s vertical video. A narrator tells one true story. The picture looks like cut paper on a desk, moved by hand. A cream torn-paper card at the bottom shows each word as the narrator says it.

The style works because it is warm and slow on the surface and fast underneath. A new card comes every 1.5 to 2 s. A new shot comes every 2.5 s. The voice runs at about 3 words a second. The viewer reads, listens, and looks at the same time, so attention does not drop.

The numbers in this skill come from a frame-by-frame teardown of one reference reel. See `references/teardown.md`.

## When to use this style

Use it when:
- The story has a person, a loss or a struggle, and a thing we use today.
- The viewer knows the object but not the story behind it ("this everyday object came from one person's loss").
- You have no footage. Everything is drawn, so any century and any place is possible.
- The brand wants warmth and trust, not hype.

Do not use it when:
- The video must show a real product UI. Use `launch-videos`.
- The story has no emotional turn. A list of facts in paper cutout is still a list of facts.
- The video is shorter than 30 s. The style needs time for the turn.

## The story structure

Every story in this style has five parts. The times are from the 89 s reference.

| Part | Share | Reference | What it does |
| --- | --- | --- | --- |
| 1. Hook object | 4% (0 to 4 s) | A QR code on a chai stall | Show an object the viewer uses today. Say it came from something human. |
| 2. The past story | 45% (4 to 44 s) | A painter gets his big job, leaves his family, his wife dies, the letter is too slow | A person, a joy, a separation, a loss. Keep it concrete: one letter, one grave. |
| 3. The turn | 18% (44 to 60 s) | His pain makes him build the telegraph. "4 days" becomes "4 seconds". | The person turns the loss into work. Call back an earlier image (the same map). |
| 4. The chain to the present | 27% (60 to 83 s) | The name reveal, then Morse code, barcode, QR code, payments | Each link is one shot and one sentence. Speed up here. |
| 5. Emotional payoff | 6% (83 to 89 s) | One line back on the painter: his own loss changed how everyone sends news. | Go back to the person. One line. Light changes. No logo card. |

Rules for the story:
- **Hide the name until the turn.** Call the hero "a painter" until 60 s. The name reveal is a beat with its own shot.
- **One villain, and it is not a person.** Here it is time: the letter took days. Show it as a number ("4 DIN") and beat it later ("4 SECOND").
- **Call back.** Reuse one image from the past story in the turn, changed. The reference reuses the map and strikes out the old stamp.
- **End on the person, not the product.** The object opened the video. The person closes it.
- **Check every fact.** A story reel compresses history. Check each date, place, and number against two sources before you write the script. Say "they say" ("kehte hain") where the history is not certain.

## The method, in order

1. **Pick the object and the person.** Write the hook line and the payoff line first. They must mirror each other.
2. **Write the script.** 230 to 270 words for 85 s at 3 words a second. Short sentences. One idea in each sentence. Mark 1 or 2 key words in each sentence for red.
3. **Generate the voice** with word timestamps. Everything else syncs to those times. See `references/generate.md`.
4. **Write the beat sheet.** One shot for each sentence or half sentence. Give each shot its picture, its caption chunks, its motion, and its sound. Use the format in `references/teardown.md`.
5. **Write the style bible and the character sheet.** Then generate the art as separate layers. See `references/generate.md`.
6. **Rig the puppets.** Cut heads, arms, and legs into separate layers with pivot points.
7. **Build in code.** Remotion, driven by the word times. See `references/build.md`.
8. **Mix.** Voice on top, one music bed, a few effects. Master to -14 LUFS.
9. **Audit.** Contact sheets every 0.5 s, a caption-sync check, a loudness check, and the checklist below.

## The look rules

- **Everything is paper.** Flat shapes, no gradients inside shapes, a paper-fibre texture that moves with the picture and never boils. Characters have a white cut edge of 4 to 6 px.
- **Warm and muted.** Mustard, teal, brick red, cream, navy, brown. No pure white, no pure black, no neon. The palette is in `references/teardown.md`.
- **Each scene has its own light.** Warm candle brown for the past at home. Grey-blue for loss. Cream and teal for maps and the present day.
- **Strong vignette.** Corners sit at about 45 to 60% of the centre brightness.
- **Simple puppets.** Round heads, dot eyes, a few face states (neutral, happy, shocked, sad, crying). Same face and clothes in every shot.
- **Props tell the time.** A calendar shows years. A clock shows hours. A sun and a moon show days. A map shows distance. A rubber stamp shows a number.

## The motion rules

- **Puppets move on twos.** Hold each pose for 2 frames at 30 fps. The camera, parallax, and light move on every frame. This mix gives the stop-motion feel without a jerky camera.
- **The camera pushes slowly.** Push in 2 to 6% across a shot. Use one fast push only for the hook.
- **Parallax in depth.** Background slow, midground medium, foreground fast.
- **Props land.** Signs drop, stamps slam, frames pop. Every landing has a short overshoot.
- **Big moments get a signature move.** A paper tear on the heartbreak word. Letters that slam in one by one for the name. A light change on the death and on the payoff. Use each move once or twice. Do not use them on normal cuts.
- **Hard cuts are the default.** Use a slide only in a fast list montage.

## The caption rules

- **One torn cream card, always in the same place.** Centre at 75% of frame height. Width about 68% of the frame. The card grows from 1 line to 2 lines around its centre.
- **Words appear when spoken.** Each word pops in on its voice onset (measured: a median offset of 0 s over 7 checks). The card fills left to right.
- **3 to 6 words on a card, 2 lines at most.** About 16 characters on a line. A new card starts on a phrase, not in the middle of one.
- **Key words in red.** About 1 word in 6. Red goes on the emotion or the fact: love, wife, letter, ill, 4 days, 4 seconds, the name, the object.
- **All caps, heavy condensed sans.** Navy ink, red accents, a small drop shadow, a little jitter on each letter.
- **Romanized, if the audience reads it.** The reference narrates in Hindi and writes the captions in Latin capitals (Hinglish). Pick the script your audience reads fastest.
- **The card stays on top of transitions.** It is a physical object above the scene. Cut the picture about 3 frames before the first word of a sentence. The new card comes in on that word. Until then, the old card stays over the new shot (measured: a median of 0.2 s).

## The sound rules

- **The voice carries the video.** Calm, close, a little sad. Pace with pauses, not speed.
- **One music bed, under the voice.** Quieter for the hook. It comes up about 10 dB on the separation beat.
- **Use silence once.** Cut the music for 0.5 to 0.7 s inside the payoff line, just before its key word.
- **Few effects.** Paper sounds for the tear and the stamp. A soft hit for the name reveal. No effect on every cut.
- **Master to -14 LUFS integrated, true peak at or below -1 dBTP.**

## Rights

- **Do not copy a reference video.** Take its rules and numbers, not its frames, characters, layouts, or music. Draw new characters and new scenes.
- **Real people.** A historical figure is fine. Draw them as a plain puppet, and do not make them say things the record does not support.
- **Generated art.** Read the image and video tool's terms for commercial use before you publish.
- **Voice.** Use a voice you own or one the provider licenses for your use. Do not clone a person's voice without written consent.
- **Music.** Use a track with a license that covers the platform and paid ads, or commission or generate an original. A famous song gets the reel muted.
- **Brands and logos in scenes.** Draw generic signs. Do not draw a real company's logo unless it is your client.

## References in this skill

- `references/teardown.md`: the beat sheet of the reference with times, Hindi and English, and the extracted system: palette, type, card, textures, shot types, camera, transitions, pacing, loudness.
- `references/generate.md`: the style bible, the character sheet, layered scene generation, prompt templates, puppet rigging, image-to-video against code animation, voice with word timestamps, music.
- `references/build.md`: the building blocks with exact numbers at 1080x1920, the item spec for a word-timed reel engine, and editing mode for existing footage.

## Before you ship

- [ ] The hook names an object people use today, in the first 3 s.
- [ ] The hero's name stays hidden until the turn. The payoff mirrors the hook.
- [ ] Two sources confirm every fact. Uncertain history says "they say".
- [ ] The same character looks the same in every shot (face, hair, clothes, colours).
- [ ] Puppets move on twos. Every camera move eases in and out.
- [ ] Every word on a card appears within 0.1 s of its spoken onset. No card has more than 2 lines.
- [ ] Red marks 1 or 2 words a card, and they are the right words.
- [ ] Shots average 2.5 s. No shot without motion holds longer than 6 s.
- [ ] Signature moves (tear, title slam, light change) appear only on the big beats.
- [ ] The mix is -14 LUFS, true peak at or below -1 dBTP, with no silent tail except the planned drop.
- [ ] No frame, character, or music comes from the reference or from an unlicensed source.
- [ ] You watched the full export on a phone, with sound.
