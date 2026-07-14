// Test stub for `virtual:pwa-register/react`, the vite-plugin-pwa virtual module
// that only exists during dev/build (not under vitest's transform). vitest is
// aliased to this file (see vitest.config.js) so imports resolve; individual
// tests override `useRegisterSW` via `vi.mock` to drive needRefresh and spy the
// callbacks.
export function useRegisterSW() {
  return {
    offlineReady: [false, () => {}],
    needRefresh: [false, () => {}],
    updateServiceWorker: () => Promise.resolve(),
  }
}
