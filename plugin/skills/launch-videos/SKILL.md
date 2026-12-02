---
name: launch-videos
description: 'Plan, script, build, score, and audit a product launch video that people actually watch, in one of three proven styles: archive cinematic (public-domain footage, narration, a ticking score), editorial manifesto (typed captions a pen strikes and circles, on a print-proof page), or clean motion graphics (kinetic type, product UI, no footage). Includes a starter project that turns a website URL into a 20 to 25 s motion film in that site''s own brand and words. Load when someone asks for a launch video, launch film, demo video, product trailer, teaser, or a video for X, LinkedIn, or a launch post, when they paste a website link and want a video for it, or when a draft video feels slow, noisy, generic, or "AI-made". A fast cursor-led product film with no voice belongs to product-motion-films. A voice-led film where every spoken word is typeset on its time belongs to kinetic-type-films. Covers the proposal, script, three styles, motion, sound, render pipeline, and a frame-by-frame audit.'
---

# Launch videos

A launch video has one job: make a stranger stop scrolling, understand what you built, and want it, in about a minute. Most AI-made launch videos fail the same ways. The first three seconds are a slow logo. The sound is a stock loop with an effect on every cut. Text overlaps during motion. The product never appears, or appears as a fake mockup. This skill is the method that avoids all of that, learned from many iterations of real launch films.

## Fast path: the user gives a website link

If the user gives a URL and wants a launch video, use the motion-graphics style and the starter project:

