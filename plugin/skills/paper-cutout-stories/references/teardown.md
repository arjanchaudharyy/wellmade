# Teardown of the reference reel

This is a decode of one third-party reel: an 89 s, 720x1280, 30 fps vertical video in Hindi. It tells how a painter's loss led to the telegraph, Morse code, the barcode, and the QR code. The brief calls it a Men's Day story. No Men's Day card or line appears in the picture or the voice. The tribute is in the story itself.

Use this file for rules and numbers only. Do not copy the reel's frames, characters, layouts, or music.

## Method

- Contact sheets at 1 fps (overview), 2 fps (beats), and 10 fps (moves). Full-size stills of key shots.
- Cuts from `ffmpeg -vf "select='gt(scene,0.3)',showinfo"`, then checked by eye. A lower threshold (0.15) found the dark cut at 51.97 s. The 10 fps strips show a second dark cut at 46.95 s.
- Voice from `whisper-cli` (large-v3-turbo, `-l hi`), checked against the burned-in captions. Whisper put words 0.3 to 0.5 s early after pauses, so the times below come from the caption frames.
- Caption sync: the frame where the card's ink pixel count rises, against voice onsets from a 10 ms RMS envelope.
- Loudness from `ffmpeg -af ebur128=peak=true`. Music presence from the side channel (L minus R), because the voice is mono in the centre.
- Pixel measurements were taken at 720 wide. Multiply by 1.5 for 1080x1920.

## Beat sheet

Times are shot boundaries. The narration and the caption text are the creator's own words, so this file leaves them out. It keeps the story part, the picture, the caption load, the motion, and the sound.

