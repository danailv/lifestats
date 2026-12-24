import { EARTH_CIRCUMFERENCE_KM, HOURS_PER_YEAR } from "../../calculations/engine.ts"
import type { CalculationResults } from "../../calculations/types"
import { formatBig, formatCountdown, formatDate, formatDecimal, formatWhole } from "../../lib/format.ts"

export type SlideArt = "heart" | "breath" | "sleep" | "steps" | "weeks"

export interface Slide {
  id: string
  /** Small line above the headline. */
  lead?: string
  headline: string
  /** Line under the headline. */
  text?: string
  note?: string
  art?: SlideArt
  list?: { title: string; detail: string }[]
}

const EVENTS_SHOWN = 4

export function buildSlides(results: CalculationResults, name: string): Slide[] {
  const { body, totals, universe, timeline, nextBirthday, nextMilestone, birthMoment } = results
  const isBirthday = nextBirthday.daysUntil === 0
  const word = (n: number, singular: string) => (n === 1 ? singular : `${singular}s`)

  const slides: Slide[] = [
    {
      id: "intro",
      lead: `It started on ${formatDate(birthMoment)}`,
      headline: name ? `${name}, this is your life in numbers` : "This is your life in numbers",
    },
    {
      id: "days",
      lead: "Since then you've been alive for",
      headline: formatWhole(totals.days),
      text: word(totals.days, "day"),
      note: `That's ${formatWhole(totals.hours)} ${word(totals.hours, "hour")}.`,
    },
    {
      id: "heart",
      art: "heart",
      lead: "Your heart has kept count, with about",
      headline: formatBig(body.heartbeats),
      text: "beats",
    },
    {
      id: "breath",
      art: "breath",
      lead: "You've taken about",
      headline: formatBig(body.breaths),
      text: "breaths",
    },
    {
      id: "sleep",
      art: "sleep",
      lead: "You've been asleep for about",
      headline: `${formatDecimal(body.hoursSlept / HOURS_PER_YEAR)} years`,
      note: `Around ${formatBig(body.dreamingHours)} hours of that were spent dreaming.`,
    },
    {
      id: "steps",
      art: "steps",
      lead: "You've walked about",
      headline: `${formatWhole(body.kmWalked)} km`,
      text: `or ${formatDecimal(body.kmWalked / EARTH_CIRCUMFERENCE_KM)} times around the Earth`,
    },
    {
      id: "sun",
      lead: "Meanwhile, the Earth carried you around the Sun",
      headline: `${formatDecimal(universe.earthOrbits)} times`,
      note: `And the Sun carried you ${formatBig(universe.galaxyKm)} km through the Milky Way.`,
    },
    {
      id: "weeks",
      art: "weeks",
      lead: "Every square is a week you've lived",
      headline: formatWhole(totals.weeks),
      text: word(totals.weeks, "week"),
    },
  ]

  if (timeline.length > 0) {
    // Spread across the whole lifetime, oldest first.
    const events = timeline.toReversed()
    const count = Math.min(EVENTS_SHOWN, events.length)
    const picked = Array.from({ length: count }, (_, i) =>
      events[count === 1 ? 0 : Math.round((i * (events.length - 1)) / (count - 1))],
    )
    slides.push({
      id: "world",
      headline: "The world changed around you",
      list: picked.map((event) => ({
        title: event.title,
        detail: event.ageYears === 0 ? "Before you turned 1" : `You were ${event.ageYears}`,
      })),
    })
  }

  if (isBirthday) {
    slides.push({ id: "next", lead: "And today", headline: `You turn ${nextBirthday.turning}`, text: "Happy birthday!" })
  } else {
    const next =
      nextMilestone && nextMilestone.daysUntil < nextBirthday.daysUntil
        ? { ...nextMilestone, text: `you reach ${nextMilestone.label}` }
        : { ...nextBirthday, text: `you turn ${nextBirthday.turning}` }
    slides.push({
      id: "next",
      lead: "Coming up next",
      headline: formatCountdown(next.daysUntil),
      text: next.text,
      note: formatDate(next.date),
    })
  }

  slides.push({ id: "end", headline: "And you're still counting", text: "Your heart adds another beat about every second." })
  return slides
}

/** The slide as one piece of text, for screen readers. */
export function describeSlide({ lead, headline, text, note, list }: Slide): string {
  return [
    [lead, headline, text].filter(Boolean).join(" "),
    ...(list ?? []).map((item) => `${item.title}: ${item.detail}`),
    note,
  ]
    .filter(Boolean)
    .join(". ")
}
