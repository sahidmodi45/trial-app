"use client"

import { useActionState, useEffect, useState } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"
import { FormMessage } from "@/components/profile/form-message"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { submitReview } from "./actions"

const WORDS = ["", "Poor", "Okay", "Good", "Great", "Outstanding"]

export function ReviewForm({
  bookingId,
  initial,
}: {
  bookingId: string
  initial: { rating: number; comment: string } | null
}) {
  const [state, formAction, pending] = useActionState(submitReview, undefined)
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? "")

  useEffect(() => {
    if (state?.success) toast.success(state.success)
  }, [state])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="booking_id" value={bookingId} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Your rating</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-md p-1 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={cn("size-8", n <= rating ? "fill-marigold text-marigold" : "text-muted-foreground/40")}
              />
              <span className="sr-only">{n} stars</span>
            </label>
          ))}
          <span className="ml-2 text-sm text-muted-foreground">{WORDS[rating]}</span>
        </div>
      </fieldset>
      <div className="flex flex-col gap-2">
        <Label htmlFor="comment">Review (optional)</Label>
        <Textarea
          id="comment"
          name="comment"
          maxLength={500}
          rows={3}
          placeholder="What was great? Would you book again?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      <FormMessage error={state?.error} />
      <Button type="submit" className="h-11" disabled={pending || rating === 0}>
        {pending ? "Saving..." : initial ? "Update review" : "Post review"}
      </Button>
    </form>
  )
}
