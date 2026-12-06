import Link from "next/link"
import { AtSign, Link2, MapPin, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { formatINR } from "@/lib/format"
import { CATEGORY_LABELS, label } from "@/lib/labels"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DetailRow } from "@/components/profile/detail-row"
import { cn } from "@/lib/utils"

// The creative's own view of what clients will see. Reads run as the owner,
// so unpublished profiles show up too.
export async function CreativeSummary({ userId }: { userId: string }) {
  const supabase = await createClient()
  const [creative, categories, packages] = await Promise.all([
    supabase
      .from("creative_profiles")
      .select("slug, bio, instagram, area, published, accepting_bookings")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("creative_categories").select("category").eq("user_id", userId),
    supabase
      .from("creative_packages")
      .select("id, name, price, description")
      .eq("user_id", userId)
      .order("position"),
  ])
  if (creative.error) throw creative.error
  if (categories.error) throw categories.error
  if (packages.error) throw packages.error

  const cp = creative.data
  if (!cp) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-4 text-center">
          <Sparkles className="size-8 text-primary" aria-hidden />
          <p className="font-medium">Set up your creative profile so clients can find you</p>
          <Link
            href="/dashboard/profile/creative"
            className={cn(buttonVariants({ variant: "default" }), "h-11 w-full")}
          >
            Set up creative profile
          </Link>
        </CardContent>
      </Card>
    )
  }

  const lowest = packages.data.length ? Math.min(...packages.data.map((p) => p.price)) : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Creative profile</CardTitle>
        <div className="flex flex-wrap gap-2">
          <Badge variant={cp.published ? "default" : "outline"}>
            {cp.published ? "Published" : "Hidden"}
          </Badge>
          <Badge variant={cp.accepting_bookings ? "secondary" : "outline"}>
            {cp.accepting_bookings ? "Accepting bookings" : "Bookings paused"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {categories.data.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2">
            {categories.data.map(({ category }) => (
              <Badge key={category} variant="secondary">
                {label(CATEGORY_LABELS, category)}
              </Badge>
            ))}
          </div>
        )}
        {cp.bio && <p className="pb-2 text-sm whitespace-pre-line">{cp.bio}</p>}

        <div className="divide-y">
          <DetailRow icon={Link2} label="Profile link">
            /c/{cp.slug}
          </DetailRow>
          <DetailRow icon={AtSign} label="Instagram">
            {cp.instagram ? (
              <a
                href={`https://instagram.com/${cp.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                @{cp.instagram}
              </a>
            ) : undefined}
          </DetailRow>
          <DetailRow icon={MapPin} label="Area">
            {cp.area ?? undefined}
          </DetailRow>
        </div>

        <div className="pt-3">
          <p className="mb-2 text-sm font-medium">
            Packages{lowest !== null && <span className="text-muted-foreground"> · From {formatINR(lowest)}</span>}
          </p>
          {packages.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No packages yet</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {packages.data.map((pkg) => (
                <li key={pkg.id} className="rounded-lg border p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{pkg.name}</span>
                    <span className="shrink-0 font-semibold">{formatINR(pkg.price)}</span>
                  </div>
                  {pkg.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{pkg.description}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          href="/dashboard/profile/creative"
          className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-11 w-full")}
        >
          Edit creative profile
        </Link>
      </CardContent>
    </Card>
  )
}
