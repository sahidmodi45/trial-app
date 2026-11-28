import type { BEST_TIMES, CREATIVE_CATEGORIES, PREFERRED_CONTACTS } from "@/lib/validation"

// Display names for the values stored in the database.
export const CATEGORY_LABELS: Record<(typeof CREATIVE_CATEGORIES)[number], string> = {
  photographer: "Photographer",
  videographer: "Videographer",
  editor: "Editor",
  artist: "Artist",
}

export const PREFERRED_CONTACT_LABELS: Record<(typeof PREFERRED_CONTACTS)[number], string> = {
  whatsapp: "WhatsApp",
  call: "Phone call",
  either: "Either",
}

export const BEST_TIME_LABELS: Record<(typeof BEST_TIMES)[number], string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  anytime: "Anytime",
}

// The database column is plain text; unknown values just show as-is.
export function label<T extends string>(labels: Record<T, string>, value: string): string {
  return (labels as Record<string, string>)[value] ?? value
}
