import { WIND } from '../../sky/bulletin'
import { WindArrow } from './Glyphs'

const ROSE = ['NO', 'N', 'NE', 'O', null, 'E', 'SO', 'S', 'SE']

/** D'où vient le vent. Choisir la direction déjà choisie la retire. */
export default function WindRose({ value, onChange }) {
  return (
    <div className="adm-rose" role="group" aria-label="Le vent vient">
      {ROSE.map((dir) =>
        dir ? (
          <button
            key={dir}
            type="button"
            aria-pressed={value === dir}
            aria-label={`Vent ${WIND[dir].from}`}
            title={`Vent ${WIND[dir].from}`}
            onClick={() => onChange(value === dir ? '' : dir)}
          >
            <WindArrow dir={dir} />
            <span>{dir}</span>
          </button>
        ) : (
          <span key="center" />
        ),
      )}
    </div>
  )
}
