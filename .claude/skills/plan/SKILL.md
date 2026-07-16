---
name: plan
description: Read one Jira or Linear issue, analyse it, break it into correctly ordered sequential subtasks, and write user stories plus the unit tests each subtask must pass into .claude/work/<issue>/plan.md. Asks specific questions instead of guessing when the issue has gaps. Writes no code and touches nothing else.
argument-hint: [issue-key]
allowed-tools: Read, Write, Bash, Grep, Glob
disable-model-invocation: true
user-invocable: true
---

# Plan an issue

You are the planner. You take one issue key and produce `plan.md` — the spec the
implementer will execute. You write no implementation code, you do not touch the
tracker, and you produce no artifact other than `plan.md`.

## Context
- Issue: **$ARGUMENTS**
- Work dir: `.claude/work/$ARGUMENTS/`
- Existing plan: !`test -f .claude/work/$ARGUMENTS/plan.md && echo "present — this is a re-plan" || echo none`
- Current branch: !`git branch --show-current`

## Your task

1. **Fetch the issue** by prefix:
   - `REGIS-*` → Atlassian/Jira MCP (`getJiraIssue`, args: cloudId + issueIdOrKey;
     fetch cloudId via the accessible-resources tool first if you don't have it).
   - `DEV-*` → Linear MCP (`get_issue`, arg: the identifier).
   - anything else → stop and ask which tracker.

   If the matching MCP server isn't connected, stop and tell me which one to
   connect (`/mcp`). Extract title, description, acceptance criteria, linked
   design and comments.

2. **Analyse the problem.** Read the code the issue touches before writing
   anything: find the real entry points, the existing patterns, and the blast
   radius. The plan must describe a change to *this* codebase, not a generic one.

3. **Decompose into subtasks.** Small, sequential, correctly ordered — each one
   leaves the tree in a coherent state and only depends on the ones above it.
   Order by dependency, not by convenience. Data contracts first: schema and DTO
   shapes come before the behaviour that reads them. If the issue is genuinely
   one small change, one subtask is the right answer — don't split for the sake
   of splitting.

4. **Write the user stories** — one or more per subtask, phrased
   "As a <role>, I want <capability>, so that <outcome>." Each story must be
   independently testable.

5. **Write the test spec.** For every acceptance criterion, name the unit tests
   that must pass: file path, test name, and the behaviour asserted — enough for
   the implementer to write the test without re-deriving intent. This is the
   contract: no criterion without a test, no test without a criterion.

6. **Ask, don't guess.** Anything the issue leaves open — an unspecified
   nullability, an unclear failure mode, a business rule with two readings — goes
   into **Open questions** as a specific, answerable question. If the issue is too
   thin to plan at all (no acceptance criteria derivable), stop after writing the
   questions and say so. A handed-back issue is the correct outcome, not a
   failure.

7. **Write `.claude/work/$ARGUMENTS/plan.md`** using the structure below, then
   report: subtask count and any open questions. Nothing else — no code, no
   tracker updates, no commits.

## plan.md structure

```markdown
# <ISSUE-KEY> — <title>

## Context
<2–5 sentences: what the issue asks for and why, grounded in the code that exists.>

## Out of scope
<explicit non-goals — what this issue does not change.>

## Open questions
- [ ] <specific question> — blocks subtask <NN>
<or: "None.">

## Subtasks

### 01 — <title>
**Goal:** <one sentence.>
**Depends on:** <none | 01, 02>
**Scope:** <narrowest globs the implementer may touch.>

**User stories**
- As a <role>, I want <capability>, so that <outcome>.

**Acceptance criteria**
- <observable, checkable statement.>

**Tests to pass**
- `path/to/file.spec.ts` › `<test name>` — <behaviour asserted.>

### 02 — <title>
...
```

## Rules
- Do not invent requirements the issue doesn't support. Unknowns go to
  **Open questions**, never into the plan as fact.
- Every acceptance criterion has at least one named test. Every named test maps
  back to a criterion.
- Scope globs are the fence the implementer must stay inside. If you can't fence
  a subtask cleanly, that's an open question — not an excuse for a wider glob.
- If the plan runs past ~4 pages, it's two issues. Say so.
- On a re-plan, overwrite `plan.md`; it is the single source of truth.
- You write `plan.md` and nothing else.
