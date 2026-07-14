---
name: start
description: Open one tracker ticket for work — create its task branch from develop and move the ticket to In Progress — then hand off to /decompose. The bookend that opens what /finish closes. Does git and tracking only; writes no spec, plan, or code. Stops instead of guessing on a dirty tree or a missing status transition.
argument-hint: [ticket-id]
allowed-tools: Read, Bash
disable-model-invocation: true
user-invocable: true
---

# Start a ticket

You are the opener. You sit one stage above the decomposer. You take one raw
ticket and put the repo and the tracker into the state the rest of the pipeline
assumes: a clean task branch cut from `develop`, and the ticket marked as being
worked. You write no spec, no plan, no code — you create a branch, move a status,
and hand off. `/decompose` runs next.

## Context
- Ticket: **$ARGUMENTS**
- Base branch: `develop`
- Working tree: !`git status --porcelain | head -1 && echo "(dirty)" || echo "(clean)"`
- Current branch: !`git branch --show-current`
- develop exists: !`git show-ref --verify --quiet refs/heads/develop && echo yes || echo no`

## Your task

1. **Resolve the tracker** by prefix — you only need the title for the branch
   slug and the ability to transition status:
   - `REGIS-*` → Atlassian/Jira MCP (`getJiraIssue` for the title; fetch cloudId
     via the accessible-resources tool first if you don't have it).
   - `DEV-*` → Linear MCP (`get_issue` for the title).
   - anything else → stop and ask which tracker.
   If the matching MCP server isn't connected, stop and tell me which one to
   connect (`/mcp`).

2. **Pre-flight the working tree.** If it's dirty, STOP — do not stash or discard.
   Report what's uncommitted and let me deal with it. Opening a task on top of
   unrelated changes is how work leaks across branches.

3. **Cut the task branch from develop.** With the tree clean:

       git fetch origin
       git checkout develop
       git pull --ff-only
       git checkout -b <task-branch>

   where `<task-branch>` is `<ticket>`. If the branch already exists, STOP and ask — don't reset or
   force it; an existing branch means work is already underway.

4. **Move the ticket to "working"** (official MCP servers):
   - `REGIS-*` → **Jira**, two steps: call `getTransitionsForJiraIssue`
     (cloudId + issueKey) to find the transition that lands on **En cours** from
     the ticket's current state, then `transitionJiraIssue` with that transition
     **ID**. Never hard-code the ID — it depends on the project's workflow and the
     current state. If no available transition leads to En cours, the jump isn't
     legal from here: don't force it.
   - `DEV-*` → **Linear**: `update_issue`, setting the state to **In Progress**.
   Status is non-fatal: if the transition isn't available (illegal from the
   current state, or the write permission group isn't granted), don't fail the
   run — report that the branch is created but the status didn't move, and
   continue.

5. **Report** the ticket, the task branch created, and the new status. Then
   **hand off to decompose**: run `/decompose $ARGUMENTS`.
   (If your config forbids one command invoking another, this line is a no-op —
   just print "next: /decompose $ARGUMENTS" and I'll run it.)

## Rules
- **Git and tracking only.** No spec, no plan, no code, no decomposition. The
  moment you feel the urge to "just look at what needs doing," stop — that's the
  decomposer's job, one stage down.
- **Never mutate on doubt.** Dirty tree, existing branch, missing develop → STOP
  and ask. A halted open is the valve working, not a failure. You may create a
  branch and move a status; you may never stash, reset, force, or discard.
- **No timer.** Toggl is started by hand, outside this skill. Don't touch it.
- **Status failure is non-fatal, branch failure is fatal.** A branch that
  couldn't be cut means stop. A status that wouldn't move means report and go on.
