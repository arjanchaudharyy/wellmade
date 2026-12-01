---
name: testing-and-verification
description: Prove that work actually works before claiming it is done, and write tests that catch real regressions. Load before saying a task is complete, before merging, when adding or changing tests, or when a change touches logic that could break silently. Covers the verification discipline (run it, do not assume) and a practical testing strategy (what to test, at what level, and how not to write tests that lock in bugs).
---

# Testing and verification

The most expensive defect in agent work is "I said it was done, and it was not". This skill has two halves: the discipline of verifying before you claim, and the strategy of testing so regressions get caught.

## Part 1: verify before you claim done

Never report success you did not observe. "Done" means you ran it and saw it work, not that the code looks right.

- Run the thing. Build it, start it, call the endpoint, click the button, load the page. Reading the diff is not verification.
- Reproduce the original problem first, then show it is gone. A fix with no failing case before it is unproven.
- Check the real path, not a mock of it. If it talks to a database, hit a database. If it renders, open it.
- State what you verified and how, and state plainly what you could not verify and why. Honesty about a gap beats a false "all good".
- A passing test you just wrote is not proof the behavior is right; it is proof the test agrees with the code. Make the test assert the real requirement.
- If you cannot run it in this environment, say so clearly and give the exact steps and expected result for the human to confirm. Do not imply you ran it.

Red flags that you are about to over-claim: "this should work", "it looks correct", "I've updated it" with no run. Replace each with evidence.

## Part 2: a testing strategy that pays off

Test for confidence per minute, not for coverage percent. The goal is to catch the breakages that matter, cheaply.

### What level to test at

- **Unit** for pure logic with many cases: parsing, calculations, reducers, validation, edge rules. Fast and precise.
- **Integration** for how units combine: a request through a handler to a database, a component with its real store. This is where most real bugs live, so weight it here.
- **End to end** for the few critical user journeys: sign up, pay, the core action. Few, stable, high value. Do not try to e2e everything.
- Rule of thumb: many small unit tests, a solid layer of integration tests, a handful of e2e tests.

### What to actually test

- The behavior and the contract, not the implementation. Test what the function promises, so a refactor does not break the test.
- The edge cases: empty, one, many, huge; zero, negative, overflow; null and missing; duplicate; concurrent; wrong type; permission denied.
- The bug you just fixed: add a regression test that fails on the old code and passes on the new. This is the highest-value test you can write.
- The boundaries you own: your validation, your error handling, your authorization checks.

### What not to do

- Do not write a test that asserts the current buggy output just to make it green. That locks the bug in. If a test documents wrong behavior, fix the behavior.
- Do not test third-party libraries or the framework. Test your use of them.
- Do not chase 100 percent coverage with trivial tests. Coverage is a hint, not a goal.
- Do not let tests depend on each other or on order. Each test sets up and tears down its own state.
- Do not assert only the final state when an intermediate state is the point. If a sequence matters, assert the middle.

### Good test shape

- Arrange, act, assert. One behavior per test. A name that says the behavior ("rejects a signup with a used email").
- Deterministic: control time, randomness, and network. No sleeps that race; no real clock in a comparison; no live external calls in unit tests.
- Fast and isolated so the suite runs on every change.

## The verification checklist before merge

- [ ] I ran the build and it passed. I ran the type check and it passed.
- [ ] I ran the tests and they passed, and I attached or quoted the result.
- [ ] The test the change cites as proof actually ran, not just exists.
- [ ] There is a regression test for the specific bug fixed.
- [ ] I exercised the real path once by hand (request, page, or CLI), not only tests.
- [ ] I listed anything I could not verify and how to check it.
