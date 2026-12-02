# Same prompt, with and without wellmade

Twelve briefs. Each brief went to the same model (Claude Opus) twice. Neither output was edited.

| Folder | Brief | Skills loaded on the "with" side |
| --- | --- | --- |
| `gpu/` | Landing hero for a GPU cloud that gives every signup $100 in credits | design, writing, interface, landing-pages |
| `pricing/` | Three-plan pricing section for a project-management tool | design, writing, interface, landing-pages |
| `signup/` | Sign-up page, shown with an "email already in use" error | design, writing, interface |
| `dashboard/` | Analytics overview for an online store | design, writing, interface |
| `notfound/` | 404 page for a developer docs site | design, writing, interface |
| `mobile/` | Home screen of a habit-tracking app (390 px) | design, writing, interface |
| `features/` | Features section for an error-monitoring tool | design, writing, interface, landing-pages |
| `danger/` | Settings page with the "delete workspace" dialog open | design, writing, interface |
| `onboarding/` | First screen of a support inbox before anything is connected | design, writing, interface |
| `email/` | Cold outreach email to book a 15-minute call | writing |
| `post/` | Launch post for X for a design-tool feature | writing |
| `coupon/` | Next.js API route that redeems a one-time coupon | backend-correctness |

Each folder has `without.html` and `with.html` (the generated source, exactly as written) and `without.png` and `with.png` (the renders).

## Method

This is the second run, made on 2026-12-02 with the skills of that day. Right after the run, the proof, install, and footer rules were added to `landing-pages`; the three landing sections ran before that edit. The skills used are the ones at commit `3394ebf`. After that, an audit against WCAG, OWASP, the PostgreSQL docs, and widely used skill repos tightened all eight build skills. This run has not been repeated with the audited skills. The first run is in the git history.

Every agent got a brief file and the same technical constraints, word for word. Agents worked in matched groups: landing sections (3 briefs), app screens (two groups of 3), copy (2), and the API route (1). Each group ran once without skills and once with them. The only difference was the first instruction:

```
WITHOUT:  Do not load, invoke, or read any skills, plugins, or design guides.
          Read only the brief file. Build each brief the way you normally
          would, from your own defaults.

WITH:     Before you build, read these files in full and follow them:
          skills/design-systems/SKILL.md, skills/writing-that-ships/SKILL.md,
          skills/writing-that-ships/references/copy-bank.md,
          skills/interface-engineering/SKILL.md
          (plus skills/landing-pages/SKILL.md for the three landing sections).
```

The email and post briefs loaded only the two writing files. The coupon brief loaded only `skills/backend-correctness/SKILL.md`.

Shared constraints for every brief: one self-contained HTML file, inline CSS, no JavaScript, no external images, fonts named by their Google Fonts family, a fixed viewport width.

Rendering is identical for both sides. `render.py` adds the Google Fonts stylesheet for every font family the page names, then takes a full-page screenshot with Playwright. `compose.py` places the two renders under the prompt, and `captions.json` holds the notes.

```bash
python3 render.py <dir-with-html>      # writes png/<slug>-<side>.png
python3 compose.py <dir> <out> captions.json
```

## What we saw

- The default output is often polished. On the mobile screen it is richer to look at. The dashboard is a near tie.
- What changes reliably is honesty. In 9 of the 11 page and copy briefs the default invented something the brief did not give it: a user count with made-up customer logos and an hourly price, a "Most popular" badge, product features ("works offline"), an "All systems normal" status, integrations, a refund policy, reply-time promises, speed and abuse numbers in the email, and fake likes and views on the post. We found no invented claims in the wellmade runs. A made-up claim here means a number, proof, policy, or promise the brief never gave. The closest call: the wellmade onboarding screen says replies "go out from your support address". We read that as how the screen works, not an invented claim.
- The wellmade versions are quieter: fewer font families, one accent, buttons that name their outcome, plainer copy.
- The coupon route went to wellmade. It runs each step as one atomic statement, gives the same answer for unknown, expired, and used codes, rate-limits by user and IP, and makes retries safe. The default sends `BEGIN` and `COMMIT` as separate pooled calls and returns 404, 409, or 410, which tells a caller which codes exist.

One sample per brief is not a benchmark. Run it again with your own briefs and compare.
