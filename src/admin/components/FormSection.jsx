import { T } from '../theme'

export default function FormSection({ title, children }) {
  return (
    <section>
      <h3
        style={{
          margin: '0 0 14px',
          fontFamily: T.mono,
          fontSize: 11,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          color: T.inkSoft,
          fontWeight: 500,
          paddingBottom: 8,
          borderBottom: `1px solid ${T.line}`,
        }}
      >
        {title}
      </h3>
      {children}
    </section>
  )
}
