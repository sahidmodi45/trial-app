"use client"

import { Share2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

// Phones get the native share sheet (WhatsApp, Instagram...); desktops copy the link.
export function ShareButton({ title }: { title: string }) {
  async function onClick() {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // Closing the share sheet throws; nothing to do.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copied")
    } catch {
      toast.error("Couldn't copy the link")
    }
  }

  return (
    <Button type="button" variant="outline" onClick={onClick} className="h-11 flex-1 gap-2">
      <Share2 className="size-4" aria-hidden />
      Share
    </Button>
  )
}
