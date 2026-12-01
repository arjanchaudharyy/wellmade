# Same prompt, with and without wellmade

Seven briefs. Each brief went to the same model (Claude Opus) twice. Neither output was edited.

| Folder | Brief |
| --- | --- |
| `gpu/` | Landing hero for a GPU cloud that gives every signup $100 in credits |
| `pricing/` | Three-plan pricing section for a project-management tool |
| `signup/` | Sign-up page, shown with an "email already in use" error |
| `dashboard/` | Analytics overview for an online store |
| `notfound/` | 404 page for a developer docs site |
| `mobile/` | Home screen of a habit-tracking app (390 px) |
| `email/` | Cold outreach email to book a 15-minute call |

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

The email brief loaded only the two writing files.

Shared constraints for every brief: one self-contained HTML file, inline CSS, no JavaScript, no external images, fonts named by their Google Fonts family, a fixed viewport width.

Rendering is identical for both sides. `render.py` adds the Google Fonts stylesheet for every font family the page names, then takes a full-page screenshot with Playwright. `compose.py` places the two renders under the prompt, and `captions.json` holds the notes.

```bash
python3 render.py <dir-with-html>      # writes png/<slug>-<side>.png
python3 compose.py <dir> <out> captions.json
```

## What we saw

- The default output is often polished. On the 404 page and the mobile screen it is arguably richer than the wellmade version.
- What changes reliably is honesty. In 5 of 7 runs the default invented something the brief did not give it: a user count and star rating, a free trial and a "Most popular" badge, a named testimonial, an "All systems operational" status, and a case study with fake results. The wellmade runs did not.
- The wellmade versions are quieter: fewer font families, one accent, plainer copy.

One sample per brief is not a benchmark. Run it again with your own briefs and compare.
