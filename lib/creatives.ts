import { cache } from "react"
import { citiesFor } from "@/lib/cities"
import { createClient } from "@/lib/supabase/server"

export type CreativeCard = {
  userId: string
  slug: string
  name: string
  city: string
  area: string | null
  avatarPath: string | null
  coverPath: string | null
  categories: string[]
  fromPrice: number | null
  rating: { average: number; count: number } | null
  availableNow: boolean
  featured: boolean
  acceptingBookings: boolean
}

export function isAvailableNow(availableUntil: string | null): boolean {
  return Boolean(availableUntil && new Date(availableUntil).getTime() > Date.now())
}

type Filters = {
  category?: string | null
  place?: string | null
  availableNow?: boolean
  q?: string | null
  ids?: string[]
  limit?: number
}

// Cards for browse, the landing page and saved creatives. RLS only returns
// published creatives (plus the viewer's own profile, filtered out below).
export async function getCreativeCards(filters: Filters = {}): Promise<CreativeCard[]> {
  const supabase = await createClient()
  let ids = filters.ids

  if (filters.category) {
    const { data, error } = await supabase
      .from("creative_categories")
      .select("user_id")
      .eq("category", filters.category)
    if (error) throw error
    const matched = data.map((r) => r.user_id)
    ids = ids ? ids.filter((id) => matched.includes(id)) : matched
  }
  if (ids && ids.length === 0) return []

  let query = supabase
    .from("creative_profiles")
    .select(
      `user_id, slug, area, featured, available_until, accepting_bookings, created_at,
       profiles!creative_profiles_user_id_fkey!inner(full_name, city, avatar_path),
       creative_categories(category),
       creative_packages(price),
       portfolio_photos(path, is_cover, position)`,
    )
    .eq("published", true)
    // Only the cover (or first) photo per creative.
    .order("is_cover", { referencedTable: "portfolio_photos", ascending: false })
    .order("position", { referencedTable: "portfolio_photos" })
    .limit(1, { referencedTable: "portfolio_photos" })
    .order("created_at", { ascending: false })
    .limit(filters.limit ?? 60)

  if (ids) query = query.in("user_id", ids)
  if (filters.place) {
    const cities = citiesFor(filters.place)
    if (cities.length) query = query.in("profiles.city", [...cities])
  }
  if (filters.availableNow) query = query.gt("available_until", new Date().toISOString())
  if (filters.q) {
    // % and _ are wildcards in ilike; commas and brackets break the filter string.
    const term = filters.q.replace(/[%_,()\\]/g, " ").trim()
    if (term) query = query.ilike("profiles.full_name", `%${term}%`)
  }

  const { data, error } = await query
  if (error) throw error
  if (data.length === 0) return []

  const { data: ratings, error: ratingsError } = await supabase
    .from("creative_ratings")
    .select("creative_id, average, count")
    .in(
      "creative_id",
      data.map((c) => c.user_id),
    )
  if (ratingsError) throw ratingsError
  const ratingById = new Map(ratings.map((r) => [r.creative_id, r]))

  const cards = data.map((c): CreativeCard => {
    const r = ratingById.get(c.user_id)
    const prices = c.creative_packages.map((p) => p.price)
    return {
      userId: c.user_id,
      slug: c.slug,
      name: c.profiles.full_name,
      city: c.profiles.city,
      area: c.area,
      avatarPath: c.profiles.avatar_path,
      coverPath: c.portfolio_photos[0]?.path ?? null,
      categories: c.creative_categories.map((cat) => cat.category),
      fromPrice: prices.length ? Math.min(...prices) : null,
      rating: r?.average != null && r.count ? { average: r.average, count: r.count } : null,
      availableNow: isAvailableNow(c.available_until),
      featured: c.featured,
      acceptingBookings: c.accepting_bookings,
    }
  })

  // Premium listings first, then whoever can come right now, then the best rated.
  return cards.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      Number(b.availableNow) - Number(a.availableNow) ||
      (b.rating?.average ?? 0) - (a.rating?.average ?? 0),
  )
}

// Everything on a public creative page. cache() lets generateMetadata and
// the page share one set of queries per request.
export const getCreativeBySlug = cache(async (slug: string) => {
  const supabase = await createClient()
  const { data: creative, error } = await supabase
    .from("creative_profiles")
    .select(
      `user_id, slug, bio, instagram, area, published, accepting_bookings, available_until,
       asap_surcharge_pct, featured, created_at,
       profiles!creative_profiles_user_id_fkey!inner(full_name, city, avatar_path)`,
    )
    .eq("slug", slug)
    .maybeSingle()
  if (error) throw error
  if (!creative) return null

  const id = creative.user_id
  const [categories, packages, photos, videos, reviews, rating] = await Promise.all([
    supabase.from("creative_categories").select("category").eq("user_id", id),
    supabase
      .from("creative_packages")
      .select("id, name, price, description")
      .eq("user_id", id)
      .order("position"),
    supabase
      .from("portfolio_photos")
      .select("id, path, is_cover")
      .eq("user_id", id)
      .order("is_cover", { ascending: false })
      .order("position"),
    supabase
      .from("portfolio_videos")
      .select("id, source, url, path")
      .eq("user_id", id)
      .order("position"),
    supabase
      .from("reviews")
      .select("booking_id, reviewer_name, rating, comment, created_at")
      .eq("creative_id", id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("creative_ratings").select("average, count").eq("creative_id", id).maybeSingle(),
  ])
  for (const r of [categories, packages, photos, videos, reviews, rating]) if (r.error) throw r.error

  return {
    ...creative,
    availableNow: isAvailableNow(creative.available_until),
    categories: categories.data!.map((c) => c.category),
    packages: packages.data!,
    photos: photos.data!,
    videos: videos.data!,
    reviews: reviews.data!,
    rating:
      rating.data?.average != null && rating.data.count
        ? { average: rating.data.average, count: rating.data.count }
        : null,
  }
})

export type CreativePage = NonNullable<Awaited<ReturnType<typeof getCreativeBySlug>>>
