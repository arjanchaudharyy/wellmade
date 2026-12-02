# Build the film

This file is the tested build of the wellmade example: a 22 s, 1920x1080 film made only from the wellmade site, its screenshots, and its film posters. Every command below ran on 2026-12-03. The numbers are from that run.

The film runs on the shared reel engine in `skills/collage-reels/template`. The UI kinds are in `src/ui.tsx`. There is no second engine.

## Set up

```bash
cp -R skills/collage-reels/template ~/films/mine && cd ~/films/mine
npm install
sh examples/product-motion-assets.sh /path/to/wellmade     # screenshots, posters, the mark, the font
cp examples/product-motion.reel.json reel.json
```

The script tells you the last step: save a 1920x1080 screenshot of the site's first screen as `public/media/site-hero.png`. Take it from the version you ship. In the test run, the first screenshot still said "13 skills". The film's sticker said 14. It was retaken from the updated local site.

For your own product, put your screenshots in `public/media/` and your font file in `public/fonts/`.

## reel.json, top to bottom

```json
{
  "size": [1920, 1080],
  "duration": 22.0,
  "colors": { "accent": "#2A3FFF", "ink": "#0b0b0a", "line": "#e4e3dd", "muted": "#5c5b56", "white": "#ffffff", "surface": "#f7f7f5" },
  "fonts": { "display": "Funnel Sans", "serif": "Funnel Sans", "hand": "Funnel Sans", "mono": "Funnel Sans" },
  "fontFiles": [{ "family": "Funnel Sans", "file": "fonts/FunnelSans.ttf", "weight": "300 800" }],
  "look": { "in": "cut", "bg": { "kind": "flat", "color": "white" }, "step": 2 },
  "sfx": [{ "at": 2.5, "kind": "whoosh" }, { "at": 3.4, "kind": "hit" }, { "at": 11.75, "kind": "hit" }, { "at": 19.62, "kind": "hit" }],
  "scenes": [ ... ]
}
```

- `size` makes the frame 16:9.
- `fontFiles` loads a font that is not in the engine's list. Funnel Sans is not in `@remotion/google-fonts` 4.0.290, so the file comes from Google Fonts (OFL).
- `look.step: 2` steps every scene on twos, the camera too. The card and the hero set `"step": 0` to move smoothly.

## The beats as built

| Time | Scene | Items |
| --- | --- | --- |
| 0.0 | Intro | `scramble` "introducing", out at 0.75 s |
| 1.2 | Name | `layer` mark.svg, `scramble` "wellmade" at 210 px |
| 2.5 | Card | `screen` site-hero.png at w 1114 (58%), `keys` to scale 1.26 (73%) in 0.88 s, `keyEase: "in"`, `step: 0` |
| 3.4 | Hero | `screen` at w 1920 with no frame, `camera` 1 to 1.07, `chip` "14 skills" at 0.45 s, `step: 0` |
| 5.0 | Pick | `wheel` of the 14 skill names, `dur` 2.3, lands on product-motion-films. `cursor` "you" clicks it. |
| 8.0 | Do | `screen` gpu-without.jpg with `swap` to gpu-with.jpg at 3.75 s, `marquee` over the made-up trust line, `prompt` "same prompt, with wellmade", `cursor` clicks send, `progress` to 100%, white `flash`, `chip` "only the real offer" |
| 13.0 | Results | `scramble` "seven films. made in code.", `burst` of the 7 posters |
| 15.6 | Together | 5 posters as `screen`. `cursor` "you" and `cursor` "agent" each `grab` a poster at 0.05 s, `carry` it in, and `drop` it at 0.9 s. Then a `marquee` over all. |
| 18.6 | Ship | `prompt` types "/plugin install wellmade". A `button` "Copy", the site's own copy button, is pressed at 0.9 s and becomes "Copied". The `cursor` clicks it. A 2-frame blue `flash`. |
| 20.0 | End | mark, `scramble` "wellmade", `scramble` of the repo URL |

Every word is real. The with and without screenshots are the site's own comparison. "Only the real offer" is what the site says about that pair. "14 skills" and "seven films" were true on the day of the build. When kinetic-type-films shipped, the example file changed to "15 skills" and the wheel gained a fifteenth row. It still lands on product-motion-films. Check every count before you render.

## Plan, render, look

```bash
python3 tools/plan.py
npx remotion render src/index.ts Reel out/reel.mp4 --concurrency 6
```

If Remotion cannot download its headless browser, add `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.

The render took about a minute. Then pull frames into a contact sheet and look at every beat:

```bash
mkdir -p chk; for t in 0.4 2.0 2.9 4.5 6.0 8.6 9.4 10.4 11.2 11.8 12.6 14.0 15.0 16.0 17.0 18.2 19.0 19.65 20.4 21.6; do
  ffmpeg -v error -ss $t -i out/reel.mp4 -frames:v 1 -vf scale=480:-1 chk/t$t.png; done
