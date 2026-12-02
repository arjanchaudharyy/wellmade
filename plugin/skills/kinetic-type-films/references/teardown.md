# Teardown: a voice-led kinetic type film

This file has the numbers from one reference: a 21.7 s narrated launch film for an AI agent feature, made by an independent motion designer. It is 3840x2160 at 30 fps. The film is the designer's work. Keep its numbers and its structure. Do not keep its frames, its art, its product, or its words.

The measurements came from:
- frames at 2 fps, on contact sheets
- frame-to-frame differences for every frame, at 192x108 and at full size
- strips of frames around single words, set against the word times from a speech-to-text pass
- the audio, with ffmpeg `ebur128` and a band-level and autocorrelation pass

## The sections

Times are the start of each section, in seconds.

| Time | What happens |
| --- | --- |
| 0.0 | A dark field with thin line art. One intro word types on. |
| 0.9 | The product name builds from its letters. |
| 2.0 | A pixel-block wipe to a warm white field. It ends just before the next word. |
| 2.4 | A phrase types word by word. Two words are in the accent colour. |
| 3.4 | The phrase scrambles into highlight bars that type on. An agent cursor with a pill tag arrives. |
| 4.7 | A fast camera move (0.5 s) to a node diagram: action, error, result. The labels are bars. |
| 6.3 | A pulse shows the fix. |
| 6.8 | A cut to product screenshots with a slow pan. |
| 9.0 | A sentence with a UI chip inside it. A click opens the chip into a dialog. |
| 11.2 | A sentence with a toggle chip inside it. |
| 12.3 | Coloured pixel blocks, with bar words over them. |
| 13.6 | A line chart with two labelled lines. |
| 15.3 | A capsule changes into a button. |
| 16.7 | A wall of app icons. |
| 20.2 | A card of connected apps. The rows switch to "connected". It ends on the card. |

That is about 15 sections in 22 s: one new idea every 1.5 s.

## The voice

- 56 words from 0.03 s to 21.72 s: 2.58 words a second.
- The voice never stops. The longest gap between words is short. The picture changes on the voice, not on a beat.

## Sync

- Text appears 0 to 3 frames (0 to 0.1 s) before its word is spoken. It never appears after.
- Examples from the strips: one word 0.10 s early, one word on the same frame, and a pixel wipe that ends just before the next word.
- A UI element, such as a button, can arrive about 0.5 s before its word. Type is tight. UI is loose.

## Type

- One sans family. The claim lines are large and centred.
- Each word types left to right with a short scrambled head.
- Highlight bars are the accent colour with white text. The bar grows as its words type.
- A line leaves by scrambling out, left to right, on a light grey ground.
- Accent words are the accent colour, with no bar.
- A chip is a dark plum pill with white text, inside the sentence.

## The pixel wipe

- 120 px cells: a 16 by 9 grid at 1920 wide.
- The cells open in random order. The new field goes from 15% to 100% of the frame in about 11 frames (0.37 s).
- One later wipe has a coloured phase: the cells flash the accent colour before they open.

## Motion

- 30 fps, smooth. There is no stepped cadence.
- During a held line, tens of thousands of pixels still change on every frame at full size. Every scene drifts slowly. No two frames are the same.

## Colour

- A warm near-white field with a faint grid, one hot accent, a dark intro field, and one dark chip colour.
- No gradients on the type or the bars.

## Sound

- Integrated loudness -18.8 LUFS, loudness range 3.4 LU, peak -4.6 dBFS. Do not copy the level. Master to -14 LUFS and -1 dBTP.
- A quiet low bed under the voice. In the pauses, the 30 to 120 Hz band sits at about -36 to -39 dB.
- The bed has no clear beat: the strongest repeat is at 0.82 s with a weak strength of 0.3. So there is no beat rule. Cut on the voice.

## What makes it work

1. **The voice is the timeline.** Every visual lands on a word.
2. **Type that is built, not faded.** Each word types with a scrambled head. Bars grow. Lines scramble out.
3. **UI inside the sentence.** A chip in the line connects the words to the product.
4. **Nothing holds still.** A slow drift on every scene, and a new idea every 1.5 s.
5. **One transition.** The pixel wipe is the film's signature, used three times.
