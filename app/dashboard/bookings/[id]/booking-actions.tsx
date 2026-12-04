"use client"

import { useActionState, useState } from "react"
import { toast } from "sonner"
import { FormMessage } from "@/components/profile/form-message"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { changeBookingStatus } from "./actions"

type Mode = "decline" | "cancel" | null

// Accept is one tap; decline and cancel ask for an optional note first, so
// a stray tap can't undo a booking.
export function BookingActions({
  bookingId,
  canRespond,
  canCancel,
  otherFirstName,
}: {
  bookingId: string
  canRespond: boolean
  canCancel: boolean
  otherFirstName: string
}) {
  const [mode, setMode] = useState<Mode>(null)
  const [note, setNote] = useState("")
  const [state, formAction, pending] = useActionState(
    async (prev: Awaited<ReturnType<typeof changeBookingStatus>> | undefined, formData: FormData) => {
      const result = await changeBookingStatus(prev, formData)
      if (result.success) {
        toast.success(result.success)
        setMode(null)
      }
      return result
    },
    undefined,
  )

  if (!canRespond && !canCancel) return null

  if (mode) {
    const status = mode === "decline" ? "declined" : "cancelled"
    return (
      <form action={formAction} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <input type="hidden" name="booking_id" value={bookingId} />
        <input type="hidden" name="status" value={status} />
        <p className="font-semibold">
          {mode === "decline" ? "Decline this request?" : "Cancel this booking?"}
        </p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="note">Note for {otherFirstName} (optional)</Label>
          <Textarea
            id="note"
            name="note"
            maxLength={200}
            rows={2}
            placeholder={mode === "decline" ? "e.g. Already booked that day, sorry!" : "e.g. Our plans changed"}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <FormMessage error={state?.error} />
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" className="h-11" onClick={() => setMode(null)} disabled={pending}>
            Go back
          </Button>
          <Button type="submit" variant="destructive" className="h-11" disabled={pending}>
            {pending ? "Saving..." : mode === "decline" ? "Decline" : "Cancel booking"}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {canRespond && (
        <form action={formAction} className="grid grid-cols-2 gap-2">
          <input type="hidden" name="booking_id" value={bookingId} />
          <input type="hidden" name="status" value="accepted" />
          <Button type="button" variant="outline" className="h-12" onClick={() => setMode("decline")} disabled={pending}>
            Decline
          </Button>
          <Button type="submit" className="h-12 text-base" disabled={pending}>
            {pending ? "Accepting..." : "Accept"}
          </Button>
        </form>
      )}
      {canCancel && (
        <Button type="button" variant="ghost" className="h-11 text-destructive" onClick={() => setMode("cancel")}>
          Cancel booking
        </Button>
      )}
      <FormMessage error={state?.error} />
    </div>
  )
}
