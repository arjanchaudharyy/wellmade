# Website to motion launch film

Give it a URL. It reads the site's colors, fonts, logo, and words, and makes a 20 to 25 second motion film in that brand: one canvas, a camera that glides between boards on the beat, words that rise from a mask, UI that lands on springs, and sound effects synced to a music track.

The look and the sound come from a real launch film (the 23 s reference in `assets/launch-videos/motion-graphics-short-example.mp4`). Nothing in here is specific to that product.

## What you need

- Node 18+ and `npm`
- Python 3.10+ with `uv` (or install `playwright librosa soundfile numpy pillow` yourself)
- `ffmpeg` and `ffprobe`
- A music track. Use your own licensed track, or make an original one with `tools/gen_music.py` (needs an ElevenLabs API key).

## Steps: URL to MP4

Work in a copy, not in the template:

```bash
cp -R template ~/films/acme && cd ~/films/acme
npm install
uv run --with playwright python -m playwright install chromium
```

**1. Read the brand.**

```bash
uv run --with playwright --with pillow python tools/extract_brand.py https://acme.com
```

This writes `brand.json`, `public/logo.png`, and `public/fonts/`. Then check three things by eye:
- Open `public/logo.png`. Is it the logo, on a transparent background? If not, put the right file there (SVG or PNG) and set `logo.file` in `brand.json`.
- Check that `colors.accent` is the brand color. `accentCandidates` lists the runners-up.
- Check that the fonts are the site's fonts. `source` says where each one came from: `site`, `google`, `system`, or `fallback` (Helvetica Neue).

**2. Get a track and measure it.**

```bash
# either your own track:   cp ~/music/track.mp3 music/track.mp3
# or an original one:      ELEVENLABS_API_KEY=... uv run python tools/gen_music.py
uv run --with librosa --with soundfile --with numpy python tools/measure_track.py music/track.mp3
```

This writes `track.json`. The drop detection is a first guess. Play the track from 2 s before `drop_src` and from 2 s before `end_src`. If either is wrong, run it again with `--drop 12.27` or `--end 28.03`.

**3. Write `film.json`.** This is the only file you write by hand. See the scene types below and `examples/film.example.json`.

**4. Plan.** This puts every scene on the beat and writes `src/plan.json`.

```bash
python3 tools/plan.py            # --max 25 is the default length limit in seconds
```

It prints every arrival time and warns about any word that is not on the site.

**5. Render the picture, then the sound.**

```bash
npx remotion render src/index.ts Film out/film.mp4 --codec h264 --crf 16 --muted
uv run --with librosa --with soundfile --with numpy python tools/mix.py
```

If Remotion cannot download its browser, add `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`. To preview, use `npx remotion studio src/index.ts`.

**6. Export and check.**

```bash
sh tools/export.sh ~/Desktop/acme-launch.mp4
uv run --with pillow python tools/sheet.py ~/Desktop/acme-launch.mp4 ~/Desktop/acme-sheet.jpg
```

Read the contact sheet, then look at three full-size stills (`ffmpeg -ss 8 -i film.mp4 -frames:v 1 still.png`). Check for overlapping text, words cut off, and anything under about 40 px tall. Then watch it with sound.

## The copy rule

Every word in `film.json` comes from the site: the hero, headings, buttons, feature titles, and short paragraphs in `brand.json` → `words`. You may cut a phrase shorter, split it across two lines, or end it with a period. You may not invent a claim, a number, a customer, a price, a trial length, or a feature. `plan.py` lists every word it cannot find on the site. Fix each one, or get the owner's OK for it.

## Scene types

Every scene is optional and reorderable, except that the last scene must be `end`. Boards are laid out on the canvas for you, and the camera moves to the next board in order.

