import { useRegisterSW } from 'virtual:pwa-register/react'
import UpdateBanner from './components/UpdateBanner.jsx'

/**
 * Bridges the service worker's update signal to the presentational
 * {@link UpdateBanner}. Consumes `useRegisterSW()` (registerType: 'prompt') and:
 *
 * - shows the banner while `needRefresh` is true;
 * - « Recharger » → `updateServiceWorker(true)` applies the waiting SW and reloads;
 * - dismiss → `setNeedRefresh(false)` hides the banner without reloading.
 *
 * Mounted in `main.jsx` inside <ThemeProvider> but outside <Routes> so it
 * appears on every route.
 */
export default function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  return (
    <UpdateBanner
      show={needRefresh}
      onReload={() => updateServiceWorker(true)}
      onDismiss={() => setNeedRefresh(false)}
    />
  )
}
