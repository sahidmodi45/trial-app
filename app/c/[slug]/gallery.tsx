"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { portfolioUrl } from "@/lib/storage"

// Grid of portfolio photos; tapping one opens it full screen.
export function Gallery({ photos, name }: { photos: { id: string; path: string }[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    if (open === null) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null)
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length))
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, photos.length])

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="block aspect-square w-full overflow-hidden rounded-lg bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              aria-label={`Open photo ${i + 1} of ${photos.length}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- webp from Supabase, already sized */}
              <img
                src={portfolioUrl(photo.path)}
                alt={`${name} portfolio photo ${i + 1}`}
                loading="lazy"
                className="size-full object-cover transition-transform hover:scale-[1.03]"
              />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setOpen(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- full-size webp */}
          <img
            src={portfolioUrl(photos[open].path)}
            alt={`${name} portfolio photo ${open + 1}`}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setOpen((open - 1 + photos.length) % photos.length)
                }}
                className="absolute left-2 flex size-11 items-center justify-center rounded-full bg-white/10 text-white"
                aria-label="Previous photo"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setOpen((open + 1) % photos.length)
                }}
                className="absolute right-2 flex size-11 items-center justify-center rounded-full bg-white/10 text-white"
                aria-label="Next photo"
              >
                <ChevronRight className="size-6" />
              </button>
              <p className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] text-sm text-white/80">
                {open + 1} / {photos.length}
              </p>
            </>
          )}
        </div>
      )}
    </>
  )
}
