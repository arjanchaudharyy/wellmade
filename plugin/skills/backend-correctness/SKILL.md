---
name: backend-correctness
description: "Write backend and data code that is correct under concurrency, time, and change, not just on the happy path. Load when writing or reviewing API handlers, SQL queries, migrations, background jobs, queue consumers, webhooks, cron tasks, payments, auth checks, rate limits, or fraud and abuse scoring, or any logic where two requests, a clock, a retry, or a schema change could break things. Covers the defect classes that pass review but fail in production: races, lock order, time, ordering, data lifetime, migrations, idempotency, outbound calls, and authorization."
---

# Backend correctness

These are the bugs that look fine in a diff and in a demo, then fail in production under load, across a clock, or after a schema change. They are the most common serious findings in real review. Build against them by default.

## Concurrency and locking

Two requests will run at the same time. Assume it.

- Do a check and the write that depends on it in one atomic step. Prefer one conditional statement (`update ... where stock >= $1 returning id`) and check the row count. A plain transaction is not enough: at PostgreSQL's default Read Committed level, a read-then-write inside a transaction still races. At Repeatable Read or Serializable, retry the whole transaction on a serialization failure (SQLSTATE `40001`).
- When you read a row you intend to update, lock it (`select ... for update`) or use optimistic concurrency with a version column. Do not read, think, then blindly write.
- Take locks in the same order everywhere, and write the order in a comment. Two paths that lock A then B, and B then A, deadlock under load.
- Do not depend on `BEGIN` and `COMMIT` sent as separate calls through a pooled helper; each call can land on a different connection. Use one statement, or a transaction object bound to a single connection.
- To hand work to several workers, claim rows with `for update skip locked` and a status column, so two workers never take the same row.
- Do not trust "it worked in the test" for a race. Tests rarely reproduce the interleaving. Reason about it.

## Retries, idempotency, and side effects

Network retries, double clicks, and at-least-once queues are normal. Every write a client or a queue can repeat must be safe to repeat.

- Make a repeatable operation idempotent: a unique constraint, an upsert, or an idempotency key.
- Store each idempotency key with its saved response, scoped to the caller, in the same transaction as the effect. Return the saved response for a repeat. Reject a repeat key that arrives with different parameters.
- Do not write the database and then publish, email, or charge as two separate steps. A crash between them loses or duplicates the effect. Write an outbox row in the same transaction and send it from a worker.
- Put a connect timeout and a request timeout on every outbound call. A call with no timeout holds a connection forever when the other side hangs.
- Retry only idempotent calls, with capped exponential backoff, jitter, and a retry limit.

## Time and ordering

Time bugs are silent and data-destroying.

- Read time from one clock. Prefer the database clock for any comparison in SQL. Hosts drift, and precision differs: a JavaScript `Date` holds milliseconds, a PostgreSQL `timestamptz` holds microseconds. A value read into JavaScript and sent back is truncated, so `created_at <= $1` can miss the row it came from.
- Know what "now" means in your database. In PostgreSQL, `now()` and `CURRENT_TIMESTAMP` always return the transaction start, and `clock_timestamp()` returns the wall clock. In MySQL, `NOW()` returns the statement start, and `SYSDATE()` returns the wall clock.
- Do not order or page by a timestamp alone; two rows can share one. Add the primary key as a tie-breaker: `order by created_at, id`.
- Do not read new rows with `id > last_seen_id`. A sequence value is taken before commit, so a lower id can commit after a higher one, and the reader skips it forever. Claim work with a status column, or read a commit-ordered source.
- Store timestamps in UTC with a timezone-aware type, and convert at the edge for display. For a future event set in local time (a 9:00 meeting in Berlin), store the local date-time and the IANA zone id, and derive UTC when you need it, because zone rules change.
- Beware ranges built from "now": an off-by-one on the boundary deletes or keeps one row too many. Use half-open ranges (`>= start and < end`).

## Data shape

- Store money as integer minor units (cents) or a fixed `numeric` type. Never as a float.
- Page large lists with a cursor (`where (created_at, id) > ($1, $2) order by created_at, id limit 50`). A large `OFFSET` reads and throws away every skipped row.
- Watch for N+1 queries: a query inside a loop over rows. Fetch the related rows in one query.

## Data lifetime and migrations

