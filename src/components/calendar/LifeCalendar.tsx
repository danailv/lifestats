import { useState, type PointerEvent } from "react"
import { addDays, addMonths, daysBetween, startOfDay } from "../../calculations/dates"
import type { CalculationResults } from "../../calculations/types"
import { formatDate, plural } from "../../lib/format"
import { Choice } from "../ui/Choice"
import { Section } from "../ui/Section"

type View = "weeks" | "months" | "years"

/** Cells per year of age, and cells per row. Each week row is one year of age. */
const VIEWS: Record<View, { perYear: number; columns: number; unit: string }> = {
  weeks: { perYear: 52, columns: 52, unit: "week" },
  months: { perYear: 12, columns: 36, unit: "month" },
  years: { perYear: 1, columns: 10, unit: "year" },
}
const SCENARIOS = [70, 80, 90, 100, 125]

export function LifeCalendar({ results, now }: { results: CalculationResults; now: Date }) {
  const { age } = results
  const birthDay = startOfDay(results.birthMoment)
  const [view, setView] = useState<View>("weeks")
  const available = SCENARIOS.filter((s) => s > age.years && (s < 125 || age.years >= 90))
  const [chosenSpan, setSpan] = useState(80)
  const span = available.includes(chosenSpan) ? chosenSpan : available[0]
  const [selected, setSelected] = useState<number | null>(null)

  const { perYear, columns, unit } = VIEWS[view]
  const total = span * perYear
  const current = currentCell(view, results, birthDay, now)
  const shown = Math.min(selected ?? current, total - 1)
  const percent = Math.round(((age.years + age.months / 12) / span) * 100)

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const rows = Math.ceil(total / columns)
    const column = Math.floor(((event.clientX - box.left) / box.width) * columns)
    const row = Math.floor(((event.clientY - box.top) / box.height) * rows)
    const index = row * columns + column
    if (column >= 0 && column < columns && index >= 0 && index < total) setSelected(index)
  }

  return (
    <Section
      id="calendar"
      title="Your life calendar"
      intro={`Each square is one ${unit}${view === "weeks" ? ", and each row is one year of age" : ""}. Tap a square or drag the slider to explore.`}
    >
      <div className="rounded-xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap justify-between gap-3">
          <Choice
            label="Square size"
            value={view}
            onChange={(v) => { setView(v); setSelected(null) }}
            options={[{ value: "weeks", label: "Weeks" }, { value: "months", label: "Months" }, { value: "years", label: "Years" }]}
          />
          <Choice
            label="Lifespan shown"
            value={span}
            onChange={setSpan}
            options={available.map((s) => ({ value: s, label: `${s} years` }))}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1" aria-live="polite">
          <p className="font-medium">
            {describeCell(view, shown, birthDay)}
            {shown === current && <span className="text-pink"> (now)</span>}
          </p>
          <p className="text-sm text-muted">{percent}% of {span} years</p>
        </div>
        <input
          type="range"
          className="mt-3 w-full"
          aria-label={`Selected ${unit}`}
          aria-valuetext={describeCell(view, shown, birthDay)}
          min={0}
          max={total - 1}
          value={shown}
          onChange={(e) => setSelected(Number(e.target.value))}
        />

        <svg
          viewBox={`0 0 ${columns} ${Math.ceil(total / columns)}`}
          className={`mx-auto mt-4 w-full cursor-pointer ${view === "months" ? "max-w-4xl" : "max-w-2xl"}`}
          onPointerDown={pick}
          role="img"
          aria-label={`${percent}% of ${span} years lived, drawn as one square per ${unit}`}
        >
          <path d={cellsPath(0, current, columns)} fill="var(--accent-solid)" />
          <path d={cellsPath(current + 1, total, columns)} fill="var(--line)" />
          <path d={cellsPath(current, current + 1, columns)} fill="var(--pink)" />
          {shown !== current && <path d={cellsPath(shown, shown + 1, columns)} fill="var(--gold)" />}
        </svg>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          {[["Lived", "bg-accent-solid"], ["Now", "bg-pink"], ["Ahead", "bg-line"], ["Selected", "bg-gold"]].map(([label, color]) => (
            <li key={label} className="flex items-center gap-2">
              <span className={`size-3 rounded-sm ${color}`} aria-hidden />
              {label}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">The lifespan is only a way to draw the page, not a prediction.</p>
      </div>
    </Section>
  )
}

function currentCell(view: View, { age, totals }: CalculationResults, birthDay: Date, now: Date): number {
  if (view === "years") return age.years
  if (view === "months") return totals.months
  // A year is 52 weeks plus a day or two; those extra days belong to the last square.
  const daysIntoYear = daysBetween(addMonths(birthDay, age.years * 12), now)
  return age.years * 52 + Math.min(51, Math.floor(daysIntoYear / 7))
}

function describeCell(view: View, index: number, birthDay: Date): string {
  const { perYear, unit } = VIEWS[view]
  const years = Math.floor(index / perYear)
  const rest = index % perYear
  const start =
    view === "weeks" ? addDays(addMonths(birthDay, years * 12), rest * 7) : addMonths(birthDay, (index * 12) / perYear)
  const age = rest === 0 ? `Age ${years}` : `Age ${years} and ${plural(rest, unit)}`
  return `${age}, from ${formatDate(start)}`
}

/** One path for a run of squares, so thousands of cells cost a single element. */
function cellsPath(from: number, to: number, columns: number): string {
  let path = ""
  for (let i = from; i < to; i++) {
    path += `M${(i % columns) + 0.1} ${Math.floor(i / columns) + 0.1}h.8v.8h-.8z`
  }
  return path
}
