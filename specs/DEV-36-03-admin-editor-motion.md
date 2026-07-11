# Spec: Animate the admin editor and sidebar

**Status:** draft
**Linear:** DEV-36 (subtask 03, slug `DEV-36-03-admin-editor-motion`)
**Owner:** arnaudober
**Last updated:** 2026-07-11

## Context
DEV-36 extends the main-page motion layer to the remaining surfaces. Subtask 01
did the 404 page and subtask 02 did the admin login. This subtask does the admin
editor — the authenticated `/admin` screen (`AdminPage.jsx` and its
`AdminHeader`, `DayPicker`, editor `<section>`). Today it renders statically. The
goal is a coherent staggered entrance on mount: the header fades/rises in, the
sidebar's rows cascade in one by one, and the editor panel fades/rises in —
reusing the existing global motion layer so print and reduced-motion are honored
by construction. Presentational only: no change to copy, layout, colors, the
two-column grid, scrolling, row selection, hover, `SelectedBar`, save/logout, or
the mobile list/edit view toggle.

## Data contracts
No data. Presentational change against the fixed, pre-existing seam:

- `Reveal` component — `src/components/Reveal.jsx`, default export. Props used:
  `as` (element tag), `delaySeconds` (inline `transition-delay`), passthrough
  `className` / `style` / `onClick` / `type` / `...rest`. Renders
  `<Tag class="reveal [in]">` and, when `delaySeconds` is set, an inline
  `transition-delay`. Starts already `in` under `prefers-reduced-motion` and
  reveals on mount when `IntersectionObserver` is unavailable (e.g. jsdom).
- CSS primitives — `.reveal` / `.reveal.in` in `src/index.css`, imported globally
  by `src/main.jsx`, so they apply inside the admin surface. `.reveal` is
  `opacity:0; translateY(16px)`; `.reveal.in` is the final visible state. Its
  `@media (prefers-reduced-motion: reduce)` and `@media print` blocks already
  force the final visible state. **No new CSS is planned** — the sidebar's
  per-row stagger uses `Reveal`'s `delaySeconds` prop (the `.d1`–`.d4` classes
  only cover 4 slots; the sidebar has ~11 rows). `src/index.css` is never
  touched. Any admin-only keyframes, only if introduced, would live in
  `src/admin/styles.css` with matching reduced-motion + print overrides.

## User-visible behavior

### 1. Header enters first
On reaching `/admin`, the `AdminHeader` bar (back-link, "Éditeur de prévisions"
title, city/region subtitle, and the save/logout controls) fades in and rises
16px into place as one unit, at the front of the entrance sequence.

### 2. Sidebar rows cascade
The `DayPicker` sidebar's rows reveal in a downward stagger: the "7 prochains
jours" label, the 7 day buttons, the "Autres" label, and the Vigilance and "Note
de Nicolas" buttons each fade/rise in with an increasing `transition-delay`
(`delaySeconds = index * 0.05`), producing a cascade down the column. The
two-column `adm-layout-grid`, the sidebar's `overflow:auto`, per-row `onClick`
selection, hover background, and the `SelectedBar` accent are all unchanged —
only each row element gains the `reveal` behavior; the grid tracks themselves are
never wrapped.

### 3. Editor panel enters
The editor `<section>` (whichever of `DayEditor` / `VigilanceEditor` /
`AdviceEditor` is active) fades/rises in on mount as one unit, settling after the
header and sidebar. It reveals **once** on mount; switching the selected day or
tab swaps the panel's contents in place and does **not** replay the entrance
(the `<section>` element stays mounted, so `Reveal` holds its `in` state).

### 4. Everything else unchanged
Once settled, the editor is identical to today: same grid, same styling, same
scroll behavior, same interactivity. Selecting a day, opening Vigilance/Note,
editing fields, Save, logout, and the mobile back button all behave exactly as
before.

## Failure modes
- **Reduced motion**: `Reveal` initializes `shown = true` and the global CSS
  forces `.reveal { opacity:1; transform:none }` — the whole editor renders fully
  visible, no motion. (Covered once by `src/components/Reveal.test.jsx`.)
- **Print**: the `@media print` block in `index.css` forces `.reveal` visible.
- **No IntersectionObserver** (e.g. jsdom, older browsers): `Reveal` reveals on
  mount — no row or panel can be stuck at `opacity:0`, so the editor is never
  blocked or unclickable behind the animation.
- **Empty/loading state**: `AdminGate` still shows "Chargement…" until state
  loads; the reveal applies only once `AdminLayout` mounts. Unchanged.

## Rollout
No flag. Ships with the branch. Client-only change to three admin components
(`AdminHeader.jsx`, `DayPicker.jsx`, `AdminPage.jsx`). Rollback is reverting the
diff.

## Out of scope
- 404 page (subtask 01) and admin login (subtask 02).
- Any change to `src/index.css` or the shared motion primitives.
- Adding new keyframes/CSS unless a motion beyond `.reveal` proves necessary
  (not expected).
- Editor logic, forecast data, save/publish, auth, routing, layout, or color
  changes.
- Re-revealing the editor panel when switching days/tabs (intentionally reveals
  once on mount only).
- Re-testing `Reveal`'s reduced-motion / no-observer guarantees — those live in
  `src/components/Reveal.test.jsx`.

## Open questions
None. Seam is fixed and validated in the decomposition. (The decomposition's one
open question — login vs editor granularity — was resolved by shipping them as
separate subtasks 02 and 03.)
</content>
</invoke>
