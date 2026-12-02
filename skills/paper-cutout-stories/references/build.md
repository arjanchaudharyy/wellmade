# Build the video in code

Build in Remotion (or any frame-exact HTML timeline). Every frame must be a pure function of time, and every timed event must come from the voice's word times. Read the current Remotion docs before you use an API, because it changes.

The repo's shared word-timed reel engine is at `skills/collage-reels/template/`. It reads one `reel.json` and the voice's `words.json`, and puts every scene and item on a spoken phrase. Read `skills/collage-reels/references/reel-json.md` for every field before you write a reel. Every block below is in the engine and was tested. The tested example is `skills/collage-reels/template/examples/paper-cutout.reel.json`, with its art from `examples/make_story_assets.py`. For sound, see the `sound-design` skill: `tools/sound.py sfx --style paper` makes the palette.

All sizes are for 1080x1920 at 30 fps. "Measured" means the number came from the reference reel. "Chosen" means it is a starting value that matches the look; tune it by eye.

## The pipeline

1. Put the voice in `public/voice.wav` and its word times in `voice/words.json` (`[{ "w", "s", "e" }]`, seconds).
2. Put the layers, puppet parts, and props in `public/`.
3. Write `reel.json`: one scene for each shot of the beat sheet, each with a `from` phrase, a camera, a look, and its items.
4. Run the plan step. Fix every error it prints (a phrase the voice does not say, a missing file).
5. Render. Make contact sheets every 0.5 s. Check them against the checklist in `SKILL.md`.
6. Mix voice, music, and effects. Master to -14 LUFS, true peak -1 dBTP or lower.

## The global look

Apply the same look to every scene, in this order from the bottom up: the scene, the paper texture, the grade, the vignette. The caption card sits above all of them except the texture.

- **Texture (measured: it does not boil).** A paper-fibre texture, multiply blend, opacity 0.25 to 0.35. Put it on the layers or under the camera, so it moves with a push. Do not animate it on its own. A boiling texture looks like video noise, not paper.
- **Grade (chosen).** Warm: sepia 0.15 to 0.25, saturation 0.9, contrast 1.05.
- **Vignette (measured).** Corners sit at 45 to 60% of the centre brightness. Use a radial ellipse, clear to 50% of the radius, then dark brown `rgba(20,10,0,0.6)` at the corners.
- **Cut edge (measured: 4 to 6 px).** Give every character and prop a 5 px white edge. Add a contact shadow `0 4px 6px rgba(0,0,0,0.3)`. Add it in code, so it is the same on every piece.

In the engine: put `grade`, `vignette`, and `texture` in the top-level `look`, so every scene gets them. The texture follows the camera. Add `"edge": 5` to every character and prop.

## The building blocks

### 1. Torn-paper caption card

| Property | Value |
| --- | --- |
| Card centre | x 540, y 1448 (75.4% of height) (measured) |
| Card width | 730 px on most cards. It does not grow word by word. (measured) |
| Card height | 137 px for 1 line, 224 px for 2 lines. It grows around its centre. (measured) |
| Paper | `#F4E2C6`, all four edges torn, 4 to 6 px deep. Shadow `0 6px 12px rgba(0,0,0,0.35)`. |
| Text | Left aligned, 66 px from the card's left edge (measured). Oswald 700, 80 px, cap height 65 px, line pitch 105 px, uppercase. |
| Ink | Navy `#181C28`. Red `#C02810` for the highlight words. |
| Letter shadow | `2px 2px 0 rgba(0,0,0,0.35)` |
| Letter jitter | Rotation within ±2.5 degrees, baseline within ±2 px, seeded so it never changes between frames (chosen) |
| Card in | Opacity 0 to 1 over 3 frames, linear. No scale. (measured) |
| Word in | On its voice onset (measured: median offset 0 s, 7 checks). Scale 1.35 to 1.0 and blur 6 px to 0 over 3 frames, ease out cubic (chosen to match the stills). |
| Card out | Instant, on the frame the next card comes in |
| Limits | 2 lines, about 16 characters on a line, 3 to 6 words on a card |

