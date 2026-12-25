// Bulletin de référence (celui de la maquette « Le ciel, revu »), au format de
// GET /api/forecast. Publié le mercredi 23 décembre 2026.
const day = (cond, type, am, pm, min, max, pop, rest = {}) => ({
  cond, type, am, pm, min, max, pop, wind: 10, windDir: '', reliability: 80, ...rest,
})

export const FORECAST = {
  city: 'Mulhouse',
  region: 'Haut-Rhin',
  advice: 'Prenez un parapluie cet après-midi.',
  startDate: '2026-12-23',
  lastUpdate: '07:42',
  vigilances: [],
  days: [
    day('Averses', 'rain', 'cloud', 'rain', 2, 7, 70, { wind: 18, windDir: 'SO' }),
    day('Couvert', 'cloud', 'cloud', 'cloud', 0, 5, 20),
    day('Neige', 'snow', 'snow', 'snow', -2, 2, 80, { wind: 22, windDir: 'NE' }),
    day('Neige fondue', 'sleet', 'sleet', 'cloud', -1, 3, 60),
    day('Brouillard', 'fog', 'fog', 'partly', -1, 4, 5),
    day('Averses', 'rain', 'rain', 'rain', 2, 7, 70, { wind: 30, windDir: 'O', reliability: 50 }),
    day('Ensoleillé', 'sun', 'sun', 'sun', -3, 5, 0, { reliability: 40 }),
  ],
}
