import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { requireProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { BackLink } from "@/components/profile/back-link"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { PhotoManager } from "./photo-manager"
import { VideoManager } from "./video-manager"

export const metadata: Metadata = { title: "Portfolio" }

export default async function PortfolioPage() {
  const { user, profile } = await requireProfile("/dashboard/portfolio")
  if (profile.role !== "creative") redirect("/dashboard")

  const supabase = await createClient()
  const [creative, photos, videos] = await Promise.all([
    supabase.from("creative_profiles").select("slug").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("portfolio_photos")
      .select("id, path, is_cover")
      .eq("user_id", user.id)
      .order("position")
      .order("created_at"),
    supabase
      .from("portfolio_videos")
      .select("id, source, url, path")
      .eq("user_id", user.id)
      .order("position")
      .order("created_at"),
  ])
  if (photos.error) throw photos.error
  if (videos.error) throw videos.error

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
      <BackLink href="/dashboard">Dashboard</BackLink>
      <h1 className="text-2xl font-bold">Your portfolio</h1>

      {!creative.data ? (
        <Card>
          <CardContent className="flex flex-col gap-3 text-center">
            <p className="font-medium">Set up your creative profile first</p>
            <Link href="/dashboard/profile/creative" className={cn(buttonVariants(), "h-11")}>
              Set up creative profile
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
              <CardDescription>Tap the star to choose your cover. Arrows change the order.</CardDescription>
            </CardHeader>
            <CardContent>
              <PhotoManager userId={user.id} photos={photos.data} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Videos</CardTitle>
              <CardDescription>Showreels, performances, cooking clips: anything that shows your work.</CardDescription>
            </CardHeader>
            <CardContent>
              <VideoManager userId={user.id} videos={videos.data} />
            </CardContent>
          </Card>
          <Link href={`/c/${creative.data.slug}`} className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
            See your public page
          </Link>
        </>
      )}
    </div>
  )
}