Rules for the plan step:
- Start a new card on a phrase boundary. If a phrase needs a third line, split it into two cards.
- The caption words can differ from the spoken words (romanized captions over a Devanagari voice). Make a caption-script copy of `words.json`: one row for each spoken word, the romanized word, and the same times ("चार" becomes "4"). Keep the original as `voice/words.spoken.json`. Save the copy as `voice/words.json`, because the plan step reads that path. Then every phrase anchor and every `sync` works in the caption script.
- The plan step matches letters in any script, so Devanagari anchors work. You still need the romanized copy when the captions and the voice use different scripts, because `sync` matches caption words against spoken words.
- Draw the card on a track above the scenes, so it stays still through cuts and tears.
- Cut the picture about 3 frames before the first word of a sentence. Set the top-level `lead` to 0.1 s for this. The old card stays until that word (measured: a median of 0.2 s after the cut).

In the engine: put the cards in the top-level `captions` track and their look in `captionStyle`: `{"sync": true, "reveal": "pop", "enter": "fade", "jitter": 2.5, "letterShadow": true, "align": "left", "font": "Oswald", "weight": 700, "size": 80, "lh": 1.1, "padX": 66, "padY": 24, "w": 730, "y": 1448}`. With `lh` 1.1 and `padY` 24, a 1-line card is 136 px and a 2-line card is 224 px. The plan step warns when a card has more than `maxChars` (40). Keep cards to about 28 characters, or they wrap to 3 lines.

### 2. Parallax layers

- Each scene has 3 to 5 layers: background, midground, characters, foreground, and sometimes weather (rain).
- Under a camera push, a layer scales by `1 + (camera - 1) x depth`. Use depth 0.35 for the background, 0.7 for the midground, 1.0 for the characters, and 1.3 to 1.5 for the foreground.
- For a sideways move (the rider on the road), drift each layer: background 6 px/s, midground 14 px/s, foreground 30 px/s (chosen).
- Rain and dust move on every frame. Puppets move on twos.

In the engine: `layer` with `depth` for the push, and `drift: [px/s, px/s]` for a side move.

### 3. Puppet with keyframed part rotations

- A puppet is a group of part images. Each part has a pivot, a position on its parent, a z order, and a parent.
- **Step on twos (measured).** Sample the puppet's keys every 2 frames and hold. The camera stays on every frame.
- Idle: sway 1 to 3 degrees on the torso and head, period 1.5 to 2.5 s, phase seeded for each puppet.
- Gesture: 20 to 60 degrees on an arm in 6 to 10 frames, ease in-out cubic, landing on a word.
- Head tilt: within ±5 degrees.
- Face state: swap the head image on a word, with no blend ("shocked" on the letter, "sad" one card later).
- Walk: 4 poses on twos, so one step takes 8 frames. Body bob 6 px. Move the root across at a steady speed.

In the engine: draw every part on the same canvas size and place them at the same `x`, `y`, and `w`. Give each part an `origin` at its joint, `keys` for gestures, `step: 2`, and `swap: [["letter", "head-shocked.png"]]` for face states. Parts do not inherit a parent's rotation, so keep the body still while a limb moves. A walk is a `frames` item with 4 poses and `hold: 2`, moved with `drift`.

### 4. Map route draw-on

- Dots 9 px wide, 18 px apart (chosen to match the stills). Colour `#A25B42` (measured).
- The route draws from start to end in 1.5 s, ease in-out cubic (measured: about 1.5 s).
- A follower image (a carriage) rides the head of the route and turns with the path.
- City labels are paper tags with a brass pin. Each drops in with a 0.25 s overshoot, before the route starts.
- Small markers along the route pop in as the head passes them.
- For the callback, draw a second line of objects along the same route (telegraph poles every 70 px), one by one, in 1.2 s.

In the engine: `route` with `follower: {"src", "w"}` and `along: {"src", "every": 70, "w"}`. City tags are `layer` items with `enter: "drop"` and `edge: 5`. For markers, use `along`, or `layer` items timed to the head.

### 5. Date flip

