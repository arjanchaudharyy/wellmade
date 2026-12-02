# Teardown: a hand-drawn festival short, reposted as a 9:16 post

This file records what one reference video does, frame by frame. Use the numbers as targets. Do not copy the art.

- **Reference:** a hand-drawn 2D animation of Lakhey at Indra Jatra (Kathmandu). The end card credits the artist by their handle. This file leaves the handle out.
- **Rights:** the video belongs to its artist. This repo keeps no frame, still, or trace of it. Only the measurements are here.
- **File:** 720x1280, H.264, 30 fps constant, 577 frames, 19.23 s. AAC stereo, 44.1 kHz.
- **Method:** all 577 frames were extracted. Contact sheets were made at 6 fps and at 30 fps. Frame differences, k-means colour, block matching, and ffmpeg `ebur128` gave the numbers. `whisper-cli` (large-v3-turbo) gave the transcript.

## Shot by shot

Times are in seconds. Frame numbers start at f0. "Threes" means one new drawing every 3 frames at 30 fps (10 drawings per second).

| # | Time | Frames | Shot | Drawing | Motion | Cadence | Sound |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.00-2.10 | f0-f63 | **Establishing character.** A boy in a yellow shirt, chest-up, centred. He stares, mouth open. A painted crowd and pagoda roofs fill the back. A cyan sky strip shows at the top. | Painterly digital brush. Soft dark-brown outline. Flat warm skin with one light rim. Muted grey-brown crowd. | Almost still. The face and the crowd boil. A slight scale drift. No action. The stare is the action. | Threes. 21 drawings, every hold is 3 frames. No loop. | Quiet music bed, about -22 dBFS short-term. |
| 2 | 2.13-5.13 | f64-f153 | **Reveal.** Hard cut. The Lakhey dancer in profile: a huge red mane, a red mask, a bulging eye, a tongue. A wooden temple and the crowd behind. | Same brush. Saturated red-orange mane with dry-brush texture. | The mane flows. The background moves on every frame (a camera drift). The character changes on threes. | Mixed. Character on threes (30 drawings). Background changes on every frame. | The bed rises slowly to about -19 dBFS. |
| 3 | 5.13-5.40 | f154-f162 | **Turn.** The dancer swings the head to face the camera. | f156 and f159 are blurred smear frames. They are not cross-dissolves of their neighbours. | A fast turn: 5 images in 9 frames. | Holds of 2, 1, 2, 1, 3. The smears hold 1 frame. | **Low-end hit at 5.20 s.** The low band jumps about 20 dB. Short-term level jumps from -19 to -12 dBFS. |
| 4 | 5.43-5.50 | f163-f164 | **Flash.** Two impact frames. | Frame 1 blooms orange (mean RGB 222, 138, 33). Frame 2 is near white (mean RGB 224, 213, 125). | Light blows out the picture. | Ones. | Inside the hit. |
| 5 | 5.50-6.07 | f165-f181 | **Ink close-up.** The mask front-on in white ink on black. Flame curls boil. Speed lines radiate. | Woodcut-like white line `#e9f8f8` on `#010204`. Heavy hatching. f165 is a one-frame blend of ink over red. | f172-f174 is a **negative** impact (black lines on white) for 3 frames. Then back to white on black. | Holds of 3 and 4. | Onset at 5.49 s. |
| 6 | 6.07-7.27 | f182-f217 | **Expressionist close-ups.** Painted frames step closer: full figure with flowers, figure on yellow, face in flaming hair, face, eyes, one eye, pupil. | A new painting for each step. Thick hatch strokes. Flat saturated fills in red, orange, and yellow. | **Stepped zoom.** Each cut is a closer framing. No tween between them. 11 drawings in 1.2 s. | Threes, some fours. | Dense onsets from 6.1 to 7.1 s. A bright noise rise at 6.75-7.0 s (spectral centroid 3.3 to 4.2 kHz). |
| 7 | 7.27-7.57 | f218-f226 | **Match cut to colour.** The dark pupil fills the frame and becomes flat red. | Flat red `#a62000` with a vignette. | A 9-frame hold (0.30 s). Total stillness after the rush. | Hold. | Track body continues. |
| 8 | 7.57-12.63 | f227-f379 | **Symbol.** A gold line mask sits on red. Gold sparks fly around it. A blurred orange haze (the mane, out of focus) drifts at the bottom. | Gold `#ebc357` line art with scratchy vertical hatching. 40% of the picture width, 47% of its height, centred. | Resolves from a scribble blob (7.57-8.7 s). Then it stays in place. Only a 4-drawing boil moves it. 3 to 9 sparks per drawing, re-placed on each drawing. Fades out 11.6-12.6 s. | Threes. Loop period 12 frames (0.40 s). | -12 to -17 dBFS. Onsets at 8.08, 9.16, 9.51, 10.07, 10.53, 11.53 s. |
| 9 | 12.63-12.80 | f380-f383 | Red hold. | Flat red. | Still. | Hold. | |
| 10 | 12.80-15.60 | f384-f468 | **Title.** "Lakhey" in hand lettering. | Gold `#e6c353` letters built from vertical hatch strokes. 64% of the picture width. | **Fades in** whole over 0.70 s (12.80-13.50). Holds with a 4-drawing boil to 15.00. Then **erodes**: hatch strokes drop out until nothing is left (15.00-15.60). It does not write on stroke by stroke. | Threes. Loop period 0.40 s. | The track decays to -18 to -20 dBFS. |
| 11 | 15.60-16.10 | f469-f482 | Red hold. | Flat red. | Still. | Hold. | |
| 12 | 16.10-19.23 | f483-f576 | **Credit.** "Animation / by: / <the artist's handle>" and a small doodle self-portrait. | Thin orange-gold marker line, about `#e4a83d`. Spans 82% of the picture width. | Fades in whole over 0.50 s. Holds 2.6 s to the last frame with a 4-drawing boil. | Threes. Loop period 0.40 s. | About -20 dBFS. No fade-out. The sound stops with the picture. |

