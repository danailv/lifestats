import assert from "node:assert/strict"
import { test } from "node:test"
import { calculate } from "../src/calculations/engine.ts"
import { buildSlides, describeSlide } from "../src/components/story/slides.ts"
import { countUpText } from "../src/lib/countUp.ts"

const slides = (birthDate: string, now: Date, name = "") =>
  buildSlides(calculate({ name, birthDate, birthTime: "", sleepHours: 8 }, now), name)
const now = new Date(2026, 11, 24, 12)

test("count-up keeps the format and ends on the exact value", () => {
  assert.equal(countUpText("1,234,567", 0.5), "617,284")
  assert.equal(countUpText("2.1 billion km", 0), "0.0 billion km")
  assert.equal(countUpText("40.0%", 0.5), "20.0%")
  assert.equal(countUpText("2.1 billion km", 1), "2.1 billion km")
  assert.equal(countUpText("Today", 0.5), "Today")
})

test("story slides have unique ids and readable text", () => {
  for (const birth of ["1902-03-04", "1990-01-01", "2026-12-24"]) {
    const all = slides(birth, now, "Ana")
    assert.equal(new Set(all.map((s) => s.id)).size, all.length)
    for (const s of all) assert.doesNotMatch(describeSlide(s), /undefined|NaN|Infinity/)
  }
})

test("story shows events from across the lifetime, oldest first", () => {
  const list = slides("1990-01-01", now).find((s) => s.id === "world")!.list!
  assert.equal(list.length, 4)
  assert.equal(list[0].title, "Hubble Space Telescope launched")
  assert.equal(list[3].title, "Chandrayaan-3 lands on the Moon")
  assert.equal(slides("2026-12-01", now).some((s) => s.id === "world"), false)
})

test("story ends with a birthday today, or whatever comes next", () => {
  const next = (birth: string) => slides(birth, now).find((s) => s.id === "next")!
  assert.equal(next("1990-12-24").headline, "You turn 36")
  assert.equal(next("1990-12-25").headline, "Tomorrow")
  assert.equal(next("1990-12-25").text, "you turn 36")
})
