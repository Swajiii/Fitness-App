// Local calendar dates as YYYY-MM-DD (toISOString would shift the day by time zone)
export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const todayKey = () => toDateKey(new Date())

const fromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function shiftDate(key: string, days: number) {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export const weekdayOf = (key: string) => fromKey(key).getDay() // 0 is Sunday

export const shortDate = (key: string) =>
  fromKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function dateLabel(key: string) {
  const text = shortDate(key)
  return key === todayKey() ? `Today, ${text}` : text
}

// Reads a ?date= value, falling back to today when it is missing or invalid
export function readDateKey(value: string | null) {
  const valid = value && /^\d{4}-\d{2}-\d{2}$/.test(value) && toDateKey(fromKey(value)) === value
  return valid && value <= todayKey() ? value : todayKey()
}