| Time (s) | Part | Picture | Caption cards | Motion | Sound |
| --- | --- | --- | --- | --- | --- |
| 0.00 to 3.80 | 1 hook | Wide chai stall. A vendor puppet pours tea. Tape holds a QR code on the stall. | 2 cards, 11 words, 4 red | Hold 0.75 s, then a crash push into the QR in about 0.5 s. Scan brackets appear on the QR. | Voice starts at 0.75 s. Music low (side channel about -45 dB). |
| 3.80 to 7.37 | 1 hook | Town square with bunting. A general waves from a stage. A crowd of heads in the foreground. | 3 cards, 14 words, 3 red | Arm wave on twos. A name tag drops in. An empty gold frame pops in. |  |
| 7.37 to 9.73 | 2 past | An office. An old man hands a money bag to the young painter, who holds a palette. | 1 card, 5 words, 2 red | A "$1,000" sign grows in over 0.5 s. |  |
| 9.73 to 13.77 | 2 past | Family portrait at home: wife, two children, painter with the money bag. | 3 cards, 13 words, 1 red | Heads tilt, a child waves, the painter lifts the bag. Slow push in. |  |
| 13.77 to 16.73 | 2 past | Paper map. Pinned paper labels for two cities. A carriage on a dotted route. | 2 cards, 8 words, 3 red | The route draws on behind the carriage in about 1.5 s. A red "4 DIN" rubber stamp slams on. | Music comes up about 10 dB between 15.5 and 16.2 s. |
| 16.73 to 19.60 | 2 past | House at sunset, sky in flat stripes. The family waves. A carriage waits. | 2 cards, 9 words, 1 red | The carriage leaves. The wife waves on twos. |  |
| 19.60 to 22.50 | 2 past | A hall with columns. The general sits. The painter points at a portrait on an easel. | 2 cards, 9 words, 1 red | A hand slides in from the right with a red-sealed letter. |  |
| 22.50 to 25.60 | 2 past | Close-up. The painter lowers the letter and shows his face. | 2 cards, 7 words, 2 red | Face swap: shocked (round eyes, open mouth), then sad. |  |
| 25.60 to 28.57 | 2 past | A rider on a road. Sun, then dusk, then night. | 2 cards, 10 words, 3 red | The sky changes in place. Calendar pages fly across the frame. |  |
| 28.57 to 31.23 | 2 past | Night, rain. The rider gallops close to camera. Two shots. | 2 cards, 7 words, 0 red | Horse legs are separate pieces, on twos. Rain layer on ones. |  |
| 31.23 to 32.33 | 2 past | A grey house. He stands at the gate with the horse. | 1 card, 5 words, 0 red | Hold. |  |
| 32.33 to 34.10 | 2 past | An empty room: an empty rocking chair with a shawl, a cold fireplace, a small portrait, a candle. | 1 card, 5 words, 0 red | Slow push. |  |
| 34.10 to 36.40 | 2 past | Close on the portrait of the wife, a candle below it. | 1 card, 4 words, 4 red (all red) | Light change: the candle glow dies and the room goes cold blue in about 1 s. |  |
| 36.40 to 42.03 | 2 past | Graveyard in rain. A tombstone with initials. He walks in and reaches out, a tear on his cheek. | 5 cards, 19 words, 5 red | Walk on twos. On "TOOT" (41.2 s) the frame tears down the middle. The dark gap opens to about 35% of the width in 0.7 s, then a hard cut. |  |
| 42.03 to 44.10 | 2 past | The crumpled letter with its red seal on wet ground by the grave. | 2 cards, 6 words, 2 red | Slow push. |  |
| 44.10 to 46.95 | 3 turn | A night study: clock, window with moon, candle. He writes, then holds his head. | 2 cards, 10 words, 1 red | Push about 6% in 2.6 s. Arm to head on twos. |  |
| 46.95 to 51.97 | 3 turn | A workshop. A wall calendar, notes pinned on the wall, a window, batteries, a magnet, a device. | 3 cards, 16 words, 2 red | Date flip: 1826, 1830, 1835, 1837, 1844, one change every 0.5 to 1 s. The window goes day and night. Notes pile up. |  |
| 51.97 to 53.17 | 3 turn | The desk, wider. A wire runs from the device out of the frame. | 2 cards, 5 words, 0 red | A spark runs along the wire. |  |
| 53.17 to 55.40 | 3 turn | Night field. Telegraph poles go back to the horizon. | 1 card, 5 words, 0 red | A light pulse runs along the wire. |  |
| 55.40 to 60.13 | 3 turn | The same map as 13.77 s (callback). | 3 cards, 17 words, 4 red | Poles draw on along the route. A red line strikes the "4 DIN" stamp. A stopwatch and a "4 SECOND" sticker pop in. |  |
| 60.13 to 62.45 | 4 chain | A dark stage. A spotlight falls on a curtain. | 1 card, 5 words, 0 red | Hold, then a fade to a red glow. |  |
| 62.45 to 63.83 | 4 chain | A circus poster with mustard and teal rays. The old hero stands in front. | 1 card, 2 words, 2 red (all red) | Title letters slam in one by one with confetti. | Assumed hit on the reveal (not verified). |
| 63.83 to 65.97 | 4 chain | The old hero at a telegraph key. Paper tape runs out. | 1 card, 4 words, 2 red | A dot and a dash pop in above. |  |
| 65.97 to 71.00 | 4 chain | Sand on a beach. A finger draws dots and dashes. | 3 cards, 15 words, 5 red | The marks stretch down into long lines. A barcode label slides in over them. |  |
| 71.00 to 73.53 | 4 chain | A conveyor belt. A press stamps a barcode on a milk carton, a book, a pill box. | 2 cards, 8 words, 1 red | The belt scrolls. The press comes down on each item. |  |
| 73.53 to 76.93 | 4 chain | A barcode card on teal. | 2 cards, 9 words, 4 red | The barcode breaks into squares and becomes a QR in about 0.6 s. Scan brackets appear. |  |
| 76.93 to 79.73 | 4 chain | Four shots: a phone pays at a tea stall, a cinema ticket with popcorn, a paper plane over a city, a boarding pass. | 2 cards, 6 words, 0 red | Shots of 0.47 to 0.93 s. Slide and push transitions with a paper edge. |  |
| 79.73 to 83.20 | 4 chain | A busy street of bright shops. QR codes pop onto every shop. | 2 cards, 8 words, 2 red | Pops on the words. |  |
| 83.20 to 88.88 | 5 payoff | The QR card rips in two and shows the night study: the young painter, the wife's portrait on the wall, the moon. | 3 cards, 18 words, 2 red | Rip in 0.3 s. Light change: blue night to warm gold in about 2 s. The portrait glows. He stands tall. The video ends on the picture, with no end card. | Music drops out from 84.75 to 85.35 s, before the key word of the last line. |

## The extracted system

### Palette

Sampled from frames. Values are approximate, because grade and grain shift each pixel.

| Role | Hex |
| --- | --- |
| Caption card cream | `#F4E2C6` (range `#F3E1C1` to `#FDE9C9`) |
| Caption ink navy | `#181C28` |
| Caption red | `#C02810` |
| Title red (poster) | `#D46241` |
| Stamp red | `#C25136` |
| Map land | `#FAE7BD` |
| Map sea | `#4D808B` |
| Route dots | `#A25B42` |
| Poster mustard | `#E6B156` |
| Poster teal | `#365D60` |
| Present-day teal background | `#4B8589` |
| Curtain maroon | `#3F1617` |
| Coat navy | `#313645` |
| Vest mustard | `#C18329` |
| Skin | `#F2BF95` |
| Hair brown | `#614B35` |
| Interior beige wall | `#E2D0B4` |
| Chai stall orange-brown | `#BE8049` |
| Night interior wood | `#241811` |
| Storm sky | `#7C8590` |
| Graveyard grass | `#3E483B` |
| Tear gap | `#10131E` |

