import type { Tables } from "@/lib/database.types"
import { createClient } from "@/lib/supabase/server"

export type Booking = Tables<"bookings">

export type Person = { id: string; full_name: string; avatar_path: string | null; slug: string | null }

export type BookingWithPerson = Booking & { other: Person }

// The other person on each booking. Profiles are read separately (not
// embedded) so a booking still shows a name after a creative unpublishes:
// creative profiles are public, and clients are visible to their creatives.
async function attachPeople(bookings: Booking[], viewerId: string): Promise<BookingWithPerson[]> {
  if (bookings.length === 0) return []
  const supabase = await createClient()
  const ids = [...new Set(bookings.map((b) => (b.client_id === viewerId ? b.creative_id : b.client_id)))]
  const [people, slugs] = await Promise.all([
    supabase.from("profiles").select("id, full_name, avatar_path").in("id", ids),
    supabase.from("creative_profiles").select("user_id, slug").in("user_id", ids),
  ])
  if (people.error) throw people.error
  if (slugs.error) throw slugs.error
  const slugById = new Map(slugs.data.map((s) => [s.user_id, s.slug]))
  const byId = new Map(people.data.map((p) => [p.id, { ...p, slug: slugById.get(p.id) ?? null }]))

  return bookings.map((b) => {
    const otherId = b.client_id === viewerId ? b.creative_id : b.client_id
    return { ...b, other: byId.get(otherId) ?? { id: otherId, full_name: "Trial App user", avatar_path: null, slug: null } }
  })
}

// Every booking the viewer is on, newest first. RLS limits it to their own.
export async function getMyBookings(viewerId: string, limit = 100): Promise<BookingWithPerson[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .or(`client_id.eq.${viewerId},creative_id.eq.${viewerId}`)
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw error
  return attachPeople(data, viewerId)
}

export async function getBooking(id: string, viewerId: string): Promise<BookingWithPerson | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle()
  if (error) throw error
  if (!data) return null
  const [withPerson] = await attachPeople([data], viewerId)
  return withPerson
}
