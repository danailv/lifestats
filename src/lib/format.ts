const LOCALE = "en"

const whole = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })
const oneDecimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 })
const compact = new Intl.NumberFormat(LOCALE, {
  notation: "compact",
  compactDisplay: "long",
  maximumFractionDigits: 1,
})
const longDate = new Intl.DateTimeFormat(LOCALE, { year: "numeric", month: "long", day: "numeric" })

export const formatWhole = (n: number) => whole.format(Math.floor(n))
export const formatDecimal = (n: number) => oneDecimal.format(n)
/** Full digits below a million, then "1.3 billion". */
export const formatBig = (n: number) => (n < 1e6 ? whole.format(n) : compact.format(n))
export const formatDate = (d: Date) => longDate.format(d)
export const plural = (n: number, word: string) => `${formatWhole(n)} ${word}${n === 1 ? "" : "s"}`

export function formatCountdown(days: number): string {
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  return `In ${plural(days, "day")}`
}
