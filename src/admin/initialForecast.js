export const INITIAL_FORECAST = {
  city: 'Mulhouse',
  region: 'Haut-Rhin',
  lastUpdate: '07:42',
  advice:
    "Prévoyez une veste aujourd'hui — la masse d'air se réchauffe à partir de samedi avec un beau week-end ensoleillé. Méfiance mardi : orages probables en fin de journée.",
  days: [
    { id: 'd0', day: 'JEU', date: 22, cond: 'Averses',     type: 'rain',   min: 6,  max: 12, am: 'cloud',  pm: 'rain',   wind: 18, pop: 70, reliability: 92 },
    { id: 'd1', day: 'VEN', date: 23, cond: 'Peu nuageux', type: 'partly', min: 7,  max: 16, am: 'partly', pm: 'partly', wind: 12, pop: 20, reliability: 85 },
    { id: 'd2', day: 'SAM', date: 24, cond: 'Ensoleillé',  type: 'sun',    min: 9,  max: 19, am: 'sun',    pm: 'sun',    wind: 8,  pop: 5,  reliability: 75 },
    { id: 'd3', day: 'DIM', date: 25, cond: 'Ensoleillé',  type: 'sun',    min: 10, max: 22, am: 'sun',    pm: 'partly', wind: 10, pop: 5,  reliability: 65 },
    { id: 'd4', day: 'LUN', date: 26, cond: 'Peu nuageux', type: 'partly', min: 11, max: 21, am: 'partly', pm: 'partly', wind: 14, pop: 10, reliability: 54 },
    { id: 'd5', day: 'MAR', date: 27, cond: 'Orageux',     type: 'storm',  min: 13, max: 20, am: 'cloud',  pm: 'storm',  wind: 22, pop: 80, reliability: 42 },
    { id: 'd6', day: 'MER', date: 28, cond: 'Averses',     type: 'rain',   min: 9,  max: 16, am: 'rain',   pm: 'cloud',  wind: 16, pop: 60, reliability: 35 },
  ],
}
