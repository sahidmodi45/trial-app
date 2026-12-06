import type { Metadata } from "next"
import Link from "next/link"
import { CalendarCheck, Check, ChevronRight, Circle, Eye, Heart, ImagePlus, Inbox, Search, Star } from "lucide-react"
import { requireProfile } from "@/lib/auth"
import { getMyBookings } from "@/lib/booking-queries"
import { isActive } from "@/lib/bookings"
import { regionOf } from "@/lib/cities"
import { getCreativeCards, isAvailableNow } from "@/lib/creatives"
import { todayIST } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { AutoRefresh } from "@/components/auto-refresh"
import { BookingRow } from "@/components/bookings/booking-row"
import { CreativeCard } from "@/components/creatives/creative-card"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AvailableNow } from "./available-now"

export const metadata: Metadata = { title: "Dashboard" }

function Stat({ icon: Icon, value, label }: { icon: typeof Inbox; value: string | number; label: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-card p-3">
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function SectionHeader({ title, href, linkText }: { title: string; href?: string; linkText?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">{title}</h2>
      {href && (
        <Link href={href} className="inline-flex min-h-11 items-center gap-0.5 text-sm font-medium text-primary">
          {linkText}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  )
}

export default async function DashboardPage() {
  const { user, profile } = await requireProfile("/dashboard")
  const firstName = profile.full_name.split(" ")[0]

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-6">
      <AutoRefresh />
      <h1 className="text-2xl font-bold">Hi {firstName} 👋</h1>
      {profile.role === "creative" ? (
        <CreativeDashboard userId={user.id} hasAvatar={Boolean(profile.avatar_path)} />
      ) : (
        <ClientDashboard userId={user.id} city={profile.city} />
      )}
    </div>
  )
}

async function CreativeDashboard({ userId, hasAvatar }: { userId: string; hasAvatar: boolean }) {
  const supabase = await createClient()
  const today = todayIST()
  const [creative, categories, packages, photos, rating, bookings] = await Promise.all([
    supabase
      .from("creative_profiles")
      .select("slug, published, accepting_bookings, available_until")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("creative_categories").select("category", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("creative_packages").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("portfolio_photos").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("creative_ratings").select("average, count").eq("creative_id", userId).maybeSingle(),
    getMyBookings(userId, 50),
  ])
  if (creative.error) throw creative.error

  const cp = creative.data
  const steps = [
    { done: Boolean(cp), text: "Create your creative profile", href: "/dashboard/profile/creative" },
    { done: Boolean(categories.count), text: "Pick what you do", href: "/dashboard/profile/creative" },
    { done: Boolean(packages.count), text: "Add a package with a price", href: "/dashboard/profile/creative" },
    { done: (photos.count ?? 0) >= 3, text: "Upload at least 3 portfolio photos", href: "/dashboard/portfolio" },
    { done: hasAvatar, text: "Add a profile photo", href: "/dashboard/profile/edit" },
    { done: Boolean(cp?.published), text: "Publish your profile", href: "/dashboard/settings" },
  ]
  const remaining = steps.filter((s) => !s.done).length

  const requests = bookings.filter((b) => b.status === "pending" && isActive(b, today))
  const upcoming = bookings
    .filter((b) => b.status === "accepted" && b.event_date >= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
  requests.sort((a, b) => Number(b.urgency === "asap") - Number(a.urgency === "asap"))

  return (
    <>
      {remaining > 0 && (
        <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
          <div>
            <h2 className="font-semibold">Get ready for bookings</h2>
            <p className="text-sm text-muted-foreground">
              {steps.length - remaining} of {steps.length} done
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${((steps.length - remaining) / steps.length) * 100}%` }}
              />
            </div>
          </div>
          <ul className="flex flex-col">
            {steps.map((step) => (
              <li key={step.text}>
                <Link
                  href={step.href}
                  className={cn(
                    "flex min-h-11 items-center gap-3 text-sm",
                    step.done ? "text-muted-foreground line-through" : "font-medium",
                  )}
                >
                  {step.done ? (
                    <Check className="size-5 text-good" aria-hidden />
                  ) : (
                    <Circle className="size-5 text-muted-foreground" aria-hidden />
                  )}
                  <span className="flex-1">{step.text}</span>
                  {!step.done && <ChevronRight className="size-4 text-muted-foreground" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cp && (
        <AvailableNow
          initialUntil={isAvailableNow(cp.available_until) ? cp.available_until : null}
          disabled={!cp.published}
        />
      )}

      <div className="grid grid-cols-3 gap-2">
        <Stat icon={Inbox} value={requests.length} label="New requests" />
        <Stat icon={CalendarCheck} value={upcoming.length} label="Upcoming" />
        <Stat
          icon={Star}
          value={rating.data?.average != null ? rating.data.average.toFixed(1) : "–"}
          label={rating.data?.count ? `${rating.data.count} reviews` : "No reviews yet"}
        />
      </div>

      <section className="flex flex-col gap-2">
        <SectionHeader title="New requests" href="/dashboard/bookings" linkText="All bookings" />
        {requests.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No new requests. They&apos;ll appear here, urgent ones first.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {requests.slice(0, 5).map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} viewerIsCreative today={today} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {upcoming.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionHeader title="Upcoming" />
          <ul className="flex flex-col gap-2">
            {upcoming.slice(0, 5).map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} viewerIsCreative today={today} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Link href="/dashboard/portfolio" className={cn(buttonVariants({ variant: "outline" }), "h-12 gap-2")}>
          <ImagePlus className="size-4" aria-hidden />
          Portfolio
        </Link>
        {cp ? (
          <Link href={`/c/${cp.slug}`} className={cn(buttonVariants({ variant: "outline" }), "h-12 gap-2")}>
            <Eye className="size-4" aria-hidden />
            View my page
          </Link>
        ) : (
          <Link href="/dashboard/profile/creative" className={cn(buttonVariants(), "h-12")}>
            Set up profile
          </Link>
        )}
      </div>
    </>
  )
}

async function ClientDashboard({ userId, city }: { userId: string; city: string }) {
  const today = todayIST()
  const region = regionOf(city)
  const [bookings, nearby] = await Promise.all([
    getMyBookings(userId, 50),
    getCreativeCards({ place: region ?? undefined, availableNow: true, limit: 4 }),
  ])
  const active = bookings.filter((b) => isActive(b, today))

  return (
    <>
      <Link
        href="/browse"
        className="flex min-h-12 items-center gap-3 rounded-xl border bg-card px-4 text-muted-foreground shadow-sm hover:bg-muted"
      >
        <Search className="size-5" aria-hidden />
        Find a photographer, chef, DJ...
      </Link>

      <section className="flex flex-col gap-2">
        <SectionHeader title="Your bookings" href="/dashboard/bookings" linkText="See all" />
        {active.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No active bookings. Browse creatives and send a request; you&apos;ll see replies here.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {active.slice(0, 5).map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} viewerIsCreative={false} today={today} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {nearby.length > 0 && (
        <section className="flex flex-col gap-2">
          <SectionHeader
            title={`Available now${region ? ` in ${region}` : ""}`}
            href={`/browse?now=1${region ? `&place=${encodeURIComponent(region)}` : ""}`}
            linkText="More"
          />
          <ul className="grid gap-3 sm:grid-cols-2">
            {nearby.map((c) => (
              <li key={c.userId} className="flex">
                <CreativeCard creative={c} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/dashboard/saved" className={cn(buttonVariants({ variant: "outline" }), "h-12 gap-2")}>
        <Heart className="size-4" aria-hidden />
        Saved creatives
      </Link>
    </>
  )
}
