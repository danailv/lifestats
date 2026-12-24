import { Moon, Orbit, Rocket, Zap } from "lucide-react"
import type { CalculationResults, PlanetAge } from "../../calculations/types"
import { formatBig, formatDecimal, formatWhole } from "../../lib/format"
import { CountUp } from "../ui/CountUp"
import { Section } from "../ui/Section"
import { StatCard } from "../ui/StatCard"

const PLANET_LOOK: Record<string, { color: string; size: number }> = {
  Mercury: { color: "#a8a29e", size: 3 },
  Venus: { color: "#e8b563", size: 4.5 },
  Earth: { color: "#38bdf8", size: 5 },
  Mars: { color: "#ef6a4c", size: 4 },
  Jupiter: { color: "#d9a066", size: 9 },
  Saturn: { color: "#e3c77f", size: 8 },
  Uranus: { color: "#7dd3d8", size: 6.5 },
  Neptune: { color: "#5b7cfa", size: 6.5 },
}
const SECONDS_PER_EARTH_ORBIT = 10

export function UniverseStats({ results }: { results: CalculationResults }) {
  const { universe } = results
  return (
    <Section id="universe" title="Your journey through the universe">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Orbit} iconClass="text-gold" label="Trips around the Sun" value={formatDecimal(universe.earthOrbits)} />
        <StatCard icon={Moon} label="Full moons" value={formatWhole(universe.fullMoons)} />
        <StatCard icon={Rocket} iconClass="text-cyan" label="Around the Milky Way" value={`${formatBig(universe.galaxyKm)} km`} note="Moving with the Sun at 220 km a second" />
        <StatCard icon={Zap} iconClass="text-pink" label="Light has traveled" value={`${formatBig(universe.lightKm)} km`} note="Since the moment you were born" />
      </div>

      <div className="mt-4 grid items-center gap-6 rounded-xl border border-line bg-surface p-5 sm:p-8 lg:grid-cols-2">
        <SolarSystem planets={universe.planets} />
        <div>
          <h3 className="text-xl font-semibold">Your age on other planets</h3>
          <p className="mt-1 text-sm text-muted">Counted in each planet's own years.</p>
          <dl className="mt-4 divide-y divide-line">
            {universe.planets.map((planet) => (
              <div key={planet.name} className="flex items-center gap-3 py-2.5">
                <span className="size-3 rounded-full" style={{ background: PLANET_LOOK[planet.name].color }} aria-hidden />
                <dt>
                  {planet.name}
                  <span className="ml-2 text-sm text-muted">{formatWhole(Math.round(planet.yearDays))}-day year</span>
                </dt>
                <dd className="ml-auto text-lg font-semibold tabular-nums">
                  <CountUp value={planet.age < 1 ? planet.age.toFixed(2) : planet.age.toFixed(1)} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  )
}

function SolarSystem({ planets }: { planets: PlanetAge[] }) {
  return (
    <figure>
      <svg viewBox="-200 -200 400 400" className="mx-auto w-full max-w-md" role="img" aria-label="The planets orbiting the Sun at their true relative speeds">
        <circle r="14" fill="#fbbf24" />
        {planets.map((planet, i) => {
          const radius = 32 + i * 22
          const { color, size } = PLANET_LOOK[planet.name]
          return (
            // Top of the circle is where each planet was at birth; the rotation is how far it has come.
            <g key={planet.name} transform={`rotate(${((planet.age % 1) * 360).toFixed(2)})`}>
              <circle r={radius} fill="none" stroke="var(--line)" />
              <g className="animate-orbit" style={{ animationDuration: `${(planet.yearDays / 365.25) * SECONDS_PER_EARTH_ORBIT}s` }}>
                <circle cy={-radius} r={size} fill={color} />
              </g>
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-3 text-center text-sm text-muted">
        True relative speeds; sizes and distances are not to scale.
      </figcaption>
    </figure>
  )
}
