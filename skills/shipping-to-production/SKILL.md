---
name: shipping-to-production
description: Take a change from a local branch to production safely, without breaking users or leaking secrets. Load when setting up or running a git and PR workflow, CI, environments, migrations, deploys, rollbacks, or a launch. Covers branch and PR discipline, the review gate, CI, secret and environment handling, safe database changes, observability, and a launch checklist.
---

# Shipping to production

Shipping is where small mistakes become outages and leaks. The habits below make it routine and reversible.

## Branch and PR discipline

- Work on a branch, never commit straight to the default branch.
- Keep a PR small and about one thing. A PR that touches dozens of unrelated files cannot be reviewed and hides bugs. If scope grows, split it.
- Write the PR for the reviewer: what changed, why, how you tested, and what to watch after deploy. Include before and after screenshots for any UI change.
- The author does not merge on their own say-so when a human owns the gate. Ask, and wait for the explicit go. Never merge for someone else without their word, even when CI is green.
- Never force-push over a shared branch or rewrite shared history.

## The review gate

- Treat review as a safety control, not a formality. Resolve every substantive comment before merge.
- If an automated reviewer or required check exists, do not route around it. Do not weaken a branch protection or approval rule to get a change in. If a rule blocks you, fix the change or get a real approval.
- A green pipeline is necessary, not sufficient. A human still confirms the behavior.

## CI

- CI runs the build, type check, lint, and the test suite on every PR. A red CI blocks merge.
- Keep CI fast; slow CI gets skipped. Cache dependencies, shard tests, run the heavy suite only where it matters.
- Make CI the same as local: same commands, same versions. "Works on my machine" means the environments differ, which is a bug.
- Attach or reference the passing result in the PR. A test cited as proof must have actually run.

## Secrets and environment

- Never commit a secret. Never paste a live secret into a chat, an issue, or a log. Use environment variables and a secret manager.
- Keep a committed `.env.example` with keys and empty values. Keep real `.env` files git-ignored.
- If a secret is exposed, rotate it immediately; do not just delete the message. Assume anything public was captured.
- Separate environments: local, staging or preview, production. Each has its own keys and its own data. Never point a dev build at production data by default.
- Validate required environment variables at startup and fail fast with a clear message if one is missing. A deploy that silently runs with a missing variable is how production breaks.

## Database and migrations in production

- Make schema changes backward compatible in the step that deploys: add a column before the code that uses it, remove a column only after no code references it (expand, then contract).
- Ship the data migration with the schema change, and test it on a production-sized copy. Watch for long locks on big tables.
- Have a rollback plan for every migration. A migration you cannot reverse needs extra care and a backup.

## Deploy and rollback

- Deploy to staging or a preview first and check it there, not only locally.
- Prefer gradual rollout (canary or staged) for risky changes so you can stop early.
- Know how to roll back in one step, and keep the previous version deployable. A deploy you cannot undo is a liability.
- Deploy small and often rather than one large risky release.

## Observability

- Log enough to diagnose: structured logs with a request id, errors with context, no secrets in logs.
- Add metrics for the outcomes that matter: success and error rates, latency, and the key business events. You cannot fix what you cannot see.
- Set up error reporting and at least one alert on the thing that must not break. Watch it right after a deploy.

## Cost

- Turn off or pause expensive resources (GPUs, large instances, sandboxes) as soon as a job ends. Idle paid compute is pure waste; add an auto-stop on idle.
- Know the unit cost of the main operations before you scale them.

## Launch checklist

- [ ] On a branch, small PR, description with how-tested and screenshots.
- [ ] CI green: build, types, lint, tests, with results attached.
- [ ] A human approved; the review gate was respected, not bypassed.
- [ ] No secret committed; required env vars validated at startup; secrets in a manager.
- [ ] Schema change is backward compatible and ships with its data migration and a rollback plan.
- [ ] Verified on staging or preview, not only locally.
- [ ] Logging, metrics, and one alert are in place; you will watch them after deploy.
- [ ] You can roll back in one step.
- [ ] Expensive resources auto-stop when idle.
