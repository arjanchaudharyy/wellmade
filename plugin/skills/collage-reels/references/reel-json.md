# reel.json: every field

`reel.json` is the only file you write by hand. `tools/plan.py` turns it into `src/plan.json`. The frame is 1080x1920 unless `size` changes it, and every x, y, and w is in the frame's pixels. All media paths are relative to `public/`.

One engine builds six styles:
- `collage-reels`: stickers, notes, whips, word-timed type.
- `paper-cutout-stories`: layered paper scenes, puppets, a caption track, tears, stamps, date flips. Tested example: `templates/collage-reels/examples/paper-cutout.reel.json`.
- `hand-drawn-animation`: drawn image sequences on threes, line boil, impact frames, a letterbox caption. Tested example: `templates/collage-reels/examples/hand-drawn.reel.json`.
- `product-motion-films`: a 16:9 product film driven by cursors, with scrambled type, a menu wheel, a prompt box, and dashed chips (the UI kinds in `src/ui.tsx`). Tested example: `templates/collage-reels/examples/product-motion.reel.json`.
- `kinetic-type-films`: a voice-led film where every spoken word types on in time, with highlight bars, inline chips, and a pixel-block wipe (the `phrase` kind). Tested example: `templates/collage-reels/examples/kinetic-type.reel.json`.
- `launch-videos` (editorial manifesto): small typed captions with a caret, struck and ringed by a pen, over engravings and screenshots on a `proof` background. Tested example: `templates/collage-reels/examples/editorial-manifesto.reel.json`.

**Times.** A time field takes a phrase from the voice ("the letter", or "and this#2" for the second time it is said) or a number. A number in an item's `at` is seconds after its scene starts. A number in `keys`, `values`, `swap`, `strike.at`, or `out` is seconds after the item lands. A number in a scene's `camera.keys`, `gradeKeys`, `shake`, or `tear.at` is seconds after the scene starts. A number in the top-level `sfx` is seconds from the start of the reel.

## Top level

| Field | Meaning |
| --- | --- |
| `scenes` | The scenes in order. Required. |
| `size` | The frame in px. `[1080, 1920]` (9:16, the default) or `[1920, 1080]` (16:9). |
| `fontFiles` | Font files in `public/` for a family that is not in the list below: `[{"family": "Funnel Sans", "file": "fonts/FunnelSans.ttf", "weight": "300 800"}]`. Then name the family in `fonts`. |
| `look` | Fields every scene gets unless it sets its own, for example `{"in": "cut", "grade": {...}, "vignette": 0.6, "texture": 0.3, "letterbox": {...}}`. |
| `captions` | The caption track: torn-paper cards above every scene. Each card stays until the next one starts, through cuts, tears, and rips. Each entry is a `caption` item with `at` and `text`. |
| `captionStyle` | Fields every card in `captions` gets, for example the font, size, position, and colors. |
| `sfx` | Extra sound cues: `[{"at": "phrase or seconds", "kind": "riser", "align": "end", "delay": 0}]`. `align: "end"` makes the sound end on the cue. |
| `duration` | The reel length in seconds. Use it when there is no voice. |
| `tail` | Seconds held after the last spoken word. Default 1.6. |
| `lead` | How early a scene starts before its first word. Default 0.06 s. A paper-cutout story and a kinetic type film use 0.1. |
| `colors` | Overrides of the named colors: `ink`, `pink`, `shadow`, `blue`, `yellow`, `red`, `green`, `white`, `cream`. You can add your own names. The UI kinds also read `accent`, `line`, and `muted`. |
| `fonts` | Overrides of the four roles: `display`, `serif`, `hand`, `mono`. |
| `music` | A path to a music file. `tools/mix.py --music` overrides it. |
| `boil` | The default line-boil amplitude in px. Default 2.2. |

Every color field takes a named color or any CSS color.

## Scene

