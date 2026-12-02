---
name: sound-design
description: Design and mix the sound of a short video, a reel, a launch film, or an animation. Covers the voice, the music bed, and the sound effects. Load it whenever a video needs sound effects, a whoosh, a hit, a riser, or music. Also load it when someone says the sound is weak, flat, cheap, or "unsolved". Generates real effects and music with the ElevenLabs API (or uses licensed files), puts each effect on its frame, sets the levels, and masters to -14 LUFS. Works with the reel engine in collage-reels and with any edit that has a list of cue times.
---

# Sound design for short video

Sound is half of what makes a cut feel expensive. A viewer forgives a plain picture with great sound. A great picture with thin beeps feels cheap. Most AI-made videos fail here: they have one music loop and no effects, or one synthesized click on every event.

This skill makes sound a planned layer, not an afterthought.

## The five layers

Build every mix from these layers, top to bottom by priority:

| Layer | What it is | Level under the voice |
| --- | --- | --- |
| 1. Voice | The narration or the talk. It always wins. | Reference (integrated about -16 LUFS before the master) |
| 2. Accents | Hits, stamps, pops, ticks: one sound for one visual event | Peaks 6 to 12 dB below the voice peaks |
| 3. Transitions | Whooshes, risers, tears, swishes between shots | Peaks 8 to 12 dB below the voice |
| 4. Music | One bed. It ducks while words play. | 14 to 20 dB below the voice |
| 5. Room | Optional air: a quiet room tone, paper rustle, distant street | 25 dB or more below the voice |

With no voice (a music-led animation), the music becomes layer 1, and the accents sit on its beats.

## The method

1. **Spot the picture.** Watch the cut with no sound. Write a cue list: the time and the event of every landing, cut, and big moment. In the reel engine, `tools/plan.py` writes this list for you from the items.
2. **Pick a palette.** Pick 5 to 8 kinds of sound that fit the style (see "Palettes"). One video uses one family of sounds. A paper video does not get UI clicks.
3. **Make the sounds.** Generate each kind 2 or 3 times with `tools/sound.py`, or use licensed files. Several takes stop the "same sample again" feel. Measure each generated take. A take with almost no energy from 120 Hz to 5 kHz plays as a rumble or a hiss on a phone. Replace it with a recorded library sound.
4. **Place them on the frame.** A hit lands on the frame of the impact. A whoosh peaks on the cut. A riser ends on the cut or the reveal. See "Placement".
5. **Thin it out.** Remove about a third of the cues. Keep the cues on the beats that matter. Silence makes the next hit bigger.
6. **Set the levels and duck.** Use the table above. Duck the music under words.
7. **Master.** -14 LUFS integrated, true peak -1 dBTP or lower, AAC 48 kHz.
8. **Listen on a phone speaker and on earbuds.** Fix what you cannot hear on the phone speaker, and what hurts on earbuds.

## Placement

| Sound | Sync point | Rule |
| --- | --- | --- |
| Hit, stamp, thump | Its first transient | On the exact frame of the impact. One frame late feels wrong. |
| Pop, tick | Its first transient | On the frame the item appears. Not on every item: on 1 in 2 or 1 in 3 in a fast run. |
| Whoosh | Its loudest moment | On the cut, or on the frame of the fastest motion. |
| Riser | Its end | It ends on the cut or the reveal. Start it 1 to 2.5 s before. |
| Tear, flip, swish | Its first transient | On the first frame of the motion. |
| Music hit or downbeat | The beat | Move the cut to the beat when you can, not the beat to the cut. |
| Silence | n/a | Drop the music for 0.4 to 0.8 s before the biggest line or reveal. Then bring everything back. |

`tools/sound.py` records where each take peaks. `tools/mix.py` aligns whooshes, risers, and hits by their peak and everything else by its start.

## Variation

