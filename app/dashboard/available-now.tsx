"use client"

import { useState, useTransition } from "react"
import { Zap } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { setAvailableNow } from "./actions"

const OPTIONS = [2, 4, 8, 12]

// "HH:MM" of an ISO timestamp in India time, for "Available until 9:30 pm".
function istTime(iso: string): string {
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso))
  return formatTime(hhmm)
}

export function AvailableNow({ initialUntil, disabled }: { initialUntil: string | null; disabled?: boolean }) {
  // The server passes null once the window has passed.
  const [until, setUntil] = useState(initialUntil)
  const [pending, startTransition] = useTransition()

  function set(hours: number) {
    startTransition(async () => {
      const result = await setAvailableNow(hours)
      if (result.error) return void toast.error(result.error)
      setUntil(result.until ?? null)
      toast.success(hours ? `You're available for the next ${hours} hours` : "Available now is off")
    })
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4",
        until ? "border-good bg-good-soft" : "bg-card",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            until ? "bg-good text-white" : "bg-muted text-muted-foreground",
          )}
        >
          <Zap className="size-5 fill-current" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-semibold">{until ? `Available now until ${istTime(until)}` : "Available now is off"}</p>
          <p className="text-sm text-muted-foreground">
            {until
              ? "You're at the top of Browse with an “Available now” badge. Keep an eye out for urgent requests."
              : "Free for a last-minute job? Turn it on to show at the top of Browse for urgent bookings."}
          </p>
        </div>
      </div>
      {disabled ? (
        <p className="text-sm text-muted-foreground">Publish your profile first to use this.</p>
      ) : until ? (
        <Button type="button" variant="outline" className="h-11" disabled={pending} onClick={() => set(0)}>
          Turn off
        </Button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {OPTIONS.map((h) => (
            <Button
              key={h}
              type="button"
              variant="outline"
              className="h-11"
              disabled={pending}
              onClick={() => set(h)}
            >
              {h} h
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
