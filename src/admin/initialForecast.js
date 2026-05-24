export const INITIAL_FORECAST = {
  city: 'Mulhouse',
  region: 'Haut-Rhin',
  lastUpdate: '07:42',
  advice:
    "Prévoyez une veste aujourd'hui — la masse d'air se réchauffe à partir de samedi avec un beau week-end ensoleillé. Méfiance mardi : orages probables en fin de journée.",
  days: [
    { id: 'd0', day: 'JEU', date: 22, cond: 'Averses',     type: 'rain',   min: 6,  max: 12, am: 'cloud',  pm: 'rain',   hum: 78, wind: 18, pop: 70 },
    { id: 'd1', day: 'VEN', date: 23, cond: 'Peu nuageux', type: 'partly', min: 7,  max: 16, am: 'partly', pm: 'partly', hum: 64, wind: 12, pop: 20 },
    { id: 'd2', day: 'SAM', date: 24, cond: 'Ensoleillé',  type: 'sun',    min: 9,  max: 19, am: 'sun',    pm: 'sun',    hum: 55, wind: 8,  pop: 5  },
    { id: 'd3', day: 'DIM', date: 25, cond: 'Ensoleillé',  type: 'sun',    min: 10, max: 22, am: 'sun',    pm: 'partly', hum: 52, wind: 10, pop: 5  },
    { id: 'd4', day: 'LUN', date: 26, cond: 'Peu nuageux', type: 'partly', min: 11, max: 21, am: 'partly', pm: 'partly', hum: 58, wind: 14, pop: 10 },
    { id: 'd5', day: 'MAR', date: 27, cond: 'Orageux',     type: 'storm',  min: 13, max: 20, am: 'cloud',  pm: 'storm',  hum: 75, wind: 22, pop: 80 },
    { id: 'd6', day: 'MER', date: 28, cond: 'Averses',     type: 'rain',   min: 9,  max: 16, am: 'rain',   pm: 'cloud',  hum: 72, wind: 16, pop: 60 },
  ],
}
