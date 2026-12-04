import { formatDate, formatTime } from "@/lib/format"

// The database functions raise short codes; these are what people see.
const BOOKING_ERRORS: Record<string, string> = {
  not_signed_in: "Please log in again.",
  clients_only: "Only client accounts can send booking requests.",
  creative_unavailable: "This creative isn't available on Trial App right now.",
  not_accepting: "This creative has paused new bookings. Try again later or pick someone else.",
  date_required: "Pick a date and start time.",
  bad_date: "Pick a date between today and one year from now.",
  bad_urgency: "Choose when you need them.",
  package_not_found: "That package has changed. Please reload and pick again.",
  duplicate_request: "You already have a request waiting with this creative.",
  too_many_pending: "You have 10 requests waiting for replies. Cancel one before sending another.",
  booking_not_found: "We couldn't find that booking.",
  not_pending: "This request has already been answered.",
  date_passed: "The date for this booking has passed, so it can't be accepted.",
  cannot_cancel: "This booking can no longer be cancelled.",
  not_allowed: "You can't make that change to this booking.",
  too_early: "You can review a booking once its date has come.",
  bad_rating: "Pick a star rating.",
}

export function bookingErrorMessage(error: { message?: string } | null, fallback: string): string {
  return (error?.message && BOOKING_ERRORS[error.message]) || fallback
}

type When = { urgency: string; event_date: string; start_time: string | null }

// "As soon as possible" or "Sat, 14 Dec 2026 · 6:30 pm".
export function formatWhen(b: When): string {
  if (b.urgency === "asap") return `As soon as possible (${formatDate(b.event_date, { year: undefined })})`
  const date = formatDate(b.event_date, { weekday: "short" })
  return b.start_time ? `${date} · ${formatTime(b.start_time)}` : date
}

// An urgent request nobody answered within 3 hours is shown as expired, so
// the client knows to look elsewhere instead of waiting.
export const ASAP_EXPIRY_HOURS = 3

export function isExpired(b: { status: string; urgency: string; created_at: string; event_date: string }, today: string): boolean {
  if (b.status !== "pending") return false
  if (b.event_date < today) return true
  return b.urgency === "asap" && Date.now() - new Date(b.created_at).getTime() > ASAP_EXPIRY_HOURS * 3600_000
}

// Active: waiting for a reply, or confirmed and still to come.
export function isActive(
  b: { status: string; urgency: string; created_at: string; event_date: string },
  today: string,
): boolean {
  if (b.status === "pending") return !isExpired(b, today)
  return b.status === "accepted" && b.event_date >= today
}

export function asapPrice(price: number, surchargePct: number): number {
  // Same rounding as request_booking in the database.
  return price + Math.ceil((price * surchargePct) / 100)
}