### Time budget

| Part | Seconds | Share |
| --- | --- | --- |
| Establishing character | 2.1 | 11% |
| Reveal | 3.0 | 16% |
| Turn, flash, ink, expressionist run | 2.1 | 11% |
| Red hold | 0.3 | 2% |
| Symbol | 5.1 | 26% |
| Title (with holds around it) | 3.0 | 16% |
| Credit (with the hold before it) | 3.6 | 19% |

The climax (the turn and the hit) lands at 5.2 s, which is 27% into the video. The second half is calm: symbol, title, credit.

## Extracted numbers

### Letterbox geometry

The post is 720x1280. Every number below scales by 1.5 to 1080x1920.

| Part | At 720x1280 | At 1080x1920 |
| --- | --- | --- |
| Top black band (caption bar) | y 0-347, 348 px | y 0-521, 522 px |
| Picture | y 348-931, 720x584 | y 522-1397, 1080x876 |
| Bottom black band | y 932-1279, 348 px | y 1398-1919, 522 px |
| Caption line 1 ink | y 186-238, x 104-613 | y 279-357 |
| Caption line 2 ink | y 256-306, x 147-534 | y 384-459 |
| Caption baselines | y 231 and y 300 | y 347 and y 450 |
| Caption cap height / x-height | 40 px / 30 px | 60 px / 45 px |
| Gap from caption ink to picture | 42 px | 63 px |

- The picture is centred on the vertical axis. The top and bottom bands are equal.
- **The picture is not 16:9.** It is 1.233:1 (720x584). A 16:9 picture at the same width is 720x405 (1080x608). The artist cropped the sides, or drew at a near-5:4 frame. Treat the aspect as a choice. Both presets are in `build.md`.
- The caption sits low in the top band, 42 px above the picture. It is centred. Line 1 fills 71% of the width.
- Caption colour is pure white `#ffffff` on pure black `#000000`. It is static for all 19.23 s. It has no shadow, no box, and no animation.

### Caption font

The caption looks like a phone editor's built-in condensed serif. Its name is unknown. These free Google fonts were rendered at cap height 40 px and measured against it.

| Candidate | x-height / cap | Line 1 width (target 510) | Verdict |
| --- | --- | --- | --- |
| Noto Serif, wdth 62.5, wght 500 | 0.76 (target 0.75) | 543 | **Nearest.** Set letter-spacing to about -0.02 em. |
| Roboto Serif, wdth 50, wght 400 | 0.72 | 525 | Close. Slightly lighter. |
| Instrument Serif | 0.70 | 454 | Too narrow and too thin. |
| Newsreader, Source Serif 4, PT Serif, Libre Caslon Text | 0.66-0.72 | 569-624 | Too wide. |

At 1080x1920, set the size to 84 px, the line pitch to 104 px, and the first baseline to y 347.

### Palette (hex, from k-means on each shot)

| Shot | Main colours, largest first |
| --- | --- |
| Boy | `#6a5f51` `#5f4b38` `#e2b23d` (shirt) `#52371d` `#9b785a` `#57a1a2` (sky) |
| Reveal | `#724220` `#631208` `#c34113` `#901a0a` `#986b4e` `#61b8bf` (sky) |
| Ink | `#010204` `#e9f8f8` `#c1cbcc` `#949b9c` |
| Expressionist | `#e44c0d` `#e60c0d` `#e19d0e` `#e5e034` `#a6180a` `#e5eed3` |
| Red field | `#a62000` centre, `#731600` edge |
| Gold line (mask, title) | `#ebc357`, `#e6c353` |
| Credit line | about `#e4a83d` |
| Haze | `#b94c0c` `#cb7831` |

- The red field has a vignette. The centre is RGB 167, 32, 0. The corners are RGB 111, 22, 0. The corners are 34% darker.
- The expressionist frames use only warm hues plus one near-white. No blue, no green.
- The establishing shots carry the only cool colour: a small cyan sky (`#57a1a2`, `#61b8bf`, under 10% of the frame).

