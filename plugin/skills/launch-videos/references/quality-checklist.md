# Quality checklist

Run this on the final export, not the timeline. Many problems only appear in the rendered file.

## How to look at a video you cannot watch in real time

- **Contact sheets.** Extract a frame every 0.5 s with its timestamp printed on it, and tile them. Read every frame. This catches overlap, empty frames, freezes, and bad crops fast.

```bash
ffmpeg -i final.mp4 -vf "fps=2,scale=480:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x5" sheet_%02d.png
```

- **Loudness.** Measure integrated loudness and true peak.

```bash
ffmpeg -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
```

- **Quiet stretches.** Find unintended silence.

```bash
ffmpeg -i final.mp4 -af silencedetect=noise=-40dB:d=0.6 -f null - 2>&1 | grep silence_
```

- **Speech check.** Run a speech recognizer on the final mix and compare it with the script. Every line and every name must come back right.
- **A second pair of eyes.** Have an independent reviewer (a person, or a separate agent with no context) go through the contact sheets and list problems.

## The checklist

### Hook and story
- [ ] Something striking happens in the first second; the idea is clear by second three.
- [ ] No logo opener, no fade from black, no slow title.
- [ ] One idea per scene. The product name appears by the middle of the video.
- [ ] The real product is shown, big and readable.

### Picture
- [ ] No text overlaps at any frame, including during transitions.
- [ ] No frozen frames; slow moves keep still scenes alive.
- [ ] No jitter or shimmer on thin lines and text.
- [ ] Every move eases in and out.
- [ ] Nothing important sits near the frame edge; it reads at phone size.
- [ ] No clip is used twice. No number appears both as big type and as a caption.
- [ ] Personal data and third-party names are blurred.

### Captions
- [ ] One line, centered, readable on a phone.
- [ ] Timed to the spoken words; hidden during scene changes.
- [ ] Spelling and names are exactly right.

### Sound
- [ ] Integrated loudness about -14 LUFS; true peak below about -1 dBTP.
- [ ] No clipped words; every line passes the speech check.
- [ ] Music drop lands on the moment of change; no build-up was cut.
- [ ] Effects are sparse and consistent; none on every cut.
- [ ] No silent tail; no accidental quiet stretch.

### End card and export
- [ ] Name, one-line promise, URL, and one call to action, held at least 2 to 3 seconds.
- [ ] Correct size and frame rate for the platform; bt709 pixels and tags (export.sh converts them).
- [ ] Plays correctly in a messaging app preview and on X.

### Rights
- [ ] Every music track is licensed or original.
- [ ] Every clip is public domain or owned, with the source recorded.
- [ ] Voices are ones you are allowed to use.
