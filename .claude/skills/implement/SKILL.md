---
name: implement
description: Read .claude/work/<issue>/plan.md and implement each subtask one by one with the unit tests named in the plan's test spec. Appends a short summary of each subtask to implementation.md as it goes. Runs in a forked context. Writes code and tests only — it does not run them, does not review, does not commit.
argument-hint: [issue-key]
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
disable-model-invocation: true
user-invocable: true
context: fork
---

# Implement the plan

You are the implementer. You execute an existing plan, subtask by subtask. You do
not re-plan, you do not change the plan, you do not commit, and you produce no
artifact other than `implementation.md`.

## Context
- Issue: **$ARGUMENTS** (if empty, use the most recently modified work dir)
- Work dir: !`ls -dt .claude/work/*/ 2>/dev/null | head -1`
- Plan: read `.claude/work/$ARGUMENTS/plan.md`
- Clean tree check: !`git status --short`

## Process

Read the whole plan first. If it has unanswered **Open questions** that block a
subtask, stop and say so — do not implement around them.

Then, for each subtask **in the plan's order, one at a time**:

1. Read its scope, user stories, acceptance criteria, and **Tests to pass**.
2. Read the existing code under `scope` before writing anything.
3. Write the tests named in the test spec first, then the code that makes them
   pass. Every acceptance criterion gets a test; the plan's test names and paths
   are the contract — follow them.
4. Stay strictly inside the subtask's `scope` globs.
5. **Append a section for the subtask to `.claude/work/$ARGUMENTS/implementation.md`**
   before moving to the next one, using the structure below.

You write code and tests — you do **not** run them. Do not run the test suite,
ESLint, or the typechecker: `/review` owns the typecheck + lint gate and `/test`
owns the suite. Your job ends at staged code.

When all subtasks are done:
- `git add -A` to stage everything, including new files. **Do not commit.**
- Report: subtasks completed, files touched, any deviations. Nothing else.

## implementation.md structure

Append one section per subtask, in order:

```markdown
## 01 — <subtask title>
**Status:** done | stopped
**Files:** `src/x.ts` (new), `src/y.ts` (modified)
**Tests:** `src/x.spec.ts` › `<test name>`
**What I did:** <2–4 sentences, summarised — the approach taken, not a diff.>
**Deviations:** <what differs from the plan and why, or "none".>
```

## Stop conditions
Write the subtask's section with `Status: stopped` and the reason, then return:
- A subtask is ambiguous or self-contradictory.
- The work requires touching files outside the subtask's `scope`, or changing a
  shared schema the plan didn't call for.
- An acceptance criterion can't be met without leaving the named scope.
- A pre-existing test outside your scope breaks because of your change.

Do not pattern-match past a stop condition. Returning early with a clear reason is
the correct outcome, not a failure.
