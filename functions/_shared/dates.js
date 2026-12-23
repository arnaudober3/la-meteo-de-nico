// Dates ISO « YYYY-MM-DD », dans le fuseau du bulletin (Europe/Paris).

export function parisToday(now = new Date()) {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(now)
}

export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// Les 7 derniers jours terminés, du plus ancien à hier.
export function lastSevenDays(today) {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 7))
}
