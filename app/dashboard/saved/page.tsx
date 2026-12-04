import type { Metadata } from "next"
import Link from "next/link"
import { Heart } from "lucide-react"
import { requireProfile } from "@/lib/auth"
import { getCreativeCards } from "@/lib/creatives"
import { createClient } from "@/lib/supabase/server"
import { CreativeCard } from "@/components/creatives/creative-card"
import { BackLink } from "@/components/profile/back-link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Saved creatives" }

export default async function SavedPage() {
  const { user } = await requireProfile("/dashboard/saved")
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("saved_creatives")
    .select("creative_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
  if (error) throw error

  const creatives = data.length ? await getCreativeCards({ ids: data.map((r) => r.creative_id) }) : []

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6">
      <BackLink href="/dashboard">Dashboard</BackLink>
      <h1 className="text-2xl font-bold">Saved creatives</h1>
      {creatives.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
          <Heart className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">Nothing saved yet</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            Tap Save on a creative&apos;s page to shortlist them for later.
          </p>
          <Link href="/browse" className={cn(buttonVariants(), "h-11")}>
            Browse creatives
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {creatives.map((c) => (
            <li key={c.userId} className="flex">
              <CreativeCard creative={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
