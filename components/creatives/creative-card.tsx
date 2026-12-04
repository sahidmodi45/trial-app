import Link from "next/link"
import { MapPin } from "lucide-react"
import type { CreativeCard as Card } from "@/lib/creatives"
import { formatINR } from "@/lib/format"
import { CATEGORY_LABELS, label } from "@/lib/labels"
import { portfolioUrl } from "@/lib/storage"
import { UserAvatar } from "@/components/profile/user-avatar"
import { CategoryIcon } from "@/components/creatives/category-icon"
import { Rating } from "@/components/creatives/rating"
import { AvailableNowBadge, FeaturedBadge } from "@/components/creatives/status-badges"

export function CreativeCard({ creative }: { creative: Card }) {
  const place = [creative.area, creative.city].filter(Boolean).join(", ")

  return (
    <Link
      href={`/c/${creative.slug}`}
      className="group flex w-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/3] bg-muted">
        {creative.coverPath ? (
          // eslint-disable-next-line @next/next/no-img-element -- images are unoptimized webp from Supabase
          <img
            src={portfolioUrl(creative.coverPath)}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent to-muted">
            <CategoryIcon category={creative.categories[0] ?? ""} className="size-10 text-primary/60" />
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {creative.featured && <FeaturedBadge />}
          {creative.availableNow && <AvailableNowBadge />}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <UserAvatar name={creative.name} path={creative.avatarPath} className="size-9" fallbackClassName="text-xs" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{creative.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {creative.categories.map((c) => label(CATEGORY_LABELS, c)).join(" · ")}
            </p>
          </div>
          <Rating rating={creative.rating} />
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 text-sm">
          <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{place}</span>
          </span>
          {creative.fromPrice !== null && (
            <span className="shrink-0">
              <span className="text-xs text-muted-foreground">From </span>
              <span className="font-semibold">{formatINR(creative.fromPrice)}</span>
            </span>
          )}
        </div>
        {!creative.acceptingBookings && (
          <p className="text-xs text-muted-foreground">Not taking new bookings right now</p>
        )}
      </div>
    </Link>
  )
}
