import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { requireProfile } from "@/lib/auth"
import { isCity } from "@/lib/cities"
import { getCreativeBySlug } from "@/lib/creatives"
import { todayIST } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { BackLink } from "@/components/profile/back-link"
import { UserAvatar } from "@/components/profile/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BookingForm } from "./booking-form"

export const metadata: Metadata = { title: "Request a booking", robots: { index: false } }

type Params = Promise<{ slug: string }>
type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function BookPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { slug } = await params
  const { user, profile } = await requireProfile(`/c/${slug}/book`)

  const creative = await getCreativeBySlug(slug)
  if (!creative || !creative.published) notFound()
  if (!creative.accepting_bookings || creative.user_id === user.id) redirect(`/c/${slug}`)

  const firstName = creative.profiles.full_name.split(" ")[0]

  if (profile.role !== "client") {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold">Bookings are for client accounts</h1>
        <p className="text-muted-foreground">
          You&apos;re signed in as a creative. To hire {firstName}, sign up with a separate client account.
        </p>
        <Link href={`/c/${slug}`} className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
          Back to {firstName}&apos;s page
        </Link>
      </div>
    )
  }

  // Already waiting on this creative: show that request instead of a second form.
  const supabase = await createClient()
  const [{ data: open }, { data: contact }] = await Promise.all([
    supabase
      .from("bookings")
      .select("id")
      .eq("client_id", user.id)
      .eq("creative_id", creative.user_id)
      .eq("status", "pending")
      .maybeSingle(),
    supabase.from("contact_details").select("locality").eq("user_id", user.id).maybeSingle(),
  ])
  if (open) redirect(`/dashboard/bookings/${open.id}`)

  const wanted = (await searchParams).package
  const packageId =
    wanted === "custom"
      ? ""
      : (creative.packages.find((p) => p.id === wanted)?.id ?? creative.packages[0]?.id ?? "")

  const today = todayIST()
  const max = new Date(`${today}T00:00:00Z`)
  max.setUTCFullYear(max.getUTCFullYear() + 1)

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-6">
      <BackLink href={`/c/${slug}`}>{firstName}&apos;s page</BackLink>
      <div className="mb-6 flex items-center gap-3">
        <UserAvatar name={creative.profiles.full_name} path={creative.profiles.avatar_path} className="size-12" fallbackClassName="text-sm" />
        <div>
          <h1 className="text-xl font-semibold">Book {creative.profiles.full_name}</h1>
          <p className="text-sm text-muted-foreground">
            {firstName} will accept or decline. You&apos;ll see each other&apos;s number once accepted.
          </p>
        </div>
      </div>
      <BookingForm
        creativeId={creative.user_id}
        firstName={firstName}
        packages={creative.packages}
        surchargePct={creative.asap_surcharge_pct}
        availableNow={creative.availableNow}
        today={today}
        maxDate={max.toISOString().slice(0, 10)}
        initial={{
          packageId,
          city: isCity(profile.city) ? profile.city : isCity(creative.profiles.city) ? creative.profiles.city : "",
          venue: contact?.locality ?? "",
        }}
      />
    </div>
  )
}
