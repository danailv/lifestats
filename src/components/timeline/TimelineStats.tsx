import { useState } from "react"
import { Cpu, Landmark, Microscope, Palette, Rocket, type LucideIcon } from "lucide-react"
import type { CalculationResults, EventCategory } from "../../calculations/types"
import { formatDate } from "../../lib/format"
import { Button } from "../ui/Button"
import { Choice } from "../ui/Choice"
import { Section } from "../ui/Section"

const CATEGORIES: Record<EventCategory, { label: string; icon: LucideIcon; color: string }> = {
  technology: { label: "Technology", icon: Cpu, color: "text-accent" },
  science: { label: "Science", icon: Microscope, color: "text-green" },
  history: { label: "History", icon: Landmark, color: "text-gold" },
  space: { label: "Space", icon: Rocket, color: "text-cyan" },
  culture: { label: "Culture", icon: Palette, color: "text-pink" },
}
const INITIAL_COUNT = 8

export function TimelineStats({ results }: { results: CalculationResults }) {
  const { timeline } = results
  const [filter, setFilter] = useState<EventCategory | "all">("all")
  const [showAll, setShowAll] = useState(false)

  if (timeline.length === 0) {
    return (
      <Section id="timeline" title="The world since you were born">
        <p className="text-muted">None of the events in our list have happened in your lifetime yet.</p>
      </Section>
    )
  }

  const present = (Object.keys(CATEGORIES) as EventCategory[]).filter((c) => timeline.some((e) => e.category === c))
  const active = filter !== "all" && present.includes(filter) ? filter : "all"
  const matching = active === "all" ? timeline : timeline.filter((e) => e.category === active)
  const events = showAll ? matching : matching.slice(0, INITIAL_COUNT)

  return (
    <Section id="timeline" title="The world since you were born">
      <div className="flex">
        <Choice
          label="Filter events"
          value={active}
          onChange={setFilter}
          options={[
            { value: "all", label: `All ${timeline.length}` },
            ...present.map((c) => ({
              value: c,
              label: `${CATEGORIES[c].label} ${timeline.filter((e) => e.category === c).length}`,
            })),
          ]}
        />
      </div>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {events.map((event) => {
          const { icon: Icon, color, label } = CATEGORIES[event.category]
          return (
            <li key={event.title} className="grid grid-cols-[1.5rem_1fr] gap-x-4 gap-y-2 py-5 sm:grid-cols-[1.5rem_1fr_auto]">
              <Icon className={`mt-0.5 size-5 ${color}`} aria-label={label} role="img" />
              <div>
                <h3 className="font-semibold">{event.title}</h3>
                <p className="mt-1 text-muted">{event.description}</p>
              </div>
              <p className="col-start-2 text-sm text-muted sm:col-start-3 sm:text-right">
                <span className="block font-medium text-ink">
                  {event.ageYears === 0 ? "Before you turned 1" : `You were ${event.ageYears}`}
                </span>
                {formatDate(event.date)}
              </p>
            </li>
          )
        })}
      </ol>
      {matching.length > INITIAL_COUNT && (
        <Button variant="secondary" className="mt-4" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer" : `Show all ${matching.length} events`}
        </Button>
      )}
    </Section>
  )
}
