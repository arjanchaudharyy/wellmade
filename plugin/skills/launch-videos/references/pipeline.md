# Pipeline

Build launch videos in code. A code-driven timeline makes every frame exact, lets one plan drive picture, captions, and sound, and makes a re-render after a script change cost minutes instead of hours.

## The shape

```
script.txt
   |  text-to-speech with word timestamps
   v
voice clips + words.json
   |  plan: lines -> scene start times, captions, drop time
   v
plan.json  ---------------------------+
   |                                  |
   v                                  v
picture (Remotion or HTML timeline)   audio mix (voice + music + effects)
   |  render frame by frame           |  normalize, duck, master
   v                                  v
video.mp4 (silent)                    mix.wav
   \__________________  _____________/
                      \/
               mux + color tags
                      |
                      v
                 final.mp4  ->  audit
```

One `plan.json` is the single source of truth for timing. Change a line, regenerate the voice, re-plan, and everything else follows.

## Picture: two good options

**Remotion (React).** Each scene is a React component that renders a frame from a frame number. Good when the team already writes React and wants reusable scene components.

**HTML timeline + headless browser.** One HTML page exposes a `render(t)` or `seek(t)` function. A headless browser (Playwright) steps through time, screenshots each frame, and ffmpeg stitches them. Good for full control and no framework.

Either way:

- Render at the exact frame rate (30 fps is standard for social). Never rely on real-time playback.
- Drive every animation from time `t`, never from a timer, so frames are deterministic.
- Use a production build of the app being filmed; dev servers stall under headless load.

## Real product footage

- Record the real product frame by frame by driving a browser through it, rather than screen-recording by hand. It stays sharp and repeatable.
- Never submit real forms or touch production data while recording. Use a staging account or a demo workspace.
- Blur or hide personal data, emails, and third-party names in every capture.

## Muxing

- Some renderers write their own silent audio track. When you combine the rendered video with your mix, map streams explicitly, or the result is silent:

```bash
ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest final.mp4
```

## Export settings

- 1920x1080 (16:9) for X and LinkedIn; 1080x1920 (9:16) for Reels, Shorts, and TikTok if needed.
- H.264 video, AAC 48 kHz audio, about -14 LUFS.
- Convert the pixels to bt709, then tag them. A Remotion render is full-range bt601. If you only add bt709 tags, apps that trust the tags (WhatsApp, Instagram) shift the colors, and reds shift most. Untagged video can show a green tint.

```bash
ffmpeg -i in.mp4 \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -pix_fmt yuv420p -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a copy out.mp4
```

- Check it: decode one frame with `-vf scale=in_color_matrix=bt709:in_range=tv,format=rgb24` and compare a flat color with the same frame from `npx remotion still`. They must match within about 5 levels.

## Versioning

- Name each export with a version (`launch_v12.mp4`) and keep the previous one. People often prefer an earlier version; you need to be able to go back.
- Keep a short changelog of what changed per version and why. It stops the same mistake coming back.
- A sound-only change does not need a picture re-render. Remix and re-mux.