### Unique-frame cadence

- 577 frames hold 238 distinct images. Most of the extra images come from the background drift in the reveal.
- **The drawn layers are on threes at 30 fps: 10 drawings per second.** No shot is on twos.
- Boy shot: 21 drawings, all held 3 frames.
- Reveal: the character is on threes (30 drawings). The background changes on every frame. The in-between frames are not cross-dissolves of their neighbours, so this is a moving layer.
- Turn: 5 images held 2, 1, 2, 1, 3 frames. The two 1-frame images are smears. This is the only place where the cadence speeds up.
- Ink and expressionist run: holds of 3 and 4 frames, plus single-frame flashes.
- Mask, title, and credit: a **4-drawing loop on threes**. The cycle is 12 frames (0.40 s). Line overlap (IoU) between consecutive drawings is 0.40 to 0.58. Line overlap 12 frames apart is 0.94 to 0.97. So the 5th drawing repeats the 1st.

### Boil amplitude and period

- **Period:** a new drawing every 3 frames (0.10 s). The loop repeats every 4 drawings (0.40 s).
- **Amplitude, clean line (credit):** median frame-to-frame displacement 2.0 to 2.8 px at 720 wide. That is 3.0 to 4.2 px at 1080 wide. The 90th percentile is 5.5 to 6.3 px at 720 (8 to 9.5 px at 1080).
- **Hatched line (mask, title):** the hatch strokes are redrawn on each drawing. Block matching aliases on the repeated hatching, so it gives no reliable number. Consecutive drawings share only 40 to 44% of their line pixels.
- These are four real redrawn drawings. A displacement filter is an approximation of that. `generate.md` calibrates one to the clean-line number.

### Title and credit timing

| Event | Start | End | Length |
| --- | --- | --- | --- |
| Symbol resolves from a scribble | 7.57 | about 8.7 | 1.1 s |
| Symbol fades out | 11.6 | 12.6 | 1.0 s |
| Red hold | 12.63 | 12.80 | 0.17 s |
| Title fades in (whole word) | 12.80 | 13.50 | 0.70 s (7 drawings) |
| Title holds and boils | 13.50 | 15.00 | 1.50 s |
| Title erodes into hatch fragments | 15.00 | 15.60 | 0.60 s |
| Red hold | 15.60 | 16.10 | 0.50 s |
| Credit fades in (whole card) | 16.10 | 16.60 | 0.50 s |
| Credit holds and boils | 16.60 | 19.23 | 2.63 s |

### Glow

- The gold lines have **no measurable bloom.** Brightness falls to the background level within 2 px of a line.
- The "glow" you see is two other things: the vignette and the blurred orange haze at the bottom of the frame.
- So a bloom on the lines is optional. It is not from the reference.

### Particles

These numbers were judged by eye from 4 drawings. They are not a full measurement.

- Gold comma-shaped sparks, 8 to 20 px long at 720 wide (12 to 30 px at 1080).
- 3 to 9 sparks per drawing, mostly in the upper half of a ring around the mask.
- Each drawing places them again. They do not travel on a path. They flicker on threes like embers.

### Sound

- **Voice:** none. Whisper returned only `*music*` for 0 to 19.3 s.
- **Music:** one track. No separate sound effect can be told apart from it.
- **Shape:** a quiet bed to 5.2 s. A low-end hit at 5.20 s on the head turn. The flash follows at 5.43 s. An onset burst from 6.1 to 7.1 s under the montage. Then a slow decay under the title and the credit.
- The tempo could not be measured reliably. Three windows gave three different answers. Do not trust a BPM for this track.
- The spectrum stops at 16 kHz. That shows a platform re-encode.
- A human must listen to name the instruments.

### Loudness (ffmpeg `ebur128`)

| Measure | Value |
| --- | --- |
| Integrated | -14.1 LUFS |
| Loudness range | 8.0 LU |
| True peak | 0.0 dBFS (this touches clipping; target -1 dBTP) |
| Short-term, intro | about -22 dBFS RMS |
| Short-term, climax 5.2-7.5 s | about -12 dBFS RMS |
| Short-term, credit | about -20 dBFS RMS |

## What makes it work

1. **A point of view first.** The boy looks before we see what he sees. The viewer borrows his awe.
2. **One big turn.** The dancer turns to the camera on the music hit. Everything before it is calm. Everything after it is a different world.
3. **Style shifts carry feeling.** Painterly shots tell the story. Ink and expressionist frames show what it feels like. Flat red with gold line shows what it means.
4. **Stillness after chaos.** A 0.3 s flat red hold follows the fastest run of cuts.
5. **Ones are rare.** Only the two smear frames and the flash frames hold 1 frame. Everything else is on threes. The rare fast frames hit hard.
6. **Boil keeps holds alive.** Even the title and the credit never freeze. A 4-drawing loop keeps them alive.
7. **The repost frame adds context.** The caption tells the viewer what they watch before the first image registers.
