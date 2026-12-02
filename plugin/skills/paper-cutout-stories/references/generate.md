# Generate the art, the voice, and the music

This file is tool-agnostic. Image, video, and voice models change every few months. Read the provider's current docs for model names, limits, prices, and terms before you start. This file does not name model IDs or prices on purpose.

The rule for the whole pipeline: **generate stills as separate layers, then animate them in code.** Code gives exact timing. Code keeps the same character in every shot. Code makes re-renders cheap. Use image-to-video only where code cannot do the job.

## 1. The style bible

Write the style bible before the first image. Paste its style block into every prompt. Keep it in the project as `style.md`.

```text
STYLE BIBLE
Medium: hand-cut paper collage, flat colour shapes, visible paper fibre, layered like a stop-motion set.
Shapes: simple geometric shapes, round heads, no outlines inside shapes, no gradients inside shapes.
Edges: each cut-out piece has a thin white paper edge and a soft drop shadow on the layer below.
Palette (a start from the teardown; make your own variation): cream #F4E2C6, navy #313645, mustard #C18329, brick red #C02810, teal #4B8589, sea #4D808B,
         brown #614B35, skin #F2BF95, warm wall #E2D0B4. No pure white, no pure black, no neon.
Light by era: past at home = warm candle brown; loss = grey-blue; maps and present day = cream and teal.
Faces: dot eyes, a small line nose, a simple mouth. States: neutral, happy, shocked, sad, crying.
Text in pictures: none, except big numbers or names we add in code.
Never: 3D render, glossy, photoreal, anime, watercolour bleed, lens flare, text, logos, watermarks.
```

## 2. The character sheet

Make one sheet for each character before any scene. Use it as the reference image for every later image of that character. Read your image tool's docs for its reference-image or character-reference feature.

- Front view, three-quarter view, and side view, full body, on a plain flat background.
- The five face states as separate heads.
- Hex values for skin, hair, and each piece of clothing. Write them in the sheet's caption too.
- One age per sheet. If the hero ages in the story, make two sheets with the same clothes and colours.

Check each new image against the sheet. Reject it if the hair shape, the clothes, or a colour changed.

## 3. Scenes as layers

Generate each scene as four kinds of layer. Never generate a finished scene with characters baked in. You cannot animate a baked character.

| Layer | What | Size at 1080x1920 output | Background |
| --- | --- | --- | --- |
| Background | Sky, far wall, horizon, map paper | At least 1350x2400 (25% bleed for push and parallax) | Full frame |
| Midground | Buildings, furniture, trees, fences | At least 1300x2300 | Transparent |
| Characters | One file for each body part (see rigging) | Head about 260 to 420 px wide in a medium shot | Transparent |
| Props | Letter, calendar, stamp, money bag, QR card, frame | Final size or larger | Transparent |

If the tool cannot output transparency, generate on a flat `#00FF00` or plain cream background, then cut it out with a background-removal tool. Add the white cut edge in code, not in the prompt, so every piece gets the same edge.

## 4. Prompt templates

Fill the parts in angle brackets. Paste the style bible's style block where it says `[STYLE]`.

**Background:**
```text
[STYLE] Vertical 9:16 background plate for a paper-cutout stop-motion set. <place and time>, <time of day>.
Empty set, no people, no animals. <3 to 5 large shapes, back to front>. Leave the lower third calm and
simple, because a caption card sits there. Lighting mood: <warm candle brown | grey-blue rain | bright cream>.
```

**Midground or foreground piece:**
```text
[STYLE] A single paper-cutout <object>, flat colours <hex list>, thin white paper edge, isolated on a plain
flat #00FF00 background, no shadow on the background, centred, whole object visible.
```

**Character part set (for rigging):**
```text
[STYLE] Paper-cutout puppet of <character from sheet>, front view, standing, arms held slightly away from the
body, legs slightly apart, neutral face. Flat colours: skin <hex>, hair <hex>, top <hex>, bottom <hex>.
Isolated on plain flat #00FF00, full body visible, nothing overlapping the arms.
```

**Face state:**
```text
[STYLE] Head only of <character from sheet>, front view, <shocked: round white eyes, small open mouth |
sad: eyebrows up in the middle, closed mouth | crying: closed eyes, one blue tear>. Same hair and face shape
as the reference. Isolated on plain flat #00FF00.
```

**Map:**
```text
[STYLE] Top-down paper-cutout map of <region>, cream land #FAE7BD, sea #4D808B with a lighter shore line,
thin blue rivers, small paper triangle mountains, small round paper trees. No labels, no text, no roads.
Vertical 9:16, at least 1350x2400.
```

