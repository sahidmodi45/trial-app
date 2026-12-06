"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { requireProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { videoLinkSchema } from "@/lib/validation"

type ActionState = { error?: string; success?: string }

const GENERIC = "Something went wrong. Please try again."

async function requireCreative() {
  const { user, profile } = await requireProfile("/dashboard/portfolio")
  if (profile.role !== "creative") throw new Error("Only creatives have a portfolio")
  return user
}

function revalidate() {
  revalidatePath("/dashboard/portfolio")
  revalidatePath("/dashboard")
  revalidatePath("/browse")
  revalidatePath("/c/[slug]", "page")
}

// New videos go last.
async function nextVideoPosition(userId: string): Promise<number> {
  const supabase = await createClient()
  const { count } = await supabase
    .from("portfolio_videos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
  return count ?? 0
}

// Turns the database's cap errors into the message it carries.
function capMessage(error: { message?: string }): string {
  return error.message?.startsWith("A portfolio can have") ? error.message : GENERIC
}

const id = z.uuid()

// The browser uploads the file (no 1 MB Server Action body limit), then
// this records it. Only paths shaped the way the uploader names them.
export async function addPhoto(path: string): Promise<ActionState> {
  const user = await requireCreative()
  if (!new RegExp(`^${user.id}/[0-9a-f-]{36}\\.webp$`).test(path)) return { error: GENERIC }

  const supabase = await createClient()
  const { data: last } = await supabase
    .from("portfolio_photos")
    .select("position")
    .eq("user_id", user.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()
  const { count } = await supabase
    .from("portfolio_photos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)

  const { error } = await supabase.from("portfolio_photos").insert({
    user_id: user.id,
    path,
    position: (last?.position ?? -1) + 1,
    // The first photo becomes the cover so cards never look empty.
    is_cover: !count,
  })
  if (error) {
    await supabase.storage.from("portfolio").remove([path])
    return { error: capMessage(error) }
  }
  revalidate()
  return { success: "Photo added" }
}

export async function deletePhoto(photoId: string): Promise<ActionState> {
  const user = await requireCreative()
  if (!id.safeParse(photoId).success) return { error: GENERIC }
  const supabase = await createClient()

  const { data: photo, error } = await supabase
    .from("portfolio_photos")
    .delete()
    .eq("id", photoId)
    .eq("user_id", user.id)
    .select("path, is_cover")
    .maybeSingle()
  if (error || !photo) return { error: GENERIC }

  // Best effort: an orphaned file only costs storage.
  await supabase.storage.from("portfolio").remove([photo.path])

  // Keep a cover if any photos are left.
  if (photo.is_cover) {
    const { data: next } = await supabase
      .from("portfolio_photos")
      .select("id")
      .eq("user_id", user.id)
      .order("position")
      .limit(1)
      .maybeSingle()
    if (next) await supabase.from("portfolio_photos").update({ is_cover: true }).eq("id", next.id)
  }
  revalidate()
  return { success: "Photo removed" }
}

export async function setCover(photoId: string): Promise<ActionState> {
  const user = await requireCreative()
  if (!id.safeParse(photoId).success) return { error: GENERIC }
  const supabase = await createClient()

  // Clear the old cover first: a unique index allows only one per creative.
  const { error: clearError } = await supabase
    .from("portfolio_photos")
    .update({ is_cover: false })
    .eq("user_id", user.id)
    .eq("is_cover", true)
  if (clearError) return { error: GENERIC }
  const { error } = await supabase
    .from("portfolio_photos")
    .update({ is_cover: true })
    .eq("id", photoId)
    .eq("user_id", user.id)
  if (error) return { error: GENERIC }
  revalidate()
  return { success: "Cover photo set" }
}

// Swaps a photo with its neighbour.
export async function movePhoto(photoId: string, direction: -1 | 1): Promise<ActionState> {
  const user = await requireCreative()
  if (!id.safeParse(photoId).success || (direction !== -1 && direction !== 1)) return { error: GENERIC }
  const supabase = await createClient()

  const { data: photos, error } = await supabase
    .from("portfolio_photos")
    .select("id")
    .eq("user_id", user.id)
    .order("position")
    .order("created_at")
  if (error) return { error: GENERIC }

  const ids = photos.map((p) => p.id)
  const i = ids.indexOf(photoId)
  const j = i + direction
  if (i < 0 || j < 0 || j >= ids.length) return {}
  ;[ids[i], ids[j]] = [ids[j], ids[i]]

  // Renumber everything, which also repairs any duplicate positions.
  const results = await Promise.all(
    ids.map((pid, position) => supabase.from("portfolio_photos").update({ position }).eq("id", pid)),
  )
  if (results.some((r) => r.error)) return { error: GENERIC }
  revalidate()
  return {}
}

export async function addVideoLink(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireCreative()
  const parsed = videoLinkSchema.safeParse({ url: formData.get("url") })
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const { error } = await supabase
    .from("portfolio_videos")
    .insert({ user_id: user.id, source: "link", url: parsed.data.url, position: await nextVideoPosition(user.id) })
  if (error) return { error: capMessage(error) }
  revalidate()
  return { success: "Video added" }
}

export async function addVideoUpload(path: string): Promise<ActionState> {
  const user = await requireCreative()
  if (!new RegExp(`^${user.id}/[0-9a-f-]{36}\\.(mp4|webm|mov)$`).test(path)) return { error: GENERIC }

  const supabase = await createClient()
  const { error } = await supabase
    .from("portfolio_videos")
    .insert({ user_id: user.id, source: "upload", path, position: await nextVideoPosition(user.id) })
  if (error) {
    await supabase.storage.from("portfolio-videos").remove([path])
    return { error: capMessage(error) }
  }
  revalidate()
  return { success: "Video added" }
}

export async function deleteVideo(videoId: string): Promise<ActionState> {
  const user = await requireCreative()
  if (!id.safeParse(videoId).success) return { error: GENERIC }
  const supabase = await createClient()
  const { data: video, error } = await supabase
    .from("portfolio_videos")
    .delete()
    .eq("id", videoId)
    .eq("user_id", user.id)
    .select("path")
    .maybeSingle()
  if (error || !video) return { error: GENERIC }
  if (video.path) await supabase.storage.from("portfolio-videos").remove([video.path])
  revalidate()
  return { success: "Video removed" }
}
