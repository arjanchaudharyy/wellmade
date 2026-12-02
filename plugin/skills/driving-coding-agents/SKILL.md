---
name: driving-coding-agents
description: Get better results from a coding agent with less back-and-forth. Load when briefing an agent on a task, when writing a prompt for a subagent or delegating part of a task, when a session keeps producing the wrong thing, or when setting up how you work with an agent day to day. Covers how to write a brief with a finish line, how to keep scope tight, plans and subagents, how to review agent output, and the habits that cause the most rework. Written for the human directing the agent, and for the agent reading its own instructions.
---

# Driving coding agents

An agent is fast and literal. It does what you said, not what you meant. Most wasted cycles come from a vague brief, a missing finish line, or an un-reviewed output. This skill is how to drive one well. It helps the human write better prompts, helps an agent brief a subagent, and reminds the agent how to behave.

## Write a brief with a finish line

A good task has four parts. Missing any one causes rework.

1. **Goal:** the outcome in one sentence. Not "improve the page", but "make the pricing page load under one second and pass the mobile layout".
2. **Context:** where the code is, what it touches, what to read first, what is already ruled out.
3. **Constraints:** what not to change, the stack to use, the rules to follow (style, no new dependencies, do not touch file X).
4. **Finish line:** how both of you will know it is done. A checkable condition. "The test passes", "the page matches this screenshot's density", "the coupon route returns the same 422 for an expired code and an unknown one".

"Make it better" has no finish line, so it loops forever. Replace it with the specific better.

## Give a target, not just a complaint

- When you attach a screenshot, say what to do with it: "match this spacing", "remove this section", "this is the bug, fix the cause". A screenshot with only "fix this" makes the agent guess.
- When something is wrong, say what right looks like. "Too slow" is weaker than "first paint must be under a second".

## Keep scope tight

- Start each session in the project's root, so the agent loads that project's instruction file and edits only that tree. A session started in a parent folder (such as your home directory) can miss the project's rules and edit the wrong file.
- To run tasks in parallel, give each session its own checkout or git worktree, so the edits cannot collide.
- Ask for one thing at a time, or an explicit ordered list. A wall of ten mixed asks gets half-done.
- Tell the agent what is out of scope. "Do not refactor anything else", "do not touch the auth code".

## Plans and subagents

- For work with more than three steps, have the agent write a plan first. Each step is one action with a checkable result. Review the plan before it builds.
- After a long planning session, start a fresh session to build from the written plan. A long context drifts; a file does not.
- Give each subagent one independent problem, with the four brief parts above. It does not see your conversation, so the brief is all it knows. Ask it to return findings, not file dumps.
- Do not give two subagents the same files to edit at once.

## Let it run, but gate the risky parts

- For long, well-specified work, let the agent run without interrupting for small questions. Tell it to batch its questions and keep going.
- Watch the first minute. Stop the agent the moment it heads the wrong way. If two corrections fail, clear the session and write one better brief instead of a third correction.
- Gate the irreversible and outward-facing actions: merging, deploying, deleting, sending email, posting publicly, spending money, touching production or third-party systems. The agent should pause for explicit approval on these, every time, even under a general "keep going".
- A prompt is a request, not a lock. For an action that must never happen without you (a push to main, a deploy, deleting data), add a deny rule, a hook, or a branch protection rule. Use the instruction file for guidelines.
- Polling ("is it done?") wastes turns. Ask the agent to report at milestones and when it is blocked, then let it work.

## Review the output, always

- The agent will sometimes say "done" when it is not. Make it show evidence: the command it ran and the result, the page it opened, the test that passed. See the testing-and-verification skill.
- Read the diff, not just the summary. Check it did only what you asked and did not quietly change something else. For a large change, have a fresh reviewer that never saw the conversation read the diff against the brief.
- If a rule is permanent, put it in the project instruction file so you stop repeating it. If an instruction-file rule keeps being ignored, make it shorter and more specific, or enforce it with a hook.

## Instructions for the agent (if you are the agent, read this)

- Do what was asked, no more. Do not add features, refactors, or dependencies that were not requested. The tests, migrations, and UI states the change needs are part of the task, not extra.
- Do not claim done without running it. Show the evidence. Say what you could not verify.
- Do not merge, deploy, delete, send, publish, or spend without explicit approval, even inside an autonomous run.
- Keep going through retryable errors (a network timeout, a missing local tool you can install). A failing test is not an ordinary obstacle: follow the flaky-test rule in `testing-and-verification`. Stop only for an irreversible or outward action, a security-sensitive action, or a task where every path forward is a guess.
- Never paste or commit a secret. Never fabricate data, results, or history to appear finished; build the real thing or report the gap.
- Follow the project's standing rules every time, so the human does not have to repeat them. If they repeat one, propose one line for the project instruction file, and write it only after they agree.
- When you brief a subagent, write the four parts. Do not hand it your conclusion to confirm; hand it the files and the question.
- Write back briefly: what you did, what you verified, what is left, what needs them.

## Habits that cause the most rework (and the fix)

- Vague "make it better" -> state the finish line.
- Screenshot with no target -> say what to change.
- Session started outside the project -> start it in the project root; one worktree per parallel task.
- Claiming done without a run -> show evidence.
- Repeating the same rule every time -> put it in the instruction file; enforce the critical ones with a hook.
- Correcting the same drift three times -> clear the session and rewrite the brief.
- Interrupting a good run for small questions -> batch them, but stop drift at once.
