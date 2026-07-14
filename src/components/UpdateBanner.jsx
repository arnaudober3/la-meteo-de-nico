import { HF } from '../theme'

/**
 * Presentational update banner. Props only — it knows nothing about the service
 * worker; the parent (subtask 03) wires `needRefresh` → `show` and
 * `updateServiceWorker` → `onReload`.
 *
 * - `show=false` → renders nothing.
 * - `show=true` → a fixed, non-blocking banner pinned to the bottom of the
 *   viewport with the FR message, a primary « Recharger » button that calls
 *   `onReload`, and (only when `onDismiss` is provided) a « Plus tard » close
 *   control that calls `onDismiss`.
 *
 * Colors read the --c-* tokens (via HF) so the banner matches the live
 * light/dark theme like every other component.
 */
export default function UpdateBanner({ show, onReload, onDismiss }) {
  if (!show) return null

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 20,
        transform: 'translateX(-50%)',
        zIndex: 1000,
        maxWidth: 'calc(100vw - 32px)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 14px 12px 20px',
        borderRadius: 14,
        background: HF.card,
        border: `1px solid ${HF.hairline}`,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.18)',
        color: HF.ink,
        fontFamily: "'Newsreader', Georgia, serif",
      }}
    >
      <span
        style={{
          fontSize: 16,
          lineHeight: 1.3,
          color: HF.ink,
          letterSpacing: '-.005em',
        }}
      >
        Une nouvelle version est disponible.
      </span>

      <button
        type="button"
        onClick={onReload}
        style={{
          flexShrink: 0,
          appearance: 'none',
          border: 'none',
          borderRadius: 999,
          padding: '8px 18px',
          background: HF.ink,
          color: HF.paper,
          cursor: 'pointer',
          fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
          fontSize: 12,
          letterSpacing: '.06em',
          textTransform: 'uppercase',
        }}
      >
        Recharger
      </button>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Plus tard"
          title="Plus tard"
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 32,
            padding: 0,
            appearance: 'none',
            border: `1px solid ${HF.hairline}`,
            borderRadius: 999,
            background: 'transparent',
            color: HF.inkSoft,
            cursor: 'pointer',
            lineHeight: 0,
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
