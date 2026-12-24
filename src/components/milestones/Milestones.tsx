import { Check } from "lucide-react"
import type { CalculationResults, Milestone } from "../../calculations/types"
import { formatCountdown, formatDate } from "../../lib/format"
import { Section } from "../ui/Section"

const UPCOMING_COUNT = 5

export function Milestones({ results }: { results: CalculationResults }) {
  const passed = results.milestones.filter((m) => m.daysUntil < 0).reverse()
  const upcoming = results.milestones.filter((m) => m.daysUntil >= 0).slice(0, UPCOMING_COUNT)

  return (
    <Section id="milestones" title="Your milestones" intro="The round numbers most people miss.">
      <div className="grid gap-4 md:grid-cols-2">
        <List title="Coming up" items={upcoming} empty="You've passed every one on our list. Remarkable." />
        <List title="Already reached" items={passed} empty="Your first one is still ahead." done />
      </div>
    </Section>
  )
}

function List({ title, items, empty, done = false }: { title: string; items: Milestone[]; empty: string; done?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <h3 className="text-lg font-semibold">{title}</h3>
      {items.length === 0 && <p className="mt-3 text-muted">{empty}</p>}
      <ul className="mt-2 divide-y divide-line">
        {items.map((m) => (
          <li key={m.label} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="font-medium">{m.label}</p>
              <p className="text-sm text-muted">{formatDate(m.date)}</p>
            </div>
            {done ? (
              <Check className="size-5 text-green" aria-label="Reached" role="img" />
            ) : (
              <p className="shrink-0 font-medium text-accent">{formatCountdown(m.daysUntil)}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
