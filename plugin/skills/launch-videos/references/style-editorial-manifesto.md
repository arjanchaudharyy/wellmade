# Style: editorial manifesto

A narrated argument, set like a page that is still on the proof table. Small captions type on with a caret as the voice speaks. A pen strikes the word the film rejects and circles the word it means. Between the lines, the picture changes about every 1.5 s: old engravings, real product screenshots, one big word.

Reference: [`editorial-manifesto-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/editorial-manifesto-example.mp4) (18.75 s, 1920x1080, 30 fps).

<img src="https://raw.githubusercontent.com/arjanchaudharyy/wellmade/main/assets/launch-videos/poster-editorial-manifesto.png" width="640" alt="A pale proof page with crop marks. The words 'It isn't the framework.' with framework struck in blue, and 'It's the taste.' with taste circled in blue">

## When to use it

- A brand or product with a point of view that a voice can argue in 40 to 150 words.
- A launch post that must say why, not only what.
- 20 to 80 s, 16:9 or 9:16.

Do not use it when the product UI must carry the film. Use `product-motion-films` for a film with no voice, and `kinetic-type-films` when every spoken word is the picture.

How it differs from archive cinematic: archive cinematic is led by footage, with black and white film under plain captions. The editorial manifesto is led by type. The captions are small and typed, and the pen marks argue with them.

## What the style is

These numbers come from a frame-by-frame teardown of one 75.5 s brand manifesto (1920x1080, 30 fps). Use them as targets, not as rules.

| Measure | Value |
| --- | --- |
| Voice | 144 words, about 1.9 words a second. Slower than a product film. |
| Pauses | One pause of about 4 s after the opening question, with pictures only. One pause of 1.2 s before the last big type. |
| Picture changes | 51, about one every 1.5 s. Near the end, runs of changes about 0.65 s apart. One flicker run shorter than 1 s. |
| Motion | Only 1 percent of frame pairs repeat. Something always moves. |
| Music | No clear beat. A quiet bed under the voice. |
| Loudness | -15 LUFS integrated, 6.8 LU range |

The visual grammar:
- **Small captions.** About 28 to 36 px on a 1080 px frame, plain sans, typed on with a thin caret or a block caret in the accent colour. The example uses 60 to 96 px, because it is short and each line is one short idea.
- **Pen marks.** One accent word per line at most. A strike-through on the word the film rejects. A loose hand-drawn ring round the word it means.
- **A proof page.** An off-white ground with crop marks in the corners, registration targets, and dashed guide lines in the accent colour.
- **Mixed pictures.** Engraving cutouts on the page, product screenshots, a collage of old images. One picture for each line.
- **Big type.** A few single words set very large, near the end.

## Structure (the 18.75 s example)

| Time | Beat | What is on screen |
| --- | --- | --- |
| 0 to 2.6 s | Question | Three of the site's own posters land one by one. The question types under them, and "remember" is circled. |
| 2.6 to 5.2 s | The turn | Two lines, no picture. "framework" is struck, "taste" is circled. |
| 5.2 to 8.3 s | The old way | An 18th-century plate of compositors at their cases, then a 1568 printshop woodcut. "hands" is circled. |
| 8.3 to 11.8 s | The problem | The site's own "no skills" screenshot. The pen rings the trust line the agent made up. "guess" is in the accent colour. |
| 11.8 to 13.4 s | The answer | An 1819 printing press. "wrote it down" sits in an accent bar. |
| 13.4 to 18.75 s | Name | A pixel wipe in the accent colour, the mark and the name, then the line under it. |

## Type and marks

All captions are `phrase` items in the shared reel engine (`templates/collage-reels` in the wellmade repository). The markup:

| Markup | Result |
| --- | --- |
| `~~framework~~` | A pen line strikes the word after it types. Sound: `marker`. |
| `((taste))` | A loose pen ring draws round the word after it types. Sound: `marker`. |
| `*guess*` | The word in the accent colour. |
| `[wrote it down]` | The words in an accent bar. Sound: `tick`. |
| `"caret": true` | A thin caret leads the typing and blinks after the line ends. `"caret": "block"` gives an accent block. |

Set `"head": 0` on each line. The scrambled glyphs ahead of the letters belong to the kinetic type style, not to this one.

Keep one mark for each line. Two marks in one line compete, and neither reads.

For a mark on a picture (for example a ring round one line of a screenshot), use a `doodle` with `"shape": "circle"` and both `w` and `h`. Read the box off a still of the render.

## Pictures

- **Public domain or yours.** The example uses three prints from Wikimedia Commons (CC0 and public domain). Keep the source record for every file, as `assets/engravings/SOURCES.md` in the wellmade repository does.
- **Ink, not paper.** Make the paper of an engraving transparent, so the ink sits on the proof page. Flatten the paper tone first (a wide blur of the image gives the local paper colour), or a grey box shows round the print.
- **One picture for each line.** Change the picture on a spoken word, with a hard cut. Do not fade.
- **Real product.** When the film names a problem, show the real screen and mark the exact place with the pen.

## Sound

- A quiet bed with no beat. Check that it plays to the last frame. A generated bed often fades out early. Loop its steady part with a crossfade.
- One `marker` sound (a short felt-pen stroke) on each pen mark. It is synthesized in `tools/mix.py`.
- No sound on each word. The voice carries the film.

## The tested build

Every command below ran on 2026-12-03. The numbers are from that run.

```bash
cd ~/films/mine     # a copy of templates/collage-reels from the wellmade repo, set up as its README says
sh examples/editorial-manifesto-assets.sh /path/to/wellmade     # screenshots, posters, mark, font, engravings
cp examples/editorial-manifesto.reel.json reel.json
cp examples/editorial-manifesto.script.txt script.txt
export ELEVENLABS_API_KEY=YOUR_API_KEY     # your own key, never in the repo
python3 tools/voice.py elevenlabs script.txt --pad 0.15
python3 tools/plan.py
npx remotion render src/index.ts Reel out/reel.mp4 --concurrency 6
python3 tools/mix.py --music music/bed_loop.wav --gain tick=+8
sh tools/export.sh out/final.mp4
```

`tools/mix.py` needs numpy, scipy, and soundfile. This film does not need `site-hero.png`, so ignore the assets script's last line.

The bed is `music/bed_loop.wav` from the `kinetic-type-films` build. A fresh copy does not have it. Make it with `tools/sound.py music` and loop its steady part, as `kinetic-type-films/references/build.md` shows under "Sound". The script is 48 words, and every word is true. The take was 17.15 s, about 2.8 words a second.

The first sheets found these problems. All were fixed:

| Seen | Fix |
| --- | --- |
| The strike landed under the line, in pieces. | The strike is now a plain line in the word's box, drawn left to right. |
| The ring was in dashes. | The ring path is scaled to the word in code, so the pen keeps one width and draws as one line. |
| The posters ran off the top of the frame. | 270 px wide portrait posters at y 400 to 430. |
| The ring cut through the last letter, and the full stop after it sat inside the ring. | The ring swings wider on the right, and punctuation after a ring keeps a small space. |
| The ring on the screenshot was round and missed the made-up line. | `doodle` now takes `h`. The ring is 640 by 200 px round the trust line. |
| The tick under "wrote it down" was 7.7 dB under the voice. | `--gain tick=+8`. Now +0.2 dB. |

| Check | Result |
| --- | --- |
| Length and frame | 18.75 s, 1920x1080, 30 fps, H.264, AAC 48 kHz |
| Loudness | -14.4 LUFS integrated, -1.5 dBTP true peak |
| Repeats | 0 of 563 frames with fewer than 50 changed pixels at full size |
| Pen sounds | `marker` cues a median of 5.5 dB over the voice and bed in a 50 ms window, the lowest 1.9 dB over |
| End card | the bed plays to the last frame, at about -26 dB RMS |
| Listening | measured only. A person must still listen on a phone and on headphones. |

The repo copy of the film is re-encoded to 4.5 MiB (PSNR 42.2 dB against the export), with the mastered audio copied as is.
