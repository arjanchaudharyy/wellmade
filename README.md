<div align="center">

# wellmade

**Skills that make coding agents build software that looks made, not generated.**

Design, landing pages, UI engineering, launch films, reels, animation, sound design, writing, testing, backend correctness, shipping, and how to drive an agent. Fifteen in-depth skills for Claude Code and any agent that reads `SKILL.md` files.

[wellmade-two.vercel.app](https://wellmade-two.vercel.app) · built with the `landing-pages` skill

</div>

---

Most AI-built software fails the same way. The landing page looks like a template. The component works on the happy path and breaks on real data. The PR claims "done" but was never run. The backend passes review and then races in production.

None of that is a missing feature. It is missing craft. `wellmade` is that craft, written down as skills an agent loads and follows, so the output ships instead of getting re-prompted.

## Same prompt, with and without wellmade

Twelve briefs: eleven pages and pieces of copy, plus one backend API route. Each one went to the same model (Claude Opus) twice, word for word the same. The only difference was one line telling one agent to read the skills first. Neither output was edited. This is the second run, made on 2026-12-02 with the skills as of commit 3394ebf. The build skills were audited and tightened after it.

**What we saw.**
- The default is often polished. Sometimes it is richer to look at. The dashboard is a near tie.
- What changes reliably is honesty. In 9 of the 11 page and copy briefs, the default invented something the brief never gave it: a user count with made-up customer logos, a "Most popular" badge, product features, a "systems normal" status, integrations, a refund policy, reply-time promises, speed and abuse numbers, and fake likes and views. We found no invented claims in the wellmade runs. A made-up claim here means a number, proof, policy, or promise the brief never gave. The closest call: the wellmade onboarding screen says replies "go out from your support address". We read that as how the screen works, not an invented claim.
- The wellmade runs were quieter: fewer fonts, one accent, buttons that name their outcome, plainer copy.
- The backend route went to wellmade this time: one atomic statement per call, the same answer for unknown, expired, and used codes, rate limits, and safe retries. The default sent `BEGIN` and `COMMIT` as separate pooled calls and told callers which codes exist.

Every prompt, the generated source, the raw renders, and the render scripts are in [`examples/same-prompt/`](examples/same-prompt/). Twelve samples are not a benchmark; run your own.

<details open>
<summary><b>Cold email</b></summary>
<br>
<img src="assets/comparisons/email.png" alt="Cold email. Without wellmade: eight paragraphs with an invented case study and fake stats. With wellmade: four short lines, one ask, one link." width="900">
</details>

<details open>
<summary><b>Landing hero</b></summary>
<br>
<img src="assets/comparisons/gpu.png" alt="GPU cloud hero. Without wellmade: a made-up user count, made-up customer logos, and an hourly price the brief never gave. With wellmade: only the real promise, $100 in credits and no card." width="900">
</details>

<details>
<summary><b>Pricing section</b></summary>
<br>
<img src="assets/comparisons/pricing.png" alt="Pricing section. Without wellmade: a Most popular badge and a sales link that were not in the brief, two fonts. With wellmade: only the facts given, one font." width="900">
</details>

<details>
<summary><b>Sign-up page with an error state</b></summary>
<br>
<img src="assets/comparisons/signup.png" alt="Sign-up page. Without wellmade: invented product claims. With wellmade: a clear error with two ways out." width="900">
</details>

<details>
<summary><b>Analytics dashboard</b></summary>
<br>
<img src="assets/comparisons/dashboard.png" alt="Dashboard. A near tie. Wellmade adds one plain line about the best day." width="900">
</details>

<details>
<summary><b>404 page</b></summary>
<br>
<img src="assets/comparisons/notfound.png" alt="404 page. Without wellmade: claims All systems normal. With wellmade: calm, with search, similar pages, and a report link." width="900">
</details>

<details>
<summary><b>Mobile app screen</b></summary>
<br>
<img src="assets/comparisons/mobile.png" alt="Habit tracker screen. Without wellmade: rich but busy, with a fake status bar. With wellmade: one colour, one list, one clear button." width="600">
</details>

<details>
<summary><b>Features section</b></summary>
<br>
<img src="assets/comparisons/features.png" alt="Features section. Without wellmade: names integrations the brief never gave. With wellmade: the same four features, nothing invented." width="900">
</details>

<details>
<summary><b>Destructive action dialog</b></summary>
<br>
<img src="assets/comparisons/danger.png" alt="Delete workspace dialog. Without wellmade: invents a refund policy. With wellmade: the buttons name the outcome." width="900">
</details>

<details>
<summary><b>First-run empty screen</b></summary>
<br>
<img src="assets/comparisons/onboarding.png" alt="Support inbox onboarding. Without wellmade: invents time and reply promises. With wellmade: three plain setup steps." width="900">
</details>

<details>
<summary><b>Launch post for X</b></summary>
<br>
<img src="assets/comparisons/post.png" alt="Launch post for a design tool feature. Without wellmade: fake likes and views. With wellmade: plain and true." width="900">
</details>

<details>
<summary><b>Backend API route (coupon redemption)</b></summary>
<br>
<img src="assets/comparisons/coupon.png" alt="Coupon redemption route. Wellmade is atomic, rate limited, and does not reveal which codes exist. The default is not." width="900">
</details>

## The system behind it

<div align="center">
<img src="assets/design-tokens.png" alt="A design token sheet: Geist type scale, a neutral palette with one blue accent, a 4px spacing scale, and shape options" width="900">
<br><em>Fix the system once (type, color, spacing, shape). Every screen reuses it. A small thing stays this simple; a whole site can carry more.</em>
<br><br>
<img src="assets/component-states.png" alt="One component shown in four states: loading skeleton, empty state, error state, and a populated success list" width="900">
<br><em>A component is not done until loading, empty, error, and success all exist. Happy-path-only is the most common AI-built defect.</em>
</div>

## Launch videos, three styles

The `launch-videos` skill covers three styles, each built from real launch films. Click a frame to watch.

Give it a website link and it makes the short style in that site's colors, font, logo, and words, using the starter project in [`templates/launch-videos/`](templates/launch-videos/).

<table>
<tr>
<td width="33%" valign="top">
<a href="assets/launch-videos/archive-cinematic-example.mp4"><img src="assets/launch-videos/poster-archive-cinematic.png" alt="Archive cinematic example: dark frame with four risk-score cards"></a>
<br><b>Archive cinematic</b> · 66 s
<br>Public-domain archive footage, narration with word-timed captions, an original ticking score that drops on the product reveal.
</td>
<td width="33%" valign="top">
<a href="assets/launch-videos/motion-graphics-example.mp4"><img src="assets/launch-videos/poster-motion-graphics.png" alt="Motion graphics example: white frame with logo and a one-line promise"></a>
<br><b>Motion graphics</b> · 37 s
<br>No footage. Kinetic type, a real number that counts up on the beat, the real product UI, flat brand-color slates.
</td>
<td width="33%" valign="top">
<a href="assets/launch-videos/motion-graphics-short-example.mp4"><img src="assets/launch-videos/poster-motion-graphics-short.png" alt="Short motion graphics example: a score scale with Allow, Restrict, Challenge, Block"></a>
<br><b>Motion graphics, short</b> · 24 s
<br>One canvas, one camera, no cuts. The brand's font and color, a drop on the logo, sound synced to an original track. The skill's starter project makes this style from any website link.
</td>
</tr>
<tr>
<td width="33%" valign="top">
<a href="assets/launch-videos/editorial-manifesto-example.mp4"><img src="assets/launch-videos/poster-editorial-manifesto.png" alt="Editorial manifesto example: a proof page where framework is struck and taste is circled in blue"></a>
<br><b>Editorial manifesto</b> · 19 s
<br>Small captions type on with a caret. A pen strikes one word and circles another, over public-domain engravings and real screenshots on a print-proof page.
</td>
</tr>
</table>

## The skills

| Skill | What it is for |
| --- | --- |
| **[design-systems](plugin/skills/design-systems/SKILL.md)** | Define and apply a real design system so UI looks intentional, not templated. Type, color, spacing, shape, texture, motion, and the anti-slop test. |
| **[interface-engineering](plugin/skills/interface-engineering/SKILL.md)** | Build UI in code that is correct, responsive, accessible, and fast. Every state, mobile first, a11y, forms, data, performance. |
| **[landing-pages](plugin/skills/landing-pages/SKILL.md)** | Build a landing page that looks made, not generated. Page brief, structure, the hero, section rhythm, the navbar, scroll and hover motion, OG image, performance, and references without copying. |
| **[writing-that-ships](plugin/skills/writing-that-ships/SKILL.md)** | Product copy, microcopy, docs, and outreach that sound human and move the reader. Kills the AI tells. |
| **[testing-and-verification](plugin/skills/testing-and-verification/SKILL.md)** | Prove work actually works before claiming done, and write tests that catch real regressions without locking in bugs. |
| **[backend-correctness](plugin/skills/backend-correctness/SKILL.md)** | Backend and data code that holds under concurrency, time, and change. Races, retries and idempotency, time and ordering, migrations, object-level authorization, and not leaking which values exist. |
| **[shipping-to-production](plugin/skills/shipping-to-production/SKILL.md)** | An approval gate before production, branch and PR discipline, CI, secrets, lock-safe migrations, honest rollbacks, and a launch checklist. |
| **[launch-videos](plugin/skills/launch-videos/SKILL.md)** | Plan, script, build, score, and audit a launch video in three proven styles: archive cinematic, editorial manifesto, and clean motion graphics. Proposal, motion, sound, pipeline, and a frame-by-frame checklist. |
| **[collage-reels](plugin/skills/collage-reels/SKILL.md)** | Make or edit a 9:16 scrapbook collage reel: photo stickers with a white edge on paper, four type roles, notes, polaroids, whips, all landing on the voice's words. Includes a tested Remotion starter with cutout, voice, plan, sound, mix, and export tools. |
| **[paper-cutout-stories](plugin/skills/paper-cutout-stories/SKILL.md)** | A narrated 60 to 90 s story in a paper-cutout, stop-motion look: the five-part story shape, layered scenes, puppets on twos, a torn caption card that fills word by word, tears, stamps, and date flips. Decoded from a reference frame by frame, with a tested example on the same engine. |
| **[hand-drawn-animation](plugin/skills/hand-drawn-animation/SKILL.md)** | A short hand-drawn 2D animation: drawings on threes, line boil, impact frames, a stepped zoom, sparks, a title that breaks up, and a letterbox caption. Covers AI-assisted drawings, timing sheets, and a Remotion path and an ffmpeg-only path, both tested. |
| **[product-motion-films](plugin/skills/product-motion-films/SKILL.md)** | A 15 to 40 s product film with no voice: big cursors with name tags drive the real UI, type scrambles in, a menu wheel spins, stickers slam in, a prompt types, and a flash reveals the result. Measured from a reference frame by frame, with a tested 16:9 example on the shared engine. |
| **[kinetic-type-films](plugin/skills/kinetic-type-films/SKILL.md)** | A 15 to 40 s voice-led film where the narration is the picture: every spoken word types on in time with a scrambled head, highlight bars grow, UI chips sit inside the sentence, and a pixel-block wipe changes scenes. Measured from a reference, with a tested example on the shared engine. |
| **[sound-design](plugin/skills/sound-design/SKILL.md)** | The sound of a video: five layers, a palette per style, real effects and music from ElevenLabs, placement to the frame, variation, ducking, and a -14 LUFS master. |
| **[driving-coding-agents](plugin/skills/driving-coding-agents/SKILL.md)** | Get more from an agent with less back-and-forth. Briefs with a finish line, scope control, review, and the habits that cause rework. |

Each skill is one `SKILL.md` with principles, concrete rules, anti-patterns, and a before-you-ship checklist. Some carry a `references/` folder with starter files.

The eight build skills were checked on 2026-12-02 against WCAG 2.2, the OWASP cheat sheets, the PostgreSQL docs, web.dev, and widely used skill repos (anthropics/skills, obra/superpowers, vercel-labs/agent-skills). Three of them have behavior tests: a task that tempts the failure, run with and without the skill. The results, including the one test where the skill made no difference, are in [`examples/behavior-tests/`](examples/behavior-tests/).

## Install

### As a Claude Code plugin

```bash
# add this repo as a plugin marketplace, then install
/plugin marketplace add arjanchaudharyy/wellmade
/plugin install wellmade
```

On Claude Code 2.1.275 or later, one line does both:

```bash
/plugin install wellmade --marketplace arjanchaudharyy/wellmade
```

The skills then load on their own when a task matches their description. To get a new version, run `/plugin marketplace update wellmade`.

### Or copy the skills by hand

Drop any skill folder into your skills directory:

```bash
git clone https://github.com/arjanchaudharyy/wellmade
cp -r wellmade/plugin/skills/* ~/.claude/skills/
```

Works with any agent that reads `SKILL.md`. Point your tool at the `plugin/skills/` folder.

### Layout

- `plugin/`: the plugin. Only Markdown skills and images, so it can be listed in the Claude plugin directory.
- `templates/`: the starter projects the skills use (the reel engine, the launch-video starter, design tokens). Copy one into a new project and follow its README.
- `examples/`, `assets/`, `site/`: the comparisons, the example films, and the website.

## Examples

Runnable HTML for the images above lives in [`examples/`](examples/). Open any file in a browser:

- [`examples/same-prompt/`](examples/same-prompt/): the two Opus outputs from the comparison above, unedited
- [`examples/behavior-tests/`](examples/behavior-tests/): three tasks that tempt a failure, run with and without a skill
- [`examples/design-tokens.html`](examples/design-tokens.html)
- [`examples/component-states.html`](examples/component-states.html)

Starter design tokens you can copy into a project: [`templates/design-systems/starter-tokens.css`](templates/design-systems/starter-tokens.css).

A before/after copywriting swipe file, so copy stops sounding like AI: [`plugin/skills/writing-that-ships/references/copy-bank.md`](plugin/skills/writing-that-ships/references/copy-bank.md).

## Philosophy

1. **A system beats taste on the fly.** Fix the decisions once, apply them everywhere.
2. **Done means verified, not written.** Run it, click it, prove the bug is gone.
3. **The unglamorous cases are the product.** Empty states, errors, small screens, concurrency, migrations.
4. **Say less, mean more.** Short copy, one accent, no hype, no fake proof.
5. **Ship small and reversibly.** One PR, a real review gate, a one-step rollback.
6. **Match the ambition to the scale.** A small thing stays simple: one font, one accent, no decoration. A whole site can carry more. Do not dress up a small page.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Keep a skill focused, concrete, and framework-honest. A rule earns its place by preventing a real, common defect.

## License

[MIT](LICENSE) © Arjan Chaudhary
