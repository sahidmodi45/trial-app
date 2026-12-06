"use server"

import { revalidatePath } from "next/cache"
import { requireProfile } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

type ActionState = { error?: string; until?: string | null }

const ALLOWED_HOURS = [0, 2, 4, 8, 12]

// Marks the creative available for urgent bookings for the next few hours
// (0 turns it off). The database caps the window at 12 hours.
export async function setAvailableNow(hours: number): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard")
  if (profile.role !== "creative") return { error: "Only creatives can do this." }
  if (!ALLOWED_HOURS.includes(hours)) return { error: "Something went wrong. Please try again." }

  const until = hours ? new Date(Date.now() + hours * 3600_000).toISOString() : null
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("creative_profiles")
    .update({ available_until: until })
    .eq("user_id", user.id)
    .select("user_id")
  if (error) return { error: "Couldn't save. Please try again." }
  if (!data.length) return { error: "Set up your creative profile first." }

  revalidatePath("/dashboard")
  revalidatePath("/browse")
  return { until }
}
