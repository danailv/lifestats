import { useEffect, useLayoutEffect, useRef } from "react"
import { countUpText } from "../../lib/countUp"
import { prefersReducedMotion } from "../../lib/motion"

const DURATION_MS = 1200

/** Counts up to a formatted value the first time it is seen, then shows it as is. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  // The value can change while counting, as the live seconds do.
  const latest = useRef(value)
  useLayoutEffect(() => {
    latest.current = value
  }, [value])

  useEffect(() => {
    const element = ref.current
    if (!element || prefersReducedMotion()) return
    let frame = 0
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      const start = performance.now()
      const tick = (time: number) => {
        const progress = Math.min(1, Math.max(0, time - start) / DURATION_MS)
        element.textContent = countUpText(latest.current, 1 - (1 - progress) ** 3)
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      tick(start)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      element.textContent = latest.current
    }
  }, [])

  return <span ref={ref}>{value}</span>
}
