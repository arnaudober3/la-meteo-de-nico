export const INITIAL_FORECAST = {
  city: 'Mulhouse',
  region: 'Haut-Rhin',
  lastUpdate: '07:42',
  advice:
    "Brouillard ce jeudi matin, bruine attendue vendredi — mais le week-end s'annonce radieux avec jusqu'à 22° dimanche. Préparez-vous ensuite à un retour du froid : neige dès lundi, neige fondue mardi.",
  days: [
    { id: 'd0', day: 'JEU', date: 22, cond: 'Brouillard',   type: 'fog',     min: 4,  max: 10, am: 'fog',    pm: 'cloud',   wind: 6,  pop: 15, reliability: 92 },
    { id: 'd1', day: 'VEN', date: 23, cond: 'Bruine',       type: 'drizzle', min: 6,  max: 12, am: 'cloud',  pm: 'drizzle', wind: 11, pop: 55, reliability: 85 },
    { id: 'd2', day: 'SAM', date: 24, cond: 'Ensoleillé',   type: 'sun',     min: 9,  max: 19, am: 'sun',    pm: 'sun',     wind: 8,  pop: 5,  reliability: 75 },
    { id: 'd3', day: 'DIM', date: 25, cond: 'Peu nuageux',  type: 'partly',  min: 10, max: 22, am: 'sun',    pm: 'partly',  wind: 10, pop: 5,  reliability: 65 },
    { id: 'd4', day: 'LUN', date: 26, cond: 'Neige',        type: 'snow',    min: -1, max: 4,  am: 'snow',   pm: 'snow',    wind: 18, pop: 75, reliability: 54 },
    { id: 'd5', day: 'MAR', date: 27, cond: 'Neige fondue', type: 'sleet',   min: 1,  max: 6,  am: 'snow',   pm: 'sleet',   wind: 14, pop: 80, reliability: 42 },
    { id: 'd6', day: 'MER', date: 28, cond: '',              type: 'sun',     min: 0,  max: 0,  am: 'sun',    pm: 'sun',     wind: 0,  pop: 0,  reliability: null },
  ],
}