| Field | Meaning |
| --- | --- |
| `from` | The phrase where the scene starts. The first scene starts at 0. |
| `start` | Seconds. Use it instead of `from` for a scene with no voice. |
| `bg` | A string or an object. See "Backgrounds" below. |
| `step` | Frames the whole scene holds, camera included. `2` gives 15 pictures a second at 30 fps. `0` turns off a `step` from `look`. |
| `in` | How the scene enters: `whip-left`, `whip-right`, `whip-up`, `whip-down`, `pop`, `cut`, `rip` (the old scene tears apart over the new one in 0.3 s), `dark` (the old scene fades to near black in 0.25 s, then cuts), or `pixels` (the new scene opens cell by cell over the old one: `pixCell` 120, `pixDur` 0.35, `pixColor`). Default `whip-left`. |
| `camera` | A slow push: `{"from": 1, "to": 1.06, "focus": [x, y]}`. Add `"ease": "linear"` for a steady drift that never stops, so no two frames are the same. Or moves on keys: `{"keys": [["the card", {"scale": 2.4, "x": 380, "y": 980, "dur": 0.5}], ...]}`. `x` and `y` are the point the camera looks at. `"dur": 0` is a hard cut to a closer framing, for a stepped zoom. Items follow the camera by their `depth`. |
| `bgDepth` | How much the background follows the camera. Default 0.4. |
| `grade` | `{"warm": 0.2, "sat": 0.9, "contrast": 1.05, "bright": 1, "hue": 0}` on the whole scene. |
| `gradeKeys` | Light changes inside the scene: `[["days", {"warm": 0, "sat": 0.6, "bright": 0.85, "tint": "#3a5a8a", "tintAmt": 0.35, "dur": 1.0}], ...]`. |
| `shake` | `[[time, px, frames], ...]`. A camera shake that decays to 0. A `stamp` with `shake` adds its own. |
| `tear` | `{"at": "days", "dur": 0.7, "gap": 0.35, "jag": 25, "color": "#10131e"}`. The frame tears down the middle and the halves move apart. |
| `vignette` | 0 to 1. Darkens the edges. `vignetteRGB` (default `[20, 10, 0]`) sets its color. `vignetteClear` (default 55) sets how much of the middle stays clear, in percent. |
| `texture` | 0 to 1. Paper grain over everything. It follows the camera. |
| `letterbox` | `{"caption": "line one\nline two", "y": 960, "h": 876, "size": 72, "font": "NotoSerif", "weight": 500, "lh": 1.24, "track": -0.02, "gap": 63}`. Shows the scene through a band on black, with a caption above it. Effects stay inside the band. |
| `items` | The items in the scene. |

**Backgrounds.** `bg` takes one of these kinds:
- Flat: `{"kind": "flat", "color": "#a62000"}`. No grain unless `grain: true`.
- Paper: `paper`, `blush`, `butter`, `kraft`, `sky`, `mint`, `dark`.
- Pattern: `gingham` (with `tint`) or `grid`.
- Image: `{"kind": "photo", "src": "street.jpg", "dim": 0.2}`. `src` can be an `.mp4`.
- Proof: `{"kind": "proof", "guides": [150, 930]}`. A print proof: crop marks in the corners, registration targets at the top and bottom, and dashed guide lines at each `guides` y in px. `color` (`#f4f3ef`), `marks` (`accent`), `opacity` (0.7), `inset` (56), `grain`.

Any kind takes `color`. `dark` takes `film: true` for film-strip edges.

## Fields every item takes

