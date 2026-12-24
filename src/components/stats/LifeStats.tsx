import { useEffect } from "react"
import { Play } from "lucide-react"
import type { CalculationResults } from "../../calculations/types"
import { useNow } from "../../hooks/useNow"
import { useReveal } from "../../hooks/useReveal"
import { formatCountdown, formatDate, formatWhole, plural } from "../../lib/format"
import { Button } from "../ui/Button"
import { CountUp } from "../ui/CountUp"
import { StatCard } from "../ui/StatCard"

export function LifeStats({ results, name, onPlayStory }: {
  results: CalculationResults
  name: string
  onPlayStory: () => void
}) {
  const ref = useReveal<HTMLElement>()
  const { age, totals, nextBirthday, nextMilestone, birthMoment } = results
  const isBirthday = nextBirthday.daysUntil === 0

  useEffect(() => {
    if (!isBirthday) return
    // Loaded on demand: most visits aren't on a birthday.
    import("canvas-confetti")
      .then(({ default: confetti }) => confetti({ particleCount: 140, spread: 90, disableForReducedMotion: true }))
      .catch(() => {})
  }, [isBirthday])

  return (
    <section ref={ref} aria-labelledby="life-title">
      <h1 id="life-title" className="text-xl text-muted sm:text-2xl">
        {isBirthday && `Happy birthday${name ? `, ${name}` : ""}! `}
        {name && !isBirthday ? `${name}, you` : "You"} have been alive for
      </h1>
      <LiveSeconds birthMoment={birthMoment} />
      <p className="mt-4 text-lg text-muted sm:text-xl">
        That's {plural(age.years, "year")}, {plural(age.months, "month")} and {plural(age.days, "day")}.
      </p>
      <Button className="mt-6" onClick={onPlayStory}>
        <Play className="size-4 fill-current" aria-hidden />Play your story
      </Button>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Upcoming
          label="Next birthday"
          title={isBirthday ? `You turn ${nextBirthday.turning} today` : `Turning ${nextBirthday.turning}`}
          date={nextBirthday.date}
          daysUntil={nextBirthday.daysUntil}
        />
        {nextMilestone && (
          <Upcoming
            label="Next milestone"
            title={nextMilestone.label}
            date={nextMilestone.date}
            daysUntil={nextMilestone.daysUntil}
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Months" value={formatWhole(totals.months)} />
        <StatCard label="Weeks" value={formatWhole(totals.weeks)} />
        <StatCard label="Weekends" value={formatWhole(totals.weekends)} />
        <StatCard label="Days" value={formatWhole(totals.days)} />
        <StatCard label="Hours" value={formatWhole(totals.hours)} />
        <StatCard label="Minutes" value={formatWhole(totals.minutes)} />
      </div>
    </section>
  )
}

function LiveSeconds({ birthMoment }: { birthMoment: Date }) {
  const now = useNow(1000)
  const seconds = Math.max(0, (now.getTime() - birthMoment.getTime()) / 1000)
  return (
    <p className="mt-2 text-[clamp(2.25rem,10vw,7rem)] leading-none font-bold tracking-tighter tabular-nums">
      <CountUp value={formatWhole(seconds)} />
      <span className="mt-2 block text-2xl font-medium tracking-tight text-accent sm:text-3xl">seconds</span>
    </p>
  )
}

function Upcoming({ label, title, date, daysUntil }: { label: string; title: string; date: Date; daysUntil: number }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-line bg-surface-2 p-5">
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 text-xl font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted">{formatDate(date)}</p>
      </div>
      <p className="text-xl font-semibold text-accent">{formatCountdown(daysUntil)}</p>
    </div>
  )
}
