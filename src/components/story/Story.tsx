import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronLeft, ChevronRight, Footprints, Heart, Moon, Pause, Play, RotateCcw, Share2, Wind, X } from "lucide-react"
import type { CalculationResults } from "../../calculations/types"
import { cellsPath } from "../../lib/cells"
import { Button } from "../ui/Button"
import { CountUp } from "../ui/CountUp"
import { buildSlides, describeSlide, type Slide } from "./slides"

const SLIDE_SECONDS = 6
const SWIPE_PX = 50
const TAP_MS = 300
/** Tapping this much of the left side goes back. */
const BACK_ZONE = 0.3
const ICON_BUTTON =
  "inline-flex size-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface-2 disabled:opacity-40"

/** `onClose` gets the id of the section to go to, if one was chosen. */
export function Story({ results, name, onClose }: {
  results: CalculationResults
  name: string
  onClose: (section?: string) => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const sectionRef = useRef<string>(undefined)
  const pressRef = useRef<{ x: number; y: number; time: number } | null>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)

  const slides = buildSlides(results, name)
  const last = slides.length - 1
  const current = Math.min(index, last)
  const slide = slides[current]
  const goTo = (target: number) => setIndex(Math.max(0, Math.min(last, target)))

  useEffect(() => {
    const dialog = dialogRef.current!
    if (!dialog.open) dialog.showModal()
    dialog.focus()
    const pauseWhenHidden = () => { if (document.hidden) setPaused(true) }
    document.addEventListener("visibilitychange", pauseWhenHidden)
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden)
  }, [])

  // Closing the dialog itself lets the browser return focus to the button that opened it.
  const close = (section?: string) => {
    sectionRef.current = section
    dialogRef.current?.close()
  }

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(current + 1)
    else if (event.key === "ArrowLeft") goTo(current - 1)
    else if (event.key === " " && event.target === dialogRef.current) setPaused(!paused)
    else return
    event.preventDefault()
  }

  const press = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pressRef.current = { x: event.clientX, y: event.clientY, time: event.timeStamp }
    setHeld(true)
  }

  const release = (event: PointerEvent<HTMLDivElement>) => {
    const start = pressRef.current
    cancelPress()
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) goTo(current + (dx < 0 ? 1 : -1))
    else if (Math.hypot(dx, dy) < 10 && event.timeStamp - start.time < TAP_MS) {
      goTo(current + (event.clientX < window.innerWidth * BACK_ZONE ? -1 : 1))
    }
  }

  const cancelPress = () => {
    pressRef.current = null
    setHeld(false)
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      data-theme="dark"
      aria-label="Your story"
      onClose={() => onClose(sectionRef.current)}
      onKeyDown={handleKey}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-bg text-ink outline-none open:flex"
    >
      <Orbits step={current} />

      <div className="relative mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6">
        <div className="flex gap-1" aria-hidden>
          {slides.map((s, i) => (
            <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              {i < current && <span className="block h-full bg-ink" />}
              {i === current && (
                <span
                  className="story-progress block h-full bg-ink"
                  style={{ animationDuration: `${SLIDE_SECONDS}s`, animationPlayState: paused || held ? "paused" : "running" }}
                  onAnimationEnd={() => goTo(current + 1)}
                />
              )}
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-center">
          <p className="mr-auto text-sm text-muted tabular-nums">
            <span className="sr-only">Slide </span>{current + 1} of {slides.length}
          </p>
          <button type="button" className={ICON_BUTTON} onClick={() => close()} aria-label="Close story">
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{describeSlide(slide)}</p>

      <div
        className="relative flex flex-1 touch-pan-y overflow-y-auto select-none"
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={cancelPress}
      >
        <div key={slide.id} className="m-auto w-full max-w-5xl px-6 py-6 sm:px-10">
          <SlideView slide={slide} weeks={results.totals.weeks} />
          {current === last && (
            <div className="story-in mt-8 flex flex-wrap gap-3">
              <Button onClick={() => close("share")}><Share2 className="size-4" aria-hidden />Share your numbers</Button>
              <Button variant="secondary" onClick={() => goTo(0)}><RotateCcw className="size-4" aria-hidden />Watch again</Button>
              <Button variant="secondary" onClick={() => close()}>See all the numbers</Button>
            </div>
          )}
        </div>
      </div>

      <div className="relative flex justify-center gap-2 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" className={ICON_BUTTON} onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Previous slide">
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button type="button" className={`${ICON_BUTTON} motion-reduce:hidden`} onClick={() => setPaused(!paused)} aria-label={paused ? "Play" : "Pause"}>
          {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
        </button>
        <button type="button" className={ICON_BUTTON} onClick={() => goTo(current + 1)} disabled={current === last} aria-label="Next slide">
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>
    </dialog>
  )
}

function SlideView({ slide, weeks }: { slide: Slide; weeks: number }) {
  const { lead, headline, text, note, art, list } = slide
  const isNumber = /^\d/.test(headline)
  return (
    // Screen readers get the same words from the live text above, without the counting.
    <div aria-hidden>
      {art === "heart" && <Heart className="story-art animate-beat fill-current text-pink" strokeWidth={1.5} />}
      {art === "breath" && <Wind className="story-art animate-breathe text-cyan" strokeWidth={1.5} />}
      {art === "sleep" && <Moon className="story-art text-accent" strokeWidth={1.5} />}
      {art === "steps" && <Footprints className="story-art animate-step text-green" strokeWidth={1.5} />}
      <div className="story-in">
        {lead && <p className="text-xl text-muted sm:text-2xl">{lead}</p>}
        <p
          className={`mt-2 font-bold tracking-tighter text-balance ${
            isNumber ? "text-[clamp(3rem,12vw,8rem)] leading-none tabular-nums" : "max-w-2xl text-4xl leading-tight sm:text-6xl"
          }`}
        >
          {isNumber ? <CountUp value={headline} /> : headline}
        </p>
        {text && <p className="mt-3 text-2xl font-medium text-accent sm:text-3xl">{text}</p>}
        {note && <p className="mt-5 max-w-xl text-lg text-muted">{note}</p>}
      </div>
      {art === "weeks" && (
        <div className="story-in mt-8 max-w-3xl">
          <WeekSquares weeks={weeks} columns={weeks > 2600 ? 78 : 52} className="sm:hidden" />
          <WeekSquares weeks={weeks} columns={104} className="max-sm:hidden" />
        </div>
      )}
      {list && (
        <ul className="story-in mt-5 max-w-2xl divide-y sm:mt-8 divide-line border-y border-line">
          {list.map((item) => (
            <li key={item.title} className="flex flex-wrap justify-between gap-x-6 py-2 sm:py-3 sm:text-lg">
              <span className="font-medium">{item.title}</span>
              <span className="text-muted">{item.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function WeekSquares({ weeks, columns, className }: { weeks: number; columns: number; className: string }) {
  return (
    <svg viewBox={`0 0 ${columns} ${Math.max(1, Math.ceil(weeks / columns))}`} className={`w-full ${className}`}>
      <path d={cellsPath(0, weeks, columns)} fill="var(--accent)" />
    </svg>
  )
}

/** The Sun and orbits from the share card. The planets move on with every slide. */
function Orbits({ step }: { step: number }) {
  const planets = [
    { radius: 130, size: 10, color: "#22d3ee", start: 95, perStep: 8 },
    { radius: 220, size: 16, color: "#f472b6", start: 100, perStep: 6 },
    { radius: 310, size: 12, color: "#a593ff", start: 112, perStep: 4 },
  ]
  return (
    <svg viewBox="-420 -420 840 840" className="pointer-events-none absolute -top-[22rem] -right-[21rem] size-[40rem] max-sm:opacity-40 sm:-top-80 sm:-right-80 sm:size-[52rem]" aria-hidden>
      {[130, 220, 310, 400].map((radius) => (
        <circle key={radius} r={radius} fill="none" stroke="var(--line)" strokeWidth="2" />
      ))}
      <circle r="48" fill="#fbbf24" />
      {planets.map(({ radius, size, color, start, perStep }) => (
        <g key={radius} className="transition-transform duration-1000 ease-out" style={{ transform: `rotate(${start + step * perStep}deg)` }}>
          <circle cx={radius} r={size} fill={color} />
        </g>
      ))}
    </svg>
  )
}
