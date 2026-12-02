# Photos + a script to a 9:16 collage reel

Give it photos, clips, and a script, or a clip that already has a voice. It makes a 1080x1920 reel for Reels, TikTok, and Shorts:
- stickers with a white edge on paper textures
- four type roles
- sticky notes, polaroids, stamps, app windows, and hand-drawn marks
- whip transitions

Everything lands on the voice's words, and the sound effects land with it.

The same engine makes a 16:9 product film with no voice: set `"size": [1920, 1080]` and use the UI kinds in `src/ui.tsx`. See `examples/product-motion.reel.json` and the `product-motion-films` skill. A voice-led 16:9 kinetic type film uses the `phrase` kind and the pixel wipe: see `examples/kinetic-type.reel.json` and the `kinetic-type-films` skill. An editorial manifesto (small typed captions that get struck and circled, over engravings on a print-proof page) uses `phrase` with `~~strike~~`, `((circle))`, and `caret`, and the `proof` background: see `examples/editorial-manifesto.reel.json` and `sh examples/editorial-manifesto-assets.sh /path/to/wellmade`, and the `launch-videos` skill.

## What you need

- Node 18+ and `npm`
- Python 3.10+ with `uv`
- `ffmpeg`
- For word times from a recording: `whisper-cli` (whisper.cpp) and a `ggml-*.bin` model in `~/.cache/whisper/`, or set `WHISPER_MODEL`
- For a generated voice, real sound effects, and music: an ElevenLabs API key in `ELEVENLABS_API_KEY` (optional). Keep it in your shell, never in a file in the repo.
- For cutouts: `rembg`, which `uv` installs. The first run downloads its model (about 170 MB).

## Steps

Work in a copy, not in the template:

```bash
cp -R template ~/reels/me && cd ~/reels/me
npm install
```

**1. The voice and its word times.** Pick one:

```bash
python3 tools/voice.py file ~/clips/voiceover.m4a          # your recording, or a clip you are editing
ELEVENLABS_API_KEY=... python3 tools/voice.py elevenlabs script.txt --voice <voice_id>
python3 tools/voice.py say script.txt                      # macOS draft voice, for timing only
```

This writes `public/voice.wav` and `voice/words.json` and prints every word with its time. Read the words. Whisper mishears names: in the test run it heard "wellmade" as "WillMade" and "Claude" as "cloud". Fix them in `voice/words.json`, because your cues search for the words you write.

**2. The stickers.** Cut every person and object:

```bash
uv run --with "rembg[cpu]" --with scipy --with pillow python tools/cutout.py photo.jpg public/me.png --model u2net_human_seg
```

For the big-head look, make two cutouts from the same photo:
- a head: `--crop x,y,w,h` around the head
- a body: `--crop` from the neck down

Then use the body as `src` and the head as `head`. If the body cutout still has its own head, the sticker shows two heads. Put screenshots, posters, photos, and clips in `public/` too.

**3. Write `reel.json`.** This is the only file you write by hand. See `examples/wellmade.reel.json` and `plugin/skills/collage-reels/references/reel-json.md` in the wellmade repository.

**4. Plan.**

```bash
python3 tools/plan.py
```

This puts every scene and item on its word and writes `src/plan.json`. It stops on any phrase that is not in the voice, and on any missing file. It prints every landing time.

**5. Make the sound.** Real effects and a music bed (see the `sound-design` skill):

```bash
uv run --with numpy python tools/sound.py sfx --style collage --takes 3     # or paper, hand, launch
uv run --with numpy python tools/sound.py music "bright indie pop, 115 bpm, no vocals" --len 24
```

Listen to every take. Delete the bad ones. With no `sfx/` folder, `mix.py` falls back to simple synthesized effects.

**6. Render the picture, then mix.**

```bash
npx remotion render src/index.ts Reel out/reel.mp4 --codec h264 --crf 16 --muted
uv run --with numpy --with scipy --with soundfile python tools/mix.py --music music/track.mp3
```

To preview with the voice, use `npx remotion studio src/index.ts`. If Remotion cannot download its browser, add `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`. A single frame renders with `npx remotion still src/index.ts Reel out/f.png --frame=300`.

**7. Export and check.**

```bash
sh tools/export.sh ~/Desktop/reel.mp4
uv run --with pillow python tools/sheet.py ~/Desktop/reel.mp4 ~/Desktop/reel-sheet.jpg
```

Read the contact sheet. Look at three full-size stills, then watch it with sound.

`export.sh` converts Remotion's full-range bt601 pixels to limited-range bt709 before it tags them. Do not skip it. A file that is only tagged bt709 changes color when WhatsApp or Instagram re-encodes it.

## The examples

Three tested reels, one for each style the engine builds:

| Example | Style | Length | Voice | Art |
| --- | --- | --- | --- | --- |
| `examples/wellmade.reel.json` | collage-reels | 20 s, 8 scenes | ElevenLabs, script in `wellmade.script.txt` | This repo's `assets/` and a NASA photo (below) |
| `examples/paper-cutout.reel.json` | paper-cutout-stories | 21 s, 7 scenes, 13 caption cards | ElevenLabs, script in `paper-cutout.script.txt` | `examples/make_story_assets.py` |
| `examples/hand-drawn.reel.json` | hand-drawn-animation | 10 s, 3 scenes | none (music only) | `examples/make_story_assets.py` |

The wellmade reel uses these files:
- Images from this repo's `assets/`: `gpu.png`, `pricing.png`, and the three `poster-*.png` files.
- A public-domain NASA photo: "Aldrin Apollo 11 original.jpg" on Wikimedia Commons. It is cut into three files:
  - `astronaut.png`: the whole body, no crop
  - `astronaut-head.png`: `--crop 690,30,560,470` on the 1920 px version
  - `astronaut-body.png`: `--crop 0,500,1920,1432`

The two story examples use plain placeholder shapes. Run `uv run --with pillow python examples/make_story_assets.py` first. Replace the shapes with real art.

All three exported between -14.0 and -14.7 LUFS, with true peaks between -1.4 and -4.8 dBTP. A 20 s reel renders in about 2 minutes on an M-series Mac.

## Files

```
collage-reels/
  README.md                 this file
  package.json              Remotion 4.0.290 and @remotion/google-fonts, pinned
  src/Reel.tsx              the reel: backgrounds, items, whips; reads src/plan.json
  src/Root.tsx, index.ts    the Remotion entry (1080x1920, 30 fps)
  tools/voice.py            recording, ElevenLabs, or macOS say -> public/voice.wav + voice/words.json
  tools/cutout.py           photo -> sticker PNG with a white edge (rembg)
  tools/plan.py             reel.json + words.json -> src/plan.json
  tools/sound.py            ElevenLabs sound effects palette + music bed -> sfx/, music/
  tools/mix.py              voice + music + effects (real samples, or synthesized) -> out/mix.wav
  tools/export.sh           picture + mix -> final MP4 (H.264, converted to bt709, AAC 48 kHz, -14 LUFS in two loudness passes)
  tools/sheet.py            contact sheet, one frame every 0.5 s
  examples/                 three tested reels, their scripts, and a placeholder-art generator
```

## Limits

- **Cutouts:** hair, fingers, and gaps between arms fail most. Always look at each PNG on a colored background before you use it.
- **Word times:** whisper's times for very short words ("a", "it") can be off by 0.1 s. Tie cues to longer words.
- **Fonts:** the four roles load from Google Fonts at render time. The first render needs a network connection.
- **Length:** past 60 s, attention drops. `plan.py` warns.
