# Graph Report - la-meteo-de-nico  (2026-07-14)

## Corpus Check
- 184 files · ~73,239 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 773 nodes · 991 edges · 79 communities (69 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `76efda3c`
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
- What You Must Do When Invoked
- properties
- properties
- type
- properties
- properties
- decomposition.schema.json
- enum
- plan.schema.json
- required
- Spec: Bannière de mise à jour (UpdateBanner)
- Spec: Réduire la taille de l'icône météo du hero en mobile
- required
- type
- graphify reference: extra exports and benchmark
- enum
- Spec: <feature name>
- Spec: PWA service worker setup (prompt mode)
- Spec-driven pipeline
- Fix an observed defect
- Ship a ticket (supervised at the edges, unattended in the middle)
- Debug failing tests
- graphify reference: query, path, explain
- enum
- Decompose a ticket into subtasks
- Finish a ticket
- Implement the plan
- Plan a feature from Linear
- Review the implementation
- Start a ticket
- Run the tests
- tracker
- graphify reference: add a URL and watch a folder
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: incremental update and cluster-only
- scope
- tasks
- tests
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- goal
- parallel_safe
- seam
- vite.config.test.js
- CLAUDE.md
- extraction-spec.md
- PwaUpdatePrompt.test.jsx

## God Nodes (most connected - your core abstractions)
1. `ThemeProvider()` - 15 edges
2. `useAdmin()` - 12 edges
3. `Reveal()` - 12 edges
4. `What You Must Do When Invoked` - 12 edges
5. `T` - 10 edges
6. `/graphify` - 10 edges
7. `required` - 9 edges
8. `required` - 9 edges
9. `Spec: Animate the 404 page` - 9 edges
10. `Spec: Option A — animations & fonts` - 9 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `checkAuth()`  [EXTRACTED]
  src/App.jsx → src/admin/auth.js
- `App()` --calls--> `normalizeVigilances()`  [EXTRACTED]
  src/App.jsx → src/vigilance.js
- `AdminLayout()` --calls--> `clearToken()`  [EXTRACTED]
  src/admin/AdminPage.jsx → src/admin/auth.js
- `AdminGate()` --calls--> `useAdmin()`  [EXTRACTED]
  src/admin/AdminPage.jsx → src/admin/useAdmin.js
- `WeatherIcon()` --calls--> `useResolvedTheme()`  [EXTRACTED]
  src/admin/WeatherIcon.jsx → src/theme/ThemeProvider.jsx

## Import Cycles
- None detected.

## Communities (79 total, 10 thin omitted)

### Community 0 - "Admin Form Editors"
Cohesion: 0.08
Nodes (21): AdminPage(), DARK, LIGHT, brightness(), isLight(), readableOnDarkCard(), WeatherIcon(), ThemeConsumer() (+13 more)

### Community 1 - "Theme System & Pages"
Cohesion: 0.10
Nodes (26): AdminGate(), AdminLayout(), AdminHeader(), AdviceEditor(), DayEditor(), FR_MONTHS, getMonthLabel(), BUTTON_BASE (+18 more)

### Community 2 - "Auth & App Shell"
Cohesion: 0.06
Nodes (33): concurrently, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, jsdom, devDependencies (+25 more)

### Community 3 - "Vigilance & Hero"
Cohesion: 0.13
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
Cohesion: 0.09
Nodes (29): EDIT_LEVELS, LevelChips(), App(), formatDate(), Advice(), CountUp(), prefersReducedMotion(), formatHeroDate() (+21 more)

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

### Community 29 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (24): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+16 more)

### Community 30 - "properties"
Cohesion: 0.13
Nodes (15): format, type, description, type, description, type, properties, created (+7 more)

### Community 31 - "properties"
Cohesion: 0.14
Nodes (14): format, type, description, type, properties, type, due, id (+6 more)

### Community 32 - "type"
Cohesion: 0.15
Nodes (13): description, items, type, type, depends_on, scope_hint, subtasks, description (+5 more)

### Community 33 - "properties"
Cohesion: 0.15
Nodes (13): format, type, description, type, properties, type, due, id (+5 more)

### Community 34 - "properties"
Cohesion: 0.17
Nodes (12): format, type, description, type, properties, created, needs_human_review, ticket (+4 more)

### Community 35 - "decomposition.schema.json"
Cohesion: 0.18
Nodes (10): description, title, required, $schema, title, type, recipe, subtasks (+2 more)

### Community 36 - "enum"
Cohesion: 0.18
Nodes (11): recipe, description, enum, type, complex-bug, module, new-endpoint, new-field (+3 more)

### Community 37 - "plan.schema.json"
Cohesion: 0.18
Nodes (10): description, required, $schema, title, type, feature, linear_issue, spec (+2 more)

### Community 38 - "required"
Cohesion: 0.18
Nodes (11): required, id, owner, q, title, items, type, open_questions (+3 more)

### Community 39 - "Spec: Bannière de mise à jour (UpdateBanner)"
Cohesion: 0.18
Nodes (10): Bannière visible, Context, Data contracts, Failure modes, Masquée par défaut, Open questions, Out of scope, Rollout (+2 more)

### Community 40 - "Spec: Réduire la taille de l'icône météo du hero en mobile"
Cohesion: 0.18
Nodes (10): Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: Réduire la taille de l'icône météo du hero en mobile, Sur viewport ≤ 720px (+2 more)

### Community 41 - "required"
Cohesion: 0.20
Nodes (10): required, id, owner, q, items, type, open_questions, goal (+2 more)

### Community 42 - "type"
Cohesion: 0.20
Nodes (10): items, type, items, type, type, items, type, acceptance_criteria (+2 more)

### Community 43 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 44 - "enum"
Cohesion: 0.22
Nodes (9): description, enum, type, migration, destructive, manual, null, simple-sql (+1 more)

### Community 45 - "Spec: <feature name>"
Cohesion: 0.22
Nodes (8): Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: <feature name>, User-visible behavior

### Community 46 - "Spec: PWA service worker setup (prompt mode)"
Cohesion: 0.22
Nodes (8): Context, Data contracts, Failure modes, Open questions, Out of scope, Rollout, Spec: PWA service worker setup (prompt mode), User-visible behavior

### Community 47 - "Spec-driven pipeline"
Cohesion: 0.29
Nodes (6): Artifact shapes, `/decompose` — split one ticket into subtasks, before planning, Rules every stage honors, `/ship` — the supervised wrapper, Spec-driven pipeline, Stages

### Community 48 - "Fix an observed defect"
Cohesion: 0.29
Nodes (6): Context, Finish, Fix an observed defect, Process, Stop conditions (write notes with `stopped: true`, then return), The defect

### Community 49 - "Ship a ticket (supervised at the edges, unattended in the middle)"
Cohesion: 0.29
Nodes (6): Dispatch: ticket vs subtask, How to run each stage, Pipeline, Rules, Ship a ticket (supervised at the edges, unattended in the middle), The two gates (and nothing else)

### Community 50 - "Debug failing tests"
Cohesion: 0.33
Nodes (5): Context, Debug failing tests, Finish, Method (one failure at a time), Stop conditions

### Community 51 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 52 - "enum"
Cohesion: 0.33
Nodes (6): enum, done, implementing, planned, reviewing, testing

### Community 53 - "Decompose a ticket into subtasks"
Cohesion: 0.40
Nodes (4): Context, Decompose a ticket into subtasks, Rules, Your task

### Community 54 - "Finish a ticket"
Cohesion: 0.40
Nodes (4): Context, Finish a ticket, Rules, Your task

### Community 55 - "Implement the plan"
Cohesion: 0.40
Nodes (4): Context, Implement the plan, Process, Stop conditions (write notes with `stopped: true` and a reason, then return)

### Community 56 - "Plan a feature from Linear"
Cohesion: 0.40
Nodes (4): Context, Plan a feature from Linear, Rules, Your task

### Community 57 - "Review the implementation"
Cohesion: 0.40
Nodes (4): Context, Output, Procedure, Review the implementation

### Community 58 - "Start a ticket"
Cohesion: 0.40
Nodes (4): Context, Rules, Start a ticket, Your task

### Community 59 - "Run the tests"
Cohesion: 0.40
Nodes (4): Context, Handoff, Process, Run the tests

### Community 60 - "tracker"
Cohesion: 0.40
Nodes (5): tracker, enum, type, jira, linear

### Community 61 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 62 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 63 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 64 - "scope"
Cohesion: 0.50
Nodes (4): scope, description, items, type

### Community 65 - "tasks"
Cohesion: 0.50
Nodes (4): tasks, description, items, type

### Community 66 - "tests"
Cohesion: 0.50
Nodes (4): tests, description, items, type

### Community 69 - "goal"
Cohesion: 0.67
Nodes (3): description, type, goal

### Community 70 - "parallel_safe"
Cohesion: 0.67
Nodes (3): description, type, parallel_safe

### Community 71 - "seam"
Cohesion: 0.67
Nodes (3): seam, description, type

## Knowledge Gaps
- **400 isolated node(s):** `$schema`, `title`, `description`, `type`, `ticket` (+395 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `properties` connect `properties` to `type`, `properties`, `goal`, `parallel_safe`, `seam`, `required`, `enum`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **Why does `properties` connect `properties` to `type`, `decomposition.schema.json`, `enum`, `required`, `tracker`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Why does `properties` connect `properties` to `tasks`, `type`, `plan.schema.json`, `required`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `ThemeProvider()` (e.g. with `prefersDark()` and `readStoredMode()`) actually correct?**
  _`ThemeProvider()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `$schema`, `title`, `description` to the rest of the system?**
  _400 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin Form Editors` be split into smaller, more focused modules?**
  _Cohesion score 0.07610993657505286 - nodes in this community are weakly interconnected._
- **Should `Theme System & Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.09951690821256039 - nodes in this community are weakly interconnected._