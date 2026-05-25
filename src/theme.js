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

