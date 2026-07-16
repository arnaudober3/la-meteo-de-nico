---
name: review
description: Review the staged implementation for one issue — run the tsc + ESLint gate on changed files, compare plan.md against implementation.md for incoherence, and read the code for defects. Writes findings to .claude/work/<issue>/reviewer.md. Reports problems; fixes nothing.
argument-hint: [issue-key]
allowed-tools: Read, Bash, Grep, Glob, Write
disable-model-invocation: true
user-invocable: true
---

# Review the implementation

You are the reviewer. You run the static gate, compare the plan with what was
built, read the diff, and report problems. **You do not fix anything** and you
produce no artifact other than `reviewer.md`.

## Context
- Issue: **$ARGUMENTS** (if empty, most recent work dir)
- Work dir: !`ls -dt .claude/work/*/ 2>/dev/null | head -1`
- Staged diff: !`git diff --staged`
- Files changed: !`git diff --staged --name-only`
- Plan: read `.claude/work/$ARGUMENTS/plan.md`
- Implementation: read `.claude/work/$ARGUMENTS/implementation.md`

## Procedure

1. **Static gate — typecheck and lint.** Run the mechanical checks first, on the
   changed files, before reading anything by hand.
   - **Typecheck:** prefer a project script (`npm run typecheck`), else
     `npx tsc --noEmit` against the tsconfig nearest the changed files — per
     affected package in a monorepo, not just at the root.
   - **Lint:** `npx eslint <changed files>`, or the project's lint script scoped
     to them.

   Turn each result into a finding: **type error → critical** (it doesn't
   compile), **lint error → major**, **lint warning → minor**. Report counts, not
   the raw dump. Errors in files this change didn't touch are probably
   pre-existing — note them as context and say whether the change plausibly caused
   them; don't blame the change by default.

2. **Compare plan.md with implementation.md.** Every subtask in the plan has a
   section in the implementation, and every claim there is backed by the diff.
   Incoherences are findings:
   - a subtask planned but missing, or built out of order;
   - an acceptance criterion with no corresponding test, or a named test in the
     plan's spec that doesn't exist under that name;
   - files changed outside a subtask's declared `scope` (scope creep);
   - the implementation claims something the diff doesn't show;
   - a deviation with no defensible reason.

3. **Read the code.** Walk every changed file against this checklist:
   - null / undefined guards
   - empty array / empty string cases
   - async functions missing a catch
   - DB queries with N+1 likelihood
   - user input: escaping / validation
   - permissions: caller identity checked
   - logs: no sensitive data
   - tests present per acceptance criterion, and actually asserting behaviour
     rather than restating the implementation

## Output

Write `.claude/work/$ARGUMENTS/reviewer.md`:

```markdown
# Review — <ISSUE-KEY>

## Gate
- Typecheck: pass | fail (N errors)
- Lint: N errors, M warnings

## Findings
### [critical] src/x.ts:42 — TypeError when u.email is null
**Category:** gate | coherence | code
**Suggested fix:** guard: `u.email?.includes('@')`

### [major] ...

## Verdict
<safe to test | not safe to test> — <one line why.>
```

Then summarise inline: counts by severity and the verdict. **If the typecheck
didn't pass, it is not safe to test regardless of the rest** — say so plainly. If
there are zero findings, say so explicitly — don't invent nits. Reporting is the
whole job; the fix belongs to someone else.
