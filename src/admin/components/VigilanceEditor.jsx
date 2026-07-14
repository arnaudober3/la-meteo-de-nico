import { T } from '../theme'
import { useAdmin } from '../useAdmin'
import { LEVEL_META, PHENO_KEYS, PHENO_META, vig, EMPTY_VIG } from '../../vigilance'
import PhenoGlyph from '../../components/PhenoGlyph'
import Field from './Field'
import FormSection from './FormSection'

// Editable levels only — "none" is no longer a level: an empty list means
// "no vigilance", so to express it you delete the row (spec DEV-39-03).
const EDIT_LEVELS = ['jaune', 'orange', 'rouge']

function LevelChips({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {EDIT_LEVELS.map((k) => {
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
            {LEVEL_META[k].label}
          </button>
        )
      })}
    </div>
  )
}

function PhenoChips({ value, onChange }) {
  return (
    <div className="adm-chip-row">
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

function VigilanceRow({ index, value, onChange, onDelete }) {
  const set = (p) => onChange({ ...value, ...p })

  return (
    <div
      style={{
        border: `1px solid ${T.line}`,
        borderRadius: 14,
        background: T.card,
        padding: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span
          style={{
            fontFamily: T.mono,
            fontSize: 10,
            letterSpacing: '.16em',
            textTransform: 'uppercase',
            color: T.inkFaint,
          }}
        >
          Vigilance {index + 1}
        </span>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Supprimer la vigilance ${index + 1}`}
          style={{
            appearance: 'none', cursor: 'pointer', font: 'inherit', fontSize: 13, fontWeight: 600,
            padding: '6px 12px', borderRadius: 9,
            border: `1.5px solid ${T.line}`, background: T.card, color: T.inkSoft,
          }}
        >
          Supprimer
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <FormSection title="Niveau">
          <LevelChips value={value.level} onChange={(level) => set({ level })} />
        </FormSection>

        <FormSection title="Phénomène">
          <PhenoChips value={value.pheno} onChange={(pheno) => set({ pheno })} />
        </FormSection>

        <FormSection title="Fenêtre horaire">
          <div
            className="adm-grid-2"
            style={{
              display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'end',
              maxWidth: 360,
            }}
          >
            <Field label="Début">
              <input
                className="adm-input"
                value={value.start}
                placeholder="14:00"
                onChange={(e) => set({ start: e.target.value })}
                style={{ fontFamily: T.mono, textAlign: 'center' }}
              />
            </Field>
            <span style={{ paddingBottom: 9, color: T.inkFaint }}>→</span>
            <Field label="Fin">
              <input
                className="adm-input"
                value={value.end}
                placeholder="22:00"
                onChange={(e) => set({ end: e.target.value })}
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

export default function VigilanceEditor() {
  const { state, patch } = useAdmin()
  const vigilances = state.vigilances

  const add = () => patch({ vigilances: [...vigilances, { ...EMPTY_VIG }] })
  const update = (i, next) =>
    patch({ vigilances: vigilances.map((v, idx) => (idx === i ? next : v)) })
  const remove = (i) => patch({ vigilances: vigilances.filter((_, idx) => idx !== i) })

  const addButton = (
    <button
      type="button"
      onClick={add}
      style={{
        appearance: 'none', cursor: 'pointer', font: 'inherit', fontSize: 14, fontWeight: 600,
        padding: '10px 16px', borderRadius: 10,
        border: `1.5px solid ${T.lineStrong}`, background: T.card, color: T.ink,
      }}
    >
      + Ajouter une vigilance
    </button>
  )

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
          Vigilances du jour
        </h2>
        <p style={{ marginTop: 8, color: T.inkSoft, fontSize: 14 }}>
          Alertes affichées sur la carte du jour, en haut de la page d&apos;accueil. Concernent uniquement aujourd&apos;hui.
        </p>
      </div>

      {vigilances.length === 0 ? (
        <div
          style={{
            border: `1px dashed ${T.line}`,
            borderRadius: 14,
            background: T.cardAlt,
            padding: '32px 24px',
            textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
          }}
        >
          <span style={{ color: T.inkSoft, fontSize: 14 }}>Aucune vigilance</span>
          {addButton}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {vigilances.map((v, i) => (
            <VigilanceRow
              key={i}
              index={i}
              value={v}
              onChange={(next) => update(i, next)}
              onDelete={() => remove(i)}
            />
          ))}
          <div>{addButton}</div>
        </div>
      )}
    </div>
  )
}
