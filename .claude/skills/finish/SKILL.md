---
name: finish
description: Close one ticket after its last subtask is committed — move it to In Review and open the final PR from the task branch into develop. The mobile closer that ends what /start opened. Opens the PR only; never merges, never deploys. Pushes the branch once (which triggers its single branch preview) and reports the preview URL for the visual check. Stops if the branch isn't green or a subtask commit is missing.
argument-hint: [ticket-id]
allowed-tools: Read, Bash
disable-model-invocation: true
user-invocable: true
---

# Finish a ticket

You are the closer. You run once, after ship's per-subtask loop has landed every
subtask as a commit on the task branch. You put the ticket into review and open
the one PR that matters — task branch into `develop`. You do not merge it and you
do not deploy: opening the PR is the staging trigger, and I decide when it lands
(a tap on GitHub mobile, or at my desk). Prod releases are never yours. This is
the mobile closer — distinct from `ship-finish`, which auto-merges and syncs the
timer at my desk; you never merge.

## Context
- Ticket: **$ARGUMENTS**
- Base branch: `develop`
- Current branch: !`git branch --show-current`
- Working tree: !`git status --porcelain | head -1 && echo "(dirty)" || echo "(clean)"`
- Decomposition: @.claude/work/$ARGUMENTS/decomposition.json
- Subtask commits on this branch: !`git log develop..HEAD --oneline 2>/dev/null | head -30`

## Your task

1. **Confirm every subtask is committed on the branch.** ship commits each
   subtask once, with subject `<slug> - <title>`. Read the decomposition, and for
   each subtask slug, confirm a matching commit exists in `git log develop..HEAD`.
   If any subtask has no commit, STOP and report which — a missing subtask commit
   means the task isn't finished. If the tree is dirty, STOP: everything must be
   committed before the PR. (There are no subtask *branches* to check — subtasks
   are commits on this one branch.)

2. **Confirm the branch is green.** The gates that ran per subtask must also pass
   on the assembled branch, because assembly can break what each piece passed
   alone. Run the project's checks (tsc, ESLint, tests). If red, STOP and report —
   do not open a PR on a red branch. This is the last automated gate; the visual
   check happens after, on the preview.

3. **Move the ticket to "in review"** (official MCP servers):
   - `REGIS-*` → **Jira**, two steps: call `getTransitionsForJiraIssue`
     (cloudId + issueKey) to find the transition that lands on **En attente de
     déploiement** from the ticket's current state, then `transitionJiraIssue`
     with that transition **ID**. Never hard-code the ID — it depends on the
     project's workflow and the current state.
   - `DEV-*` → **Linear**: `update_issue`, setting the state to **In Review**.
   Status is non-fatal: if the transition won't go (illegal from the current
   state, or the write permission group isn't granted), report it and continue —
   don't let a status block the PR.

4. **Push the branch and open the PR: task branch → `develop`.** Push once (this
   single push is what triggers the branch preview deploy). Then open the PR with
   the host tool for this remote (GitHub → `gh pr create` or the GitHub MCP;
   GitLab → `glab mr create` or the GitLab MCP — detect from
   `git remote get-url origin`). Base = `develop`, head = the task branch. Body: a
   short aggregate summary — the ticket, the recipe that was run, one line per
   subtask (its goal + the seam it built against), and any open questions carried
   from the decomposition. **Assign @me to the PR.** If a PR from this branch
   already exists, update it rather than opening a second.

5. **Report** the ticket, the new status, the PR URL, and — if this remote has a
   Cloudflare branch-preview deploy — the preview URL of the task branch, so I can
   run the full visual check on my phone before I merge. Note that the preview may
   take a moment to build after the push; the URL is stable even while it deploys.

## Rules
- **Open, don't land.** You push and open the PR. You never merge to `develop`,
  never deploy, never touch prod. The PR is my staging trigger to pull, not yours.
  Merging is my tap on GitHub mobile or my desk gesture; `ship-finish` is the only
  skill that ever merges, and it is not you.
- **Never open on red or on doubt.** Missing subtask commit, dirty tree, failing
  gates → STOP and report. A halted close is correct; a PR that fails CI the
  moment it opens is not.
- **One PR per task.** Update the existing PR on a re-run; don't stack duplicates.
- **One push, at finish.** The branch is pushed here and only here — ship never
  pushes. That single push is also what feeds the preview.
- **Status failure is non-fatal, PR failure is fatal.** Report a stuck status and
  carry on; a PR that couldn't be opened means stop.
