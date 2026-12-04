import Link from "next/link"
import { MapPin, Zap } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { REGION_NAMES } from "@/lib/cities"
import { cn } from "@/lib/utils"

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft colour wash behind the headline. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_80%_0%,var(--accent),transparent),radial-gradient(40%_50%_at_0%_100%,var(--marigold-soft),transparent)]"
      />
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-4 py-12 sm:py-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-good-soft px-3 py-1 text-sm font-semibold text-good">
          <Zap className="size-4 fill-current" aria-hidden />
          Creatives who can come today
        </span>
        <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl">
          Book a photographer, chef or DJ in minutes
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Musicians, makeup artists, painters, fashion designers and more for your wedding, party or shoot.
          Book someone for right now, or schedule them for any day.
        </p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/browse?now=1"
            className={cn(buttonVariants({ size: "lg" }), "h-12 w-full gap-2 px-5 text-base sm:w-auto")}
          >
            <Zap className="size-4 fill-current" aria-hidden />
            Find someone now
          </Link>
          <Link
            href="/browse"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 w-full px-5 text-base sm:w-auto")}
          >
            Browse all creatives
          </Link>
        </div>
        <ul className="flex flex-wrap gap-2 text-sm">
          {REGION_NAMES.map((region) => (
            <li key={region}>
              <Link
                href={`/browse?place=${encodeURIComponent(region)}`}
                className="inline-flex min-h-11 items-center gap-1 rounded-full border bg-card px-3 font-medium hover:bg-muted"
              >
                <MapPin className="size-3.5 text-primary" aria-hidden />
                {region}
              </Link>
            </li>
          ))}
          <li className="inline-flex min-h-11 items-center px-1 text-muted-foreground">More cities soon</li>
        </ul>
      </div>
    </section>
  )
}
