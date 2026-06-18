import { T } from '../theme'
import { useAdmin } from '../useAdmin'
import { VIG_LEVELS, LEVEL_META, PHENO_KEYS, PHENO_META, vig } from '../../vigilance'
import PhenoGlyph from '../../components/PhenoGlyph'
import Field from './Field'
import FormSection from './FormSection'

function LevelChips({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {VIG_LEVELS.map((k) => {
        const sel = value === k
        const c = vig(k)
        return (
          <button
            key={k}
            type="button"
            onClick={() => onChange(k)}
            style={{
              appearance: 'none', cursor: 'pointer', font: 'inherit', fontWeight: 600,
              fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 14px', borderRadius: 10, transition: 'all .12s',
              border: `1.5px solid ${sel ? (c ? c.edge : T.lineStrong) : T.line}`,
              background: sel ? (c ? c.wash : T.cardAlt) : T.card,
              color: sel ? (c ? c.ink : T.ink) : T.inkSoft,
            }}
          >
            <span style={{
              width: 12, height: 12, borderRadius: '50%', flex: '0 0 auto',
              background: c ? c.dot : 'transparent',
              border: c ? 'none' : `1.5px solid ${T.lineStrong}`,
            }} />
            {k === 'none' ? 'Aucune' : LEVEL_META[k].label}
          </button>
        )
      })}
    </div>
  )
}

function PhenoChips({ value, onChange, disabled }) {
  return (
    <div className="adm-chip-row" style={{ opacity: disabled ? 0.4 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      {PHENO_KEYS.map((k) => {
        const sel = value === k
        return (
          <button
            key={k}
            type="button"
            className="adm-chip"
            aria-pressed={sel}
            onClick={() => onChange(k)}
            style={{ padding: '6px 11px' }}
          >
            <PhenoGlyph k={k} size={15} color={sel ? 'currentColor' : T.inkFaint} />
            {PHENO_META[k].label}
          </button>
        )
      })}
    </div>
  )
}

export default function VigilanceEditor() {
  const { state, patch } = useAdmin()
  const v = state.vigilance
  const off = v.level === 'none'

  const setVig = (p) => patch({ vigilance: { ...v, ...p } })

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
        <h2 style={{ margin: '4px 0 0', fontFamily: T.serif, fontSize: 28, fontWeight: 500 }}>
          Vigilance du jour
        </h2>
        <p style={{ marginTop: 8, color: T.inkSoft, fontSize: 14 }}>
          Alerte affichée sur la carte du jour, en haut de la page d&apos;accueil. Concerne uniquement aujourd&apos;hui.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <FormSection title="Niveau">
          <LevelChips value={v.level} onChange={(level) => setVig({ level })} />
        </FormSection>

        <FormSection title="Phénomène">
          <PhenoChips value={v.pheno} onChange={(pheno) => setVig({ pheno })} disabled={off} />
        </FormSection>

        <FormSection title="Fenêtre horaire">
          <div
            className="adm-grid-2"
            style={{
              display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'end',
              maxWidth: 360, opacity: off ? 0.4 : 1, pointerEvents: off ? 'none' : 'auto',
            }}
          >
            <Field label="Début">
              <input
                className="adm-input"
                value={v.start}
                placeholder="14:00"
                onChange={(e) => setVig({ start: e.target.value })}
                style={{ fontFamily: T.mono, textAlign: 'center' }}
              />
            </Field>
            <span style={{ paddingBottom: 9, color: T.inkFaint }}>→</span>
            <Field label="Fin">
              <input
                className="adm-input"
                value={v.end}
                placeholder="22:00"
                onChange={(e) => setVig({ end: e.target.value })}
                style={{ fontFamily: T.mono, textAlign: 'center' }}
              />
            </Field>
          </div>
          <div style={{ marginTop: 10, fontFamily: T.mono, fontSize: 11, color: T.inkFaint }}>
            Laissez vide pour ne pas afficher d&apos;horaire.
          </div>
        </FormSection>
      </div>
    </div>
  )
}
