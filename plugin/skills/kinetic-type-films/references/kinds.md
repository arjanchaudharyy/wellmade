# The phrase kind, the pixel wipe, and the drift

These live in the shared engine in `templates/collage-reels`. The `phrase` kind is in `src/ui.tsx`. The pixel wipe and the drift are in `src/Reel.tsx`. The timing is in `tools/plan.py`. They work in any `reel.json`, next to the kinds in `../../collage-reels/references/reel-json.md` and the UI kinds in `../../product-motion-films/references/kinds.md`.

## phrase

One spoken line. Each word appears on its own time from the voice.

### Markup in `text`

| Markup | Result |
| --- | --- |
| `plain words` | Ink words. |
| `*word*` | An accent word, in the `accent` colour. |
| `[some words]` | The words sit in a bar of the `accent` colour, with white text. The bar grows as its words type. |
| `{SKILL.md}` | A UI chip. It is not spoken. It pops in just after the word before it. |
| `~~framework~~` | A pen line strikes the words after they type. |
| `((taste))` | A loose pen ring draws round the words after they type. |
| `[none].` or `*briefs*.` | Punctuation right after a bar, an accent, a strike, or a ring stays outside it, tight to the word. |

The spoken words (everything except chips) must be the words the voice says, in order.

### Fields

| Field | Default | Meaning |
| --- | --- | --- |
| `text` | | The line, with the markup above. |
| `at` | | The phrase where the line starts. A number makes the line type on its own clock, with no voice. |
| `lead` | 0.07 | Seconds each word appears before it is spoken. |
| `per` | 0.22 | Seconds between words when there is no voice or `at` is a number. |
| `chipAfter` | 0.12 | Seconds from the word before a chip to the chip. |
| `size`, `weight`, `track` | 96, 500, -0.03 | Font size in px, weight, letter spacing in em. |
| `color` | `ink` | The plain words. |
| `bar`, `barInk` | `accent`, `white` | The bar fill and the text on it. |
| `chip` | `ink` | The chip fill. Its text is white. |
| `perChar`, `typeMax` | 0.03, 0.18 | Seconds per letter while a word types, and the longest time one word takes. |
| `head` | 2 | Scrambled glyphs ahead of the settled letters. |
| `glyphs` | `<>#$@*%^&!/+=?` | The glyph set. The glyphs change every 2 frames. |
| `out` | | When the line scrambles away, left to right. A phrase or seconds after it lands. |
| `outBefore` | | Seconds to leave before `out`. `"out": "With wellmade", "outBefore": 0.4` clears the line before the next one types. Works on any kind. |
| `outStagger`, `outDur`, `outBg` | 0.03, 0.25, `line` | Seconds between words leaving, seconds each word scrambles, and the grey ground under it. |
| `caret` | | `true` gives a thin caret that leads the typing and blinks at 2 Hz after the line ends. `"block"` gives a block. |
| `caretColor` | `color`, or `accent` for a block | The caret colour. |
| `markColor`, `markWidth` | `accent`, 0.06 | The pen colour, and its width as a part of `size`. |
| `markAfter`, `markDur` | 0.2, 0.25 (strike) or 0.4 (ring) | Seconds from the end of the marked word to the pen, and seconds the pen takes to draw. |
| `anchor` | `center` | `left` puts `x` at the left edge. |
| `x`, `y`, `font` | | Position and font role or family. |

The line keeps its full width from the start. Untyped letters are hidden, not missing, so nothing moves while the line builds. A line that is too wide for the frame does not wrap. Split it into two `phrase` items.

### Sound

`tools/plan.py` adds a `tick` when each bar starts, a `pop` for each chip, and a `marker` (a felt-pen stroke, synthesized in `tools/mix.py`) for each strike or ring. The phrase itself has no landing sound.

The editorial manifesto style in `launch-videos` uses the strike, the ring, and the caret, with `"head": 0`.

## The pixel wipe

A scene with `"in": "pixels"` arrives cell by cell over the scene before it. The wipe ends on the scene's start.

| Scene field | Default | Meaning |
| --- | --- | --- |
| `pixCell` | 120 | Cell size in px. 120 gives a 16 by 9 grid at 1920x1080. |
| `pixDur` | 0.35 | Seconds from the first cell to the last. |
| `pixColor` | | A colour name. Each cell flashes this colour for a moment before it opens. |

The cell order is random, and it is fixed for each scene index. `tools/plan.py` adds a `pixels` sound cue for the length of the wipe. `tools/mix.py` makes it from a fast run of ticks that thins out.

## The drift

`look.camera: {"from": 1, "to": 1.05, "ease": "linear"}` pushes every scene in at a steady speed, with no stop at either end. The default ease slows to a stop at each end, and then two frames in a row can be the same.

In the test render, held text moved 0.08 to 0.17 px each frame, always in the same direction. Measure it with a fixed window, as in `build.md`. A window that follows the first ink column jumps when that column moves a pixel, and the motion then looks uneven when it is not.
