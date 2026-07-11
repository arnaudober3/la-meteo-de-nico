# Spec: Animate the 404 page

**Status:** draft
**Linear:** DEV-36 (subtask 01, slug `DEV-36-01-not-found-motion`)
**Owner:** arnaudober
**Last updated:** 2026-07-11

## Context
DEV-36 asks to extend the main-page motion layer to the remaining surfaces. This
subtask covers the 404 page (`src/NotFoundPage.jsx`), which today renders with no
entrance animation while the home page fades and rises into place. The goal is a
matching staggered entrance, reusing the existing global motion layer so print
and reduced-motion are honored by construction. Presentational only — no copy,
layout, color, or routing change.

## Data contracts
No data. This is a presentational change against a fixed, pre-existing contract —
the seam from `/decompose`:

- `Reveal` component — `src/components/Reveal.jsx`, default export.
  Props used: `as` (element tag, e.g. `'header'` / `'div'` / `'footer'`),
  `delay` (integer 1–4 → `.d1`–`.d4` stagger classes), optional `delaySeconds`
  (arbitrary inline `transition-delay`), plus passthrough `style` / `className` /
  `...rest`. Renders `<Tag class="reveal [in] [dN]">` and toggles `in` on scroll
  into view; starts already `in` under `prefers-reduced-motion` or when
  `IntersectionObserver` is unavailable.
- CSS primitives — `.reveal` / `.reveal.in` / `.reveal.d1`–`.d4` in
  `src/index.css`. Their `@media (prefers-reduced-motion: reduce)` and
  `@media print` blocks already force the final visible state
  (`opacity:1; transform:none`). **No new CSS is added by this subtask.**

## User-visible behavior

### 1. Staggered entrance on load
On navigating to a non-existent route, the 404 page's regions fade in and rise
(16px) into place in reading order: the header first, then the central error
block, then the footer — using the same `.reveal` timing as the home page. The
central block's inner items (eyebrow, "Page introuvable" title, description,
"Retour aux prévisions" button) stagger via the `.d1`–`.d4` delay classes.

### 2. Content identical once settled
After the animation completes, the page is pixel-identical to today: same copy,
fonts (`Newsreader` / `IBM Plex Mono`), colors (`HF.*`), spacing, layout, and the
button's hover behavior and `navigate('/')` action are unchanged.

## Failure modes
- **Reduced motion** (`prefers-reduced-motion: reduce`): `Reveal` initializes
  `shown = true` and the global CSS forces `.reveal { opacity:1; transform:none }`
  — the page renders fully visible with no motion. Nothing to animate, nothing
  hidden.
- **Print**: the `@media print` block in `index.css` forces `.reveal` to its final
  visible state and disables transitions/animations, so the printed 404 is never
  blank.
- **No IntersectionObserver / SSR-less-window**: `Reveal` reveals immediately
  (`setShown(true)`), so content can never get stuck hidden.
- **All content above the fold**: the 404 layout is short; every region is in view
  on load, so the observer's first callback reveals them. No region can remain at
  `opacity:0`.

## Rollout
No flag. Ships with the branch. Client-only SPA change to one route component;
rollback is reverting the single-file diff. Nothing to monitor server-side.

## Testing
The repo has no test runner today. This subtask stands up **Vitest + Testing
Library + jsdom** (dev deps, a `test` script, `vitest.config.js` extending the
Vite config, and a setup file), establishing the harness that subtasks 02/03 can
reuse. It then adds `src/NotFoundPage.test.jsx` asserting: (a) the page renders
its key copy ("Page introuvable", the 404 eyebrow, the "Retour aux prévisions"
button); and (b) under mocked `prefers-reduced-motion: reduce`, the revealed
regions carry the `reveal in` class — proving content is visible, not stuck
hidden. Animation timing / scroll-reveal itself is not unit-testable in jsdom and
is covered by the pipeline's manual Verify stage.

## Out of scope
- Admin login and admin editor/sidebar animations (subtasks 02 and 03).
- Any new CSS, keyframes, or changes to `src/index.css` or the shared motion
  primitives.
- Copy, layout, color, font, or routing changes to the 404 page.
- A standalone unit test of `Reveal` itself (harness makes it possible later;
  this subtask tests it only through the 404 page).

## Open questions
None. Seam is fixed and validated in the decomposition; scope is one component
plus the new test harness.
