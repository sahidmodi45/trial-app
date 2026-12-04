"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { getProfile, getUser } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

type ActionState = { error?: string; saved?: boolean }

// Adds or removes a creative from the signed-in user's saved list.
export async function toggleSaved(creativeId: string, slug: string, save: boolean): Promise<ActionState> {
  const user = await getUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(`/c/${slug}`)}`)
  if (!(await getProfile())) redirect("/onboarding")

  // Server Actions take any POSTed arguments, so check them like form input.
  if (!z.uuid().safeParse(creativeId).success || typeof save !== "boolean") {
    return { error: "Something went wrong. Please try again." }
  }

  const supabase = await createClient()
  const { error } = save
    ? await supabase.from("saved_creatives").insert({ user_id: user.id, creative_id: creativeId })
    : await supabase.from("saved_creatives").delete().eq("user_id", user.id).eq("creative_id", creativeId)
  // 23505: already saved (a double tap); that is the state we wanted.
  if (error && error.code !== "23505") return { error: "Couldn't update your saved list. Please try again." }

  revalidatePath("/dashboard/saved")
  return { saved: save }
}
