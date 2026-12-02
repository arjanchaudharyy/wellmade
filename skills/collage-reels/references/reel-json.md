# reel.json: every field

`reel.json` is the only file you write by hand. `tools/plan.py` turns it into `src/plan.json`. The frame is 1080x1920, and every x, y, and w is in those pixels. All media paths are relative to `public/`.

The same engine also builds the `paper-cutout-stories` and `hand-drawn-animation` styles. Those styles use the `layer`, `caption`, `route`, `frames`, and `particles` kinds, plus the scene's `camera`, `grade`, `vignette`, `texture`, and `letterbox` fields.

## Top level

| Field | Meaning |
| --- | --- |
| `scenes` | The scenes in order. Required. |
| `tail` | Seconds held after the last spoken word. Default 1.6. |
| `lead` | How early a scene starts before its first word. Default 0.06 s. |
| `colors` | Overrides of the named colors: `ink`, `pink`, `shadow`, `blue`, `yellow`, `red`, `green`, `white`, `cream`. |
| `fonts` | Overrides of the four roles: `display`, `serif`, `hand`, `mono`. A value is a font name from the list in `src/Reel.tsx`. |
| `music` | A path to a music file. `tools/mix.py --music` overrides it. |
| `boil` | The line-boil amplitude in px for items with `boil`. Default 2.2. |

Every color field takes a named color or any CSS color.

## Scene

| Field | Meaning |
| --- | --- |
| `from` | The phrase where the scene starts. The first scene starts at 0. |
| `start` | Seconds. Use it instead of `from` for a scene with no voice. |
| `bg` | A string or an object. See "Backgrounds" below. |
| `in` | How the scene enters: `whip-left`, `whip-right`, `whip-up`, `whip-down`, `pop`, or `cut`. Default `whip-left`. |
| `camera` | `{"from": 1, "to": 1.08}`: a slow push across the scene. Items follow it by their `depth`. |
| `bgDepth` | How much the background follows the camera. Default 0.4. |
| `grade` | `{"warm": 0.25, "sat": 1, "contrast": 1.05, "bright": 1}` on the whole scene. |
| `vignette` | 0 to 1. Darkens the edges. |
| `texture` | 0 to 1. Puts paper grain over everything, items included. |
| `letterbox` | `{"caption": "line one\nline two", "y": 760, "h": 608, "size": 52, "font": "InstrumentSerif"}`. Shows the scene through a 16:9 band on black, with a caption above it. |
| `items` | The items in the scene. |

**Backgrounds.** `bg` takes one of these kinds:
- Paper: `paper`, `blush`, `butter`, `kraft`, `sky`, `mint`, `dark`.
- Pattern: `gingham` (with `tint`) or `grid`.
- Image: `{"kind": "photo", "src": "street.jpg", "dim": 0.2}`. `src` can be an `.mp4`.

Any kind takes `color`. `dark` takes `film: true` for film-strip edges.

## Fields every item takes

| Field | Meaning |
| --- | --- |
| `kind` | The item type. See the table below. |
| `at` | A phrase from the voice, searched from the scene's start. `"and this#2"` means the second time it is said. A number means seconds after the scene starts. |
| `delay` | Seconds added to `at`. |
| `x`, `y` | The center, or the left edge for text with `align: "left"` (the text default). |
| `rot`, `scale`, `z` | Tilt in degrees, size multiplier, stacking order. |
| `out` | Seconds after landing when the item leaves. |
| `still` | `true` turns off the idle wobble. Text kinds are still by default. |
| `wobble`, `bob` | Idle motion in degrees and px. Default 1.2 and 5. |
| `keys` | `[[seconds after landing, {"x", "y", "rot", "scale", "o"}], ...]`. Eased moves after landing. Use them for puppet limbs and drifts. |
| `origin` | The pivot for `rot`, as a CSS transform-origin, for example `"50% 100%"` for a body that sways from the feet. |
| `depth` | Parallax under a scene camera. 0 stays put, 1 moves with the camera, more than 1 moves past it (a foreground). |
| `boil` | `{"every": 2}` redraws the item with a new wobble every 2 frames, like hand-drawn lines. |
| `glow` | `{"color": "#ffb02e", "r": 14}`. |
| `sfx` | The sound on landing: `pop`, `tick`, `paper`, `thump`, `whoosh`, or `false` for none. |

## Item kinds

| Kind | What it is | Its own fields |
| --- | --- | --- |
| `display` | The chunky key word, with a dark extrusion | `text`, `size` (170), `color` (pink), `shadow`, `outline`, `align`, `sync`, `maxW` |
| `serif` | The quiet spoken line | `text`, `size` (96), `color`, `italic`, `align`, `sync`, `maxW` |
| `hand` | Handwriting that writes itself on | `text`, `size` (78), `color` (blue), `align` |
| `pill` | Mono text in a pill with a hard shadow | `text`, `size` (40), `color` (fill), `ink` |
| `counter` | A pill that counts | `label`, plus either `values: [[seconds, n], ...]` or nothing, which counts the scene's notes as they land |
| `sticker` | A cutout with a white edge and a shadow | `src`, `w` (520), `head: {"src", "scale": 1.55, "w": 0.62}`, `from` (entry tilt) |
| `card` | A photo, screenshot, or clip in a white frame | `src` (image or `.mp4`), `w` (560), `polaroid`, `caption`, `tape` (true), `frame` (true), `aspect`, `pad` |
| `note` | A sticky note | `text`, `color` (`yellow`, `pink`, `green`, `blue`, `orange`), `w` (240), `size` |
| `stamp` | A stamp that slams on | `text`, `sub`, `size` (64), `color` |
| `doodle` | A hand-drawn mark that draws itself | `shape` (`underline`, `arrow`, `circle`, `plus`, `heart`, `sparkle`, `squiggle`, `cloud`, `scribble`, `check`), `w`, `color`, `stroke`, `dur` |
| `window` | A dark app window | `src`, `title`, `tracks` (an edit timeline with a moving playhead), `w` (900), `aspect`, `tc` |
| `layer` | A plain image or clip with no frame: a scene layer, a prop, a puppet part | `src`, `w`, `enter` (`pop`, `rise`, `drop`, `none`) |
| `frames` | An image sequence (`dir/0001.png` ...) | `dir`, `count`, `fps` (12), `first` (1), `pad` (4), `ext` (png), `loop`, `w` |
| `caption` | A torn-paper caption card | `text`, `sync`, `hl` (words in red), `font`, `size` (76), `w` (620), `paper`, `color`, `hlColor`, `upper` |
| `route` | A dotted path that draws itself, with a dot at its head | `points: [[x, y], ...]`, `dur` (1.6), `color`, `stroke`, `dash` |
| `particles` | Embers, dust, or confetti | `style` (`embers`, `dust`, `confetti`), `count`, `area: [x, y, w, h]`, `size`, `speed`, `color` |

`sync: true` on `display`, `serif`, or `caption` makes each word appear on its own spoken time. The words in `text` must be the words the voice says, in order.

## Fonts the engine can load

`BagelFatOne`, `LilitaOne`, `Chewy`, `DynaPuff`, `InstrumentSerif`, `Caveat`, `CaveatBrush`, `Kalam`, `Gaegu`, `SpaceMono`, `Anton`, `BebasNeue`, `Oswald`, `ArchivoBlack`, `PermanentMarker`, `SpecialElite`, `Bangers`.

To add another Google font, import its loader at the top of `src/Reel.tsx` and add it to `LOADERS`.