- Never play the same take twice in a row. `mix.py` rotates the takes and shifts the pitch by up to 3 percent each time.
- In a run of pops (notes, list items), let the pitch climb a little. `mix.py` raises each pop in a scene by a small step.
- Pan whooshes in the direction of the motion. A whip to the left moves the sound from right to left.

## Palettes

Pick the palette of the style. `tools/sound.py sfx --style <name>` makes all of it.

| Style | Kinds |
| --- | --- |
| `collage` (creator reels) | pop, tick, paper, thump, whoosh, tape, marker, riser |
| `paper` (paper-cutout stories) | paper, thump, flip, tear, whoosh, hit, pop |
| `hand` (hand-drawn animation) | hit, riser, flash, scribble, whoosh |
| `launch` (product launch films) | tick, whoosh, hit, riser, pop |

For a new kind, write the prompt yourself: `python3 tools/sound.py one <kind> "<prompt>" --dur 1.2`. See `references/prompts.md` for how to write prompts that come back clean.

## Music

- **One bed per video.** Change the music only at a big structural turn.
- **Match the cut to the music.** If the music has a hit, put the turn of the story on it.
- **Generate it or license it.** `python3 tools/sound.py music "<prompt>" --len 24` makes an original track with ElevenLabs. Ask for "no vocals", a tempo, the instruments, and the arc ("builds to a hit at 3 s, then a long decay").
- **Never use a famous song.** The platform mutes the video or blocks it.
- `mix.py --music-db -17` sets the bed level under a voice. With no voice, use about -8.

## Rights

- Generated sound: read the ElevenLabs terms for your plan. Commercial use depends on the plan.
- Library sound: use a library that licenses commercial use (a paid library, or CC0). Keep the license with the project.
- Mixkit sound effects (mixkit.co/free-sound-effects) download with no login, under the Mixkit Sound Effects Free License. Commercial use is allowed with no credit.
- Do not rip sound from films, games, or other creators' videos.
- A voice clone of a real person needs that person's written consent.

## Keys and secrets

`tools/sound.py` and `tools/voice.py` read `ELEVENLABS_API_KEY` from the environment. Never write the key in a file in the repo. Never paste it into a chat. If it leaks, rotate it in the ElevenLabs dashboard.

## The tools

They live in `templates/collage-reels/tools/` and work in any copy of the template.

```bash
export ELEVENLABS_API_KEY=YOUR_API_KEY     # your own key, never in the repo
python3 tools/sound.py sfx --style collage --takes 3  # the palette -> sfx/<kind>-<n>.wav and sfx/index.json
python3 tools/sound.py one hit "deep soft boom, short tail" --dur 1.5
python3 tools/sound.py music "bright indie pop, 115 bpm, no vocals" --len 24
python3 tools/sound.py list                           # index your own sfx/<kind>-<n>.wav files
python3 tools/mix.py --music music/track.mp3
sh tools/export.sh ~/Desktop/reel.mp4                 # -14 LUFS, -1.5 dBTP, AAC 48 kHz
```

Extra cues go in `reel.json` as `"sfx": [{"at": "phrase or seconds", "kind": "riser", "align": "end"}]`. Any item takes `"sfx": "<kind>"` or `"sfx": false`.

For a video outside the engine (a launch film in another editor), write the cue list by hand as `src/plan.json`-style `sfx` entries, or place the generated files in your editor on the same rules.

## Before you ship

- [ ] Every cut and every landing that matters has a sound. The ones that do not matter have none.
- [ ] No take plays twice in a row.
- [ ] Hits land on the impact frame. Whooshes peak on the cut. Risers end on the reveal.
- [ ] The music ducks under every line. You can hear every word on a phone speaker.
- [ ] One planned silence before the biggest moment.
- [ ] -14 LUFS integrated, true peak at or below -1 dBTP (`ffmpeg -i out.mp4 -af ebur128=peak=true -f null -`).
- [ ] Every sound and the music have a license that covers the platform.
- [ ] You listened to the full export with sound, on a phone.
