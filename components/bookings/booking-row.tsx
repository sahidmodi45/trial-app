import Link from "next/link"
import { ChevronRight, Zap } from "lucide-react"
import type { BookingWithPerson } from "@/lib/booking-queries"
import { formatWhen, isExpired } from "@/lib/bookings"
import { formatAgo } from "@/lib/format"
import { UserAvatar } from "@/components/profile/user-avatar"
import { BookingStatusBadge } from "@/components/bookings/status-badge"
import { cn } from "@/lib/utils"

export function BookingRow({
  booking,
  viewerIsCreative,
  today,
}: {
  booking: BookingWithPerson
  viewerIsCreative: boolean
  today: string
}) {
  const expired = isExpired(booking, today)
  const urgent = booking.urgency === "asap" && booking.status === "pending" && !expired

  return (
    <Link
      href={`/dashboard/bookings/${booking.id}`}
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        urgent && viewerIsCreative && "border-good ring-1 ring-good/40",
      )}
    >
      <UserAvatar
        name={booking.other.full_name}
        path={booking.other.avatar_path}
        className="size-11"
        fallbackClassName="text-sm"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-semibold">{booking.other.full_name}</p>
          <BookingStatusBadge status={booking.status} expired={expired} viewerIsCreative={viewerIsCreative} />
        </div>
        <p className="truncate text-sm text-muted-foreground">
          {booking.package_name ?? "Custom package"} · {booking.venue}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          {urgent && <Zap className="size-3 fill-good text-good" aria-hidden />}
          <span className={cn(urgent && "font-semibold text-good")}>{formatWhen(booking)}</span>
          <span aria-hidden>·</span>
          <span>{formatAgo(booking.created_at)}</span>
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  )
}