1. Read `references/from-a-website.md`. It explains how to take the brand (accent color, font, logo) and the copy from the site.
2. Copy `templates/launch-videos` from the wellmade repository (https://github.com/arjanchaudharyy/wellmade/tree/main/templates/launch-videos) into a new project, and follow its `README.md`. It runs from URL to MP4: extract the brand, write the scene file, make or measure the music, plan the beats, render, mix, and export.
3. Audit with `references/quality-checklist.md` before anyone sees it.

The film is one canvas with a camera that flies between boards, the brand's single font, the accent color on the slates, a music drop on the logo, and synthesized sound effects. The words come only from the site.

## Three styles

There are three styles. Pick one before you do anything else.

| | Archive cinematic | Editorial manifesto | Motion graphics |
| --- | --- | --- | --- |
| Feels like | A short film. A manifesto. | An argument on a proof page. | A crisp product reveal. |
| Pictures | Black and white public-domain archive footage, intercut with dark product diagrams | Small typed captions that a pen strikes and circles, over engravings, real screenshots, and a few big words | Kinetic type, big numbers, real product UI, flat brand-color slates |
| Voice | Narration carries the story | Narration carries the argument | Optional. Often none, or a few lines |
| Sound | One cinematic score with a drop on the moment of change | A quiet bed with no beat, and a pen sound on each mark | A modern track or pure sound design, tight to the beat |
| Length | 55 to 70 s | 20 to 80 s | 20 to 40 s |
| Use for | Company launches, a mission, "why this exists", a big category story | A brand point of view, "why this exists" when there is no footage | A feature, a tool, a free product, a demo |
| Example | [`archive-cinematic-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/archive-cinematic-example.mp4) | [`editorial-manifesto-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/editorial-manifesto-example.mp4) | [`motion-graphics-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/motion-graphics-example.mp4), [`motion-graphics-short-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/motion-graphics-short-example.mp4) |

Archive cinematic is led by footage, with black and white film under plain captions. The editorial manifesto is led by type: small captions type on with a caret and get struck, circled, and coloured as the voice argues.

Read the style guide for the one you pick:
- `references/style-archive-cinematic.md`
- `references/style-editorial-manifesto.md`
- `references/style-motion-graphics.md`
- `references/style-talk-recut.md` (a vertical cut of a filmed talk)

For a fast product film with no voice, where big cursors drive the real UI with scrambled type, a menu wheel, and stickers that slam in, use the `product-motion-films` skill. For a narrated film where the voice never stops and every spoken word types on in time, with highlight bars and a pixel wipe, use the `kinetic-type-films` skill.

## The method, in order

1. **Proposal.** One idea, one audience, one feeling, one call to action. Pick the style. Collect two or three reference videos and say what you take from each. See `references/proposal-and-script.md`.
2. **Script first.** Write the lines before any picture. A launch video is a script with pictures, not pictures with a script. Read it aloud and time it.
3. **Voice and timing.** Generate the narration with word-level timestamps. Those timestamps drive every cut, caption, and sound. Picture follows voice, never the reverse.
4. **Beat sheet.** Turn the timed script into scenes with start times: hook, problem, turn, reveal, proof, end card. Mark the one moment of change; the music drops there.
5. **Build the picture.** Code-driven (Remotion, or an HTML timeline rendered frame by frame) so every frame is exact and re-renders are cheap. See `references/pipeline.md`.
6. **Score and sound.** One music bed, mapped so its drop lands on the moment of change. A few signature effects, not one per cut. See `references/sound-design.md`. For generated effects with several takes and peak alignment, see the `sound-design` skill.
7. **Mix and export.** Normalize, duck, master to about -14 LUFS, mux video and audio explicitly, tag the color space.
8. **Audit, then fix.** Contact sheets every half second, a quiet-stretch scan of the mix, a caption-overlap check, a loudness check. See `references/quality-checklist.md`.
9. **Get a human ear.** You cannot judge a voice or a score by metadata alone. Always give the team two takes to choose by ear.

## The rules that matter most

- **The first three seconds decide everything.** Open on the sharpest image or claim, never a logo, never a slow fade from black. Fast match cuts, a striking number, or a question the viewer must answer.
- **Real over drawn.** Real product, real data, real footage beat illustrations and mock dashboards. Blur anything sensitive instead of faking it.
- **One idea per scene.** If a scene needs two sentences of caption to explain, it is two scenes.
- **Picture follows voice.** Cut on word timestamps. Captions come from the same timestamps.
- **Sound is sparse and intentional.** Voice, one score, and a handful of effects. An effect on every cut sounds like noise. A recognizable signature sound (a tick, a click) used only on key beats is worth more than fifty whooshes.
- **Never show the same thing twice.** If a number is on screen as big type, do not also caption it. If a clip is used once, do not reuse it.
- **No text overlaps during motion.** Old scene out, new scene in. Hide captions in the instant of a scene change.
- **Ease every move.** No camera move starts or stops at full speed. Anticipate, move, settle.
- **Port what the team approved.** If a reference film exists, copy its font, camera, and sound kit first, then change the content. Rebuilding from scratch loses what made it work.
- **Match the ambition to the length.** A 35 s motion piece is simple and fast. A 66 s film can breathe. Do not shorten a film the team wants at one minute; do not pad a short one.
- **Rights are real.** Use only music you have a license for, footage that is public domain or yours, and voices you are allowed to use. A commercial film score gets your post muted and your repo taken down.

## References in this skill

- `references/proposal-and-script.md`: the brief, the reference breakdown, the script, the beat sheet.
- `references/style-archive-cinematic.md`: footage, narration, captions, the ticking score, the structure.
- `references/style-editorial-manifesto.md`: typed captions, pen marks, the proof page, engravings, and a tested 19 s build.
- `references/style-motion-graphics.md`: kinetic type, product UI, slates, the canvas camera, the sound map.
- `references/style-talk-recut.md`: a vertical recut of a filmed talk. One idea, few cuts, a warm grade, a silence before the drop.
- `references/from-a-website.md`: brand and copy from a URL, scene choice, and the audit for a film made from a site.
- `templates/launch-videos` in the wellmade repository (https://github.com/arjanchaudharyy/wellmade/tree/main/templates/launch-videos): the starter Remotion project for the motion-graphics style, driven by `brand.json` and `film.json`.
- `references/motion-principles.md`: easing, camera, reveals, numbers, transitions, safe area.
- `references/sound-design.md`: voice, music, effects, the mix, loudness targets.
- `references/pipeline.md`: code-driven rendering, timing from timestamps, muxing, export settings.
- `references/quality-checklist.md`: what to check before anyone sees it.

## Before you call a launch video done

- [ ] Hook lands in the first 3 seconds; no logo or fade opener.
- [ ] Every scene says one thing; the product appears for real.
- [ ] Captions are one line, readable on a phone, timed to words, hidden during scene changes.
- [ ] No text overlap, no frozen frame, no jitter, every move eased.
- [ ] Music drop lands on the moment of change; no build-up was cut out.
- [ ] Sound is sparse; no clipped words; no silent tail; mix about -14 LUFS.
- [ ] End card shows name, link, and one call to action, held long enough to read.
- [ ] All music, footage, and voices are licensed or yours.
- [ ] You watched the full export, not just the timeline, and a human approved the sound.
