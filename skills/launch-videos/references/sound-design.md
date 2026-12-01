# Sound design

Sound is half the video and the part an agent is worst at, because an agent cannot hear. Measure everything, keep it sparse, and always let a human choose by ear.

## The layers

1. **Voice** (if any): the story.
2. **Music**: one bed with a clear drop.
3. **Effects**: a few signature sounds on key beats.

That is the whole palette. If you add a fourth layer, ask why.

## Voice

- Generate narration with word-level timestamps; everything else is timed from them.
- Choose the voice by ear with the team. Give them three or four takes of the same lines.
- Pace with pauses, not with the speed setting.
- Cut at the quietest point of a pause, never on the word timestamp, or words get clipped.
- Normalize every clip to about -16 LUFS before mixing. Check new takes; some come out far quieter.
- Spell names phonetically in the input so they are pronounced right, then listen to each one.
- If a word is wrong, regenerate just that line several times and pick the clean take. Judge a single word cut out alone; whole sentences hide errors.

## Music

- One track. Choose it before you finalize the edit, and map the film to its real structure.
- Find the drop and the bar lines (beat tracking tools, or by measuring the waveform). Put the moment of change exactly on the drop.
- Never cut out a build-up before a drop. If you must shorten, splice on a phrase start or inside a steady section, with a short crossfade.
- Keep the voice off the first second after the drop.
- Duck the music under the voice (sidechain), so words stay clear without the music disappearing.
- **Rights.** Only use a track you have a license for. Generated or commissioned original music in the style you want is the safe path. A famous recording gets muted on social platforms and taken down from public repos.

## Effects

- Pick a few signature sounds and repeat only those: a soft tick on key decisions, a click when a cursor presses, a whoosh that starts just before a cut (pre-lap), small pitched pops when elements land.
- **Do not put an effect on every cut.** It turns into noise. The common failure is over-building the sound and then having to strip it back.
- Tune pops to the music's key so they feel part of it.
- Keep effects about 5 dB under the music and high-pass them (around 160 Hz) so they do not muddy the low end. Let only true impacts keep their low end.
- Avoid big impact or blast sounds on a smooth reveal. Smooth reveals want a swell, not a hit.

## The mix

- Stems first: voice, music, effects on separate tracks. Check sync on the stems, not on the final mix.
- Master to about **-14 LUFS integrated**, true peak below about -1 dBTP. That is the level social platforms play at.
- Scan for quiet stretches: no part of the video should drop to near-silence by accident, and the last two seconds should not be silent. Carry the ending with the music or a soft pad.
- Listen on a phone speaker and on headphones. Most viewers use a phone.

## Checking what you cannot hear

An agent cannot listen. So:

- Measure loudness per clip and for the whole mix.
- Use a speech recognizer on the final mix to confirm every line is intelligible and every name is right.
- Scan the waveform for unintended silence and for clipping.
- Give the team at least two takes (for example "fuller sound" and "clean sound") and let them choose.
