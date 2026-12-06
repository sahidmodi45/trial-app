"use client"

import { useState, useTransition } from "react"
import { Heart } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toggleSaved } from "./actions"

export function SaveButton({
  creativeId,
  slug,
  initial,
}: {
  creativeId: string
  slug: string
  initial: boolean
}) {
  const [saved, setSaved] = useState(initial)
  const [pending, startTransition] = useTransition()

  function onClick() {
    const next = !saved
    setSaved(next)
    startTransition(async () => {
      const result = await toggleSaved(creativeId, slug, next)
      if (result?.error) {
        setSaved(!next)
        toast.error(result.error)
      } else {
        toast.success(next ? "Saved to your list" : "Removed from your list")
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      className="h-11 flex-1 gap-2"
    >
      <Heart className={cn("size-4", saved && "fill-destructive text-destructive")} aria-hidden />
      {saved ? "Saved" : "Save"}
    </Button>
  )
}