The past uses browns and greys. The present uses teal, mustard, and bright shop colours. Red marks emotion and numbers in both.

### Caption card and type

- The card is cream torn paper. All four edges are rough. It has a soft shadow under it.
- Card centre: x 50%, y 75.4% of height. At 1080x1920: centre (540, 1448).
- Card width: 475 to 490 px at 720 wide on most cards, so about 730 px at 1080 (68% of the width). Some cards are narrower (about 335 px at 720). The width does not grow word by word.
- Card height: 91 px (1 line) and 149 px (2 lines) at 720, so 137 px and 224 px at 1080. The card grows around its centre.
- Text: left aligned, 44 px from the card's left edge at 720 (66 px at 1080). Cap height 43 px at 720 (65 px at 1080). Line pitch 70 px at 720 (105 px at 1080).
- Letters: Latin capitals, heavy and semi-condensed, with a small dark drop shadow and a slight per-letter tilt. The captions are not in Devanagari.
- Closest free Google fonts, compared side by side with a caption crop:
  - **Oswald 700**: the best match for width and weight. Add per-letter jitter.
  - **Anton**: narrower and taller. Use it when lines are long.
  - **Passion One 700**: rounder and friendlier.
  - For the name title, use **Archivo Black** with a white outline. It matches the wide, heavy poster letters.
- A new card fades in over 3 frames (0.1 s). Each word pops in over 2 to 3 frames: it starts larger and blurred, then settles.
- About 50 cards in 89 s. There are 3 to 6 words on each card and at most 2 lines. About 1 word in 6 is red.

### Textures

- A paper-fibre texture over the whole frame, including the caption card.
- The texture does not boil. In held shots, its fine detail is the same from frame to frame (correlation 1.00 at full size). In moving shots, it moves with the picture. So it sits on the layers, not on the screen.
- Every character and prop has a white cut edge, 3 to 4 px at 720 (4 to 6 px at 1080).
- Rain is a separate layer of thin streaks. Clouds are flat paper shapes with a darker edge.

### Shot types

- Wide establishing set with a character puppet (stall, town square, house, graveyard).
- Medium two-shot (painter with patron, painter with general).
- Close-up face for the shock beat. Only one in the reel.
- Insert on an object (QR code, letter, portrait, barcode, calendar).
- Map with route, labels, stamp.
- Poster shot for the name reveal.
- Fast list montage, four shots under 1 s each.

### Camera

- Most shots push in slowly: 2 to 6% across the shot. Reliable fits: 4% in 0.9 s, 6% in 2.6 s.
- The hook uses one crash push of about 0.5 s into the QR.
- Puppets animate on twos (pose changes every 2 frames). The camera, rain, and background scroll move on every frame. The frame-difference pattern measures this.

### Transitions

- Hard cut: about 24 of the 32 shot changes.
- Paper tear: once, on the heartbreak word, 41.2 to 42.03 s.
- Rip apart: once, from the QR to the final scene, 83.1 to 83.4 s.
- Slide or push with a paper edge: only in the list montage, 76.9 to 79.7 s.
- Fade through dark: once, into the name reveal, 62.2 to 62.45 s.
- In-shot light change: twice, the candle dying at 34 to 36 s and the warm-up at 86.5 to 88.5 s.

### Pacing

- 262 words in 87 s of speech: **3.0 words a second**.
- 33 shots. Mean 2.69 s, median 2.53 s, shortest 0.47 s, longest 5.68 s. Quarter points 1.53 s and 3.47 s.
- 8 shots are under 1.5 s (the list and the rider). 6 shots are over 4 s (the family, the graveyard, the workshop, the map callback, the beach, the end).
- The picture cuts about 3 frames before the first word of a sentence (3 clean voice onsets: +0.08 to +0.10 s). The new card comes with the word, a median 0.2 s after the cut (21 cuts, range 0.12 to 0.5 s). The old card stays over the new shot until then.
- Caption words appear on the voice onset. Over 7 onsets that follow a pause, the median offset is 0 s (range -0.3 to +0.12 s).

### Loudness and sound

Measured:
- Integrated loudness -14.1 LUFS. Loudness range 3.3 LU. True peak -0.6 dBFS. Aim at -1 dBTP or lower in your own mix.
- The voice is mono in the centre. The side channel sits 17 dB under the mid channel over the whole reel.
- The music (side channel) is about -45 dB for the hook and the setup. It comes up about 10 dB between 15.5 and 16.2 s, on the separation.
- The music drops out for 0.6 s, from 84.75 to 85.35 s, inside the payoff line, just before its key word.
- About six clear side-channel onsets (near 1.9, 2.35, 5.4, 5.9, 20.7, 35.8 s).

Not verified, because an agent cannot hear: the instruments, the genre, and the exact effects. Listen before you copy any sound idea.