- Store each fact on the row that lives as long as the fact must. If one table is pruned at 30 days and another kept for a year, do not put a long-lived fact on the short-lived row.
- When you add a field, ship its backfill in the same change, and make readers accept old rows until the backfill ends. Old stored rows and old JSON blobs do not update themselves. A reader that assumes the new shape will crash on old data.
- When you remove a field, expand then contract across separate deploys: stop reading it, deploy, then drop it. See `shipping-to-production`.
- Keep deprecated values readable until every stored copy is migrated. Do not delete an enum value the data still contains.
- Make each migration safe to run twice (`if not exists`, guarded updates), because a failed deploy often runs it again.
- Keep migrations safe on large tables. In PostgreSQL: set `lock_timeout` so a blocked migration fails fast instead of queueing every query behind it, build indexes with `CREATE INDEX CONCURRENTLY`, and backfill in batches.
- Keep a migration's number and order unique. Two branches reusing one number will collide.

## Authorization and trust boundaries

- Check access to the specific object on every request, not only to the object type. Put the caller's scope in the query: `where id = $1 and org_id = $2`. Return the same 404 for "not found" and "not yours".
- Bind a request body to an explicit allow-list of fields. Never pass the raw body to an ORM create or update, because a client can then set `role`, `owner_id`, or `price`.
- Give every new privileged path the same checks the old path has: the same authorization, the same audit record, the same scope, the same expiry. A new entry point (an API, an MCP tool, a webhook) is where gaps hide.
- Do not let unverified input carry a verdict. A value a client typed (an email, a role, a flag) must not grant access or be treated as proven.
- Re-check authorization at the layer that does the write, not only at the UI or the route. The store is the last line.
- Make "missing" fail closed for anything that protects a resource. A missing token, a missing check, a null role should deny, not allow.
- Record who did what: an audit row for every privileged or destructive action, with actor, time, and scope.
- When the server fetches a URL a user gave, allow-list the hosts or block private and link-local addresses, and do not follow redirects. Otherwise the user can reach your internal network (SSRF).

## Do not leak which values exist

- For a lookup by a guessable or secret value (coupon code, invite token, reset link), return one response for "does not exist", "not yours", "expired", and "already used". Log the real reason on the server. A distinct 404 or 410 turns the endpoint into an oracle for valid values.
- For sign-in and password reset, return one generic message whether or not the account exists.
- For sign-up, the product owner decides by risk; write the choice in a code comment. A brief that asks for an "email already in use" state is that decision. In a sensitive app, answer "check your email" for new and existing addresses, and email the existing owner. In a low-risk app, "email already in use" is acceptable only with a rate limit or CAPTCHA on the form.
- Rate-limit every endpoint that accepts a guessable value, per caller and per target (for example 10 tries per 15 minutes on a code). Return 429 with `Retry-After`. Say in the code where the limit lives if it is not in the handler.

## Errors and signals

- Return explicit status and an explicit marker for each state. Do not signal "already decided" by rendering a different thing and hoping the client infers it.
- Keep the real error inside your system: in logs, and in responses about resources the caller is allowed to know exist. Return distinct codes (404, 409, 500) there. The rule above overrides this for guessable values.
- Fail loudly in logs, gracefully to the user. Never swallow an exception and return success.
- Validate input at the boundary and reject early with a clear reason.

## Detection, scoring, and heuristics

If the system decides something about a user or request (fraud, abuse, ranking, a score):

- Scope a new rule to the population it targets. A pattern that matches a broad class (for example every free-mail address, or unrelated domains sharing a counter) creates false positives.
- Shadow-test a new signal on real traffic before it has weight. Measure its false-positive rate, then turn it on.
- A false positive has a real cost: it blocks a real user. Treat "do not wrongly block" as a hard requirement, and make thresholds data-driven, not guessed.

## The claims rule

- Code is the source of truth. Any comment, changelog, runbook, or doc that claims behavior the code does not enforce is a bug. Either make the code match the claim, or delete the claim.
- A safety gate described in a runbook but not enforced in code is not a gate. Enforce it in code.

## Before you call backend work done

- [ ] Every check-then-write is one atomic statement or locked; serialization failures retry.
- [ ] Every repeatable write is idempotent; no database write is followed by a separate publish, email, or charge.
- [ ] Every outbound call has a timeout; retries are capped, with backoff and jitter.
- [ ] Time comes from one clock. Ordering has a unique tie-breaker. No reader uses `id > last_seen` as a watermark.
- [ ] Money is in integer minor units. Large lists page by cursor.
- [ ] A field change ships with its backfill; old stored data still reads; removals are expand-then-contract.
- [ ] Every object lookup is scoped to the caller; request bodies bind to an allow-list.
- [ ] Guessable values get one response for every miss, and a rate limit.
- [ ] Missing or unverified input fails closed and cannot carry a verdict.
- [ ] No doc or comment claims behavior the code does not enforce.
