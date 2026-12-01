---
name: backend-correctness
description: Write backend and data code that is correct under concurrency, time, and change, not just on the happy path. Load when writing or reviewing API handlers, database queries, migrations, background jobs, auth checks, or any logic where two requests, a clock, or a schema change could break things. Covers the real defect classes that pass review but fail in production: races, lock order, time handling, data lifetime, migrations, idempotency, and authorization.
---

# Backend correctness

These are the bugs that look fine in a diff and in a demo, then fail in production under load, across a clock, or after a schema change. They are the most common serious findings in real review. Build against them by default.

## Concurrency and locking

Two requests will run at the same time. Assume it.

- Do a check and the write that depends on it atomically. A read-then-write with a gap is a race. Use a single conditional statement (`update ... where`), a transaction with the right isolation, or a lock.
- Take locks in a consistent order everywhere, or you will deadlock. Document the order.
- When you read a row you intend to update, lock it (`select ... for update`) or use optimistic concurrency with a version column. Do not read, think, then blindly write.
- Make the operation idempotent where a client may retry: a unique key, an idempotency token, or an upsert. Network retries and at-least-once queues are normal.
- Do not trust "it worked in the test" for a race. Tests rarely reproduce the interleaving. Reason about it.

## Time

Time bugs are silent and data-destroying.

- Read time from one source. Do not compare an application clock (often milliseconds) with a database clock (often microseconds); the mismatch drops or keeps the wrong rows.
- Inside a transaction, `now()` is usually the transaction start time, not the statement time. Know which your database gives, especially when you match rows by `created_at <= now()`.
- Order and match records by a stable id or a monotonic sequence, not by a timestamp that can tie or drift. Two rows can share a timestamp.
- Store timestamps in UTC with a timezone-aware type. Convert at the edge, for display only.
- Beware ranges built from "now": an off-by-one on the boundary deletes or keeps one row too many.

## Data lifetime and migrations

- Store each fact on the row that lives as long as the fact must. If one table is pruned at 30 days and another kept for a year, do not put a long-lived fact on the short-lived row.
- When you add or remove a field, ship the data migration in the same change. Old stored rows and old JSON blobs do not update themselves. A reader that assumes the new shape will crash on old data.
- Keep deprecated values readable until every stored copy is migrated. Do not delete an enum value the data still contains.
- Make migrations idempotent and reversible where possible, and safe to run on a large table: avoid a full-table lock at startup, filter by tenant, and do not scan huge tables inside a short lock timeout.
- Keep a migration's number and order unique. Two branches reusing one number will collide.

## Authorization and trust boundaries

- Give every new privileged path the same checks the old path has: the same authorization, the same audit record, the same scope, the same expiry. A new entry point (an API, an MCP tool, a webhook) is where gaps hide.
- Do not let unverified input carry a verdict. A value a client typed (an email, a role, a flag) must not grant access or be treated as proven.
- Re-check authorization at the layer that does the write, not only at the UI or the route. The store is the last line.
- Make "missing" fail closed for anything that protects a resource. A missing token, a missing check, a null role should deny, not allow.
- Record who did what: an audit row for every privileged or destructive action, with actor, time, and scope.
- Do not reveal whether a secret identifier exists. For guessable values (coupon codes, invite tokens, reset links, account emails at login), return the same response for "does not exist" and "not yours or already used". A distinct 404 turns the endpoint into an oracle for enumerating valid values.
- Rate-limit every endpoint that accepts a guessable value, per user and per IP, and say in the code where the limit lives if it is not in the handler.
- Do not depend on `BEGIN` and `COMMIT` sent as separate calls through a pooled helper; each call can land on a different connection. Use one statement, or a transaction object bound to a single connection.

## Errors and signals

- Return explicit status and an explicit marker for each state. Do not signal "already decided" by rendering a different thing and hoping the client infers it.
- Preserve the real error. Do not collapse every failure into one generic code; the caller needs to tell a 404 from a 409 from a 500.
- Fail loudly in logs, gracefully to the user. Never swallow an exception and return success.
- Validate input at the boundary and reject early with a clear reason.

## Detection, scoring, and heuristics

If the system decides something about a user or request (fraud, abuse, ranking, a score):

- Scope a new rule to the population it targets. A pattern that matches a broad class (for example all free-mail users, or unrelated domains sharing a counter) creates false positives.
- Shadow-test a new signal on real traffic before it has weight. Measure its false-positive rate, then turn it on.
- A false positive has a real cost: it blocks a real user. Treat "do not wrongly block" as a hard requirement, and make thresholds data-driven, not guessed.

## The claims rule

- Code is the source of truth. Any comment, changelog, runbook, or doc that claims behavior the code does not enforce is a bug. Either make the code match the claim, or delete the claim.
- A safety gate described in a runbook but not enforced in code is not a gate. Enforce it in code.

## Before you call backend work done

- [ ] Every check-then-write is atomic or locked; retries are idempotent.
- [ ] Time comes from one source; rows are matched by id, not by a tie-able timestamp.
- [ ] A field change ships with its data migration; old stored data still reads.
- [ ] Every new privileged path has the old path's authz, audit, scope, and expiry.
- [ ] Missing or unverified input fails closed and cannot carry a verdict.
- [ ] No doc or comment claims behavior the code does not enforce.
