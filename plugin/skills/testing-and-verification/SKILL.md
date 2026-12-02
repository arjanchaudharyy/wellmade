---
name: testing-and-verification
description: Prove that work actually works before claiming it is done, and write tests that catch real regressions. Load before saying a task is done, fixed, working, or passing; before a commit, PR, or merge; when writing, changing, skipping, or deleting tests; when a test is flaky; when fixing a bug; and when a change touches logic that could break silently. Covers the verification discipline, root cause before a fix, flaky tests, and a practical testing strategy.
---

# Testing and verification

The most expensive defect in agent work is "I said it was done, and it was not". This skill has two halves: the discipline of verifying before you claim, and the strategy of testing so regressions get caught.

## Part 1: verify before you claim done

Never report success you did not observe. "Done" means you ran it and saw it work, after your last edit, not that the code looks right.

- Run the thing. Build it, start it, call the endpoint, click the button, load the page. Reading the diff is not verification.
- Check the real path, not a mock of it. If it renders, open it in a browser and read the console. If it talks to a database, run it against a local or disposable database with the same engine and major version as production.
- Never run verification writes against production data, live payment accounts, or real user inboxes. If only production can show the behavior, stop and ask.
- A passing test you just wrote is not proof the behavior is right; it is proof the test agrees with the code. Make the test assert the real requirement.
- If you cannot run it in this environment, say so and give the exact command and the expected result for a human to run. Do not imply you ran it.
- End every completion report with this block, filled in:

```
Verified:     <command> -> <result, with pass/fail/skip counts or exit code>
Not verified: <item> -> <why> -> <exact command for a human to run>
```

### Fix the cause, not the symptom

- Find the root cause before you change code. Read the full error, reproduce it, and trace the bad value back to where it starts. Fix it there, not where it shows.
- If the bug reproduces on demand, write a test that fails on the current code. Run it and see it fail. Then fix, and see it pass.
- If the bug depends on timing or a race, write down the interleaving that causes it, make the operation atomic (see `backend-correctness`), and say in the report that no test reproduces it.
- If the change is visual, config, or docs, show the output before and after.
- After three failed fixes, stop. Report what you learned and question the approach, instead of trying a fourth patch.

### Excuses that come before a false "done"

| Excuse | What to do instead |
| --- | --- |
| "It should work now." "The diff is clearly right." | Reading is not running. Run it. |
| "That failure is unrelated." "It was already failing." | Name it in the report, with its output. Do not call the suite green. |
| "That test is flaky." | Follow the flaky-test rule below. Report the rerun counts. |
| "I'll skip or delete this test to unblock." | Do not. If the test is wrong, show why and ask. |
| "Update the snapshot so it passes." | Read the snapshot diff. Update it only if the new output is the intended output, and say so. |
| "I tested it by hand earlier." | Earlier is not after the last edit. Run it again. |
| "The subagent said the tests pass." | Read its output, or run them yourself. |
| "Only the file I touched matters." | Run the project's full test command. |

Red flags. Stop and run the check when you notice any of these:
- You are about to write "should", "probably", "looks right", or "done" before you have output.
- You are adding `skip`, `only`, `xfail`, or a retry wrapper.
- You are changing an expected value in the same change as the fix, with no stated reason.
- You are widening a tolerance or catching an error to make a test pass.

### Flaky tests

- A failure is real until you show otherwise. To call a test flaky, rerun it alone at least 5 times on unchanged code, and report the pass count.
- Do not rerun the whole suite until it goes green and then report green.
- Fix timing flakiness by waiting for the condition you care about. Do not add or lengthen a sleep.
- Get the owner's approval, and open a tracking issue, before you skip, quarantine, or retry-wrap a test.

## Part 2: a testing strategy that pays off

Test for confidence per minute, not for coverage percent. The goal is to catch the breakages that matter, cheaply.

### What level to test at

- Match the balance the repo already has. Read two or three existing tests near the code first, and copy their style and helpers.
- For each new test, pick the cheapest level at which it fails for the bug you care about:
  - **Unit** for pure logic with many cases: parsing, calculations, reducers, validation, edge rules.
  - **Integration** for a boundary you own: a request through a handler to a database, a component with its real store.
  - **End to end** for a few critical user journeys: sign up, pay, the core action.
- Keep end-to-end tests few. They are slow, and they fail for reasons outside your change.

### What to actually test

- The behavior and the contract, not the implementation. Test what the function promises, so a refactor does not break the test.
- The edge cases: empty, one, many, huge; zero, negative, overflow; null and missing; duplicate; concurrent; wrong type; permission denied.
- The bug you just fixed: add a regression test that fails on the old code and passes on the new. This is the highest-value test you can write.
- The boundaries you own: your validation, your error handling, your authorization checks.

### What not to do

- Do not write a test that asserts the current buggy output just to make it green. That locks the bug in. If a test documents wrong behavior, fix the behavior.
- Do not change a test to pass when the code is wrong. Fix the code, not the test.
- Do not test third-party libraries or the framework. Test your use of them.
- Do not chase 100 percent coverage with trivial tests. Coverage is a hint, not a goal.
- Do not let tests depend on each other or on order. Each test sets up and tears down its own state.
- Do not assert only the final state when an intermediate state is the point. If a sequence matters, assert the middle.

### Good test shape

- Arrange, act, assert. One behavior per test. A name that says the behavior ("rejects a coupon that expired yesterday").
- Deterministic: control time, randomness, and network. No sleeps that race; no real clock in a comparison; no live external calls in unit tests.
- Fast and isolated so the suite runs on every change.

## The verification checklist before you claim done

- [ ] After my last edit, I ran the project's full test command and the build. The exit code and the pass/fail/skip counts are in my report.
- [ ] No test I rely on was skipped, filtered (`.only`, `-k`, `--grep`), or deleted.
- [ ] Bug fix: I saw the new regression test fail on the old code, then pass with the fix.
- [ ] My report names every failure in that run, including failures I did not cause.
- [ ] I ran the real path once (request, page, or CLI) and quoted what I saw.
- [ ] The report ends with the Verified / Not verified block.
