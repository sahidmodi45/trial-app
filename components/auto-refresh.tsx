"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// There are no push notifications yet, so pages with booking requests
// re-fetch every 30 seconds while the tab is visible. A new urgent request
// then shows up without the creative pulling to refresh.
export function AutoRefresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter()

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh()
    }
    const id = setInterval(tick, seconds * 1000)
    document.addEventListener("visibilitychange", tick)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [router, seconds])

  return null
}
