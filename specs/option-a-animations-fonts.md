# Spec: Option A — animations & fonts

**Status:** draft
**Linear:** n/a (Claude Design handoff — `A Le Bulletin.html`)
**Owner:** arnaudober
**Last updated:** 2026-07-10

## Context
The site (`la-meteo-de-nico`, React + Vite SPA) already matches the *layout* of
Design Direction **A "Le Bulletin"** from the Claude Design handoff. Two things
from that direction are not yet built: its **typography** (Newsreader + IBM Plex
Mono, vs the current Instrument Serif + JetBrains Mono) and its **motion layer**
(scroll-reveals, number count-ups, gauge draw, thermo-dot pop, ambient drift).
This work implements *only* those two aspects of Option A — no layout, color,
spacing, or copy changes.

## Data contracts
No data-model changes. The animation layer is driven entirely by existing
rendered values:
- **Reveal**: presentational only — a wrapper toggles an `in` class when the
  element scrolls into view. No props beyond an optional stagger index and
  element tag.
- **CountUp**: takes `to: number`, `suffix?: string` (e.g. `"°"`, `"%"`),
  `dur?: number` (ms, default 1000). Renders the integer easing from 0 → `to`.
  The displayed final value must be byte-identical to the current static render
  (`Math.round(to) + suffix`).
- **Reduced motion / print**: a single source of truth
  (`prefers-reduced-motion: reduce` and `@media print`) forces every animated
  element to its final visible state with no transition.

## Fonts (Option A)
- Serif family: **Newsreader** replaces **Instrument Serif** everywhere the
  string `'Instrument Serif'` appears (kept fallbacks: `Georgia, serif`).
- Mono family: **IBM Plex Mono** replaces **JetBrains Mono** everywhere
  (`ui-monospace, monospace` fallback kept).
- `index.html` `<link>` swaps to load, matching Option A's axes/weights:
  `Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;1,6..72,300;1,6..72,400`
  and `IBM+Plex+Mono:wght@400;500;600`, `display=swap`.

## User-visible behavior
1. **Type** — all serif text renders in Newsreader; all mono/label text in IBM
   Plex Mono. Weights and italics resolve (headline numbers use serif italic;
   kickers use mono). No layout shift beyond the natural metric difference.
2. **Entrance reveals** — on first paint, the masthead, hero, list header, each
   almanac row, the note, and the footer fade+rise into place (opacity 0→1,
   translateY 16px→0, ~0.8s ease), staggered. Elements below the fold reveal as
   they scroll into view.
3. **Number count-up** — hero min/max temperatures and the stat values, plus
   each almanac row's min/max, count up from 0 to their value (~1s, ease-out)
   when their block reveals.
4. **Gauge draw** — each almanac row's temperature bar grows from the left
   (`scaleX` 0→1, ~1s) as the row reveals.
5. **Thermo dots** — the two endpoint dots on the hero thermometer pop in
   (scale 0→1) shortly after the hero reveals.
6. **Ambient drift** — the hero's soft background gradient (`sky`) drifts slowly
   and continuously (~30s loop).

## Failure modes
- **Reduced motion** (`prefers-reduced-motion: reduce`): no transitions, no
  count-up (numbers show final value immediately), no drift, no scaleX — every
  element renders in its final visible state.
- **Print** (`@media print`): same as reduced motion. Critically, reveal
  elements start at `opacity:0`; the print stylesheet MUST force
  `.reveal{opacity:1;transform:none}` (and gauge/dot final state) or printed
  output is blank. Existing `@media print` already kills animation/transition —
  extend it to force visibility.
- **React re-render mid-animation**: `App` sets `isAdmin` after mount, which
  re-renders. Count-up must own its animation state (not rely on external DOM
  mutation of text nodes) so a re-render can't blank or reset a value.
- **StrictMode double-invoke** (dev): any IntersectionObserver setup must be
  idempotent and cleaned up so effects running twice don't double-fire or leak.
- **No IntersectionObserver / immediate viewport**: elements already in view on
  load must reveal (observer fires on first callback); nothing stays invisible.

## Rollout
Single branch (`redesign-animations-font`), no flag. Ships as one reviewed
commit. Rollback = revert the commit; no data or API involved.

## Out of scope
- Any layout, spacing, border-radius, color, or copy change.
- Applying reveal/count-up motion to the **admin** surfaces.
- Directions B ("L'Instrument") and C ("Le Ciel").
- Print-pipeline changes beyond keeping printed output static and visible.
- New weather iconography or the `mark/disc` hero treatment from the prototype.

## Open questions
- Font swap on admin surfaces (`admin/theme.js`, `AdminPage`, `LoginPage.css`)
  — include for whole-app consistency, or leave admin on the old fonts?
  Owner: arnaudober.
- Ambient `sky` drift is the one *additive* element (the current hero overlay is
  static). Include the drifting gradient, or keep the hero background static?
  Owner: arnaudober.
- No test runner is configured in the repo (`package.json` has no `test`
  script). Animation/type behavior is largely visual. Confirm acceptance =
  `build` + `lint` green plus the manual Verify gate, vs. standing up a test
  harness. Owner: arnaudober.
