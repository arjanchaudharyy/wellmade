# Style: motion graphics

A 30 to 40 second product reveal with no archive footage. Kinetic type, big numbers, the real product UI, and flat brand-color slates, cut tight to a modern track. It looks like a well-made design file came alive.

Reference: [`motion-graphics-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/motion-graphics-example.mp4) (36.6 s, 1920x1080, 30 fps).

<img src="https://raw.githubusercontent.com/arjanchaudharyy/wellmade/main/assets/launch-videos/poster-motion-graphics.png" width="640" alt="A white frame from the motion graphics example: the product logo above the line Find out who's gaming your product, with a link bar below">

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

## Short cut on one canvas (24 s example)

Reference: [`motion-graphics-short-example.mp4`](https://github.com/arjanchaudharyy/wellmade/blob/main/assets/launch-videos/motion-graphics-short-example.mp4) (24.5 s, no voice). This is the version to copy. To make one from any website, follow `from-a-website.md` and the starter project `templates/launch-videos` in the wellmade repository (https://github.com/arjanchaudharyy/wellmade/tree/main/templates/launch-videos).

| Film time | Board | What is on screen | Lands on |
| --- | --- | --- | --- |
| 0.0 to 2.5 s | Hook | "Your free tier / is getting abused." The second half rises in at 0.36 s; a selection box settles on the key word | Beat -12 |
| 2.5 to 5.0 s | List | Five account rows, one per eighth note; an outline draws around them: "All one person." | The track's first hit |
| 5.75 s | Slate | Full-bleed brand color. The logo lands, then "Know who to trust." with a text selection on the last word | **The drop** |
| 8.5 to 14 s | Scale | Allow, Restrict, Challenge, Block. A marker moves one step every second beat | Even beats |
| 14 to 17 s | Verdicts | Brand slate: a signed agent "Allowed", an unsigned agent "Blocked" | Half bars |
| 17 to 19.5 s | Statement | "One free trial / per person." | Half bar |
| 19.7 to 24.5 s | End | Logo, domain, button; the cursor clicks the button | The track's final hit |

### The canvas and the camera

There are no cuts. Every board is a 1920x1080 artboard placed on one large canvas, about 2000 px apart, and one camera flies between them. This is what makes the film feel designed instead of edited.

- **One pose function.** The camera's position and zoom are a pure function of time, computed from a list of shots (`{at, dur, board, s, drift, dy}`). Nothing is keyframed by hand, so a retime changes one number.
- **Snap easing.** Moves use `cubic-bezier(0.76, 0, 0.18, 1)`: slow out, fast through the middle, soft landing. A move takes about 0.95 s.
- **Anticipation.** The first 30 percent of a move pulls back by about 1.6 percent before it goes.
- **Dip.** The zoom drops by up to half in the middle of the move (`1 - 0.5 * sin(pi*u)^2`), so the viewer sees the canvas and knows where they are going.
- **Settle.** After landing, the camera passes its mark by a hair and comes back (a decaying sine over about 1.2 s, 1.8 percent).
- **Punch.** On the biggest beats, the zoom kicks by about 2 percent and eases back.
- **Drift.** While held, the camera keeps pushing in slowly (1 to 5 percent per second), so no frame freezes.
- **Motion blur and lean.** Blur follows the camera's speed in each axis (an SVG Gaussian filter with `color-interpolation-filters: sRGB`, at most 16 px). The canvas tilts up to 5 degrees into the move. Both are zero when the camera is still, so text is always sharp when it is read.
- **Board content starts during the move.** Text begins to rise in as the camera lands, so there is never an empty frame.
- **Depth.** Small squares in the accent color drift behind the canvas at a slower rate (parallax). A faint, blurred front layer appears only at peak speed. They never sit on text.

### Type and elements

- **One font family: the brand's.** For Heedeo it is Helvetica Neue at 400. Labels use the same family, never monospace.
- **Words rise from a mask.** Each word slides up from behind its own line mask with a 5-degree tilt that settles (0.62 s per word, 0.05 s stagger, ease `cubic-bezier(0.16, 1, 0.3, 1)`).
- **Springs for UI.** Rows, chips, and cards land on a spring with a little overshoot (damping about 14, stiffness about 170).
- **A selection box** with corner handles glides between the elements being discussed. It is the design-file detail that says "this is a real product".
- **Text size on screen, not in the file.** The camera zooms into UI boards, so measure in the rendered frame. The smallest label should be at least 40 px tall on a 1080p frame.

### Sound map

The sound follows the camera. Each row lists what plays and where.

| Moment | Sound |
| --- | --- |
| Frame one | A soft hit and a low thump |
| Each camera move | A pair of swooshes panned in the direction of travel, peaking 0.3 s before landing; the music is low-passed (650 Hz) during the move and opens as it lands |
| Each row or chip landing | A pitched pop in the track's key, rising by step through a list |
| The selection or a click | A short click, a high pop, and a faint shimmer |
| Into the drop | A riser that peaks on the drop |
| The drop | An impact with a 70 to 34 Hz sub drop; the music ducks by 35 percent for 0.4 s |
| The last decision, the block | A heavier click and a small impact |
| The final click | A click, a sting, and an impact on the track's last hit |
| The last 3 s | A soft pad in the track's key, so the end never goes silent |

Effects sit 5 dB under the music on average. All of them except the impacts are high-passed at 160 Hz and get a short synthetic room (reverb with a 0.28 s decay).

### Lessons from its reviews

- **Copy the system the team already approved.** An earlier cut of this film was rebuilt from scratch with a different font, blur-fade cuts, and thin synthesized pops. The team rejected it straight away. When a reference film exists, port its font, camera, and sound kit first, then change the content.
- **Check text size, not box size.** Boxes at 70 percent of the frame width can still hold text that is unreadable on a phone.
- **Shorten the hook hold.** Land the second half of the first line within about half a second.
- **Splice music only under a camera move,** bar to bar, at the same place in the phrase. The fly-through low-pass hides the join.
- **Watch true peak on clicks.** Give sounds a 1 to 2 ms attack and a soft limit on the effects bus, or the AAC encode overshoots.

## The look

- **Pure white and flat brand color, alternating.** White scenes for product and detail, full-bleed brand-color slates for the big statements. No gray paper, no gradients.
- **One font family, taken from the brand.** A clean sans for everything. A monospace only for things that are literally typed (a query, a command), never for labels.
- **One accent color**, used on the key word of each line and on the slates.
- **Content in the middle.** Keep the composition inside a safe area (about 75 percent of the frame), not edge to edge. It reads better on phones and leaves room to move the camera.
- **Real product, real data.** The hero of the video is the product actually working. Blur private or third-party text instead of inventing fake rows.
- **Design-file details, used lightly.** A thin selection box around the element being discussed, a small label tag, a cursor. These say "this is a real product" without decoration.

## What gets rejected

- A background grid across the whole frame, and corner registration marks. Grain and glow used as decoration. Particle nebulas. (Faint design-file guides that run along one board's text, as in the template, are fine: they mark alignment, not texture.)
- Gray paper backgrounds that look muddy next to white.
- Monospace or uppercase letter-spaced labels everywhere.
- Text that overlaps during a transition.
- A lone word stranded off-center because a line wrapped badly. Bring lines in as whole phrases.
- Fake numbers. If a number is not real, do not show it.

## Motion

- Each scene does one thing and holds long enough to read (at least about 0.6 s of stillness after the last element lands).
- Transitions: the best option is a camera flight across one canvas (see "The canvas and the camera" above). If the scenes are separate, the old scene blurs and fades out, then the new one comes in. Never show both at once.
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
