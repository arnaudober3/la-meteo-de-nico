import Reveal from '../../components/Reveal'
import { T } from '../theme'

export default function AdminHeader({ title, subtitle, children }) {
  return (
    <Reveal
      as="header"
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
        <a
          href="/"
          style={{
            fontFamily: T.mono,
            fontSize: 10,
            letterSpacing: '.18em',
            textTransform: 'uppercase',
            color: T.inkFaint,
            marginBottom: 10,
            textDecoration: 'underline',
            textUnderlineOffset: 3,
            display: 'inline-block',
          }}
          onMouseEnter={e => e.currentTarget.style.color = T.ink}
          onMouseLeave={e => e.currentTarget.style.color = T.inkFaint}
        >
          ← Site Météo Nicolas
        </a>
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
    </Reveal>
  )
}