| Field | Meaning |
| --- | --- |
| `kind` | The item type. See the table below. |
| `at`, `delay` | When it lands, plus seconds added. |
| `x`, `y` | The center, or the left edge for text with `align: "left"` (the text default). |
| `rot`, `scale`, `z` | Tilt in degrees, size multiplier, stacking order. |
| `out`, `outDur`, `outMode` | When it leaves (after landing), how long that takes (0.22 s), and how: a fade, or `"erode"` (the drawing breaks up into pieces). |
| `outBefore` | Seconds to leave before `out`, for example to clear a line before the next one starts on the same phrase. |
| `fadeIn` | Seconds to fade in. |
| `still`, `wobble`, `bob` | `still: true` turns off the idle wobble. Text kinds are still by default. |
| `keys` | `[[time, {"x", "y", "rot", "scale", "o"}], ...]`. Eased moves after landing: puppet limbs, drifts. |
| `keyEase` | How `keys` move: `inOut` (the default), `in` (speeds up, for a drift into a hard cut), `out`, or `linear`. |
| `drift` | `[px per second, px per second]`. A steady slide (parallax on a side move, smoke). |
| `breathe` | `{"scale": 0.06, "period": 4}`. A slow size pulse. |
| `step` | Frames each pose holds. `2` moves the item on twos, `3` on threes. Its motion, keys, boil, and fade all step. |
| `origin` | The pivot for `rot`, as a CSS transform-origin, for example `"50% 100%"` for a body that sways from the feet. |
| `depth` | Parallax under a scene camera. 0 stays put, 1 moves with the camera, more than 1 moves past it. |
| `boil` | Redraws the item with a new wobble on each drawing, like hand-drawn lines. `{"every": 2}` uses the shared filter. `{"amp": 4.5, "cell": 48, "hold": 3, "loop": 4, "seed": 1}` sets the size of the move, the noise cell, frames per drawing, and drawings before it repeats. |
| `edge` | A white cut edge in px (paper cutouts use 5). Adds a contact shadow. `edgeColor` changes the color. |
| `shadow` | `true`, `false`, or a CSS drop-shadow such as `"0 4px 6px rgba(0,0,0,.3)"`. |
| `blur`, `opacity` | A blur in px, and a fixed opacity (haze, smoke). |
| `glow` | `{"color": "#ffb02e", "r": 14}`. |
| `sfx` | The sound on landing, as a kind name (`pop`, `tick`, `paper`, `thump`, `whoosh`, `flip`, `hit`, `tear`, `marker`, or your own), or `false` for none. |

## Item kinds

