# Style: archive cinematic

A 55 to 70 second short film. Black and white public-domain archive footage carries the story, intercut with clean dark product diagrams. A narrator speaks over a ticking cinematic score. The product name lands on the music drop.

Reference: [`archive-cinematic-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/archive-cinematic-example.mp4) (66.5 s, 30 fps). The film was made at 1920x1080. The copy in this repo is 1280x720, so it stays under the plugin directory's 5 MiB file limit.

<img src="https://raw.githubusercontent.com/arjanchaudharyy/wellmade/main/assets/launch-videos/poster-archive-cinematic.png" width="640" alt="A dark frame from the archive cinematic example: four risk-score cards labeled Allow, Limit, Challenge, Block">

## When to use it

Company launches, a mission, "why this exists", a shift in how the world works. It works when there is a big human story behind the product. It is wrong for a small feature: the gravity will feel overblown.

## Structure (66 s example)

| Time | Beat | What is on screen |
| --- | --- | --- |
| 0 to 3 s | Hook | Fast match cuts of archive footage (hands typing, faces at screens), one key sound per cut at most |
| 3 to 16 s | The old world | Archive footage that literally matches each line of narration |
| 16 to 28 s | The problem | Archive footage of the pain, plus one dark diagram that explains the mechanism |
| 28 s | The turn | Music drop. Product name. Nothing else competes with this moment |
| 28 to 55 s | The proof | The real product: dark diagrams, the real dashboard, bright and big |
| 55 to 66 s | End card | Name, one-line tagline, URL from the first frame of the card, one call to action |

Put the name reveal near the middle (around 40 percent in), not at the end. People who leave early should still learn the name.

## Footage

- Use public-domain archive film (for example the Prelinger collection on the Internet Archive, or movingimagearchive collections). Keep the license record for every clip.
- Plan each shot from a reference frame first (ShotDeck is good for this; see `proposal-and-script.md`), then find public-domain or licensed footage that matches its size, light, and color. A reference still is never the footage itself.
- **Literal beats abstract.** Match each line with footage that shows it: people at old computers for "the internet", a great wall for "walls", a train at a junction for "two choices", one person for "a single attacker". Abstract shapes and dot grids read as filler.
- Black and white, consistent grade. One clip, one use. Never repeat a shot.
- For "many", multiply real footage (one person at a computer duplicated into a wall of copies) instead of drawing a grid of dots.
- Ease every push-in and pull-back. Never start a zoom at full speed.

## Narration

- Use a voice model that returns word-level timestamps (for example ElevenLabs text-to-speech "with timestamps"). The timestamps drive cuts and captions.
- Pick the voice by ear, with the team. Generate the same lines in three or four voices and let people choose. A calm, low, confident voice usually wins for this style.
- Pace with pauses, not with the speed setting. Speed settings often have little effect; lengthen or shorten the pauses between lines instead.
- Spell names the way they should sound in the input text (for example "Hee-dee-oh") so the model says them right. Check every name by ear.
- Cut lines at the quietest point of each pause, never exactly at a word timestamp. Cutting on the timestamp clips the start or end of words.
- Normalize every voice clip (about -16 LUFS) before the mix. Some takes come out 10 to 15 dB quieter and get drowned by the score.

## Captions

- One line, centered low, white, a clean sans (Helvetica Neue Regular 400 works well), soft shadow, large enough for a phone (about 56 to 64 px at 1080p).
- Word by word or short chunks, timed from the narration timestamps.
- Hide captions within a fraction of a second of a scene change, and never caption a number that is already on screen as big type.

## The score

- One cinematic bed with a ticking pulse and a clear drop. Place the drop exactly on the product reveal.
- Only use music you have a license for. A famous film score sounds right, but it gets muted on X and takes a public repo down. Commission or generate an original score in that style instead (for example ElevenLabs Music, or an open model), and map its real drop.
- Generated music often only respects coarse phrase lengths. Scan the take to find where the drop really is, then move the film to the music, not the music to the film.
- Never cut out the build-up before a drop. Splice only on phrase starts or inside a steady section, with short crossfades.
- Keep the narration silent for the first second after the drop. Let the moment land.

## Proof scenes

- Show the real product, bright and big. A real dashboard beats a mock. Use the light theme if the dark one is hard to read on a phone.
- Highlight one element at a time. Measure its box from the real page instead of eyeballing it. Dim the rest.
- A signature sound on each key decision (for example a soft tick on each of four outcome cards) is memorable. Use it only there.

## What gets rejected

- Big numbers on screen used as decoration ("the number makes it look bad"). Say the number in narration instead.
- A red wash over footage. Gradients over archive.
- A sound effect on every single cut.
- Abstract dot animations where real footage would say it better.
- A rushed, slow, or synthetic-sounding voice.

## Export

1920x1080, 30 fps, H.264, AAC 48 kHz, about -14 LUFS integrated, bt709 pixels and tags (convert, then tag: tags alone make WhatsApp shift the colors).
