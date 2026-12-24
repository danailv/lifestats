import { Droplet, Eye, Footprints, Heart, Moon, Sparkles, Utensils, Waves, Wind, type LucideIcon } from "lucide-react"
import { AVERAGES } from "../../calculations/engine"
import type { CalculationResults } from "../../calculations/types"
import { formatBig, formatDecimal, formatWhole } from "../../lib/format"
import { CountUp } from "../ui/CountUp"
import { Section } from "../ui/Section"
import { StatCard } from "../ui/StatCard"

export function BodyStats({ results, sleepHours }: { results: CalculationResults; sleepHours: number }) {
  const { body } = results
  return (
    <Section
      id="body"
      title="Your incredible body"
      intro="Estimates from adult averages. The heart and lungs below move at the pace used in the calculation."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Feature icon={Heart} iconClass="animate-beat fill-current text-pink" value={formatBig(body.heartbeats)} label="heartbeats" note={`${AVERAGES.heartbeatsPerMinute} beats a minute`} />
        <Feature icon={Wind} iconClass="animate-breathe text-cyan" value={formatBig(body.breaths)} label="breaths" note={`${AVERAGES.breathsPerMinute} breaths a minute`} />
        <Feature icon={Footprints} iconClass="animate-step text-green" value={formatBig(body.steps)} label="steps" note={`${formatWhole(AVERAGES.stepsPerDay)} steps a day, or ${formatWhole(body.kmWalked)} km so far`} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Eye} iconClass="text-gold" label="Blinks" value={formatBig(body.blinks)} note="15 a minute while awake" />
        <StatCard icon={Moon} label="Hours asleep" value={formatBig(body.hoursSlept)} note={`${sleepHours} hours a night`} />
        <StatCard icon={Sparkles} iconClass="text-pink" label="Hours dreaming" value={formatBig(body.dreamingHours)} note={`${formatDecimal(AVERAGES.dreamingShareOfSleep * 100)}% of sleep`} />
        <StatCard icon={Droplet} iconClass="text-pink" label="Blood pumped" value={`${formatBig(body.litersBlood)} liters`} note="5 liters a minute" />
        <StatCard icon={Waves} iconClass="text-cyan" label="Saliva produced" value={`${formatBig(body.litersSaliva)} liters`} note="About 1 liter a day" />
        <StatCard icon={Utensils} iconClass="text-green" label="Hours eating" value={formatBig(body.hoursEating)} note="1.5 hours a day" />
      </div>
    </Section>
  )
}

function Feature({ icon: Icon, iconClass, value, label, note }: {
  icon: LucideIcon
  iconClass: string
  value: string
  label: string
  note: string
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <Icon className={`size-14 ${iconClass}`} strokeWidth={1.5} aria-hidden />
      <p className="mt-6 text-3xl font-bold tracking-tight tabular-nums"><CountUp value={value} /></p>
      <p className="text-lg">{label}</p>
      <p className="mt-2 text-sm text-muted">{note}</p>
    </div>
  )
}
