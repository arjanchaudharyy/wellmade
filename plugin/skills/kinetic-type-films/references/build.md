# Build the film

This file is the tested build of the wellmade example: a 19.9 s, 1920x1080 film with a generated voice, made only from the wellmade site's own screenshots and mark. Every command below ran on 2026-12-03. The numbers are from that run.

The film runs on the shared reel engine in `templates/collage-reels`. There is no second engine.

## Set up

```bash
cd ~/films/mine     # a copy of templates/collage-reels from the wellmade repo, set up as its README says
sh examples/product-motion-assets.sh /path/to/wellmade     # the screenshots, the mark, the font
cp examples/kinetic-type.reel.json reel.json
cp examples/kinetic-type.script.txt script.txt
```

This film does not need `site-hero.png`. The assets script asks for it because the product-motion film uses it.

## The script

```text
Introducing wellmade. Your coding agent reads the right skill before it builds. Same prompt, eleven page and copy briefs. Without the skills, it made up a claim in nine. With wellmade, in none. Install it in two lines.
```

38 words. Every number is from the README's same-prompt test: 11 page and copy briefs, an invented claim in 9 without the skills, and none found with them.

## The voice

```bash
export ELEVENLABS_API_KEY=YOUR_API_KEY     # your own key, never in the repo
python3 tools/voice.py elevenlabs script.txt --pad 0.15
```

The take had 38 words over 16.46 s, about 2.3 words a second. Every word came back right, "wellmade" too.

The test run used the default pad of 0.35 s. That left 8 frames of an empty colour field before the first word. It was trimmed by 0.2 s after the take, with the word times moved by the same amount. `--pad 0.15` gives the same file in one step.

## reel.json, top to bottom

- `"lead": 0.1` starts each `from` scene 0.1 s before its first word. A phrase word appears 0.07 s early, so it is never cut off by its own scene.
- `look.camera` is a linear drift from 1 to 1.05 on every scene.
- The last scene has a numeric `start` (17.9) and `duration` is 19.9. Move both if your take is longer.

| Scene | From | Items |
| --- | --- | --- |
| Intro | "Introducing" | blue field, `phrase` "Introducing" with `lead` 0.12 |
| Name | "wellmade" | blue field, `phrase` "wellmade" at 230 px |
| Claim | "Your coding" | `in: "pixels"`. Two `phrase` lines at 100 px: "Your coding agent reads" and `[the right skill] {SKILL.md} before it builds.` A `cursor` "agent" clicks the chip. |
| Setup | "Same prompt" | `phrase` "Same prompt," and `[eleven] page and copy *briefs*.` at 110 px |
| Proof | "Without the skills" | `screen` of the without page, `swap` to the with page on "With wellmade", a `marquee` on the made-up trust line, a white `flash`. The line `... a claim in [nine].` leaves with `outBefore` 0.4, then `With wellmade, in [none].` types in the same place. |
| Install | "Install" | `in: "pixels"` with `pixColor: "accent"`. `phrase` `Install it in [two lines].`, two `prompt` boxes with the real install commands, and a `cursor` that clicks send. |
| End | 17.9 s | the mark and `phrase` "wellmade" typed on its own clock (`at` 0.05, `per` 0.12) |

## Plan, render, look

```bash
python3 tools/plan.py
npx remotion render src/index.ts Reel out/reel.mp4 --concurrency 6
```

