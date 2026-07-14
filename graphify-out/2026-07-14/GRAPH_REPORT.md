# Graph Report - la-meteo-de-nico  (2026-07-14)

## Corpus Check
- 83 files · ~35,686 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 420 nodes · 650 edges · 29 communities (25 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d13b0638`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Admin Form Editors
- Theme System & Pages
- Auth & App Shell
- Vigilance & Hero
- Weather Icons
- Display Utils & Printing
- Admin Header & Reveal
- Forecast Data Model
- Global Styles
- Index CSS
- No-Flash Script
- Test Setup
- Spec: Animate the 404 page
- Spec: Animate the admin login page
- Spec: Affichage — empiler les vigilances par priorité dans le Hero
- Spec: Thème sombre de la page 404
- Spec: Thème sombre de la page de login
- Spec: Admin — éditer plusieurs vigilances
- Spec: Recentrer la lettre « N » dans l'avatar du footer
- Spec: Option A — animations & fonts
- Spec: Modèle — vigilance unique → tableau `vigilances`
- CLAUDE.md
- styles.test.js
- index.css.test.js
- noFlashScript.test.js

## God Nodes (most connected - your core abstractions)
1. `ThemeProvider()` - 15 edges
2. `useAdmin()` - 12 edges
3. `Reveal()` - 12 edges
4. `T` - 10 edges
5. `Spec: Animate the 404 page` - 9 edges
6. `Spec: Option A — animations & fonts` - 9 edges
7. `scripts` - 8 edges
8. `Spec: Recentrer la lettre « N » dans l'avatar du footer` - 8 edges
9. `Spec: Animate the admin login page` - 8 edges
10. `Spec: Animate the admin editor and sidebar` - 8 edges

## Surprising Connections (you probably didn't know these)
- `AdminLayout()` --calls--> `clearToken()`  [EXTRACTED]
  src/admin/AdminPage.jsx → src/admin/auth.js
- `AdminGate()` --calls--> `useAdmin()`  [EXTRACTED]
  src/admin/AdminPage.jsx → src/admin/useAdmin.js
- `WeatherIcon()` --calls--> `useResolvedTheme()`  [EXTRACTED]
  src/admin/WeatherIcon.jsx → src/theme/ThemeProvider.jsx
- `LevelChips()` --calls--> `vig()`  [EXTRACTED]
  src/admin/components/VigilanceEditor.jsx → src/vigilance.js
- `ThemeConsumer()` --calls--> `useTheme()`  [EXTRACTED]
  src/main.test.jsx → src/theme/ThemeProvider.jsx

## Import Cycles
- None detected.

## Communities (29 total, 4 thin omitted)

### Community 0 - "Admin Form Editors"
Cohesion: 0.08
Nodes (21): AdminPage(), DARK, LIGHT, brightness(), isLight(), readableOnDarkCard(), WeatherIcon(), ThemeConsumer() (+13 more)

### Community 1 - "Theme System & Pages"
Cohesion: 0.10
Nodes (27): AdminGate(), AdminLayout(), AdminHeader(), AdviceEditor(), DayEditor(), FR_MONTHS, getMonthLabel(), BUTTON_BASE (+19 more)

### Community 2 - "Auth & App Shell"
Cohesion: 0.06
Nodes (31): concurrently, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, jsdom, devDependencies (+23 more)

### Community 3 - "Vigilance & Hero"
Cohesion: 0.15
Nodes (18): AdminProvider(), advanceToDateSync(), DAY_ABBR, EMPTY_DAY, emptyForecast(), daysFixture, todayISO(), withIds() (+10 more)

### Community 4 - "Weather Icons"
Cohesion: 0.11
Nodes (21): CORS, json(), onRequestPost(), CORS, DAY_ABBRS, json(), onRequestGet(), onRequestPut() (+13 more)

### Community 5 - "Display Utils & Printing"
Cohesion: 0.22
Nodes (8): Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: Backend — persister le tableau de vigilances (table enfant), User-visible behavior

### Community 6 - "Admin Header & Reveal"
Cohesion: 0.10
Nodes (19): dependencies, react, react-dom, react-router-dom, name, private, scripts, build (+11 more)

### Community 7 - "Forecast Data Model"
Cohesion: 0.10
Nodes (26): LevelChips(), Advice(), CountUp(), prefersReducedMotion(), formatHeroDate(), Hero(), vigWindow(), PhenoGlyph() (+18 more)

### Community 8 - "Global Styles"
Cohesion: 0.13
Nodes (14): API `ThemeToggle`, Bascule de thème depuis l'en-tête, Context, Conversion des couleurs en variables CSS, Data contracts, Définition des tokens dans `src/index.css`, Failure modes, Open questions (+6 more)

### Community 9 - "Index CSS"
Cohesion: 0.13
Nodes (14): Admin en sombre, Clair inchangé, Context, Data contracts, Failure modes, Icônes météo admin (SVG multicolore), Open questions, Out of scope (+6 more)

### Community 10 - "No-Flash Script"
Cohesion: 0.15
Nodes (12): 1. Header enters first, 2. Sidebar rows cascade, 3. Editor panel enters, 4. Everything else unchanged, Context, Data contracts, Failure modes, Open questions (+4 more)

### Community 11 - "Test Setup"
Cohesion: 0.15
Nodes (12): Aucun changement visuel, Context, Data contracts, Failure modes, Open questions, Out of scope, Pas de flash au chargement (FOUC), Persistance du choix (+4 more)

### Community 12 - "Spec: Animate the 404 page"
Cohesion: 0.17
Nodes (11): 1. Staggered entrance on load, 2. Content identical once settled, Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout (+3 more)

### Community 13 - "Spec: Animate the admin login page"
Cohesion: 0.17
Nodes (11): 1. Card entrance on load, 2. Everything else unchanged, 3. Error banner reveals once, then holds steady, Context, Data contracts, Failure modes, Open questions, Out of scope (+3 more)

### Community 14 - "Spec: Affichage — empiler les vigilances par priorité dans le Hero"
Cohesion: 0.17
Nodes (11): Aucune vigilance, Context, Data contracts, Failure modes, Open questions, Out of scope, Plusieurs vigilances, Rollout (+3 more)

### Community 15 - "Spec: Thème sombre de la page 404"
Cohesion: 0.18
Nodes (10): Context, Data contracts, Failure modes, Open questions, Out of scope, Rendu sombre lisible, Rollout, Spec: Thème sombre de la page 404 (+2 more)

### Community 16 - "Spec: Thème sombre de la page de login"
Cohesion: 0.18
Nodes (10): Context, Data contracts, Failure modes, Login en sombre, Open questions, Out of scope, Rollout, Spec: Thème sombre de la page de login (+2 more)

### Community 17 - "Spec: Admin — éditer plusieurs vigilances"
Cohesion: 0.18
Nodes (10): Context, Data contracts, Failure modes, Liste vide, Open questions, Out of scope, Rollout, Spec: Admin — éditer plusieurs vigilances (+2 more)

### Community 18 - "Spec: Recentrer la lettre « N » dans l'avatar du footer"
Cohesion: 0.20
Nodes (9): Avatar « N » centré, Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: Recentrer la lettre « N » dans l'avatar du footer (+1 more)

### Community 19 - "Spec: Option A — animations & fonts"
Cohesion: 0.20
Nodes (9): Context, Data contracts, Failure modes, Fonts (Option A), Open questions, Out of scope, Rollout, Spec: Option A — animations & fonts (+1 more)

### Community 20 - "Spec: Modèle — vigilance unique → tableau `vigilances`"
Cohesion: 0.22
Nodes (8): Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: Modèle — vigilance unique → tableau `vigilances`, User-visible behavior

## Knowledge Gaps
- **177 isolated node(s):** `CORS`, `CORS`, `TYPES`, `VIG_LEVELS`, `CORS` (+172 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `devDependencies` connect `Auth & App Shell` to `Admin Header & Reveal`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Why does `Reveal()` connect `Forecast Data Model` to `Admin Form Editors`, `Theme System & Pages`, `Vigilance & Hero`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `ThemeProvider()` connect `Admin Form Editors` to `Vigilance & Hero`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `ThemeProvider()` (e.g. with `prefersDark()` and `readStoredMode()`) actually correct?**
  _`ThemeProvider()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CORS`, `CORS`, `TYPES` to the rest of the system?**
  _177 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin Form Editors` be split into smaller, more focused modules?**
  _Cohesion score 0.07610993657505286 - nodes in this community are weakly interconnected._
- **Should `Theme System & Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.09551020408163265 - nodes in this community are weakly interconnected._