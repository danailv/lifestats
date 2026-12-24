import type { CalculationResults } from "../../calculations/types"
import { formatBig, formatDecimal, formatWhole } from "../../lib/format"

export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630

const FONT = '"Inter Variable", system-ui, sans-serif'

/** Draws the share image. The canvas on the page is exactly what gets downloaded. */
export async function drawCard(canvas: HTMLCanvasElement, results: CalculationResults, name: string) {
  await Promise.allSettled([document.fonts.load(`700 40px ${FONT}`), document.fonts.load(`400 40px ${FONT}`)])
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const text = (value: string, x: number, y: number, size: number, weight: number, color: string, maxWidth = 1040) => {
    ctx.font = `${weight} ${size}px ${FONT}`
    ctx.fillStyle = color
    ctx.fillText(value, x, y, maxWidth)
  }

  ctx.fillStyle = "#070b1a"
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Orbits in the corner.
  ctx.strokeStyle = "#232c54"
  ctx.lineWidth = 2
  for (const radius of [130, 220, 310, 400]) {
    ctx.beginPath()
    ctx.arc(1130, 70, radius, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (const [angle, radius, size, color] of [[2.5, 130, 10, "#22d3ee"], [2.05, 220, 16, "#f472b6"], [2.7, 310, 12, "#a593ff"]] as const) {
    ctx.beginPath()
    ctx.arc(1130 + Math.cos(angle) * radius, 70 + Math.sin(angle) * radius, size, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(1130, 70, 48, 0, Math.PI * 2)
  ctx.fillStyle = "#fbbf24"
  ctx.fill()

  text(name ? `${name}'s life in numbers` : "My life in numbers", 80, 125, 40, 400, "#9aa3c7", 620)
  text(formatWhole(results.totals.days), 74, 290, 170, 700, "#e6e9f4", 850)
  text("days alive", 80, 376, 44, 600, "#a593ff")

  const stats: [string, string][] = [
    [formatBig(results.body.heartbeats), "heartbeats"],
    [formatBig(results.body.breaths), "breaths"],
    [formatDecimal(results.universe.earthOrbits), "trips around the Sun"],
  ]
  stats.forEach(([value, label], i) => {
    const x = 80 + i * 360
    text(value, x, 500, 48, 700, "#e6e9f4", 330)
    text(label, x, 545, 28, 400, "#9aa3c7", 330)
  })
}
