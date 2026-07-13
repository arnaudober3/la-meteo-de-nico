export const HF = {
  paper:    "var(--c-paper)",
  paperDeep:"var(--c-paper-deep)",
  card:     "var(--c-card)",
  ink:      "var(--c-ink)",
  inkSoft:  "var(--c-ink-soft)",
  inkFaint: "var(--c-ink-faint)",
  hairline: "var(--c-hairline)",
  warm:     "var(--c-warm)",
  cool:     "var(--c-cool)",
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
  sun:      "var(--c-tint-sun)",
  partly:   "var(--c-tint-partly)",
  cloud:    "var(--c-tint-cloud)",
  rain:     "var(--c-tint-rain)",
  downpour: "var(--c-tint-downpour)",
  storm:    "var(--c-tint-storm)",
  drizzle:  "var(--c-tint-drizzle)",
  snow:     "var(--c-tint-snow)",
  sleet:    "var(--c-tint-sleet)",
  fog:      "var(--c-tint-fog)",
  hail:     "var(--c-tint-hail)",
}
