import type { MetadataRoute } from "next"
import { createClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/database.types"
import { SITE_URL } from "@/lib/site"

// Regenerate hourly so new creatives get indexed.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A cookie-less anon client: the sitemap is public and built outside a request.
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )
  const { data } = await supabase.from("creative_profiles").select("slug, updated_at").eq("published", true)

  const pages = ["", "/browse", "/help", "/terms", "/privacy"].map((path) => ({ url: `${SITE_URL}${path}` }))
  const creatives = (data ?? []).map((c) => ({ url: `${SITE_URL}/c/${c.slug}`, lastModified: c.updated_at }))
  return [...pages, ...creatives]
}