- A wall calendar 370x400 px, with a red header band 70 px tall and the year in Oswald 700 at 150 px, navy.
- Change the year on a list of times or phrases. The reference changes 4 times in 3.5 s: 1826, 1830, 1835, 1837, 1844 (measured).
- The old page tears off: it lifts, turns -25 degrees, and flies up 300 px in 8 frames, ease in quad. The new year is already under it.
- Hold each year at least 0.4 s, so the eye can read it.

In the engine: `dateflip` with `values: [[0, "1826"], [0.4, "1830"], ["1844", "1844"]]` and `header`.

### 6. Stamp slam

- Size about 360x225 px, turned -4 degrees, colour `#C25136`, double border (6 px and 3 px), the caption font inside.
- Distress: knock out 20 to 30% of the ink with a seeded noise mask. Multiply blend at 0.9 opacity.
- Slam: scale 1.6 to 1.0 in 4 frames, ease in quad. Then 1.0 to 1.03 to 1.0 in 4 frames.
- Camera shake: 6 px, decaying to 0 in 4 frames.
- Strike-out for the callback: a red marker line, 14 px thick, at -20 degrees, draws across in 0.25 s on its word.

In the engine: `stamp` with `rot`, `font`, `distress: 0.25`, `shake: 6`, and `strike: {"at": "seconds", "angle": -20}`. It slams in 4 frames with a 1.03 bounce.

### 7. Title letter slam

- Two lines, wide heavy letters (Archivo Black) with an 8 px white outline and a drop shadow. Line 1 in title red `#D46241`, line 2 in navy.
- Each letter flies in from scale 2.6, a random rotation within ±20 degrees, and opacity 0. It lands in 5 frames, ease out back (overshoot 1.08).
- Stagger 1 to 2 frames between letters. Line 2 starts about 0.4 s after line 1 lands (measured: line 1 in about 0.2 s, line 2 lands 0.5 s later).
- A confetti burst of 30 to 40 small paper squares in the palette, falling for 1.5 s.

In the engine: `title` with `lines`, `colors`, `font: "ArchivoBlack"`, and `confetti: 36`. Its default `mode` is `slam`.

### 8. Camera push

- Slow push: scale 1.00 to 1.04 across the shot (measured range 1.02 to 1.06), ease in-out sine. Push toward the subject, not the frame centre.
- Crash push (the hook only): go from the wide set to one object in 0.5 s (measured). Use ease in-out cubic. End at about 4 times scale, centred on the object. Add 2 frames of motion blur in the middle.
- Never push in two shots in a row at the same speed. Alternate with a hold.

In the engine: a slow push is `camera: {"from": 1, "to": 1.04, "focus": [x, y]}`. A crash push is `camera: {"keys": [["the code", {"scale": 4, "x": 380, "y": 980, "dur": 0.5}]]}`. A shake is the scene `shake`, or `shake` on a stamp.

### 9. Transitions and light

- **Tear (timing and gap measured, shape chosen).** On the heartbreak word, the frame splits along a jagged vertical line near the centre. Use a zigzag amplitude of 25 px and segments of 40 to 60 px. The halves move apart to a gap of 380 px (35% of the width) in 0.7 s, ease out cubic. Each half turns up to 1.5 degrees. The gap is `#10131E`. Each torn edge has a 5 px white fibre edge. Cut to the next shot after 0.83 s.
- **Rip apart (measured).** The same torn line, but the halves leave the frame (±600 px) in 0.3 s, ease in cubic. The next scene is already under them.
- **Fade through dark (measured).** 0.25 s down to `#0B0806`, then cut in. Use it only before the name reveal.
- **Paper slide (montage only).** The next shot slides in over the old one in 0.2 s. A torn paper edge leads it.
- **Light change (timing measured).** Change the grade inside one shot. Go warm to cold blue in 1.0 s when a candle dies. Go cold to warm gold in 2.0 s on the payoff. Add a glow (radius 18 px, `#FFC56A`) on the key object.
- **Time passing.** Calendar pages fly across the frame (3 to 5 pages, 0.6 to 0.9 s each, 90 to 180 degrees of spin). The sky changes in place: two or three sky layers cross-fade in 0.8 s each.

