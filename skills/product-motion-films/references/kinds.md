# The UI kinds

These item kinds live in `skills/collage-reels/template/src/ui.tsx`. They work in any `reel.json`, next to the other kinds in `../../collage-reels/references/reel-json.md`.

**Coordinates.** `size: [1920, 1080]` makes a 16:9 frame. All px values below are in that frame.

**Fonts.** Each kind uses the `display` font unless you set `font` to a role or a family.

**Colours.** The kinds read these named colours from `colors`:
- `accent`: the glyphs, the arrow, the ants, the progress bar, the default tag
- `ink`: text and outlines
- `white`: fills
- `line`: thin borders
- `muted`: placeholders and the URL bar

Set them once at the top of `reel.json`.

**Times.** Unless a row says otherwise, a time is in seconds after the item lands.

## scramble

The text arrives as random glyphs. Each letter settles left to right.

| Field | Default | Meaning |
| --- | --- | --- |
| `text` | | The words. |
| `size`, `weight`, `track` | 120, 600, -0.03 | Font size in px, weight, and letter spacing in em. |
| `color` | `ink` | The settled letters. |
| `colors` | `["accent"]` | The glyph colours. Each glyph picks one at random. |
| `glyphs` | `<>#$@*%^&!/+=?` | The glyph set. |
| `per` | 0.035 | Seconds between one letter starting and the next. |
| `hold` | 0.22 | Seconds each letter stays scrambled. |
| `tick` | 2 | Frames between new glyphs. |
| `out` | | When it scrambles away, left to right. |
| `anchor` | `center` | `left` puts `x` at the left edge. |

A word takes about `per * letters + hold` seconds to settle. "introducing" settles in 0.6 s.

## cursor

An arrow that follows a path, with a name tag.

| Field | Default | Meaning |
| --- | --- | --- |
| `path` | | `[[seconds, x, y], [seconds, x, y, "click"], ...]`. The tip is at `x, y` at that time. It moves between points with an ease. `"click"` presses and rings. `"grab"` fills the arrow with the tag colour until a `"drop"`. |
| `size` | 100 | Height in px. Big on purpose. |
| `tag`, `tagColor`, `tagInk`, `tagRot` | | The name tag, its fill (`accent`), its text (`white`), and its tilt (-3). |
| `color` | `white` | The arrow fill. |
| `move` | | `"linear"` for a straight constant move. |
| `carry` | | `[{"src", "w", "at", "until", "dx", "dy", "rot", "stay"}]`. A card that hangs under the cursor from `at` to `until`. `stay: true` leaves it where it was dropped. |

Start a path off screen so the cursor enters. Put a dwell point before a click, for example `[0.75, x, y], [0.95, x, y, "click"]`. A click with no dwell reads as a miss.

`tools/plan.py` adds a `click` sound cue at every `click`, `grab`, and `drop`.

## chip

A label with a two-colour dashed edge. It slams in big and tilted, then settles.

| Field | Default | Meaning |
| --- | --- | --- |
| `text`, `icon` | | The words, and an icon: `check`, `send`, `plus`, `play`, `spark`, `box`, `film`. |
| `size` | 44 | Font size in px. |
| `from`, `fromRot`, `rot`, `dur` | 3, -12, -3, 0.5 | Start scale, start tilt, end tilt, and the settle time. |
| `slam` | true | `false` makes it just appear. |
| `dashA`, `dashB`, `march` | `accent`, `ink`, 40 | The two dash colours, and how fast the dashes march in px per second. |
| `color`, `ink`, `iconColor` | `white`, `ink`, `accent` | The fill, the text, and the icon. |

## wheel

A list that spins like a slot reel. It starts slow, goes fast, and lands soft.

| Field | Default | Meaning |
| --- | --- | --- |
| `items` | | The rows. |
| `land` | 0 | The index it lands on. |
| `start` | 0 | The index it starts on. |
| `spins` | 1 | Extra full turns. |
| `dur` | 2.4 | Seconds from start to landing. |
| `size`, `rowH`, `rows` | 52, 1.6 x size, 3 | Font size, row pitch, and rows shown above and below the centre. |
| `w` | 820 | Width of the box. Rows are left-aligned inside it. |
| `pill`, `arrow`, `color`, `blur` | `ink`, `accent`, `ink`, 1.6 | The landed pill, the arrow, the other rows, and the blur per row of distance. |

`tools/plan.py` adds a `tick` cue each time a row crosses the arrow, at least 50 ms apart, and a `click` on landing.

## prompt

An input box that types.

| Field | Default | Meaning |
| --- | --- | --- |
| `text`, `placeholder` | | What it types, and the grey text before it types. |
| `typeAt`, `cps` | 0.3, 22 | When typing starts, and letters per second. |
| `press` | | When the send button is pressed. |
| `w`, `size` | 900, 36 | Box width and font size. |

The send button turns `accent` when the text is complete. `tools/plan.py` adds `key` cues while it types (at most one every 70 ms) and a `click` on `press`.

## button

A filled button.

| Field | Default | Meaning |
| --- | --- | --- |
| `text`, `icon` | | The label and an optional icon. |
| `press` | | When it is pushed in. |
| `after` | | The label after the press. The icon becomes `check`. |
| `color`, `ink`, `size` | `accent`, `white`, 40 | |

## progress

A label, a percentage that counts up, and a thin bar.

| Field | Default | Meaning |
| --- | --- | --- |
| `text`, `done` | | The label, and the label at 100%. |
| `from`, `to`, `dur`, `delay0` | 0, 100, 1.6, 0.15 | The count, its length, and the wait before it starts. |
| `w`, `size` | 560, 34 | |

## marquee

A selection box dragged from one corner to the other, with marching ants and corner handles.

| Field | Default | Meaning |
| --- | --- | --- |
| `from`, `to` | | The two corners `[x, y]` in frame px. |
| `dur` | 0.45 | Seconds to drag. |
| `color`, `fill`, `bw`, `dash`, `handle` | `accent`, 0.08, 3, 10, 14 | The ants colour, fill opacity, line width, dash length, and handle size. |

## burst

Cards that fly out from one point to their own spots, one after another, with a little overshoot.

| Field | Default | Meaning |
| --- | --- | --- |
| `cards` | | `[{"src", "x", "y", "w", "rot", "z"}]`. `x, y` is each card's centre when it lands. |
| `from` | the frame centre | Where they fly from. |
| `stagger` | 0.05 | Seconds between cards. |
| `damping`, `stiffness` | 12, 170 | The spring. |

## screen

A screenshot in a sharp frame, with an optional thin top bar.

| Field | Default | Meaning |
| --- | --- | --- |
| `src`, `w`, `h`, `fit`, `pos` | | The image, its width, an optional height crop, `cover`, and the crop position (`50% 0%`). |
| `url` | | Text in the top bar. Setting it turns the bar on. |
| `swap` | | `[[seconds, "other.jpg", "new url"], ...]`. Changes the picture with no blend. Put a `flash` on the same time for a reveal. |
| `frame`, `shadow`, `border` | true, true, `line` | `false` removes the border or the shadow, for a full-bleed shot. |
| `enter` | | `"rise"` springs it up. The default is a hard cut. |

Use `keys` with `keyEase: "in"` for the card cut-in that drifts larger and then hard cuts.
