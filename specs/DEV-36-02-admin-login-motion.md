# Spec: Animate the admin login page

**Status:** draft
**Linear:** DEV-36 (subtask 02, slug `DEV-36-02-admin-login-motion`)
**Owner:** arnaudober
**Last updated:** 2026-07-11

## Context
DEV-36 extends the main-page motion layer to the remaining surfaces. Subtask 01
did the 404 page; this subtask does the admin login page
(`src/admin/LoginPage.jsx`), which today renders its card statically. The goal is
a matching entrance — the card fades and rises in, its header and form rows
stagger — reusing the existing global motion layer so print and reduced-motion
are honored by construction. Presentational only: no change to copy, layout,
colors, the auth flow, `autoFocus`, disabled states, error display, or routing.

## Data contracts
No data. Presentational change against the fixed, pre-existing seam:

- `Reveal` component — `src/components/Reveal.jsx`, default export. Props used:
  `as`, `delay` (1–4 → `.d1`–`.d4`), passthrough `className` / `style` /
  `...rest`. Renders `<Tag class="reveal [in] [dN]">`; starts already `in` under
  `prefers-reduced-motion` or when `IntersectionObserver` is unavailable.
- CSS primitives — `.reveal` / `.reveal.in` / `.reveal.d1`–`.d4` in
  `src/index.css`, imported globally by `src/main.jsx`, so they apply inside the
  admin surface. Their `@media (prefers-reduced-motion: reduce)` and
  `@media print` blocks already force the final visible state. **No new CSS is
  planned.** Only if a login-specific motion beyond `.reveal` is introduced (e.g.
  a card scale) would it live in `src/admin/LoginPage.css` with matching
  reduced-motion + print overrides mirroring `index.css` — `index.css` itself is
  never touched.

## User-visible behavior

### 1. Card entrance on load
On reaching `/admin/login`, the login card fades in and rises (16px) into place,
then its header (eyebrow + "Météo Nicolas" title) and form rows (the two fields
and the submit button) stagger in via the `.d1`–`.d4` delays — matching the
public site's `.reveal` timing.

### 2. Everything else unchanged
Once settled, the page is identical to today: same card styling, shadow, radius,
fonts, colors, and the form behaves exactly as before — `autoFocus` on the
username input, disabled inputs/button while loading, error banner on failed
auth, and `navigate('/admin')` on success.

### 3. Error banner reveals once, then holds steady
The error banner is routed through `Reveal` so it fades in the first time an
error appears. It is **not cleared on submit**, so a repeated failed login keeps
the same element mounted and merely swaps its text — it does not disappear and
does not replay the entrance animation. The banner is removed only when a
successful login navigates off the page.

**Known limitation (accepted):** because the error is not cleared on submit, on a
slow network a corrected retry shows the stale error for the duration of the
in-flight request before success navigates away. This is a narrow edge case; the
loading state (`Connexion…` + disabled inputs) signals the retry, so it is left
as-is. Clearing on submit was tried but reintroduced a disappear/re-reveal
flicker between consecutive failures, which is the worse trade.

## Failure modes
- **Reduced motion**: `Reveal` initializes `shown = true` and the global CSS
  forces `.reveal { opacity:1; transform:none }` — the card renders fully visible,
  no motion. (Covered once by `src/components/Reveal.test.jsx`.)
- **Print**: the `@media print` block in `index.css` forces `.reveal` visible.
- **No IntersectionObserver**: `Reveal` reveals on mount — the card can never be
  stuck at `opacity:0`, so login is never blocked by the animation.
- **Auth request fails**: unchanged — the existing error banner renders inside the
  (already revealed) card.

## Rollout
No flag. Ships with the branch. Client-only change to one route component (and,
only if needed, its scoped CSS). Rollback is reverting the diff.

## Out of scope
- 404 page (subtask 01) and admin editor/sidebar (subtask 03).
- Any change to `src/index.css` or the shared motion primitives.
- Auth logic, form validation, copy, layout, color, or routing changes.
- Re-testing Reveal's reduced-motion / no-observer guarantees — those live in
  `src/components/Reveal.test.jsx`; this subtask's test asserts only login copy.

## Open questions
None. Seam is fixed and validated in the decomposition.
