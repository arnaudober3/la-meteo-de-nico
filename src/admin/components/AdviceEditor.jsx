import { T } from '../theme'
import { useAdmin } from '../useAdmin'
import Field from './Field'

export default function AdviceEditor() {
  const { state, patch } = useAdmin()

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontFamily: T.mono,
            fontSize: 10,
            letterSpacing: '.16em',
            textTransform: 'uppercase',
            color: T.inkFaint,
          }}
        >
          Édition
        </div>
        <h2
          style={{
            margin: '4px 0 0',
            fontFamily: T.serif,
            fontSize: 28,
            fontWeight: 500,
          }}
        >
          Note de Nicolas
        </h2>
        <p style={{ marginTop: 8, color: T.inkSoft, fontSize: 14 }}>
          Conseil affiché en bas de la page d&apos;accueil.
        </p>
      </div>
      <Field label="Texte">
        <textarea
          className="adm-textarea"
          rows={8}
          value={state.advice}
          onChange={(e) => patch({ advice: e.target.value })}
          style={{ fontFamily: T.serif, fontSize: 17, lineHeight: 1.5 }}
        />
      </Field>
      <div style={{ marginTop: 6, fontFamily: T.mono, fontSize: 11, color: T.inkFaint }}>
        {state.advice.length} caractères · max recommandé 280
      </div>
    </div>
  )
}
