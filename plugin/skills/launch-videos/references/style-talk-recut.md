# Style: talk recut

A 30 to 60 s vertical cut of a filmed talk or interview. The speaker carries it. The edit only times it.

## The idea first

- Write the idea in one sentence before you cut. Example: "He kills the hour-long pitch in one line, then proves the 30-second one."
- Cut a voice-only rough first. If it does not land with no picture, the picture will not save it.
- Build tension, then release it: set up a pattern, then break it on the key line.

## Picture

- Frame: 1080x1920. Put a 1080x1080 graded square at y=420. Fill the bands with the same video, blurred (46 px) and at 38% brightness.
- Cuts: about 12 a minute. A tested cut had 9 picture changes in its first 25 s. Its first version had 30, and that was too many.
- Use one cutaway at most on a key word (a city at night on "billions"). End on a short montage cut every 2 beats.
- Loop: the last frame cuts back to the first. Do not add an end card.

## Grade (ffmpeg, tested)

```
selectivecolor=reds='-0.16 0.02 0.16 0':yellows='-0.08 0 0.06 0',
colorbalance=rs=-0.12:gs=-0.02:bs=0.10:rm=0.04:gm=0.01:bm=-0.04:rh=0.10:gh=0.05:bh=-0.09,
eq=contrast=1.2:saturation=1.05:gamma=0.92,
curves=all='0/0 0.14/0.02 0.45/0.29 0.8/0.70 1/0.93',vignette=angle=PI/3.0
```

- Then cut green in the midtones: `colorbalance=gs=-0.02:gm=-0.04:rm=0.01:bm=0.02`. Measure a flat wall: R must be higher than G. If R equals G, the grade looks olive.
- Run any screen-blend bloom in RGB (`format=gbrp` first). In YUV, the picture turns magenta.

## Type

- Title in the top band from frame 0: Geist 800, 60 px, all caps, two lines.
- Captions on the chest: Geist 700, 44 px, all caps, 1 to 3 words, 0.4 s or more. Key words go to 64 px. Use a dark shadow, not a glow.
- Time captions from a transcript of the edited voice, not of the full talk. A full-talk transcript ran 0.3 to 0.6 s early, and 16 words showed in silence. Check that no caption word appears while the voice is silent.
- Credit under the square: the speaker, the event, the host. Keep every crop clear of the source's watermark, and put the credit on screen.

## Sound

- Music bed 13 dB under the voice. Stop the music for the key line, then drop on the payoff word.
- Use 3 to 6 recorded effects in total: the beat's return, a riser into the drop, the impact. Align each effect on its peak.
- Master to -14 LUFS, true peak -1 dBTP or lower.
