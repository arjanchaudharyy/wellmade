---
name: collage-reels
description: Make or edit a 9:16 scrapbook collage reel for Instagram Reels, TikTok, or Shorts. The look is die-cut photo stickers with a white edge on paper textures, big chunky words, serif lines, handwritten notes, sticky notes, polaroids, stamps, app windows, and whip transitions, all landing on the words of a voiceover. Includes a starter Remotion project that turns photos, clips, and a script into the reel. Load when someone wants a creator intro, a "this is me" or "meet the team" reel, a portfolio reel, a product or feature intro in a playful style, a recap or event reel, wants their photos or footage cut out as stickers, wants to "edit this like that reel", or shares a scrapbook, collage, or sticker-style video and says "make one like this".
---

# Collage reels

A collage reel is a voiceover with a scrapbook built on top of it. Every sticker, word, and note lands on the word that names it. The look is handmade on purpose: paper, tape, stickers with a white edge, handwriting. The engine underneath is exact: every element is timed to the voice to the frame.

Most attempts fail in the same ways. The cutouts have no white edge and look pasted. Everything appears at once instead of on the words. The text is one font at one size, so nothing has a voice. Scenes cut hard with no transition. The reel runs 90 seconds and says nothing a viewer can repeat. This skill is the method that avoids that.

## This style is deliberately loud

`design-systems` asks product UI for one font and one accent. A collage reel is not product UI. It has its own fixed system: four type roles, a short paper palette, one display color with a dark extrusion, one handwriting color. Hold that system as strictly as a product holds its tokens. Loud is fine. Random is not.

## Two ways in

- **Make:** you have photos, screenshots, or clips and a script. Write the voice, cut the stickers, build the scenes.
- **Edit:** you have footage someone filmed (a talking head, a vlog, an event). Use its own audio as the voice, put the footage on photo backgrounds or inside windows and polaroids, cut stickers from stills, and lay the scrapbook over it. See `references/editing-footage.md`.

Both use the starter project `templates/collage-reels` in the wellmade repository: https://github.com/arjanchaudharyy/wellmade/tree/main/templates/collage-reels. Copy that folder into a new project, then follow its `README.md` for the commands. The plugin holds only the instructions. The code lives in the repository.

## The method, in order

1. **Script.** 25 to 60 seconds. One thought per line. Use the shape in `references/teardown.md`: who, what they do (three or four roles), proof ("like this, and this"), tools or skills, the dream, the quirks, then the name again. A reel is remembered by its first and last line.
2. **Voice and word times.** Record it, or generate it (`tools/voice.py`). Read the printed words and fix any misheard name in `voice/words.json`. Every cue is tied to a word, so one wrong word moves everything after it.
3. **Shot list.** One scene per one to three lines. Change the background every scene: paper, gingham, graph paper, kraft, blush, butter, dark, or a real photo. Decide which word each element lands on.
4. **Assets.** Cut every person and object with `tools/cutout.py`. Make a separate head cutout when you want the big-head look. Use real screenshots, real posters, real photos. Get consent for every face.
5. **Build.** Write `reel.json` (fields in `references/reel-json.md`). Run `tools/plan.py`. It fails on any phrase that is not in the voice and on any missing file.
6. **Render, mix, export.** Picture with Remotion, effects and music with `tools/sound.py`, the mix with `tools/mix.py`, one file with `tools/export.sh`.
7. **Audit.** Contact sheet, three stills at phone size, then watch it with sound. Use the checklist below.

## The look

**Backgrounds.** Paper with a fine grain and soft mottling. Patterns are allowed here: gingham, graph paper. A real photo can be a background with a sticker standing in it. Never a flat digital color with no texture.

**Stickers.** Every cutout has a white edge (14 to 20 px at 1080 wide) and a soft drop shadow. Tilt them between -8 and 8 degrees. People are the stars: put them big. The big-head trick (a head cutout scaled about 1.5x on its own body) reads as playful; use it for one person, not for strangers.

**Type, four roles:**

| Role | Default font | Use | Size at 1080 wide |
| --- | --- | --- | --- |
| display | Bagel Fat One | The key word of the line: the name, the role | 120 to 220 px, pink with a dark maroon extrusion |
| serif | Instrument Serif | The rest of the spoken line, quiet | 64 to 120 px, ink |
| hand | Caveat Brush | Notes in the margin: "this is", "and this!", "say hi :)" | 64 to 96 px, blue or yellow, written on |
| mono | Space Mono bold | Pills and counters: "projects open: 16", tool names | 30 to 64 px, in a pill with a hard shadow |

Never more than these four. The display word is one to three words, never a sentence.

**Props.** Sticky notes in five colors, polaroids with tape, passport stamps, app windows with a timeline, pills, a counter that rises as notes land, and hand-drawn marks (underline, arrow, circle, plus, heart, sparkle, cloud) that draw themselves on.

## Motion

- **Everything lands on a word.** The sticker appears on "this", the name on the name. Words in a synced line appear on their own spoken times.
- **Pop, then breathe.** Elements land on a spring with a small overshoot, then keep a slow wobble (about 1 degree, 5 px). No frame ever freezes.
- **Build up, do not swap.** Inside a scene, add a new element every 0.5 to 1.5 s. The screen fills as the line goes on.
- **Whip between scenes.** About 0.2 s out and 0.2 s in, with blur along the move. Use a pop or a hard cut for a punchline beat ("anyway,").
- **Handwriting writes itself on**, left to right, in under a second.
- **Let the last frame hold** about 1.5 s on the name, so a viewer can read it and pause.

## Sound

- The voice leads. Warm, close, a little amused. Pace with pauses.
- A small pitched pop on each landing, rising through a scene. A paper sound on cards. A whoosh that peaks on each whip. A thump on a stamp. A riser into the end card.
- Use real effects: `tools/sound.py sfx --style collage` makes a palette with ElevenLabs. The `sound-design` skill has the rules for placement, levels, and variation.
- Music sits under the voice and ducks while words play. Only licensed or original music.
- Export at -14 LUFS, true peak under -1.5 dBTP.

## Rights and people

- Only use faces with the person's consent. Never cut out someone else's face to make them say something.
- Use your own photos and footage, public-domain material, or licensed stock.
- Reference libraries such as ShotDeck are for studying shots, not for putting their stills in your reel. See `launch-videos/references/proposal-and-script.md`.
- A reel made "like" someone else's takes the method, not their photos, words, or layout.

## References in this skill

- `references/teardown.md`: a 57 s creator intro reel taken apart scene by scene, and the script shape it uses.
- `references/reel-json.md`: every scene and item field the template reads.
- `references/editing-footage.md`: restyling existing footage into a collage reel.
- `templates/collage-reels` in the wellmade repository (https://github.com/arjanchaudharyy/wellmade/tree/main/templates/collage-reels): the starter Remotion project and its tools.

## Before you call a collage reel done

- [ ] The first line names the subject within 1.5 s; the last frame holds on the name.
- [ ] Every element lands on the word it belongs to; nothing appears early or all at once.
- [ ] Every cutout has a white edge and a shadow; no leftover background around hair or fingers.
- [ ] Four type roles at most; the display word is short; nothing is smaller than about 40 px.
- [ ] Every scene has a new background and a transition; no frozen frame.
- [ ] Nothing important sits in the top 220 px or the bottom 380 px, where the app puts its buttons and captions.
- [ ] The words file was read and names are spelled right.
- [ ] Voice is clear over the music; the mix is about -14 LUFS.
- [ ] Every face, photo, clip, and track is yours, licensed, or public domain, with consent.
- [ ] You watched the export with sound on a phone-sized window.
