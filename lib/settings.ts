import type { Tables } from "@/lib/database.types"
import { createClient } from "@/lib/supabase/server"

type Settings = Pick<Tables<"user_settings">, "preferred_contact" | "best_time" | "default_browse_city">

// Matches the column defaults: existing users have no row until they save.
export const DEFAULT_SETTINGS: Settings = {
  preferred_contact: "whatsapp",
  best_time: "anytime",
  default_browse_city: null,
}

export async function getSettings(userId: string): Promise<Settings> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("user_settings")
    .select("preferred_contact, best_time, default_browse_city")
    .eq("user_id", userId)
    .maybeSingle()
  if (error) throw error
  return data ?? DEFAULT_SETTINGS
}

// Not an upsert: user_id has no update grant, so an upsert fails with 42501.
export async function saveSettings(userId: string, values: Partial<Settings>) {
  const supabase = await createClient()
  const { data: existing, error: readError } = await supabase
    .from("user_settings")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle()
  if (readError) return readError
  const { error } = existing
    ? await supabase.from("user_settings").update(values).eq("user_id", userId)
    : await supabase.from("user_settings").insert({ user_id: userId, ...values })
  return error
}
