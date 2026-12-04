import type { Metadata } from "next"
import Link from "next/link"
import { SearchX } from "lucide-react"
import { getUser } from "@/lib/auth"
import { isCity, isRegion } from "@/lib/cities"
import { getCreativeCards } from "@/lib/creatives"
import { CATEGORY_LABELS, CATEGORY_PLURALS } from "@/lib/labels"
import { getSettings } from "@/lib/settings"
import { CREATIVE_CATEGORIES, isCategory } from "@/lib/validation"
import { CreativeCard } from "@/components/creatives/creative-card"
import { CategoryIcon } from "@/components/creatives/category-icon"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BrowseFilters } from "./filters"

export const metadata: Metadata = {
  title: "Browse creatives",
  description: "Photographers, musicians, chefs, makeup artists and more in Delhi NCR and Mumbai.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function one(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

export default async function BrowsePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const rawCategory = one(params.category)
  const category = isCategory(rawCategory) ? rawCategory : null
  const q = one(params.q).trim().slice(0, 60)
  const availableNow = one(params.now) === "1"

  // No place in the URL: use the client's saved default city, if any.
  // "all" means they picked All cities on purpose.
  let place = one(params.place)
  if (!place) {
    const user = await getUser()
    if (user) place = (await getSettings(user.id)).default_browse_city ?? ""
  }
  const validPlace = isCity(place) || isRegion(place) ? place : ""

  const creatives = await getCreativeCards({ category, place: validPlace, availableNow, q })

  const heading = `${category ? CATEGORY_PLURALS[category] : "Creatives"}${validPlace ? ` in ${validPlace}` : ""}`

  function chipHref(value: string | null) {
    const next = new URLSearchParams()
    if (value) next.set("category", value)
    if (place) next.set("place", place)
    if (q) next.set("q", q)
    if (availableNow) next.set("now", "1")
    const query = next.toString()
    return query ? `/browse?${query}` : "/browse"
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6">
      <h1 className="text-2xl font-bold">{heading}</h1>

      <BrowseFilters place={place || "all"} />

      <nav aria-label="Categories" className="-mx-4 overflow-x-auto px-4 pb-1">
        <ul className="flex w-max gap-2">
          {[null, ...CREATIVE_CATEGORIES].map((value) => {
            const active = value === category
            return (
              <li key={value ?? "all"}>
                <Link
                  href={chipHref(value)}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                    active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                  )}
                >
                  {value && <CategoryIcon category={value} className="size-4" />}
                  {value ? CATEGORY_LABELS[value] : "All"}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {creatives.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
          <SearchX className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">No creatives match these filters yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Try another city or category, or turn off &ldquo;Available now&rdquo;.
          </p>
          <Link href="/browse?place=all" className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {creatives.length} {creatives.length === 1 ? "creative" : "creatives"}
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creatives.map((creative) => (
              <li key={creative.userId} className="flex">
                <CreativeCard creative={creative} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
