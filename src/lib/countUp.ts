/**
 * The text to show part-way through counting up to a formatted value.
 * Only the first number moves: "2.1 billion km" goes from "0.0 billion km".
 */
export function countUpText(value: string, progress: number): string {
  const match = /\d[\d,]*(?:\.\d+)?/.exec(value)
  if (progress >= 1 || !match) return value
  const digits = match[0].split(".")[1]?.length ?? 0
  const current = Number(match[0].replaceAll(",", "")) * Math.max(0, progress)
  const text = current.toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return value.slice(0, match.index) + text + value.slice(match.index + match[0].length)
}
