import type { LucideIcon } from "lucide-react"
import { CountUp } from "./CountUp"

export function StatCard({ label, value, note, icon: Icon, iconClass = "text-accent" }: {
  label: string
  value: string
  note?: string
  icon?: LucideIcon
  iconClass?: string
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <p className="flex items-center gap-2 text-sm text-muted">
        {Icon && <Icon className={`size-4 shrink-0 ${iconClass}`} aria-hidden />}
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums"><CountUp value={value} /></p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  )
}