**Prop with a number:** generate the prop blank (an empty calendar page, an empty stamp frame). Add the numbers in code with the caption font. Image models misspell text.

## 5. Puppet rigging

1. Generate the character in the neutral pose above.
2. Cut it into parts: head, torso, upper arm left and right, forearm with hand left and right, leg left and right. Add a separate mouth or eyes layer only if the head must talk.
3. Let parts overlap 10 to 15 px at each joint. Round the hidden end, so a rotation never shows a gap.
4. Set a pivot for each part, in pixels from the part's top-left corner:
   - head: the base of the neck
   - upper arm: the shoulder centre
   - forearm: the elbow centre
   - leg: the hip centre
5. Save a rig file next to the parts:

```json
{
  "id": "hero",
  "parts": [
    { "name": "legL",  "src": "hero/legL.png",  "pivot": [40, 12],  "at": [-38, 230], "z": 1 },
    { "name": "torso", "src": "hero/torso.png", "pivot": [120, 20], "at": [0, 0],     "z": 2 },
    { "name": "armR",  "src": "hero/armR.png",  "pivot": [30, 18],  "at": [92, 30],   "z": 3, "parent": "torso" },
    { "name": "head",  "src": "hero/head-neutral.png", "pivot": [130, 300], "at": [0, -10], "z": 4, "parent": "torso",
      "states": { "shocked": "hero/head-shocked.png", "sad": "hero/head-sad.png" } }
  ]
}
```

6. Animate with keyframed rotations, held on twos. Idle sway is 1 to 3 degrees. A gesture is 20 to 60 degrees.

The rig file is a record for you and for other tools. The shared reel engine does not read it. For the engine, export each part on one shared canvas (the whole character's size), so every part lines up at the same `x`, `y`, and `w`. Convert each pivot to a percent of that canvas and use it as the part's `origin`. The engine has no parent links: a forearm does not follow the upper arm. Use one-piece arms, or move linked parts with the same keys. See "Puppets" in `skills/collage-reels/references/reel-json.md`.

## 6. Image-to-video or code

| Use code | Use image-to-video |
| --- | --- |
| Anything that syncs to a word | Organic motion that is hard to rig: pouring liquid, steam, a horse gallop, a crowd, rain on glass, waves |
| Camera push, parallax, light change | A 2 to 5 s plate with no characters the story depends on |
| Captions, numbers, titles, stamps, map routes | |
| Puppet gestures and face swaps | |

Rules for image-to-video clips:
- Start from your own approved still. Never prompt from text only.
- Ask for small, slow motion. Big motion breaks the paper look.
- Generate 2 to 4 takes. Reject any take where a face or a hand changes shape, or text appears.
- Hold the result on twos (`ffmpeg -i in.mp4 -vf "fps=15,fps=30" out.mp4`), so it matches the puppets.
- Re-grade it to the palette and put it under the same texture, vignette, and grain as the code shots.

## 7. Voice with word timestamps

- Use a voice provider with multilingual voices and timestamps. ElevenLabs works. Read its current docs for the model that supports your language and for the endpoint that returns timing.
- The timing often comes per character. Group characters into words, and keep `{ "w", "s", "e" }` for each word in seconds.
- **Two texts, one word list.** For Hindi, write the spoken text in Devanagari for the right pronunciation. Write the caption text in romanized capitals. Keep both as a two-column list, one row for each word, so each caption word gets its spoken time. Write the romanized column into a copy of `words.json` with the same times (see `build.md`).
- Spell names the way they sound. Use an ellipsis for the pause before the name reveal (for example "उसका नाम था...", "her name was...").
- Ask for a calm, close, slightly sad read. Pace with punctuation, not the speed setting.
- Generate three takes of the full script. Let a human choose by ear.
- If a person records the voice instead, align it with a word-level recognizer. Check the times against the waveform. In the reference test, whisper put words 0.3 to 0.5 s early after pauses. Move each word that follows a pause to the energy onset.

## 8. Music

- One bed for the whole story. It must be quiet at the hook, lift at the separation, and allow a 0.5 to 0.7 s cut before the payoff line.
- Get it in one of three ways:
  - a library track with a license that covers social platforms and paid ads
  - a commissioned track
  - a generated track from a music tool whose terms grant commercial use
- Keep the license or the terms page, with the date, in the project folder.
- Never use a famous recording or a film score, and never use the reference video's music.
- Effects: paper tear, paper slide, rubber stamp, soft whoosh, a soft hit for the reveal. Use library effects with a clear license, or record them with real paper.
