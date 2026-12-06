import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AtSign, CalendarCheck, EyeOff, MapPin, PauseCircle, PlayCircle } from "lucide-react"
import { getProfile } from "@/lib/auth"
import { getCreativeBySlug } from "@/lib/creatives"
import { formatDate, formatINR } from "@/lib/format"
import { CATEGORY_LABELS, label } from "@/lib/labels"
import { portfolioUrl, portfolioVideoUrl } from "@/lib/storage"
import { createClient } from "@/lib/supabase/server"
import { videoEmbedUrl } from "@/lib/video"
import { Rating, Stars } from "@/components/creatives/rating"
import { AvailableNowBadge, FeaturedBadge } from "@/components/creatives/status-badges"
import { UserAvatar } from "@/components/profile/user-avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Gallery } from "./gallery"
import { SaveButton } from "./save-button"
import { ShareButton } from "./share-button"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const creative = await getCreativeBySlug((await params).slug)
  if (!creative) return { title: "Creative not found" }
  const name = creative.profiles.full_name
  const what = creative.categories.map((c) => label(CATEGORY_LABELS, c)).join(", ")
  const description = creative.bio ?? `${name}, ${what} in ${creative.profiles.city}. Book on Trial App.`
  const cover = creative.photos[0]
  return {
    title: `${name} · ${what}`,
    description,
    // Unpublished profiles are only visible to their owner; keep them out of search.
    robots: creative.published ? undefined : { index: false },
    openGraph: {
      title: `${name} · ${what}`,
      description,
      images: cover ? [portfolioUrl(cover.path)] : undefined,
    },
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default async function CreativePage({ params }: { params: Params }) {
  const { slug } = await params
  const creative = await getCreativeBySlug(slug)
  if (!creative) notFound()

  const viewer = await getProfile()
  const isOwner = viewer?.id === creative.user_id
  const name = creative.profiles.full_name

  // What the viewer has to do with this creative already.
  let saved = false
  let openBookingId: string | null = null
  if (viewer && !isOwner) {
    const supabase = await createClient()
    const [savedRow, booking] = await Promise.all([
      supabase
        .from("saved_creatives")
        .select("creative_id")
        .eq("user_id", viewer.id)
        .eq("creative_id", creative.user_id)
        .maybeSingle(),
      supabase
        .from("bookings")
        .select("id")
        .eq("client_id", viewer.id)
        .eq("creative_id", creative.user_id)
        .eq("status", "pending")
        .maybeSingle(),
    ])
    saved = Boolean(savedRow.data)
    openBookingId = booking.data?.id ?? null
  }

  const cover = creative.photos[0]
  const place = [creative.area, creative.profiles.city].filter(Boolean).join(", ")
  const canBook = creative.published && creative.accepting_bookings && !isOwner && viewer?.role !== "creative"

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
      {isOwner && (
        <div className="flex items-center gap-2 bg-accent px-4 py-3 text-sm text-accent-foreground">
          {creative.published ? (
            <>This is how clients see your page.</>
          ) : (
            <>
              <EyeOff className="size-4 shrink-0" aria-hidden />
              Only you can see this page. Publish it from{" "}
              <Link href="/dashboard/settings" className="font-semibold underline underline-offset-4">
                Settings
              </Link>
              .
            </>
          )}
        </div>
      )}

      <div className="relative aspect-[16/9] w-full bg-muted sm:rounded-b-2xl sm:overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- webp from Supabase
          <img src={portfolioUrl(cover.path)} alt="" className="size-full object-cover" />
        ) : (
          <div className="size-full bg-gradient-to-br from-primary/30 via-accent to-marigold-soft" />
        )}
      </div>

      <div className="flex flex-col gap-8 px-4 pb-8">
        <header className="-mt-10 flex flex-col gap-3">
          <UserAvatar
            name={name}
            path={creative.profiles.avatar_path}
            className="size-20 border-4 border-background"
          />
          <div className="flex flex-wrap gap-1.5">
            {creative.featured && <FeaturedBadge />}
            {creative.availableNow && <AvailableNowBadge />}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{name}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {creative.categories.map((c) => (
                <Badge key={c} variant="secondary">
                  {label(CATEGORY_LABELS, c)}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <Rating rating={creative.rating} />
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" aria-hidden />
              {place}
            </span>
            {creative.instagram && (
              <a
                href={`https://instagram.com/${creative.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                <AtSign className="size-4" aria-hidden />
                {creative.instagram}
              </a>
            )}
          </div>
          <div className="flex gap-2">
            {!isOwner && <SaveButton creativeId={creative.user_id} slug={slug} initial={saved} />}
            <ShareButton title={`${name} on Trial App`} />
            {isOwner && (
              <Link
                href="/dashboard/profile/creative"
                className={cn(buttonVariants({ variant: "outline" }), "h-11 flex-1")}
              >
                Edit page
              </Link>
            )}
          </div>
        </header>

        {creative.bio && (
          <Section title="About">
            <p className="whitespace-pre-line text-muted-foreground">{creative.bio}</p>
          </Section>
        )}

        <Section title="Packages">
          {creative.asap_surcharge_pct > 0 && (
            <p className="text-sm text-muted-foreground">
              Urgent (&ldquo;as soon as possible&rdquo;) bookings cost {creative.asap_surcharge_pct}% extra.
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {creative.packages.map((pkg) => (
              <li key={pkg.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold">{pkg.name}</h3>
                  <span className="shrink-0 text-lg font-bold">{formatINR(pkg.price)}</span>
                </div>
                {pkg.description && (
                  <p className="text-sm whitespace-pre-line text-muted-foreground">{pkg.description}</p>
                )}
                {canBook && !openBookingId && (
                  <Link
                    href={`/c/${slug}/book?package=${pkg.id}`}
                    className={cn(buttonVariants({ variant: "outline" }), "mt-1 h-11")}
                  >
                    Book this package
                  </Link>
                )}
              </li>
            ))}
            <li className="rounded-xl border border-dashed p-4 text-sm">
              <p className="font-semibold">Need something different?</p>
              <p className="mt-1 text-muted-foreground">
                Ask for a custom package: describe what you need and your budget.
              </p>
              {canBook && !openBookingId && (
                <Link
                  href={`/c/${slug}/book?package=custom`}
                  className={cn(buttonVariants({ variant: "ghost" }), "mt-2 h-11 px-0 text-primary")}
                >
                  Request a custom package
                </Link>
              )}
            </li>
          </ul>
        </Section>

        {creative.photos.length > 0 && (
          <Section title="Portfolio">
            <Gallery photos={creative.photos} name={name} />
          </Section>
        )}

        {creative.videos.length > 0 && (
          <Section title="Videos">
            <ul className="flex flex-col gap-3">
              {creative.videos.map((video) => {
                if (video.source === "upload" && video.path) {
                  return (
                    <li key={video.id}>
                      <video
                        src={portfolioVideoUrl(video.path)}
                        controls
                        playsInline
                        preload="metadata"
                        className="aspect-video w-full rounded-xl bg-black"
                      />
                    </li>
                  )
                }
                const embed = video.url ? videoEmbedUrl(video.url) : null
                return (
                  <li key={video.id}>
                    {embed ? (
                      <iframe
                        src={embed}
                        title={`${name} video`}
                        loading="lazy"
                        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        className="aspect-video w-full rounded-xl border-0 bg-black"
                      />
                    ) : (
                      <a
                        href={video.url ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-11 items-center gap-3 rounded-xl border bg-card p-4 font-medium hover:bg-muted"
                      >
                        <PlayCircle className="size-6 text-primary" aria-hidden />
                        Watch on Instagram
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </Section>
        )}

        <Section title={creative.rating ? `Reviews (${creative.rating.count})` : "Reviews"}>
          {creative.reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Reviews come from clients after a confirmed booking.
            </p>
          ) : (
            <ul className="flex flex-col divide-y rounded-xl border bg-card">
              {creative.reviews.map((review) => (
                <li key={review.booking_id} className="flex flex-col gap-1.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{review.reviewer_name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.created_at, { day: undefined })}
                    </span>
                  </div>
                  <Stars value={review.rating} />
                  {review.comment && <p className="text-sm whitespace-pre-line">{review.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* Sticks above the tab bar on phones so booking is always one tap away. */}
        {!isOwner && viewer?.role !== "creative" && (
          <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 md:bottom-4">
            {!creative.accepting_bookings ? (
              <p className="flex items-center justify-center gap-2 rounded-xl border bg-card p-3 text-sm text-muted-foreground shadow-lg">
                <PauseCircle className="size-4" aria-hidden />
                {name.split(" ")[0]} isn&apos;t taking new bookings right now
              </p>
            ) : openBookingId ? (
              <Link
                href={`/dashboard/bookings/${openBookingId}`}
                className={cn(buttonVariants({ variant: "secondary" }), "h-12 w-full gap-2 text-base shadow-lg")}
              >
                <CalendarCheck className="size-5" aria-hidden />
                You have a request waiting · View
              </Link>
            ) : (
              <Link
                href={`/c/${slug}/book`}
                className={cn(buttonVariants({ variant: "default" }), "h-12 w-full text-base shadow-lg")}
              >
                Request a booking
                {creative.availableNow && " · can come now"}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
