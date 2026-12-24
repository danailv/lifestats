import { useEffect, useRef, useState } from "react"
import { Copy, Download, Mail, Share2 } from "lucide-react"
import type { CalculationResults } from "../../calculations/types"
import { formatBig, formatDecimal, formatWhole } from "../../lib/format"
import { Button } from "../ui/Button"
import { buttonStyles } from "../ui/buttonStyles"
import { Section } from "../ui/Section"
import { CARD_HEIGHT, CARD_WIDTH, drawCard } from "./drawCard"

export function ShareCard({ results, name }: { results: CalculationResults; name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState("")

  useEffect(() => {
    if (canvasRef.current) void drawCard(canvasRef.current, results, name)
  }, [results, name])

  const text = [
    `I've been alive for ${formatWhole(results.totals.days)} days.`,
    `That's about ${formatBig(results.body.heartbeats)} heartbeats, ${formatBig(results.body.breaths)} breaths and ${formatDecimal(results.universe.earthOrbits)} trips around the Sun.`,
  ].join("\n")
  const url = window.location.origin + window.location.pathname
  const textWithUrl = `${text}\n${url}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(textWithUrl)
      setStatus("Copied to your clipboard.")
    } catch {
      setStatus("Your browser blocked copying. Try downloading the image instead.")
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: "Life in Numbers", text, url })
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setStatus("Sharing didn't work. Try copying the text.")
    }
  }

  const download = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return setStatus("The image couldn't be created.")
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "life-in-numbers.png"
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      setStatus("Image downloaded.")
    })
  }

  return (
    <Section id="share" title="Share your numbers" intro="Your birth date isn't included, but the number of days does reveal it.">
      <div className="grid items-center gap-6 lg:grid-cols-[1.6fr_1fr]">
        <canvas
          ref={canvasRef}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          role="img"
          aria-label={text}
          className="h-auto w-full rounded-xl border border-line"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <Button onClick={download}><Download className="size-4" aria-hidden />Download image</Button>
          <Button variant="secondary" onClick={copy}><Copy className="size-4" aria-hidden />Copy text</Button>
          <a
            className={buttonStyles.secondary}
            href={`mailto:?subject=${encodeURIComponent("My life in numbers")}&body=${encodeURIComponent(textWithUrl)}`}
          >
            <Mail className="size-4" aria-hidden />Email
          </a>
          {"share" in navigator && (
            <Button variant="secondary" onClick={share}><Share2 className="size-4" aria-hidden />Share</Button>
          )}
          <p role="status" className="min-h-6 text-sm text-muted">{status}</p>
        </div>
      </div>
    </Section>
  )
}
