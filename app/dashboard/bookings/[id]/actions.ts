"use server"

import { revalidatePath } from "next/cache"
import { requireProfile } from "@/lib/auth"
import { bookingErrorMessage } from "@/lib/bookings"
import { createClient } from "@/lib/supabase/server"
import { bookingStatusSchema, reviewSchema } from "@/lib/validation"

type ActionState = { error?: string; success?: string }

const SUCCESS: Record<string, string> = {
  accepted: "Booking accepted. You can now see each other's contact details.",
  declined: "Request declined",
  cancelled: "Booking cancelled",
}

export async function changeBookingStatus(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireProfile("/dashboard/bookings")

  const parsed = bookingStatusSchema.safeParse({
    booking_id: formData.get("booking_id"),
    status: formData.get("status"),
    note: formData.get("note") ?? "",
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const { booking_id, status, note } = parsed.data

  // Who may make which change is decided inside set_booking_status.
  const supabase = await createClient()
  const { error } = await supabase.rpc("set_booking_status", {
    p_booking_id: booking_id,
    p_status: status,
    p_note: note ?? undefined,
  })
  if (error) return { error: bookingErrorMessage(error, "Couldn't update the booking. Please try again.") }

  revalidatePath(`/dashboard/bookings/${booking_id}`)
  revalidatePath("/dashboard/bookings")
  revalidatePath("/dashboard")
  return { success: SUCCESS[status] }
}

export async function submitReview(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireProfile("/dashboard/bookings")

  const parsed = reviewSchema.safeParse({
    booking_id: formData.get("booking_id"),
    rating: formData.get("rating"),
    comment: formData.get("comment") ?? "",
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const { booking_id, rating, comment } = parsed.data

  const supabase = await createClient()
  const { error } = await supabase.rpc("submit_review", {
    p_booking_id: booking_id,
    p_rating: rating,
    // An empty comment is stored as null; the generated type misses that.
    p_comment: comment as string,
  })
  if (error) return { error: bookingErrorMessage(error, "Couldn't save your review. Please try again.") }

  revalidatePath(`/dashboard/bookings/${booking_id}`)
  // The creative's public page shows the review and the new average.
  revalidatePath("/c/[slug]", "page")
  revalidatePath("/browse")
  return { success: "Thanks! Your review is live." }
}
