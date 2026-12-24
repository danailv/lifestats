import type { ReactNode } from "react"
import { useReveal } from "../../hooks/useReveal"

export function Section({ id, title, intro, children }: {
  id: string
  title: string
  intro?: string
  children: ReactNode
}) {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}