| Kind | What it is | Its own fields |
| --- | --- | --- |
| `display` | The chunky key word, with a dark extrusion | `text`, `size` (170), `color` (pink), `shadow`, `outline`, `align`, `sync`, `maxW`, `font` |
| `serif` | The quiet spoken line | `text`, `size` (96), `color`, `italic`, `align`, `sync`, `maxW`, `font` |
| `hand` | Handwriting that writes itself on | `text` (`\n` for lines), `size` (78), `color` (blue), `align`, `font`, `lh`, `textAlign`, `write: false` (no write-on, use `fadeIn`) |
| `pill` | Mono text in a pill with a hard shadow | `text`, `size` (40), `color` (fill), `ink` |
| `counter` | A pill that counts | `label`, plus either `values: [[seconds, n], ...]` or nothing, which counts the scene's notes |
| `sticker` | A cutout with a white edge and a shadow | `src`, `w` (520), `head: {"src", "scale": 1.55, "w": 0.62}`, `from` (entry tilt) |
| `card` | A photo, screenshot, or clip in a white frame | `src` (image or `.mp4`), `w` (560), `polaroid`, `caption`, `tape` (true), `frame` (true), `aspect`, `pad` |
| `note` | A sticky note | `text`, `color` (`yellow`, `pink`, `green`, `blue`, `orange`), `w` (240), `size` |
| `stamp` | A stamp that slams on in 4 frames | `text`, `sub`, `size` (64), `color`, `font`, `distress` (0 to 0.4 knocks out ink), `ink` (0.9), `border`, `border2`, `shake` (px), `strike: {"at", "angle": -20, "color", "w": 14, "dur": 0.25}` |
| `doodle` | A hand-drawn mark that draws itself | `shape` (`underline`, `arrow`, `circle`, `plus`, `heart`, `sparkle`, `squiggle`, `cloud`, `scribble`, `check`), `w`, `h` (stretches the shape, for a flat ring round a line; not for `cloud`), `color`, `stroke`, `dur` |
| `window` | A dark app window | `src`, `title`, `tracks`, `w` (900), `aspect`, `tc` |
| `layer` | A plain image or clip: a scene layer, a prop, a puppet part | `src`, `w`, `enter` (`pop`, `rise`, `drop`, `none`), `swap: [[time, "face-sad.png"], ...]` (changes the picture with no blend) |
| `frames` | An image sequence (`dir/0001.png` ...) | `dir`, `count`, `hold` (frames per drawing: 3 = threes), `holds` (one hold per drawing, from a timing sheet), or `fps`, `first` (1), `pad` (4), `ext` (png), `loop`, `w`, `h`, `fit` |
| `caption` | A torn-paper caption card | `text`, `sync`, `hl` (words in red), `font`, `weight`, `size` (76), `w` (620), `align` (`left` or center), `lh`, `padX`, `padY`, `paper`, `color`, `hlColor`, `upper`, `enter: "fade"` (no scale), `reveal: "pop"` (each word scales in with a blur), `jitter` (degrees per letter), `letterShadow`, `maxChars` (40, a warning) |
| `route` | A dotted path that draws itself | `points: [[x, y], ...]`, `dur` (1.6), `color`, `stroke`, `dash`, `follower: {"src", "w", "rotate", "lift"}` (a picture that rides the head), `along: {"src", "every": 70, "w": 40}` (objects placed as the head passes) |
| `particles` | Embers, dust, confetti, or sparks | `style` (`embers`, `dust`, `confetti`, `sparks`), `count` (a number, or `[min, max]` for sparks), `area: [x, y, w, h]`, `size`, `speed`, `color`. Sparks also take `ring: {"cx", "cy", "r0", "r1"}`, `length: [12, 30]`, `hold` (3), `upper` (0.75) |
| `dateflip` | A wall calendar whose page tears off on each value | `values: [[time, "1826"], ...]`, `header`, `w` (370), `h` (400), `size` (150), `font` (Oswald), `color` (header), `paper`, `ink` |
| `title` | A title | `lines` or `text`, `colors`, `font` (ArchivoBlack), `size` (150), `mode` (`slam`: letters fly in one by one; `fade`; `wipe`), `dur`, `stagger` (1.5 frames), `land` (5 frames), `gap` (0.4 s between lines), `outline` (8 for slam), `confetti` (a count) |
| `scramble`, `cursor`, `chip`, `wheel`, `prompt`, `button`, `progress`, `marquee`, `burst`, `screen` | Product UI kinds from `src/ui.tsx` | See `product-motion-films/references/kinds.md` |
| `phrase` | One spoken line, typed word by word on the voice. `*accent*`, `[bar]`, `{chip}`, `~~strike~~`, and `((ring))` markup, and an optional `caret` | See `kinetic-type-films/references/kinds.md` |
| `flash` | Impact frames | `frames: [{"color", "opacity"}, ...]` (one entry per frame), `blend` (`screen`), or `mode: "invert"` with `count` (3) for negative frames |

`sync: true` on `display`, `serif`, or `caption` makes each word appear on its own spoken time. The words in `text` must be the words the voice says, in order. Write numbers as digits in both the script and the captions.

## Puppets

There is no separate puppet kind. Draw every part (body, arm, head) on the same canvas size, so the parts line up when you place them at the same `x`, `y`, and `w`. Then give each part:
- an `origin` at its joint, in percent of the canvas
- `keys` for its moves
- `step: 2` for the stop-motion feel
- `swap` for face states

A part does not follow its parent's rotation. Keep the body still, or move the parts together.

## Fonts the engine can load

`BagelFatOne`, `LilitaOne`, `Chewy`, `DynaPuff`, `InstrumentSerif`, `Caveat`, `CaveatBrush`, `Kalam`, `Gaegu`, `SpaceMono`, `Anton`, `BebasNeue`, `Oswald`, `ArchivoBlack`, `PermanentMarker`, `SpecialElite`, `Bangers`, `NotoSerif`.

To add another Google font, import its loader at the top of `src/Reel.tsx` and add it to `LOADERS`.

## Phrase matching

`plan.py` matches letters, marks, and digits in any script, so Hindi, Arabic, or Japanese phrases work. Spaces and punctuation do not matter. If the captions are romanized but the voice is not, save a copy of `voice/words.json` with the romanized words and the same times.
