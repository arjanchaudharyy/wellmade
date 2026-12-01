# Same prompt, with and without wellmade

Twelve briefs. Each brief went to the same model (Claude Opus) twice. Neither output was edited.

| Folder | Brief | Skills loaded on the "with" side |
| --- | --- | --- |
| `gpu/` | Landing hero for a GPU cloud that gives every signup $100 in credits | design, writing, interface |
| `pricing/` | Three-plan pricing section for a project-management tool | design, writing, interface |
| `signup/` | Sign-up page, shown with an "email already in use" error | design, writing, interface |
| `dashboard/` | Analytics overview for an online store | design, writing, interface |
| `notfound/` | 404 page for a developer docs site | design, writing, interface |
| `mobile/` | Home screen of a habit-tracking app (390 px) | design, writing, interface |
| `features/` | Features section for an error-monitoring tool | design, writing, interface |
| `danger/` | Settings page with the "delete workspace" dialog open | design, writing, interface |
| `onboarding/` | First screen of a support inbox before anything is connected | design, writing, interface |
| `email/` | Cold outreach email to book a 15-minute call | writing |
| `post/` | Launch post for X for a design-tool feature | writing |
| `coupon/` | Next.js API route that redeems a one-time coupon | backend-correctness |

Each folder has `without.html` and `with.html` (the generated source, exactly as written) and `without.png` and `with.png` (the renders).

## Method

Both agents got the same brief and the same technical constraints, word for word. The only difference was the first instruction:

```
WITHOUT:  Do not load, invoke, or read any skills, plugins, or design guides,
          and do not read any files on this machine. Build it the way you
          normally would.

WITH:     Before you build, read these files in full and follow them:
          skills/design-systems/SKILL.md, skills/writing-that-ships/SKILL.md,
          skills/writing-that-ships/references/copy-bank.md,
          skills/interface-engineering/SKILL.md.
```

The email and post briefs loaded only the two writing files. The coupon brief loaded only `skills/backend-correctness/SKILL.md`.

Shared constraints for every brief: one self-contained HTML file, inline CSS, no JavaScript, no external images, fonts named by their Google Fonts family, a fixed viewport width.

Rendering is identical for both sides. `render.py` adds the Google Fonts stylesheet for every font family the page names, then takes a full-page screenshot with Playwright. `compose.py` places the two renders under the prompt, and `captions.json` holds the notes.

```bash
python3 render.py <dir-with-html>      # writes png/<slug>-<side>.png
python3 compose.py <dir> <out> captions.json
```

## What we saw

- The default output is often polished. On the 404 page and the mobile screen it is arguably richer than the wellmade version. The launch post and the delete dialog are near ties.
- What changes reliably is honesty. In 8 of the 11 page and copy briefs the default invented something the brief did not give it: a user count and star rating, a free trial and a "Most popular" badge, a named testimonial, an "All systems operational" status, product stats, a refund policy, a named support rep, and a case study with fake results. The wellmade runs did this once: a "14 days left in your trial" banner.
- The wellmade versions are quieter: fewer font families, one accent, buttons that name their outcome, plainer copy.
- The coupon route was a split decision. Both claim the coupon race-safely. Wellmade does claim, credit, and audit in one atomic statement and makes retries idempotent; the default runs `BEGIN` and `COMMIT` as separate helper calls that may land on different pooled connections. But the default hides whether a code exists, and wellmade's 404 for unknown codes lets an attacker enumerate valid codes.

After these runs, two rules were added to close the gaps they found: "do not invent product facts" in `writing-that-ships`, and "do not reveal whether an identifier exists; rate-limit guessable endpoints" in `backend-correctness`. These comparisons used the skills as they were before those rules.

One sample per brief is not a benchmark. Run it again with your own briefs and compare.