```

The first sheet found these problems. All were fixed in `reel.json` or in `ui.tsx`:

| Seen on the sheet | Fix |
| --- | --- |
| Cursors at 64 px read as specks at 1080p. | Default `size` 100. |
| A blue tag on the blue poster disappeared. | Tags get a thin white edge. |
| The sticker covered the headline. | Move it to empty space (1580, 215). |
| The URL bar still said "no skills" after the reveal. | `swap` takes a third value, the new URL. |
| The "seven films" scramble was still leaving when the cards flew in. | Start its `out` at 0.7 s and the burst at 1.5 s. |
| The name sat right of centre. | Measure the group on the sheet and move it 80 px left. |

## Sound

```bash
set -a; . ~/.config/elevenlabs/eleven.env; set +a     # ELEVENLABS_API_KEY, never in the repo
uv run --with numpy python tools/sound.py music "upbeat minimal electronic product launch track, 126 bpm, tight punchy drums, plucky synth stabs, playful and confident, instrumental, no vocals, ends cleanly on a final hit" --len 22.4 --out music/track.mp3
uv run --with numpy python tools/sound.py sfx --style ui --takes 2
```

Two problems came back:

1. **Each UI take held several sounds.** A "single click" take had two clicks. A "tick" take had eight. The "hit" was a 1.2 s drone. Trim each click, key, and tick take to its first 70 ms, then re-index:

   ```python
   # trim to the first transient
   on = np.argmax(np.abs(x).mean(1) > np.abs(x).max() * 0.25); y = x[on - 96: on - 96 + 3360]
   ```

   Then delete the drone takes. With no sample, `mix.py` uses its own synthesized hit.
2. **The track stopped dead at 19.6 s.** The end card was silent. The fix moved the install click to 19.62 s, so the stop sounds like the click caused it. Then `--ring 19.62` lets the last chord ring out for 2.5 s under the logo.

```bash
python3 tools/plan.py
uv run --with numpy --with scipy --with soundfile python tools/mix.py --music music/track.mp3 --music-db -8 --ring 19.62 --gain tick=+9,whoosh=+10
sh tools/export.sh out/final.mp4
```

- With no voice, the music is the lead. `--music-db -8` keeps it loud. The default of -17 is for a film with a voice.
- `plan.py` wrote 58 cues: clicks, keys, wheel ticks, pops, whooshes, and hits. The prompt writes one key sound every 70 ms at most. One per letter sounds like rain.
- **Check that the effects are not buried.** A loudness number cannot tell you. Mix twice, once with `--fx-db -200` (music only) and once with `--music-db -200` (effects only). Then compare the two in a 50 ms window at each cue time. In the first mix, the keys sat 19 dB under the music and the wheel ticks 14 dB under. Nobody would hear them. The new defaults (`key` -6, `click` -8) and `--gain tick=+9,whoosh=+10` brought the medians to: keys -6 dB, ticks -5 dB, clicks +5 dB, hits +9 dB, pops +14 dB. A 50 ms window understates a short click, so these are heard.
- **Watch the true peak.** The louder clicks pushed the true peak to -0.8 dBTP after AAC. `export.sh` now runs a limiter after `loudnorm`, which holds it at -1.7 dBTP.

## Audit

| Check | Result |
| --- | --- |
| Length and frame | 22.00 s, 1920x1080, 30 fps, H.264 bt709, AAC 48 kHz |
| Loudness | -14.3 LUFS integrated, -1.7 dBTP true peak |
| Effects | medians from -6 dB (keys) to +14 dB (pops) against the music, in 50 ms windows at each cue |
| Listening | measured only. A person must still listen on a phone and on headphones. |
| Stepped scenes | 0 picture changes on odd frames in every `step: 2` scene |
| Smooth scenes | the card drift and the hero push change on most frames (19 and 25 a second) |
| End card | the ring-out decays from -26 to -46 dB over 2 s, so it is not silent |
| Layout | no text overlap or clipping on the 20-frame sheet |
| Engine regression | the old and new engines render the 9:16 paper-cutout example with 0 pixel difference at frames 40, 200, and 420 |

The cadence check, at 192x108:

```python
d = np.abs(np.diff(frames, axis=0)).mean((1, 2)); changed = d > 0.4
# in a step: 2 scene, every changed frame index (from the scene start) is even
```

## Make it yours

- Replace each screenshot with your product, and keep the beats.
- Keep one action per scene. If a scene has no cursor and no scramble, it is a slide. Cut it.
- Change `accent` and the font. Every UI kind follows them.
- A 9:16 cut is the same file with `size: [1080, 1920]` and new x and y values. Lay it out again. Do not scale the 16:9 one.
