import { EARTH_CIRCUMFERENCE_KM, HOURS_PER_YEAR } from "../../calculations/engine"
import type { CalculationResults } from "../../calculations/types"
import { formatDecimal, formatWhole } from "../../lib/format"
import { CountUp } from "../ui/CountUp"
import { Section } from "../ui/Section"
import { StatCard } from "../ui/StatCard"

const MOON_DISTANCE_KM = 384_400
const OLYMPIC_POOL_LITERS = 2_500_000
const BATHTUB_LITERS = 150
const LITERS_PER_BREATH = 0.5
const BALLOON_LITERS = 2_800_000

export function FunComparisons({ results }: { results: CalculationResults }) {
  const { body, calendarFacts } = results
  const comparisons = [
    { value: `${formatDecimal(body.kmWalked / EARTH_CIRCUMFERENCE_KM)} times`, text: "around the Earth, on foot" },
    { value: `${formatDecimal((body.kmWalked / MOON_DISTANCE_KM) * 100)}%`, text: "of the way to the Moon, at the same pace" },
    { value: `${formatDecimal(body.hoursSlept / HOURS_PER_YEAR)} years`, text: "spent asleep" },
    { value: `${formatDecimal(body.litersBlood / OLYMPIC_POOL_LITERS)} pools`, text: "of Olympic size, filled by your heart" },
    { value: `${formatDecimal((body.breaths * LITERS_PER_BREATH) / BALLOON_LITERS)} balloons`, text: "of the hot-air kind, filled by your lungs" },
    { value: `${formatDecimal(body.litersSaliva / BATHTUB_LITERS)} bathtubs`, text: "of saliva. Sorry." },
  ]

  return (
    <Section id="comparisons" title="Put another way">
      <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {comparisons.map(({ value, text }) => (
          <li key={text} className="border-t border-line py-5">
            <p className="text-3xl font-bold tracking-tight tabular-nums"><CountUp value={value} /></p>
            <p className="mt-1 text-muted">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Sunrises" value={formatWhole(calendarFacts.sunrises)} />
        <StatCard label="Leap days" value={formatWhole(calendarFacts.leapDays)} />
        <StatCard label="New Year's Days" value={formatWhole(calendarFacts.newYears)} />
      </div>
    </Section>
  )
}
