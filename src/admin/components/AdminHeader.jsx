import { T } from '../theme'

export default function AdminHeader({ title, subtitle, children }) {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 28px',
        borderBottom: `1px solid ${T.line}`,
        background: T.card,
        gap: 18,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <div
          style={{
            fontFamily: T.mono,
            fontSize: 10,
            letterSpacing: '.18em',
            textTransform: 'uppercase',
            color: T.inkFaint,
            marginBottom: 4,
          }}
        >
          Admin · Site Météo Nicolas
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: T.serif,
            fontSize: 26,
            fontWeight: 500,
            color: T.ink,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <div style={{ marginTop: 4, fontSize: 13, color: T.inkSoft }}>{subtitle}</div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: 10 }}>{children}</div>
    </header>
  )
}
