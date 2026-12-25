import { sunTimes } from '../sun'
import Sky from './Sky'
import SkyHeader from './SkyHeader'
import { DropGlyph, SnowGlyph, SunriseGlyph, UnsureGlyph, WindGlyph } from './SkyGlyphs'

// Au-delà, le texte libre de Nicolas ne tient plus en grand.
const LONG_COND = 16

const Fact = ({ glyph, children }) => (
  <div className="sky-fact">
    <span className="sky-fact-glyph">{glyph}</span>
    <span>{children}</span>
  </div>
)

/** Le jour mis en avant, sur un ciel qui prend la couleur du temps. */
export default function Today({ day, city, published, dark, playing }) {
  const sun = sunTimes(day.iso)
  // « −10° » et « −12° » côte à côte ne laissent plus de place au ciel.
  const wideTemps = !day.empty && day.max.length + day.min.length > 6
  const classes = [
    'sky-today',
    day.tall && 'is-tall',
    day.am === 'storm' && 'is-storm-am',
    day.pm === 'storm' && 'is-storm-pm',
  ].filter(Boolean).join(' ')

  return (
    <section
      className={classes}
      style={{ '--am': `var(--s-sky-${day.am})`, '--pm': `var(--s-sky-${day.pm})` }}
    >
      <Sky am={day.am} pm={day.pm} wind={day.windSpeed} dx={day.dx} pop={day.popValue} night={dark} playing={playing} />
      <SkyHeader city={city} published={published} />
      <div className="sky-today-body">
        <div className="sky-when">{day.when}</div>
        {day.empty ? (
          <h2 className="sky-cond is-long">Prévision à venir</h2>
        ) : (
          <>
            <h2 className={`sky-cond sky-rise${day.cond.length > LONG_COND ? ' is-long' : ''}`} style={{ '--i': 1 }}>
              {day.cond}
            </h2>
            {day.split && (
              <p className="sky-split">{day.split} <span>l’après-midi</span></p>
            )}
            <div data-sky="temps" className={`sky-temps sky-rise${wideTemps ? ' is-wide' : ''}`} style={{ '--i': 2 }}>
              <div>
                <div className="sky-max">{day.max}</div>
                <div className="sky-temp-label">maximum</div>
              </div>
              <div>
                <div className="sky-min">{day.min}</div>
                <div className="sky-temp-label">minimum</div>
              </div>
            </div>
            <div data-sky="facts" className="sky-facts sky-rise" style={{ '--i': 3 }}>
              {day.pop && <Fact glyph={day.pop.snow ? <SnowGlyph /> : <DropGlyph />}>{day.pop.text}</Fact>}
              {day.wind && <Fact glyph={<WindGlyph angle={day.wind.angle} />}>{day.wind.text}</Fact>}
              {sun && <Fact glyph={<SunriseGlyph />}>Soleil {sun.sunrise} → {sun.sunset}</Fact>}
              {day.unsure && <Fact glyph={<UnsureGlyph />}>Prévision à confirmer</Fact>}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
