const DAY_MS = 86_400_000

/** Parses YYYY-MM-DD (and optional HH:MM) as local time. Returns null when invalid. */
export function parseLocal(date: string, time = ""): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!d) return null
  const t = /^(\d{2}):(\d{2})/.exec(time)
  const [year, month, day] = [Number(d[1]), Number(d[2]) - 1, Number(d[3])]
  const result = new Date(year, month, day, t ? Number(t[1]) : 0, t ? Number(t[2]) : 0)
  // Reject dates that rolled over, such as 2023-02-31.
  if (result.getFullYear() !== year || result.getMonth() !== month || result.getDate() !== day) return null
  return result
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Whole calendar days from a to b. Going through UTC keeps daylight saving out of it. */
export function daysBetween(a: Date, b: Date): number {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.round((utc(b) - utc(a)) / DAY_MS)
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** Adds months, clamping to the month's last day: Jan 31 + 1 month = Feb 28/29. */
export function addMonths(date: Date, months: number): Date {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay))
}

/** Whole months from a to b. */
export function monthsBetween(a: Date, b: Date): number {
  const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
  return addMonths(a, months) > startOfDay(b) ? months - 1 : months
}
