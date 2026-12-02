# Contributing to wellmade

Thanks for helping. The bar for this repo is simple: every rule must prevent a real, common defect, and must be concrete enough to act on.

## What a good skill looks like

- **One job.** A skill covers one area well. If it sprawls, split it.
- **Concrete, not vague.** "Match contrast to WCAG AA (4.5:1 body)" beats "make it accessible".
- **Framework-honest.** Do not hard-code one framework's API as if it were universal. Tell the agent to read current docs where APIs change.
- **Anti-patterns named.** Say what to reject on sight, not only what to do.
- **A checklist.** End with a short before-you-ship checklist.

## Skill format

Each skill is a folder under `skills/` with a `SKILL.md`. The front matter needs a `name` and a `description`. The description must say when to load the skill, in trigger terms, because that is how an agent decides to use it.

```markdown
---
name: my-skill
description: One sentence on what it does, then the triggers. "Load when ..., when ..., or when ...".
---

# Title

Body: principles, concrete rules, anti-patterns, a checklist.
```

Keep a `SKILL.md` readable in one sitting. Put long material in a `references/` file next to it.

## Writing style

- One idea per sentence. Plain words. Active voice.
- No em dashes. No filler. No hype.
- Show the rule, then the reason, then the fix.

## Pull requests

- One topic per PR. Small and reviewable.
- Say what defect the change prevents, with an example if you can.
- Do not add a dependency or a build step. These are plain Markdown skills.

## File size

The whole repo is the plugin folder. The Claude plugin directory rejects any file over 5 MiB. Keep every file under that. Re-encode a film before you add it, and check:

```bash
git ls-files -z | xargs -0 ls -l | awk '$5 > 5242880 {print $5, $9}'
```

The command must print nothing.

## License

By contributing, you agree your contribution is licensed under the [MIT License](LICENSE).
