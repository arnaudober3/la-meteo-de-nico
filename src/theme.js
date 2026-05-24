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
  sun:      "#fdf0c7",
  partly:   "#e7e2d6",
  cloud:    "#e8e4dc",
  rain:     "#d9e4f0",
  downpour: "#c5d8ee",
  storm:    "#bcc5d8",
  drizzle:  "#ddeef8",
  snow:     "#dce8f5",
  sleet:    "#d0dff0",
  fog:      "#e0dcd5",
  hail:     "#c8d8ec",
}

export const HIFI_WEEK = [
  { day: "JEU", date: 15, label: "aujourd'hui",   cond: "Brouillard",    type: "fog",     min: 4,  max: 10, am: "fog",    pm: "cloud",   wind: 6,  pop: 15, reliability: 92 },
  { day: "VEN", date: 16, label: "demain",        cond: "Bruine",        type: "drizzle", min: 6,  max: 12, am: "cloud",  pm: "drizzle", wind: 11, pop: 55, reliability: 85 },
  { day: "SAM", date: 17, label: "samedi",        cond: "Ensoleillé",    type: "sun",     min: 9,  max: 19, am: "sun",    pm: "sun",     wind: 8,  pop: 5,  reliability: 75 },
  { day: "DIM", date: 18, label: "dimanche",      cond: "Peu nuageux",   type: "partly",  min: 10, max: 22, am: "sun",    pm: "partly",  wind: 10, pop: 5,  reliability: 65 },
  { day: "LUN", date: 19, label: "lundi",         cond: "Neige",         type: "snow",    min: -1, max: 4,  am: "snow",   pm: "snow",    wind: 18, pop: 75, reliability: 54 },
  { day: "MAR", date: 20, label: "mardi",         cond: "Neige fondue",  type: "sleet",   min: 1,  max: 6,  am: "snow",   pm: "sleet",   wind: 14, pop: 80, reliability: 42 },
  { day: "MER", date: 21, label: "mercredi",      cond: "",              type: "sun",     min: 0,  max: 0,  am: "sun",    pm: "sun",     wind: 0,  pop: 0,  reliability: null },
]