| Type | What it shows | Fields |
| --- | --- | --- |
| `hook` | Two big centered lines. One phrase in the accent color gets a selection box. Usually first. | `line1`, `line2`, `highlight` (a phrase from either line) |
| `list` | 2 to 5 rows land one by one. A box draws around all of them, then a caption. | `title`, `rows[]` (`label`, `detail`, `icon`, `chip`), `caption` |
| `slate` | The drop. Full accent board with the logo and one line. The last words get a text-selection highlight. | `line`, `select` (must be the last words of `line`) |
| `scale` | 2 to 5 steps in a bar. A marker moves one step every two beats. The last step fills with ink. | `title`, `steps[]`, `marker` (a list, or a string with `{n}`), `caption`, `tag` |
| `verdicts` | 1 to 3 rows on the accent board, each with a pass or fail chip. | `title`, `rows[]` (`label`, `detail`, `icon`, `verdict`, `pass`) |
| `statement` | Two big lines; the second is in the accent color. | `line1`, `line2`, optional `highlight` |
| `end` | Logo, domain field, the main button, a cursor that clicks it on the beat, and one small line. | `button`, `note`, optional `domain` |

Any scene can take `"accent": true` (full accent board) or `"beats": 8` (its length, rounded to an even number). Top level: `"wordmark": true` when the logo image already includes the name, and `"name"` to override the name shown beside the mark.

Icons are drawn in `src/Film.tsx` (no icon library): `wifi lock phone server agent user globe code bolt mail card chart clock shield check cross file cloud`.

A good default order: `hook`, `list`, `slate`, `scale` or `verdicts`, `statement`, `end`. That is six or seven boards and fits in 25 s. With more boards, `plan.py` trims holds, and it stops with an error if even the shortest holds do not fit.

## How the timing works

- `measure_track.py` finds the beat, the drop, an optional hit before it, and the final hit.
- `plan.py` makes the slate arrive exactly on the drop. Every other camera move ends on an even beat after it. Rows land on eighth notes, scale steps every two beats, and the end-card click lands on the track's final hit.
- If the final hit does not fall on the click, the music is cut once, bar to bar, two beats before a camera lands. During camera moves the music is low-passed, which hides the join.
- `mix.py` reads the same `src/plan.json`, so every sound lands with its picture.

## The sound

All effects are synthesized in `tools/mix.py`, so there are no third-party samples to license:
- **Camera moves:** a swoosh pair, panned with the move, peaking as the camera lands.
- **Arrivals:** pitched pops on the track's pentatonic scale, rising with each row.
- **Interactions:** ticks and a two-part mouse click.
- **Big moments:** an impact thump with a boom that ducks the music, a sub drop under the slate, and a riser into the drop.
- **Ending:** a shimmer, and a small chord on the click.
- **Music:** low-passed while the camera flies. Effects sit 5 dB under the music.
- **Loudness:** -14 LUFS, true peak under -1 dBTP.

To use generated effects instead, run `ELEVENLABS_API_KEY=... uv run python tools/gen_sfx.py`. Any file in `sfx/` replaces its synthesized version. Listen to each one first.

## Files

```
template/
  README.md                this file
  package.json             Remotion 4.0.290, pinned
  src/Film.tsx             the film: camera, boards, motion; reads src/plan.json
  src/Root.tsx, index.ts   the Remotion entry
  tools/extract_brand.py   URL -> brand.json, public/logo.png, public/fonts/
  tools/measure_track.py   track -> track.json (beat, drop, hits, key)
  tools/plan.py            brand.json + film.json + track.json -> src/plan.json
  tools/mix.py             src/plan.json + track -> out/mix.wav
  tools/gen_music.py       optional: an original track from the ElevenLabs Music API
  tools/gen_sfx.py         optional: effects from the ElevenLabs sound API
  tools/export.sh          out/film.mp4 + out/mix.wav -> final MP4 (H.264, bt709, AAC 48 kHz)
  tools/sheet.py           contact sheet, one frame every 0.5 s
  examples/film.example.json
```

## Limits

- **Pages that need JavaScript to show content, and bot walls:** the extractor may see a challenge page. It stops and says so. Fill `brand.json` by hand from a normal browser.
- **Logo:** the logo is found by scoring header images. Always look at it. A multi-color logo on the accent slate is shown as a one-color silhouette in the accent's text color.
- **Fonts:** the extractor downloads the font files the site serves, for use in your own film. Check the font's license before you publish.
- **Dark sites:** dark backgrounds work (the boards take the site's background), but check contrast on the stills.
- **Detection:** drop and final-hit detection can be off by a beat. Always check them by ear.
