import PhenoGlyph from '../../components/PhenoGlyph'
import { LEVEL_META, PHENO_KEYS, PHENO_META } from '../../vigilance'
import { EMPTY_VIGILANCE, isTimeInvalid, normalizeTime } from '../editor'
import { useAdmin } from '../useAdmin'
import { CloseGlyph, PlusGlyph } from './Glyphs'

// « none » n'est pas un niveau à choisir : sans vigilance, la liste est vide.
const LEVELS = ['jaune', 'orange', 'rouge']

function TimeField({ label, value, onChange }) {
  const invalid = isTimeInvalid(value)
  return (
    <label className="adm-time">
      {label}
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="–"
        className={invalid ? 'is-invalid' : undefined}
        aria-invalid={invalid || undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          const time = normalizeTime(value)
          if (time !== value) onChange(time)
        }}
      />
    </label>
  )
}

function Vigilance({ vigilance, onChange, onRemove }) {
  return (
    <div className="adm-vigilance">
      <div className="adm-levels" role="group" aria-label="Niveau">
        {LEVELS.map((level) => (
          <button
            key={level} type="button" className={`is-${level}`}
            aria-pressed={vigilance.level === level} onClick={() => onChange({ level })}
          >
            <i />
            {LEVEL_META[level].label}
          </button>
        ))}
      </div>
      <div className="adm-phenos" role="group" aria-label="Phénomène">
        {PHENO_KEYS.map((pheno) => (
          <button key={pheno} type="button" aria-pressed={vigilance.pheno === pheno} onClick={() => onChange({ pheno })}>
            <PhenoGlyph k={pheno} />
            <span>{PHENO_META[pheno].label}</span>
          </button>
        ))}
      </div>
      <div className="adm-times">
        <TimeField label="De" value={vigilance.start ?? ''} onChange={(start) => onChange({ start })} />
        <TimeField label="à" value={vigilance.end ?? ''} onChange={(end) => onChange({ end })} />
      </div>
      <button
        type="button" className="adm-btn is-round" aria-label="Retirer cette vigilance" title="Retirer"
        onClick={onRemove}
      >
        <CloseGlyph />
      </button>
    </div>
  )
}

export default function VigilanceEditor() {
  const { state, patch, patchVigilance } = useAdmin()
  const { vigilances } = state
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>{vigilances.length ? 'Vigilance du jour' : 'Aucune vigilance'}</h2>
        <button
          type="button" className="adm-btn is-soft"
          onClick={() => patch({ vigilances: [...vigilances, { ...EMPTY_VIGILANCE }] })}
        >
          <PlusGlyph />
          Ajouter
        </button>
      </div>
      {vigilances.map((v, i) => (
        <Vigilance
          key={i}
          vigilance={v}
          onChange={(p) => patchVigilance(i, p)}
          onRemove={() => patch({ vigilances: vigilances.filter((_, j) => j !== i) })}
        />
      ))}
    </section>
  )
}
