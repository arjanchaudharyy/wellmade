# Style: motion graphics

A 30 to 40 second product reveal with no archive footage. Kinetic type, big numbers, the real product UI, and flat brand-color slates, cut tight to a modern track. It looks like a well-made design file came alive.

Reference: [`motion-graphics-example.mp4`](../../../assets/launch-videos/motion-graphics-example.mp4) (36.6 s, 1920x1080, 30 fps).

<img src="../../../assets/launch-videos/poster-motion-graphics.png" width="640" alt="A white frame from the motion graphics example: the product logo above the line Find out who's gaming your product, with a link bar below">

## When to use it

A feature, a tool, a free product, a demo, anything where showing the product clearly matters more than a story. It is the right default for most launches.

## Structure (36 s example)

| Time | Beat | What is on screen |
| --- | --- | --- |
| 0 to 3 s | Hook | One striking real number in huge type, with a short line under it |
| 3 to 6 s | The problem | A flat brand-color slate with one short sentence |
| 6 to 14 s | The product | A giant close-up of the real input or UI; the cursor types or clicks |
| 14 to 22 s | The result | The real output arrives piece by piece; a number counts up and lands on the beat |
| 22 to 30 s | The detail | The real list or dashboard, sensitive text blurred |
| 30 to 36 s | End card | Logo, one-line promise, link bar, held still |

## Short cut (23 s example)

Reference: [`motion-graphics-short-example.mp4`](../../../assets/launch-videos/motion-graphics-short-example.mp4) (22.9 s). Built with this skill from brief to export, with no voice: one original music track and sparse effects.

| Time | Beat | What is on screen |
| --- | --- | --- |
| 0.0 to 2.9 s | Hook | One line in two parts: "Your free tier / is getting abused." |
| 2.9 to 6.0 s | Problem | Five account rows land on eighth notes; an outline draws around them: "All one person." |
| 6.0 to 9.0 s | Drop | Brand slate: logo lands on the music drop, then the promise in four words |
| 9.0 to 14.1 s | Proof | A marker moves across Allow, Restrict, Challenge, Block, one step every second beat |
| 14.1 to 17.2 s | Proof 2 | Brand slate: a good agent allowed, a bad one blocked |
| 17.2 to 19.2 s | Promise | "One free trial / per person." |
| 19.2 to 22.9 s | End card | Logo, URL, one button, one reassurance line |

Lessons from its review:
- **Check text size, not box size.** The first cut had UI boxes at about 70 percent of the frame width, but the text inside was tiny on a phone. The fix was larger type inside the same boxes (the smallest label about 29 px tall on a 1080p frame).
- **Shorten the hook hold.** A static first line for three seconds feels slow. Land the second half of the line by about one second.
- **Watch true peak on clicks.** Sounds with an instant attack can make the AAC encoder overshoot. Give them a short attack (1 to 2 ms) and a soft peak limit on the effects bus.

## The look

- **Pure white and flat brand color, alternating.** White scenes for product and detail, full-bleed brand-color slates for the big statements. No gray paper, no gradients.
- **One font family.** A clean sans for everything. A monospace only for things that are literally typed (a query, a command), never for labels.
- **One accent color**, used on the key word of each line and on the slates.
- **Content in the middle.** Keep the composition inside a safe area (about 75 percent of the frame), not edge to edge. It reads better on phones and leaves room to move the camera.
- **Real product, real data.** The hero of the video is the product actually working. Blur private or third-party text instead of inventing fake rows.
- **Design-file details, used lightly.** A thin selection box around the element being discussed, a small label tag, a cursor. These say "this is a real product" without decoration.

## What gets rejected

- Background grid lines and corner registration marks. Grain and glow used as decoration. Particle nebulas.
- Gray paper backgrounds that look muddy next to white.
- Monospace or uppercase letter-spaced labels everywhere.
- Text that overlaps during a transition.
- A lone word stranded off-center because a line wrapped badly. Bring lines in as whole phrases.
- Fake numbers. If a number is not real, do not show it.

## Motion

- Each scene does one thing and holds long enough to read (at least about 0.6 s of stillness after the last element lands).
- Transitions: the old scene blurs and fades out, then the new one comes in. Never both on screen at once.
- Numbers count up like an odometer and land exactly on a beat.
- Cards and UI elements arrive with a spring, one at a time, never all at once.
- Slow push-ins keep "still" frames alive, so nothing freezes.
- See `motion-principles.md` for easing and camera rules.

## Sound

- Either a modern track cut to the beat, or no music and tight sound design. Test both with the team.
- Beat-sync the picture: big arrivals on bar lines, the key reveal on the drop.
- Small, pitched "pop" or "tick" sounds on element arrivals (60 to 120 ms, tuned to the track's key) feel premium. Keep them about 5 dB under the music and high-passed so they never muddy the mix.
- A whoosh that starts slightly before a cut (pre-lap) makes transitions feel fast.
- No silent tail. Let the music or a soft pad carry the last two seconds.
- See `sound-design.md`.

## Copy

- Every line is short and concrete. A reader at phone size gets about four to five words per second, at most.
- The end card states the promise plainly ("Free forever") and the link, nothing else.
- Run every line through the `writing-that-ships` skill.
