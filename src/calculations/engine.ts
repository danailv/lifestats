/**
 * Life statistics engine. Pure: the same input and `now` always give the same result.
 *
 * Age, days and weeks count calendar days. Hours, minutes and seconds count
 * elapsed time from the birth moment (midnight when the time is unknown).
 * People born on 29 February have their birthday on 28 February in common years.
 */
import { addDays, addMonths, daysBetween, monthsBetween, parseLocal, startOfDay } from "./dates.ts"
import { WORLD_EVENTS } from "./events.ts"
import type { CalculationResults, Milestone, UserData } from "./types"

export const MAX_AGE_YEARS = 125

/** Averages behind the estimates. Adult resting values, applied to a whole life. */
export const AVERAGES = {
  heartbeatsPerMinute: 72,
  breathsPerMinute: 16,
  blinksPerWakingMinute: 15,
  litersBloodPerMinute: 5,
  litersSalivaPerDay: 1,
  stepsPerDay: 5000,
  kmPerStep: 0.00075,
  eatingHoursPerDay: 1.5,
  dreamingShareOfSleep: 0.22,
}

export const EARTH_CIRCUMFERENCE_KM = 40_075
export const HOURS_PER_YEAR = 8766
const MINUTES_PER_DAY = 1440
const DAYS_PER_YEAR = 365.25
const LUNAR_MONTH_DAYS = 29.530588
const GALACTIC_SPEED_KM_S = 220
const LIGHT_SPEED_KM_S = 299_792.458

const PLANET_YEAR_DAYS: Record<string, number> = {
  Mercury: 87.97,
  Venus: 224.7,
  Earth: DAYS_PER_YEAR,
  Mars: 686.98,
  Jupiter: 4332.59,
  Saturn: 10_759.22,
  Uranus: 30_688.5,
  Neptune: 60_182,
}

/** Returns a message to show the user, or null when the data is usable. */
export function validateUserData(data: UserData, now = new Date()): string | null {
  if (!data.birthDate) return "Please enter your date of birth."
  const birth = parseLocal(data.birthDate, data.birthTime)
  if (!birth) return "That date doesn't look right. Please check it."
  if (birth > now) return "Your date of birth can't be in the future."
  if (monthsBetween(startOfDay(birth), now) >= MAX_AGE_YEARS * 12) {
    return `Please enter a date within the last ${MAX_AGE_YEARS} years.`
  }
  return null
}

export function calculate(data: UserData, now = new Date()): CalculationResults {
  const birthMoment = parseLocal(data.birthDate, data.birthTime)
  if (!birthMoment) throw new Error("Invalid birth date")

  const birthDay = startOfDay(birthMoment)
  const months = monthsBetween(birthDay, now)
  const years = Math.floor(months / 12)
  const days = daysBetween(birthDay, now)
  const seconds = Math.max(0, Math.floor((now.getTime() - birthMoment.getTime()) / 1000))
  const milestones = getMilestones(birthMoment, now)
  const wakingHours = 24 - data.sleepHours
  const hoursSlept = days * data.sleepHours
  const steps = days * AVERAGES.stepsPerDay

  return {
    birthMoment,
    age: { years, months: months % 12, days: daysBetween(addMonths(birthDay, months), now) },
    totals: {
      months,
      weeks: Math.floor(days / 7),
      days,
      hours: Math.floor(seconds / 3600),
      minutes: Math.floor(seconds / 60),
      seconds,
      weekends: countSaturdays(birthDay, days),
    },
    nextBirthday: getNextBirthday(birthDay, years, now),
    milestones,
    nextMilestone: milestones.find((m) => m.daysUntil >= 0) ?? null,
    body: {
      heartbeats: days * MINUTES_PER_DAY * AVERAGES.heartbeatsPerMinute,
      breaths: days * MINUTES_PER_DAY * AVERAGES.breathsPerMinute,
      blinks: days * wakingHours * 60 * AVERAGES.blinksPerWakingMinute,
      hoursSlept,
      dreamingHours: hoursSlept * AVERAGES.dreamingShareOfSleep,
      steps,
      kmWalked: steps * AVERAGES.kmPerStep,
      litersBlood: days * MINUTES_PER_DAY * AVERAGES.litersBloodPerMinute,
      litersSaliva: days * AVERAGES.litersSalivaPerDay,
      hoursEating: days * AVERAGES.eatingHoursPerDay,
    },
    universe: {
      earthOrbits: days / DAYS_PER_YEAR,
      galaxyKm: seconds * GALACTIC_SPEED_KM_S,
      lightKm: seconds * LIGHT_SPEED_KM_S,
      fullMoons: Math.floor(days / LUNAR_MONTH_DAYS),
      planets: Object.entries(PLANET_YEAR_DAYS).map(([name, yearDays]) => ({
        name,
        yearDays,
        age: days / yearDays,
      })),
    },
    calendarFacts: {
      sunrises: days,
      leapDays: countLeapDays(birthDay, now),
      newYears: now.getFullYear() - birthDay.getFullYear(),
    },
    timeline: WORLD_EVENTS.map((event) => ({ ...event, date: parseLocal(event.date)! }))
      .filter((event) => event.date >= birthDay && event.date <= now)
      .map((event) => ({ ...event, ageYears: Math.floor(monthsBetween(birthDay, event.date) / 12) }))
      .sort((a, b) => b.date.getTime() - a.date.getTime()),
  }
}

function getNextBirthday(birthDay: Date, years: number, now: Date) {
  const latest = addMonths(birthDay, years * 12)
  const isToday = years > 0 && daysBetween(latest, now) === 0
  const turning = isToday ? years : years + 1
  const date = addMonths(birthDay, turning * 12)
  return { date, daysUntil: daysBetween(now, date), turning }
}

function getMilestones(birthMoment: Date, now: Date): Milestone[] {
  const count = (n: number) => n.toLocaleString("en")
  const list = [
    ...[1000, 2000, 3000, 4000, 5000, 6000].map((n) => ({ label: `${count(n)} weeks`, date: addDays(birthMoment, n * 7) })),
    ...[10_000, 20_000, 30_000, 40_000].map((n) => ({ label: `${count(n)} days`, date: addDays(birthMoment, n) })),
    ...[1, 2, 3].map((n) => ({
      label: `${n} billion seconds`,
      date: new Date(birthMoment.getTime() + n * 1e12),
    })),
  ]
  return list
    .map((m) => ({ ...m, daysUntil: daysBetween(now, m.date) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
}

/** One Saturday per weekend, including the day of birth. */
function countSaturdays(birthDay: Date, days: number): number {
  const first = 6 - birthDay.getDay()
  return days < first ? 0 : Math.floor((days - first) / 7) + 1
}

function countLeapDays(birthDay: Date, now: Date): number {
  let count = 0
  for (let year = birthDay.getFullYear(); year <= now.getFullYear(); year++) {
    const leapDay = new Date(year, 1, 29)
    if (leapDay.getMonth() === 1 && leapDay >= birthDay && leapDay <= now) count++
  }
  return count
}
