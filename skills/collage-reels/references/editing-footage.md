# Editing footage into a collage reel

Use this when the footage already exists: someone talking to camera, a vlog, a launch event, phone clips from a trip. The footage keeps its own voice. The collage goes on top.

## 1. Take the voice from the footage

```bash
python3 tools/voice.py file ~/clips/talk.mp4
```

This writes `public/voice.wav` and `voice/words.json` from the clip's own audio. Read the words. Fix names. If the take has long pauses or false starts, cut the clip first (step 2) and run this on the cut.

## 2. Cut the talk down first

A collage reel moves fast, so the talk must move fast too.

- Cut every pause longer than about 0.35 s. Cut false starts and repeated words.
- Keep each cut on a breath or between words, never inside a word.
- Aim for 2.4 to 3 words per second over the whole reel.
- Do the cut with ffmpeg (`-ss`/`-to` segments and the concat demuxer) or in any editor. Then run `voice.py file` on the cut.

## 3. Decide what the footage is in each scene

| The footage is... | Use |
| --- | --- |
| The person talking, and the face matters | A `photo` background with the `.mp4` as `src`. Put words and notes around the face, not on it. |
| Proof of work (a shoot, a product, an event) | A `card` with `polaroid: true`, or a `window` with `tracks: true`, playing the clip. |
| A place | A `photo` background, with a sticker of the person standing in it. |
| A single moment (a laugh, a reaction) | A still from that frame, cut out as a sticker. |

To make a sticker from footage, take the sharpest frame, then cut it out:

```bash
ffmpeg -ss 12.4 -i ~/clips/talk.mp4 -frames:v 1 still.png
uv run --with "rembg[cpu]" --with scipy --with pillow python tools/cutout.py still.png public/me.png --model u2net_human_seg
```

Motion blur and low light make bad cutouts. Pick a frame where the person is still and lit from the front.

## 4. Lay the collage over it

Write `reel.json` as usual. Two rules matter more with real footage:

- **Do not cover the face or the product.** Words go in the empty part of the frame. On a talking head, that is usually the top third and the bottom fifth.
- **Fewer items per scene.** Real footage is already busy. Two or three landings per line is enough.

## 5. Keep the original sound honest

- The voice is the footage's own audio. Do not replace a real person's words with generated ones.
- If the room is noisy, clean it (a gentle noise reduction) before `voice.py`, not after the mix.
- Music ducks under the voice the same way.

## Consent

Only edit footage of people who agreed to be in it and to be posted. Stickers of a person are still that person.
