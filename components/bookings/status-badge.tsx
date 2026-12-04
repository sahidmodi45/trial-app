import { BOOKING_STATUS_LABELS } from "@/lib/labels"
import { cn } from "@/lib/utils"

const STYLES: Record<string, string> = {
  pending: "bg-marigold-soft text-foreground",
  accepted: "bg-good-soft text-good",
  declined: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
}

export function BookingStatusBadge({
  status,
  expired,
  viewerIsCreative,
}: {
  status: string
  expired?: boolean
  viewerIsCreative?: boolean
}) {
  const key = expired ? "expired" : status
  const text = expired
    ? "No reply"
    : status === "pending" && viewerIsCreative
      ? "New request"
      : (BOOKING_STATUS_LABELS[status as keyof typeof BOOKING_STATUS_LABELS] ?? status)
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-semibold", STYLES[key])}>
      {text}
    </span>
  )
}
