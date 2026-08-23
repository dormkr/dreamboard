// All dates are stored as local YYYY-MM-DD strings ("date keys").
// The app is deliberately timezone-local — a personal tool has no business
// thinking in UTC.

export function toKey(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayKey() {
  return toKey(new Date())
}

export function keyToDate(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = keyToDate(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

export function addMonths(key, m) {
  const d = keyToDate(key)
  d.setMonth(d.getMonth() + Math.round(m))
  return toKey(d)
}

// Whole days from a -> b (b later => positive).
export function daysBetween(a, b) {
  return Math.round((keyToDate(b) - keyToDate(a)) / 86400000)
}

export function daysUntil(key) {
  return daysBetween(todayKey(), key)
}

export function monthsBetween(a, b) {
  const da = keyToDate(a)
  const db = keyToDate(b)
  let m = (db.getFullYear() - da.getFullYear()) * 12 + (db.getMonth() - da.getMonth())
  m += (db.getDate() - da.getDate()) / 30.44
  return m
}

export function fmtShort(key) {
  return keyToDate(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function fmtLong(key) {
  return keyToDate(key).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

export function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Late night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
