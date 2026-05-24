export const HF = {
  paper:    "#f4efe4",
  paperDeep:"#ebe5d6",
  card:     "#fbf8f0",
  ink:      "#1f1a13",
  inkSoft:  "rgba(31,26,19,.62)",
  inkFaint: "rgba(31,26,19,.38)",
  hairline: "rgba(31,26,19,.14)",
  warm:     "#c34a2a",
  cool:     "#4b6d9c",
}

export function tempColor(t) {
  const x = Math.max(0, Math.min(1, (t + 5) / 30))
  const a = [75, 109, 156]
  const b = [195, 74, 42]
  const mid = [232, 213, 175]
  let r, g, bl
  if (x < 0.5) {
    const k = x / 0.5
    r = a[0] + (mid[0] - a[0]) * k
    g = a[1] + (mid[1] - a[1]) * k
    bl = a[2] + (mid[2] - a[2]) * k
  } else {
    const k = (x - 0.5) / 0.5
    r = mid[0] + (b[0] - mid[0]) * k
    g = mid[1] + (b[1] - mid[1]) * k
    bl = mid[2] + (b[2] - mid[2]) * k
  }
  return `rgb(${r|0},${g|0},${bl|0})`
}

export const WEATHER_TINT = {
  sun:    "#fdf0c7",
  partly: "#e7e2d6",
  cloud:  "#e8e4dc",
  rain:   "#d9e4f0",
  storm:  "#bcc5d8",
}

export const HIFI_WEEK = [
  { day: "JEU", date: 15, label: "aujourd'hui",   cond: "Averses",     type: "rain",   min: 6,  max: 12, am: "cloud",  pm: "rain",   wind: 18, pop: 70, reliability: 92 },
  { day: "VEN", date: 16, label: "demain",        cond: "Peu nuageux", type: "partly", min: 7,  max: 16, am: "partly", pm: "partly", wind: 12, pop: 20, reliability: 85 },
  { day: "SAM", date: 17, label: "samedi",        cond: "Ensoleillé",  type: "sun",    min: 9,  max: 19, am: "sun",    pm: "sun",    wind: 8,  pop: 5,  reliability: 75 },
  { day: "DIM", date: 18, label: "dimanche",      cond: "Ensoleillé",  type: "sun",    min: 10, max: 22, am: "sun",    pm: "partly", wind: 10, pop: 5,  reliability: 65 },
  { day: "LUN", date: 19, label: "lundi",         cond: "Peu nuageux", type: "partly", min: 11, max: 21, am: "partly", pm: "partly", wind: 14, pop: 10, reliability: 54 },
  { day: "MAR", date: 20, label: "mardi",         cond: "Orageux",     type: "storm",  min: 13, max: 20, am: "cloud",  pm: "storm",  wind: 22, pop: 80, reliability: 42 },
  { day: "MER", date: 21, label: "mercredi",      cond: "Averses",     type: "rain",   min: 9,  max: 16, am: "rain",   pm: "cloud",  wind: 16, pop: 60, reliability: 35 },
]
