"use client"

import { useEffect } from "react"
import { TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    // Shows up in Vercel's logs with the digest, so a user's report can be matched.
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <TriangleAlert className="size-12 text-destructive" aria-hidden />
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">Check your connection and try again.</p>
      <Button type="button" className="h-11 w-full" onClick={() => retry()}>
        Try again
      </Button>
      {error.digest && <p className="text-xs text-muted-foreground">Error code: {error.digest}</p>}
    </div>
  )
}
