import type { Metadata } from "next"
import Link from "next/link"
import { CalendarX2 } from "lucide-react"
import { requireProfile } from "@/lib/auth"
import { getMyBookings } from "@/lib/booking-queries"
import { isActive } from "@/lib/bookings"
import { todayIST } from "@/lib/format"
import { AutoRefresh } from "@/components/auto-refresh"
import { BookingRow } from "@/components/bookings/booking-row"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Bookings" }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const { user, profile } = await requireProfile("/dashboard/bookings")
  const isCreative = profile.role === "creative"
  const tab = (await searchParams).tab === "past" ? "past" : "active"
  const today = todayIST()

  const all = await getMyBookings(user.id)
  const active = all.filter((b) => isActive(b, today))
  const past = all.filter((b) => !isActive(b, today))
  const shown = tab === "active" ? active : past

  // Creatives see new requests first; within each group, urgent ones lead.
  if (tab === "active") {
    shown.sort(
      (a, b) =>
        Number(b.status === "pending") - Number(a.status === "pending") ||
        Number(b.urgency === "asap") - Number(a.urgency === "asap") ||
        a.event_date.localeCompare(b.event_date),
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
      <AutoRefresh />
      <h1 className="text-2xl font-bold">{isCreative ? "Booking requests" : "Your bookings"}</h1>

      <nav className="grid grid-cols-2 rounded-xl bg-muted p-1" aria-label="Booking lists">
        {(
          [
            ["active", `Active (${active.length})`],
            ["past", `Past (${past.length})`],
          ] as const
        ).map(([value, text]) => (
          <Link
            key={value}
            href={value === "active" ? "/dashboard/bookings" : "/dashboard/bookings?tab=past"}
            aria-current={tab === value ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-center rounded-lg text-sm font-medium",
              tab === value ? "bg-card shadow-sm" : "text-muted-foreground",
            )}
          >
            {text}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
          <CalendarX2 className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">
            {tab === "active"
              ? isCreative
                ? "No requests right now"
                : "No active bookings"
              : "Nothing here yet"}
          </p>
          <p className="max-w-xs text-sm text-muted-foreground">
            {isCreative
              ? "Turn on “Available now” on your dashboard to get urgent requests."
              : "Find a creative and send a request. It takes a minute."}
          </p>
          {isCreative ? (
            <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
              Go to dashboard
            </Link>
          ) : (
            <Link href="/browse" className={cn(buttonVariants(), "h-11")}>
              Browse creatives
            </Link>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {shown.map((b) => (
            <li key={b.id}>
              <BookingRow booking={b} viewerIsCreative={isCreative} today={today} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
