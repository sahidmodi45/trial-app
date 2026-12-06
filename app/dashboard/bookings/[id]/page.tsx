import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  StickyNote,
} from "lucide-react"
import { z } from "zod"
import { requireProfile } from "@/lib/auth"
import { getBooking } from "@/lib/booking-queries"
import { ASAP_EXPIRY_HOURS, formatWhen, isExpired } from "@/lib/bookings"
import { formatAgo, formatINR, formatPhone, todayIST, whatsappLink } from "@/lib/format"
import { BEST_TIME_LABELS, PREFERRED_CONTACT_LABELS, label } from "@/lib/labels"
import { createClient } from "@/lib/supabase/server"
import { BookingStatusBadge } from "@/components/bookings/status-badge"
import { BackLink } from "@/components/profile/back-link"
import { DetailRow } from "@/components/profile/detail-row"
import { UserAvatar } from "@/components/profile/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { BookingActions } from "./booking-actions"
import { ReviewForm } from "./review-form"

export const metadata: Metadata = { title: "Booking" }

type Params = Promise<{ id: string }>
type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function BookingPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { id } = await params
  const { user, profile } = await requireProfile(`/dashboard/bookings/${id}`)
  if (!z.uuid().safeParse(id).success) notFound()

  const booking = await getBooking(id, user.id)
  if (!booking) notFound()

  const sent = (await searchParams).sent === "1"
  const isCreative = booking.creative_id === user.id
  const other = booking.other
  const otherFirst = other.full_name.split(" ")[0]
  const today = todayIST()
  const expired = isExpired(booking, today)
  const accepted = booking.status === "accepted"
  const eventDone = accepted && booking.event_date <= today

  // RLS returns these only once the booking is accepted.
  const supabase = await createClient()
  const [contact, prefs, review] = await Promise.all([
    accepted
      ? supabase
          .from("contact_details")
          .select("phone, address_line, locality, pincode")
          .eq("user_id", other.id)
          .maybeSingle()
      : null,
    accepted
      ? supabase.from("user_settings").select("preferred_contact, best_time").eq("user_id", other.id).maybeSingle()
      : null,
    accepted
      ? supabase.from("reviews").select("rating, comment").eq("booking_id", booking.id).maybeSingle()
      : null,
  ])
  const phone = contact?.data?.phone
  const address = [contact?.data?.address_line, contact?.data?.locality, contact?.data?.pincode]
    .filter(Boolean)
    .join(", ")
  const waText = isCreative
    ? `Hi ${otherFirst}, this is ${profile.full_name} from Trial App about your booking for ${formatWhen(booking)}.`
    : `Hi ${otherFirst}, this is ${profile.full_name} from Trial App. Thanks for accepting my booking for ${formatWhen(booking)}!`

  const price = booking.quoted_price ?? booking.package_price

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-6">
      <BackLink href="/dashboard/bookings">Bookings</BackLink>

      {sent && booking.status === "pending" && (
        <div className="flex gap-3 rounded-xl bg-good-soft p-4 text-sm">
          <CheckCircle2 className="size-5 shrink-0 text-good" aria-hidden />
          <div>
            <p className="font-semibold">Request sent to {otherFirst}</p>
            <p className="text-muted-foreground">
              We&apos;ll show their reply here.
              {booking.urgency === "asap" && ` Urgent requests usually get a reply within ${ASAP_EXPIRY_HOURS} hours.`}
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardContent className="flex items-center gap-3">
          <UserAvatar name={other.full_name} path={other.avatar_path} className="size-14" fallbackClassName="text-base" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{isCreative ? "Request from" : "Booking with"}</p>
            {other.slug && !isCreative ? (
              <Link href={`/c/${other.slug}`} className="block truncate text-lg font-semibold hover:underline">
                {other.full_name}
              </Link>
            ) : (
              <p className="truncate text-lg font-semibold">{other.full_name}</p>
            )}
          </div>
          <BookingStatusBadge status={booking.status} expired={expired} viewerIsCreative={isCreative} />
        </CardContent>
      </Card>

      {expired && (
        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          {isCreative
            ? "This request is past its time. Accept it only if you can still make it."
            : `${otherFirst} hasn't replied yet. You can wait, or cancel and book someone else.`}
        </p>
      )}

      {accepted && (
        <Card className="border-good/50">
          <CardHeader>
            <CardTitle>Contact {otherFirst}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {phone ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={whatsappLink(phone, waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants(), "h-12 gap-2 bg-[#25D366] text-white hover:bg-[#1ebe5a]")}
                  >
                    <MessageCircle className="size-5" aria-hidden />
                    WhatsApp
                  </a>
                  <a href={`tel:${phone}`} className={cn(buttonVariants({ variant: "outline" }), "h-12 gap-2")}>
                    <Phone className="size-5" aria-hidden />
                    Call
                  </a>
                </div>
                <div className="divide-y">
                  <DetailRow icon={Phone} label="Phone">
                    {formatPhone(phone)}
                  </DetailRow>
                  {address && (
                    <DetailRow icon={MapPin} label="Address">
                      {address}
                    </DetailRow>
                  )}
                  {prefs?.data && (
                    <>
                      <DetailRow icon={MessageCircle} label="Prefers">
                        {label(PREFERRED_CONTACT_LABELS, prefs.data.preferred_contact)}
                      </DetailRow>
                      <DetailRow icon={Clock} label="Best time to reach">
                        {label(BEST_TIME_LABELS, prefs.data.best_time)}
                      </DetailRow>
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{otherFirst} hasn&apos;t added a phone number yet.</p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          <DetailRow icon={Package} label="Package">
            {booking.package_name ?? "Custom package"}
          </DetailRow>
          {price !== null ? (
            <DetailRow icon={IndianRupee} label="Price">
              {formatINR(price)}
              {booking.quoted_price !== null &&
                booking.package_price !== null &&
                booking.quoted_price > booking.package_price && (
                  <span className="block text-xs text-muted-foreground">
                    Includes urgent fee of {formatINR(booking.quoted_price - booking.package_price)}
                  </span>
                )}
            </DetailRow>
          ) : (
            <DetailRow icon={IndianRupee} label="Client's budget" empty="Not given">
              {booking.budget !== null ? formatINR(booking.budget) : undefined}
            </DetailRow>
          )}
          <DetailRow icon={CalendarDays} label="When">
            {formatWhen(booking)}
          </DetailRow>
          <DetailRow icon={MapPin} label="Where">
            {booking.venue}, {booking.city}
          </DetailRow>
          {booking.details && (
            <DetailRow icon={StickyNote} label="Notes">
              <span className="whitespace-pre-line">{booking.details}</span>
            </DetailRow>
          )}
          <DetailRow icon={Clock} label="Requested">
            {formatAgo(booking.created_at)}
          </DetailRow>
        </CardContent>
      </Card>

      {booking.status_note && (booking.status === "declined" || booking.status === "cancelled") && (
        <div className="rounded-xl border bg-card p-4 text-sm">
          <p className="text-xs text-muted-foreground">
            {booking.status === "declined" ? `${isCreative ? "Your" : `${otherFirst}'s`} note` : "Cancellation note"}
          </p>
          <p className="mt-1 whitespace-pre-line">{booking.status_note}</p>
        </div>
      )}

      <BookingActions
        bookingId={booking.id}
        canRespond={isCreative && booking.status === "pending" && booking.event_date >= today}
        canCancel={!isCreative && (booking.status === "pending" || (accepted && !eventDone))}
        otherFirstName={otherFirst}
      />

      {!isCreative && eventDone && (
        <Card>
          <CardHeader>
            <CardTitle>{review?.data ? "Your review" : `How was ${otherFirst}?`}</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewForm
              bookingId={booking.id}
              initial={review?.data ? { rating: review.data.rating, comment: review.data.comment ?? "" } : null}
            />
          </CardContent>
        </Card>
      )}

      {isCreative && review?.data && (
        <p className="rounded-xl border bg-card p-4 text-sm">
          {otherFirst} rated this booking {review.data.rating}/5
          {review.data.comment && <>: &ldquo;{review.data.comment}&rdquo;</>}
        </p>
      )}

      {!isCreative && (booking.status === "declined" || booking.status === "cancelled" || expired) && (
        <Link href="/browse" className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
          Find another creative
        </Link>
      )}
    </div>
  )
}
