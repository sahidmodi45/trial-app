"use server"

import { redirect } from "next/navigation"
import { requireProfile } from "@/lib/auth"
import { bookingErrorMessage } from "@/lib/bookings"
import { createClient } from "@/lib/supabase/server"
import { bookingSchema } from "@/lib/validation"

type ActionState = { error?: string }

export async function requestBooking(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { profile } = await requireProfile("/browse")
  if (profile.role !== "client") return { error: "Only client accounts can send booking requests." }

  const parsed = bookingSchema.safeParse({
    creative_id: formData.get("creative_id"),
    package_id: formData.get("package_id") ?? "",
    urgency: formData.get("urgency"),
    event_date: formData.get("event_date") ?? "",
    start_time: formData.get("start_time") ?? "",
    city: formData.get("city"),
    venue: formData.get("venue"),
    details: formData.get("details") ?? "",
    budget: formData.get("budget") ?? "",
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const b = parsed.data

  // Price, dates and availability are checked again inside request_booking;
  // the browser never sends a price.
  const supabase = await createClient()
  const { data: id, error } = await supabase.rpc("request_booking", {
    p_creative_id: b.creative_id,
    p_package_id: b.package_id,
    p_urgency: b.urgency,
    p_event_date: b.event_date,
    p_start_time: b.start_time,
    p_city: b.city,
    p_venue: b.venue,
    p_details: b.details,
    p_budget: b.budget,
  })
  if (error) return { error: bookingErrorMessage(error, "Couldn't send your request. Please try again.") }

  redirect(`/dashboard/bookings/${id}?sent=1`)
}
