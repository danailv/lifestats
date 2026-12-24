import { useState, type FormEvent } from "react"
import { validateUserData } from "../../calculations/engine"
import type { UserData } from "../../calculations/types"
import { Button } from "../ui/Button"

const EMPTY: UserData = { name: "", birthDate: "", birthTime: "", sleepHours: 7.5 }
const FIELD =
  "mt-2 block h-12 w-full rounded-lg border border-line bg-bg px-3 text-ink placeholder:text-muted focus-visible:border-accent"

export function WelcomeScreen({ initial, onSubmit, onCancel, onForget }: {
  initial: UserData | null
  onSubmit: (data: UserData) => void
  onCancel?: () => void
  onForget?: () => void
}) {
  const [form, setForm] = useState<UserData>(initial ?? EMPTY)
  const [error, setError] = useState<string | null>(null)

  const update = (patch: Partial<UserData>) => {
    setForm((prev) => ({ ...prev, ...patch }))
    setError(null)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const data = { ...form, name: form.name.trim() }
    const problem = validateUserData(data)
    setError(problem)
    if (problem) document.getElementById("birth-date")?.focus()
    else onSubmit(data)
  }

  return (
    <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-2 lg:gap-16">
      <div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">How much life have you lived?</h1>
        <p className="mt-5 max-w-md text-lg text-muted">
          Enter your birth date to see your heartbeats, your trips around the Sun, and every week of your life on one page.
        </p>
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div>
          <label htmlFor="birth-date" className="font-medium">Date of birth</label>
          <input
            id="birth-date"
            type="date"
            autoComplete="bday"
            className={FIELD}
            value={form.birthDate}
            onChange={(e) => update({ birthDate: e.target.value })}
            aria-invalid={error !== null}
            aria-describedby="form-error"
          />
          <p id="form-error" role="alert" className="mt-2 text-sm text-pink empty:hidden">{error}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="birth-time" className="font-medium">
              Time of birth <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="birth-time"
              type="time"
              className={FIELD}
              value={form.birthTime}
              onChange={(e) => update({ birthTime: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="name" className="font-medium">
              Name <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="name"
              type="text"
              autoComplete="given-name"
              maxLength={40}
              className={FIELD}
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between">
            <label htmlFor="sleep" className="font-medium">Average sleep per night</label>
            <span className="tabular-nums text-muted">{form.sleepHours} hours</span>
          </div>
          <input
            id="sleep"
            type="range"
            min={3}
            max={14}
            step={0.5}
            className="mt-3 w-full"
            value={form.sleepHours}
            aria-valuetext={`${form.sleepHours} hours`}
            onChange={(e) => update({ sleepHours: Number(e.target.value) })}
          />
        </div>

        <div className="space-y-3">
          <Button type="submit" className="w-full">{initial ? "Update my numbers" : "Show my numbers"}</Button>
          {onCancel && <Button variant="secondary" className="w-full" onClick={onCancel}>Cancel</Button>}
        </div>

        <p className="text-sm text-muted">
          Your details are saved only in this browser.{" "}
          {onForget && (
            <button type="button" onClick={onForget} className="underline underline-offset-2 hover:text-ink">
              Delete my saved details
            </button>
          )}
        </p>
      </form>
    </main>
  )
}
