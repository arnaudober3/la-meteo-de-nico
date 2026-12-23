// Dates ISO « YYYY-MM-DD », dans le fuseau du bulletin (Europe/Paris).

export function parisToday(now = new Date()) {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(now)
}

export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// Les 7 jours, du lundi au dimanche, de la dernière semaine terminée.
export function lastWeek(today) {
  const sinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7
  const monday = addDays(today, -sinceMonday - 7)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}
