// Semaine de référence (celle de la maquette), au format de fetchWeek.
const day = (iso, forecast, observed, visits, vigilance = '') => {
  const [type, min, max] = forecast
  const [obsType, obsMin, obsMax] = observed
  return {
    iso,
    forecast: { type, min, max },
    observed: { type: obsType, min: obsMin, max: obsMax },
    visits,
    vigilance,
  }
}

export const WEEK = [
  day('2026-12-14', ['cloud', 1, 6], ['cloud', 0, 7], 40),
  day('2026-12-15', ['partly', 2, 8], ['partly', 2, 9], 41),
  day('2026-12-16', ['rain', 4, 9], ['downpour', 3, 7], 45),
  day('2026-12-17', ['partly', 3, 7], ['fog', 1, 4], 58, 'orange'),
  day('2026-12-18', ['snow', -1, 4], ['snow', -2, 4], 47),
  day('2026-12-19', ['cloud', -2, 2], ['cloud', -3, 3], 41),
  day('2026-12-20', ['sun', 0, 5], ['sun', 0, 7], 40),
]