If Remotion cannot download its headless browser, add `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.

The first sheets found these problems. All were fixed:

| Seen | Fix |
| --- | --- |
| `[none].` put the dot after a gap, as its own spoken word. | Punctuation right after a bar or an accent now glues to it, and is not spoken. |
| The claim lines at 84 px looked small on a 1920 frame. | 100 px. The line with the chip is about 1570 px wide at that size. |
| The agent cursor clicked under the chip. | Read the chip's centre off a still (926, 586) and aim the path there. |
| The proof line under the screenshot was small. | 72 px. |
| 107 near-repeat frames at 192x108, 16 at full size. | The default push eases to a stop at each end. `"ease": "linear"` on the camera, and the 0.2 s trim. Then 0 repeats. |
| "nine" was on screen for 0.15 s before the line left. | `outBefore` 0.4 with `outStagger` 0.015 and `outDur` 0.15. Now about 0.5 s, and the line is gone 0.015 s before the next one. |
| The prompt typed under "two lines", with keys 4 dB over the voice. | The typing starts after the last word. |

## Sound

```bash
python3 tools/sound.py music "quiet minimal electronic bed for a product voice-over, soft warm synth pads, a gentle low pulse, light ticking texture, calm and confident, no drums, no big hits, instrumental, no vocals, ends with a soft resolved chord" --len 19.8 --out music/bed.mp3
```

**The generated bed faded out from 10 s.** It was at -17 dB until 9 s, then fell to -88 dB by 19 s. The end card was silent (-94.7 dB). The fix loops the steady part, 3 to 10 s, with a 1.5 s equal-power crossfade:

```python
xf = int(1.5 * sr); out = x[:int(10 * sr)].copy(); loop = x[int(3 * sr):int(10 * sr)]
t = np.linspace(0, np.pi / 2, xf)[:, None]
while len(out) < int(20.5 * sr):
    out = np.concatenate([out[:-xf], out[-xf:] * np.cos(t) + loop[:xf] * np.sin(t), loop[xf:]])
```

The UI takes are the trimmed set from the product-motion build. The `pixels` sound is synthesized.

```bash
python3 tools/plan.py
python3 tools/mix.py --music music/bed_loop.wav --gain tick=+6,key=-6
sh tools/export.sh out/final.mp4
```

**Check that the effects are not buried under the voice.** Mix once with `--fx-db -200` (voice and bed) and once with `--music-db -200` (voice and effects). Take the voice out of the second, and compare the two in a 50 ms window at each cue. In the first mix the bar ticks sat 8 dB under the voice, and the keys 14 dB over the quiet bed. With `--gain tick=+6,key=-6` the medians are: ticks -2 dB, keys +7 dB (after the voice ends), clicks +8 dB, pops +14 dB, pixel bursts +14 dB.

## Audit

| Check | Result |
| --- | --- |
| Length and frame | 19.90 s, 1920x1080, 30 fps, H.264, AAC 48 kHz |
| Loudness | -14.5 LUFS integrated, -1.6 dBTP true peak, 3.3 LU range. The first export, with one loudness pass, gave -15.1 LUFS. `tools/export.sh` now measures the mix first. |
| Listening | measured only. A person must still listen on a phone and on headphones. |
| Sync | the plan sets each spoken word 0.07 s before its onset. On the render, "nine" appears 0.049 s early and "eleven" 0.037 s early. |
| Repeats | 0 of 596 frame pairs with fewer than 50 changed pixels at full size |
| Drift | held text moves 0.08 to 0.17 px each frame, with no back-steps, measured with a fixed window |
| End card | the bed holds at -37 dB under the logo |
| Layout | no text overlap or clipping on a 16-frame sheet |
| Engine regression | the paper-cutout and the product-motion examples plan to byte-identical `plan.json` files with the old and new engine. Their stills match, except one product-motion frame where 6 bytes differ. The old engine against itself differs by 1 byte on that frame, so it is render noise. |

The repeat check, at full size:

```python
f = frame.astype(np.int16); changed = int((np.abs(f - prev) > 8).sum())   # a repeat if changed < 50
```

## Make it yours

- Write your own script first. Then build one scene per sentence.
- Keep one bar in a line. If everything is in a bar, nothing is.
- Put one real UI chip in the claim line.
- A 9:16 cut is the same file with `size: [1080, 1920]`, smaller type, and new x and y values. Lay it out again.
