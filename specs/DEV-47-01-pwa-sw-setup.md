# Spec: PWA service worker setup (prompt mode)

**Status:** draft
**Linear:** DEV-47
**Owner:** arnaudober
**Last updated:** 2026-07-14

## Context
DEV-47 wants an in-app toast/banner that tells users a new version of the web app
is available. Before any UI can be built, the app needs a service worker that
detects updates. This subtask (01) introduces that service worker via
`vite-plugin-pwa` in `prompt` mode, exposing the `virtual:pwa-register/react`
hook as the contract siblings 02 (banner) and 03 (wiring) consume. No UI here.

## Data contracts
- `vite-plugin-pwa` is a devDependency.
- `vite.config.js` registers `VitePWA` with:
  - `registerType: 'prompt'` — update is user-driven, not auto-applied.
  - `injectRegister: null` — registration is done in React, not auto-injected.
  - `manifest`: `name: 'La Météo de Nico'`, `short_name: 'Météo Nico'`,
    `theme_color`, `background_color`, `display: 'standalone'`, `icons` derived
    from `public/favicon.png`.
- Contract exposed to the rest of the app (consumed by subtask 03):
  `virtual:pwa-register/react` → `useRegisterSW({ onRegisteredSW, onRegisterError })`
  returns `{ offlineReady: [boolean, setter], needRefresh: [boolean, setter],
  updateServiceWorker: (reloadPage?: boolean) => Promise<void> }`.
- TypeScript ambient types for the virtual module come from `vite-plugin-pwa/client`,
  referenced via a triple-slash directive in `src/vite-env.d.ts`.

## User-visible behavior
None in this subtask. The service worker is generated at build time and registered
at runtime (registration + banner land in subtasks 02/03). Building the app must
emit `sw.js`, `manifest.webmanifest`, and a `registerSW` virtual module.

## Failure modes
- Service workers only register over HTTPS / localhost and in a real browser;
  jsdom cannot exercise the runtime. Tests assert config shape, not SW runtime.
- If `useRegisterSW` errors at registration, the `onRegisterError` callback is
  the contract surface (handled downstream in 03).

## Rollout
Config-only change plus a new devDependency. Ships as part of DEV-47. Rollback is
removing the plugin from `vite.config.js` and `package.json`.

## Out of scope
- Any UI (banner/toast) — subtask 02.
- Wiring the hook into `src/main.jsx` — subtask 03.
- Offline caching strategy tuning beyond defaults.

## Open questions
None.