In the engine: the scene `tear: {"at": "phrase", "dur": 0.7, "gap": 0.35}`, `in: "rip"`, `in: "dark"`, and `gradeKeys` for a light change. For a paper slide, use a whip. For page flybys and sky cross-fades, use `layer` items with `keys` (on `x`, `y`, `rot`, and `o`).

## A scene in `reel.json`

The example is an invented story: a grandmother walks her recipe book from her village to the city. Every field here is in the engine.

```json
{
  "lead": 0.1,
  "scenes": [
    {
      "from": "shehar tha",
      "in": "cut",
      "camera": { "from": 1.0, "to": 1.04 },
      "grade": { "warm": 0.2, "sat": 0.9, "contrast": 1.05 },
      "vignette": 0.6,
      "texture": 0.3,
      "items": [
        { "kind": "layer", "src": "map/land.png", "w": 1350, "depth": 0.35, "enter": "none" },
        { "kind": "layer", "src": "map/tag-village.png", "w": 280, "x": 300, "y": 360, "enter": "drop", "edge": 5 },
        { "kind": "layer", "src": "map/tag-city.png", "w": 260, "x": 780, "y": 1080, "enter": "drop", "edge": 5 },
        { "kind": "route", "at": "shehar tha", "points": [[300, 430], [460, 640], [620, 820], [780, 1010]],
          "dur": 1.5, "color": "<route hex>", "stroke": 9, "dash": "0 18",
          "follower": { "src": "map/walker.png", "w": 110, "rotate": false } },
        { "kind": "stamp", "at": "500", "text": "500 KM", "x": 740, "y": 640, "rot": -4, "color": "<stamp hex>",
          "font": "Oswald", "distress": 0.25, "shake": 6 },
        { "kind": "caption", "at": "shehar tha", "text": "SHEHAR THA 500 KM DOOR,", "sync": true, "hl": ["500", "km"],
          "align": "left", "font": "Oswald", "size": 80, "w": 730, "y": 1448 }
      ]
    }
  ]
}
```

This reel assumes the romanized copy of `words.json`, so "shehar tha" and "500" are words the plan step can find. In a full reel, put the caption in the top-level `captions` track instead, so it stays still through cuts.

## Editing mode: restyle existing narrated footage

Use this mode when someone gives you a narrated video and wants it in this look. Examples: a talking head, a voice over stock footage, a screen recording with voice. Get written permission for footage you did not make.

1. **Keep their voice.** Extract it: `ffmpeg -i in.mp4 -vn -ac 1 -ar 48000 voice.wav`. It is the timeline.
2. **Get word times.** Run a word-level recognizer. Recognizers often start a word early after a pause (0.3 to 0.5 s in the reference test). Check each of those words against the waveform.
3. **Write the beat sheet** from the transcript. Mark the hook object, the turn, and the payoff. If the story has no turn, tell the user before you build.
4. **Pick a treatment for each beat:**
   - **Redraw.** Replace the picture with paper scenes (the best result, the most work).
   - **Paper frame.** Put the footage inside a torn paper card on a paper desk background. Hold it on twos (`fps=15,fps=30`). Apply the grade, texture, and vignette over it.
   - **Cut-out speaker.** Remove the background around the speaker. Add the 5 px white edge and hold on twos. Place the speaker on a paper set like a puppet.
   - **Insert.** Keep the footage and cut away to paper inserts (map, date flip, stamp, title) on the key words.
5. **Replace their captions** with the torn card. Remove burned-in captions by a crop, or cover them with a paper band. Never stack two caption styles.
6. **Re-master** the mix to -14 LUFS after you add music and effects.

Do not mix a fully live-action shot next to a full paper shot without a frame or a cut-out. The jump in texture breaks the illusion.

## Checks before you show anyone

- Contact sheets every 0.5 s, and 10 fps strips around every tear, slam, and title.
- Caption sync: for each card, find the frame where each word's ink appears. Compare it with the voice onset from a 10 ms RMS envelope. Aim for every word within 0.1 s.
- Twos check: frame differences on a puppet must alternate high and near zero. The camera must not.
- Loudness: `ffmpeg -i out.mp4 -af ebur128=peak=true -f null -` reads -14 LUFS and a true peak at or below -1 dBTP.
