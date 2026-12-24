import assert from "node:assert/strict"
import { test } from "node:test"
import { calculate, validateUserData } from "../src/calculations/engine.ts"
import { WORLD_EVENTS } from "../src/calculations/events.ts"
import { parseLocal } from "../src/calculations/dates.ts"

const user = (birthDate: string, birthTime = "") => ({ name: "", birthDate, birthTime, sleepHours: 8 })
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min)

test("age and totals", () => {
  const r = calculate(user("1990-01-01"), at(2020, 3, 15))
  assert.deepEqual(r.age, { years: 30, months: 2, days: 14 })
  assert.equal(r.totals.months, 362)
  assert.equal(r.totals.days, 11031)
  assert.equal(r.totals.weeks, 1575)
})

test("a month end never gives negative days", () => {
  const r = calculate(user("2023-01-31"), at(2023, 3, 1))
  assert.deepEqual(r.age, { years: 0, months: 1, days: 1 })
})

test("birth time shifts elapsed seconds", () => {
  const now = at(2024, 1, 2, 12)
  assert.equal(calculate(user("2024-01-01"), now).totals.seconds, 36 * 3600)
  assert.equal(calculate(user("2024-01-01", "06:30"), now).totals.seconds, 29.5 * 3600)
})

test("body estimates use per-minute rates", () => {
  const { body } = calculate(user("2024-01-01"), at(2024, 1, 11))
  assert.equal(body.heartbeats, 10 * 1440 * 72)
  assert.equal(body.breaths, 10 * 1440 * 16)
  assert.equal(body.litersBlood, 10 * 7200)
  assert.equal(body.blinks, 10 * 16 * 60 * 15)
  assert.equal(body.kmWalked, 37.5)
})

test("next birthday: today, tomorrow, yesterday", () => {
  const next = (d: number) => calculate(user("1990-06-15"), at(2024, 6, d)).nextBirthday
  assert.deepEqual([next(15).daysUntil, next(15).turning], [0, 34])
  assert.deepEqual([next(14).daysUntil, next(14).turning], [1, 34])
  assert.deepEqual([next(16).daysUntil, next(16).turning], [364, 35])
})

test("29 February birthdays", () => {
  const r = calculate(user("2000-02-29"), at(2023, 2, 28))
  assert.equal(r.age.years, 23)
  assert.equal(r.nextBirthday.daysUntil, 0)
  const later = calculate(user("2000-02-29"), at(2023, 3, 1)).nextBirthday
  assert.equal(later.date.getDate(), 29)
  assert.equal(calculate(user("2000-02-29"), at(2024, 3, 1)).calendarFacts.leapDays, 7)
})

test("milestones have their own dates, and the next one is in the future", () => {
  const r = calculate(user("1990-01-01"), at(2026, 12, 24))
  const dates = new Set(r.milestones.map((m) => m.date.getTime()))
  assert.equal(dates.size, r.milestones.length)
  assert.ok(r.nextMilestone && r.nextMilestone.daysUntil >= 0)
  assert.equal(r.nextMilestone.label, "2,000 weeks")
  const billion = r.milestones.find((m) => m.label === "1 billion seconds")!
  assert.equal(billion.date.getFullYear(), 2021)
})

test("weekends count Saturdays", () => {
  // 2024-01-06 was a Saturday.
  assert.equal(calculate(user("2024-01-06"), at(2024, 1, 6)).totals.weekends, 1)
  assert.equal(calculate(user("2024-01-07"), at(2024, 1, 12)).totals.weekends, 0)
  assert.equal(calculate(user("2024-01-01"), at(2024, 1, 31)).totals.weekends, 4)
})

test("born today works", () => {
  const r = calculate(user("2024-05-05"), at(2024, 5, 5))
  assert.equal(r.totals.days, 0)
  assert.equal(r.nextBirthday.turning, 1)
  assert.ok(r.nextBirthday.daysUntil > 360)
})

test("timeline covers only the user's lifetime, newest first", () => {
  const { timeline } = calculate(user("2001-09-11"), at(2020, 1, 1))
  assert.equal(timeline.at(-1)?.title, "September 11 attacks")
  assert.equal(timeline.at(-1)?.ageYears, 0)
  assert.equal(timeline[0].title, "First image of a black hole")
  for (const e of WORLD_EVENTS) assert.ok(parseLocal(e.date), e.title)
})

test("validation", () => {
  const now = at(2024, 6, 15)
  assert.equal(validateUserData(user("1990-01-01"), now), null)
  assert.match(validateUserData(user(""), now)!, /enter your date/)
  assert.match(validateUserData(user("2023-02-31"), now)!, /doesn't look right/)
  assert.match(validateUserData(user("2024-06-16"), now)!, /future/)
  assert.match(validateUserData(user("2024-06-15", "13:00"), now)!, /future/)
  assert.match(validateUserData(user("1890-01-01"), now)!, /within the last/)
})
