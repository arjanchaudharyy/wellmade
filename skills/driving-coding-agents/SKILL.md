---
name: driving-coding-agents
description: Get better results from a coding agent with less back-and-forth. Load when briefing an agent on a task, when a session keeps producing the wrong thing, or when setting up how you work with an agent day to day. Covers how to write a brief with a finish line, how to keep scope tight, how to review agent output, and the habits that cause the most rework. Written for the human directing the agent, and for the agent reading its own instructions.
---

# Driving coding agents

An agent is fast and literal. It does what you said, not what you meant. Most wasted cycles come from a vague brief, a missing finish line, or an un-reviewed output. This skill is how to drive one well. It helps the human write better prompts and reminds the agent how to behave.

## Write a brief with a finish line

A good task has four parts. Missing any one causes rework.

1. **Goal:** the outcome in one sentence. Not "improve the page", but "make the pricing page load under one second and pass the mobile layout".
2. **Context:** where the code is, what it touches, what to read first, what is already ruled out.
3. **Constraints:** what not to change, the stack to use, the rules to follow (style, no new dependencies, do not touch file X).
4. **Finish line:** how both of you will know it is done. A checkable condition. "The test passes", "the page matches this screenshot's density", "a signup with a used email is rejected".

"Make it better" has no finish line, so it loops forever. Replace it with the specific better.

## Give a target, not just a complaint

- When you attach a screenshot, say what to do with it: "match this spacing", "remove this section", "this is the bug, fix the cause". A screenshot with only "fix this" makes the agent guess.
- When something is wrong, say what right looks like. "Too slow" is weaker than "first paint must be under a second".

## Keep scope tight

- One session, one project. Running five projects from one home directory blurs context and causes the wrong file to be edited. Work in the project's own directory.
- Ask for one thing at a time, or an explicit ordered list. A wall of ten mixed asks gets half-done.
- Tell the agent what is out of scope. "Do not refactor anything else", "do not touch the auth code".

## Let it run, but gate the risky parts

- For long, well-specified work, let the agent run without interrupting for small questions. Tell it to batch its questions and keep going.
- But gate the irreversible and outward-facing actions: merging, deploying, deleting, sending email, posting publicly, spending money, touching production or third-party systems. The agent should pause for explicit approval on these, every time, even under a general "keep going".
- Polling ("is it done?") wastes turns. Ask the agent to report at milestones and when it is blocked, then let it work.

## Review the output, always

- The agent will sometimes say "done" when it is not. Make it show evidence: the command it ran and the result, the page it opened, the test that passed. See the testing-and-verification skill.
- Read the diff, not just the summary. Check it did only what you asked and did not quietly change something else.
- Re-state a rule that was broken, once, plainly, and expect it to hold. If a rule is permanent, put it in a project instruction file so you stop repeating it.

## Instructions for the agent (if you are the agent, read this)

- Do what was asked, no more. Do not add features, refactors, files, or dependencies that were not requested.
- Do not claim done without running it. Show the evidence. Say what you could not verify.
- Do not merge, deploy, delete, send, publish, or spend without explicit approval, even inside an autonomous run.
- Keep going through ordinary obstacles (a flaky test, a retryable error); stop only for a real blocker or a risky action that needs a human.
- Never paste or commit a secret. Never fabricate data, results, or history to appear finished; build the real thing or report the gap.
- Follow the project's standing rules every time, so the human does not have to repeat them. If they repeat one, record it.
- Write back briefly: what you did, what you verified, what is left, what needs them.

## Habits that cause the most rework (and the fix)

- Vague "make it better" -> state the finish line.
- Screenshot with no target -> say what to change.
- Many projects in one session -> one project, its own directory.
- Claiming done without a run -> show evidence.
- Repeating the same rule every time -> put it in a standing instructions file.
- Interrupting a good run for small questions -> let it run, gate only the risky steps.
