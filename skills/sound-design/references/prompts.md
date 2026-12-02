# Writing prompts for sound effects and music

The ElevenLabs sound effects endpoint (`/v1/sound-generation`) makes a clip from a text prompt. The music endpoint (`/v1/music`) makes a track. Both work well with concrete, physical prompts.

## A sound effect prompt has four parts

1. **The source and the material.** "rubber stamp on paper on a wooden desk", not "stamp sound".
2. **The size and the force.** "heavy", "small", "soft", "hard", "close".
3. **The shape in time.** "one thud", "short", "swells up", "long rip", "quick flutter".
4. **What to leave out.** `tools/sound.py` adds this for you: "isolated sound effect, no music, no voice, dry, no reverb tail".

Good:

```
heavy rubber stamp slammed onto paper, deep wooden thud
one calendar page torn off and flipped, quick paper tear and flutter
fast clean whoosh swipe, air moving past the microphone, short
tense rising swell building to a peak, cinematic riser
```

Weak:

```
stamp
cool transition sound
epic
```

## Duration

- Set `--dur` close to the length you need. Short accents: 0.3 to 0.7 s. Whooshes: 0.6 to 1.0 s. Risers: 1.5 to 3 s. Hits with a tail: 1.2 to 2.5 s.
- The API takes 0.5 s at least. `sound.py` trims the silence before the first sound, so a short sound still lands on time.

## Check every take

You cannot trust a take you did not hear. For each new kind:
- Listen to every take. Delete a take with music, speech, or a long reverb tail in it.
- Look at the peak time that `sound.py list` prints. A whoosh that peaks at 0.0 s is all attack. It works on a hard cut. For a whip, ask for "a whoosh that swells and peaks near the end".
- Keep 2 or 3 good takes of each kind.

## Music prompts

Give the genre, the mood, the tempo, the instruments, the arc, and "no vocals":

```
bright playful indie pop instrumental for a fast creator intro reel, plucky guitar and soft synths, light claps, warm bass, 115 bpm, upbeat and friendly, no vocals
gentle warm acoustic storytelling score, soft piano and plucked strings, nostalgic and a little sad, slowly builds hope at the end, no vocals
slow tense cinematic score with low strings and a soft temple bell, building to a huge drum hit at three seconds, then a long warm decay, no vocals
```

- Ask for 2 to 4 s more than the video. `mix.py` fades the end.
- Listen for a hit or a change in the track. Move your cut to it.
- Generate 2 or 3 tracks and pick one. Do not keep the first one by default.

## Voices

`tools/voice.py elevenlabs script.txt --voice <id>` makes the narration with exact word times. Pick the voice by the job:

| Job | Voice type to look for |
| --- | --- |
| Creator reel, fast and friendly | young, bright, playful |
| Story, history, tribute | warm, slow storyteller |
| Product launch | clear, confident, neutral |

List the voices on your account with `GET /v2/voices`. Write numbers in the script as digits ("1952", "500") when the captions show digits. The voice says them in full, and the word times keep the digits, so phrase anchors and captions match.
