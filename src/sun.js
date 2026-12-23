// Sunrise / sunset times for the public Hero, computed locally (NOAA solar
// equations, accurate to about a minute) so no API or network call is needed.

// Mulhouse — same coordinates as the JSON-LD block in index.html. The bulletin
// only ever covers this city.
export const LATITUDE = 47.7508
export const LONGITUDE = 7.3359

// Sun's center is 0.833° below the horizon at sunrise/sunset (refraction + radius).
const ZENITH = 90.833

const MINUTE = 60_000
const DAY = 86_400_000
const J2000 = Date.UTC(2000, 0, 1, 12)

const sin = (deg) => Math.sin((deg * Math.PI) / 180)
const cos = (deg) => Math.cos((deg * Math.PI) / 180)
const tan = (deg) => Math.tan((deg * Math.PI) / 180)
const toDeg = (rad) => (rad * 180) / Math.PI

// Sun declination (degrees) and equation of time (minutes) at a given instant.
function solarPosition(ms) {
  const t = (ms - J2000) / DAY / 36525 // Julian centuries
  const meanLong = 280.46646 + 36000.76983 * t
  const anomaly = 357.52911 + 35999.05029 * t
  const ecc = 0.016708634 - 0.000042037 * t
  const center =
    (1.914602 - 0.004817 * t) * sin(anomaly) +
    0.019993 * sin(2 * anomaly) +
    0.000289 * sin(3 * anomaly)
  const node = 125.04 - 1934.136 * t
  const appLong = meanLong + center - 0.00569 - 0.00478 * sin(node)
  const obliquity = 23.439291 - 0.0130042 * t + 0.00256 * cos(node)

  const y = tan(obliquity / 2) ** 2
  const eqTime = 4 * toDeg(
    y * sin(2 * meanLong) -
    2 * ecc * sin(anomaly) +
    4 * ecc * y * sin(anomaly) * cos(2 * meanLong) -
    0.5 * y * y * sin(4 * meanLong) -
    1.25 * ecc * ecc * sin(2 * anomaly),
  )
  return { declination: toDeg(Math.asin(sin(obliquity) * sin(appLong))), eqTime }
}

// direction: -1 for sunrise, +1 for sunset.
function sunEvent(midnightUtc, direction) {
  let ms = midnightUtc + DAY / 2
  // Second pass re-evaluates the sun's position at the event itself, not noon.
  for (let i = 0; i < 2; i++) {
    const { declination, eqTime } = solarPosition(ms)
    const hourAngle = toDeg(Math.acos(
      cos(ZENITH) / (cos(LATITUDE) * cos(declination)) - tan(LATITUDE) * tan(declination),
    ))
    ms = midnightUtc + (720 - 4 * LONGITUDE - eqTime + direction * 4 * hourAngle) * MINUTE
  }
  return ms
}

const PARIS_TIME = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Paris',
})

function formatTime(ms) {
  // Intl truncates seconds; round to the nearest minute first.
  return PARIS_TIME.format(Math.round(ms / MINUTE) * MINUTE)
}

// "YYYY-MM-DD" -> { sunrise: "HH:MM", sunset: "HH:MM" } in Paris time,
// or null when the date is missing or invalid.
export function sunTimes(isoDate) {
  const midnightUtc = Date.parse(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(midnightUtc)) return null
  return {
    sunrise: formatTime(sunEvent(midnightUtc, -1)),
    sunset: formatTime(sunEvent(midnightUtc, 1)),
  }
}
