# Photos + a script to a 9:16 collage reel

Give it photos, clips, and a script, or a clip that already has a voice. It makes a 1080x1920 reel for Reels, TikTok, and Shorts:
- stickers with a white edge on paper textures
- four type roles
- sticky notes, polaroids, stamps, app windows, and hand-drawn marks
- whip transitions

Everything lands on the voice's words, and the sound effects land with it.

## What you need

- Node 18+ and `npm`
- Python 3.10+ with `uv`
- `ffmpeg`
- For word times from a recording: `whisper-cli` (whisper.cpp) and a `ggml-*.bin` model in `~/.cache/whisper/`, or set `WHISPER_MODEL`
- For a generated voice: an ElevenLabs API key (optional)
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

**3. Write `reel.json`.** This is the only file you write by hand. See `examples/wellmade.reel.json` and `../references/reel-json.md`.

**4. Plan.**

```bash
python3 tools/plan.py
```

This puts every scene and item on its word and writes `src/plan.json`. It stops on any phrase that is not in the voice, and on any missing file. It prints every landing time.

**5. Render the picture, then the sound.**

```bash
npx remotion render src/index.ts Reel out/reel.mp4 --codec h264 --crf 16 --muted
uv run --with numpy --with scipy --with soundfile python tools/mix.py --music music/track.mp3
```

To preview with the voice, use `npx remotion studio src/index.ts`. If Remotion cannot download its browser, add `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`. A single frame renders with `npx remotion still src/index.ts Reel out/f.png --frame=300`.

**6. Export and check.**

```bash
sh tools/export.sh ~/Desktop/reel.mp4
uv run --with pillow python tools/sheet.py ~/Desktop/reel.mp4 ~/Desktop/reel-sheet.jpg
```

Read the contact sheet. Look at three full-size stills, then watch it with sound.

## The example

`examples/wellmade.reel.json` is the reel we tested this template with: 20.3 s, 8 scenes, 44 items, 30 sound cues. Its voice script is `examples/wellmade.script.txt`.

It uses these files:
- Images from this repo's `assets/`: `gpu.png`, `pricing.png`, and the three `poster-*.png` files.
- A public-domain NASA photo: "Aldrin Apollo 11 original.jpg" on Wikimedia Commons. It is cut into three files:
  - `astronaut.png`: the whole body, no crop
  - `astronaut-head.png`: `--crop 690,30,560,470` on the 1920 px version
  - `astronaut-body.png`: `--crop 0,500,1920,1432`

The test exported at -14.1 LUFS, with a true peak of -1.6 dBTP. Picture plus sound took about 2 minutes on an M-series Mac.

`examples/engine-features.reel.json` tests the parts that the `paper-cutout-stories` and `hand-drawn-animation` styles use. It has two scenes:
- A kraft scene with a camera push, a grade, a vignette, and grain on top. In it, a route draws itself, a stamp slams down, a puppet body sways from its feet, and a torn caption card shows words one by one with red highlights.
- A letterboxed scene with a caption bar. In it, a 12 fps image sequence boils on twos with a glow, and embers rise around it.

Run `examples/make_test_frames.py` first to make its frames.

## Files

```
template/
  README.md                 this file
  package.json              Remotion 4.0.290 and @remotion/google-fonts, pinned
  src/Reel.tsx              the reel: backgrounds, items, whips; reads src/plan.json
  src/Root.tsx, index.ts    the Remotion entry (1080x1920, 30 fps)
  tools/voice.py            recording, ElevenLabs, or macOS say -> public/voice.wav + voice/words.json
  tools/cutout.py           photo -> sticker PNG with a white edge (rembg)
  tools/plan.py             reel.json + words.json -> src/plan.json
  tools/mix.py              voice + music + synthesized effects -> out/mix.wav
  tools/export.sh           picture + mix -> final MP4 (H.264, bt709, AAC 48 kHz, -14 LUFS)
  tools/sheet.py            contact sheet, one frame every 0.5 s
  examples/                 a tested reel.json and its script
```

## Limits

- **Cutouts:** hair, fingers, and gaps between arms fail most. Always look at each PNG on a colored background before you use it.
- **Word times:** whisper's times for very short words ("a", "it") can be off by 0.1 s. Tie cues to longer words.
- **Fonts:** the four roles load from Google Fonts at render time. The first render needs a network connection.
- **Length:** past 60 s, attention drops. `plan.py` warns.
