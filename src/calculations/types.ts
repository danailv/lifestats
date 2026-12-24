/** What the user typed. Kept as plain strings so it survives storage and time zones. */
export interface UserData {
  name: string
  /** YYYY-MM-DD */
  birthDate: string
  /** HH:MM, or "" when unknown */
  birthTime: string
  sleepHours: number
}

export interface Milestone {
  label: string
  date: Date
  /** Negative once the milestone has passed. */
  daysUntil: number
}

export type EventCategory = "technology" | "science" | "history" | "space" | "culture"

export interface WorldEvent {
  /** YYYY-MM-DD */
  date: string
  title: string
  category: EventCategory
  description: string
}

export interface TimelineEvent extends Omit<WorldEvent, "date"> {
  date: Date
  ageYears: number
}

export interface PlanetAge {
  name: string
  yearDays: number
  age: number
}

export interface CalculationResults {
  birthMoment: Date
  age: { years: number; months: number; days: number }
  totals: {
    months: number
    weeks: number
    days: number
    hours: number
    minutes: number
    seconds: number
    weekends: number
  }
  nextBirthday: { date: Date; daysUntil: number; turning: number }
  milestones: Milestone[]
  nextMilestone: Milestone | null
  body: {
    heartbeats: number
    breaths: number
    blinks: number
    hoursSlept: number
    dreamingHours: number
    steps: number
    kmWalked: number
    litersBlood: number
    litersSaliva: number
    hoursEating: number
  }
  universe: {
    earthOrbits: number
    galaxyKm: number
    lightKm: number
    fullMoons: number
    planets: PlanetAge[]
  }
  calendarFacts: { sunrises: number; leapDays: number; newYears: number }
  timeline: TimelineEvent[]
}
