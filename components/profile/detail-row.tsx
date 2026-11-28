import type { LucideIcon } from "lucide-react"

// One labelled line in a details card. Pass `empty` to show a muted
// placeholder (and optional action) instead of a value.
export function DetailRow({
  icon: Icon,
  label,
  children,
  empty,
}: {
  icon: LucideIcon
  label: string
  children?: React.ReactNode
  empty?: React.ReactNode
}) {
  return (
    <div className="flex gap-3 py-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="break-words">
          {children ?? <span className="text-muted-foreground">{empty ?? "Not added"}</span>}
        </div>
      </div>
    </div>
  )
}
