"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import imageCompression from "browser-image-compression"
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { portfolioUrl } from "@/lib/storage"
import { cn } from "@/lib/utils"
import { addPhoto, deletePhoto, movePhoto, setCover } from "./actions"

const MAX_PHOTOS = 30
const MAX_INPUT_BYTES = 25 * 1024 * 1024

type Photo = { id: string; path: string; is_cover: boolean }

export function PhotoManager({ userId, photos }: { userId: string; photos: Photo[] }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const room = MAX_PHOTOS - photos.length

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"))
    e.target.value = ""
    if (!files.length) return
    if (files.length > room) toast.error(`Only ${room} more photos fit. Adding the first ${room}.`)
    const batch = files.slice(0, room)

    const supabase = createClient()
    let failed = 0
    setProgress({ done: 0, total: batch.length })
    // One at a time: phones run out of memory compressing several big photos at once.
    for (const [i, file] of batch.entries()) {
      try {
        if (file.size > MAX_INPUT_BYTES) throw new Error("too big")
        // Re-encoding through a canvas also strips EXIF, including GPS location.
        const webp = await imageCompression(file, {
          maxSizeMB: 0.6,
          maxWidthOrHeight: 1920,
          fileType: "image/webp",
          useWebWorker: true,
        })
        const path = `${userId}/${crypto.randomUUID()}.webp`
        const { error } = await supabase.storage.from("portfolio").upload(path, webp, { contentType: "image/webp" })
        if (error) throw error
        const result = await addPhoto(path)
        if (result.error) throw new Error(result.error)
      } catch {
        failed += 1
      }
      setProgress({ done: i + 1, total: batch.length })
    }
    setProgress(null)
    if (failed) toast.error(`${failed} photo${failed > 1 ? "s" : ""} couldn't be uploaded`)
    if (failed < batch.length) toast.success(`${batch.length - failed} photo${batch.length - failed > 1 ? "s" : ""} added`)
    router.refresh()
  }

  function run(photoId: string, action: () => Promise<{ error?: string; success?: string }>) {
    setBusyId(photoId)
    startTransition(async () => {
      const result = await action()
      setBusyId(null)
      if (result.error) toast.error(result.error)
      else if (result.success) toast.success(result.success)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="button"
        className="h-12 gap-2"
        disabled={Boolean(progress) || room <= 0}
        onClick={() => inputRef.current?.click()}
      >
        {progress ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Uploading {progress.done + 1 > progress.total ? progress.total : progress.done + 1} of {progress.total}...
          </>
        ) : (
          <>
            <ImagePlus className="size-4" aria-hidden />
            {room <= 0 ? "Portfolio full (30 photos)" : "Add photos"}
          </>
        )}
      </Button>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={onPick} />
      <p className="text-xs text-muted-foreground">
        {photos.length}/{MAX_PHOTOS} photos. Your best photo should be the cover: it&apos;s what clients see first in Browse.
      </p>

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-muted-foreground"
        >
          <ImagePlus className="size-8" aria-hidden />
          <span className="text-sm">Add your best work</span>
        </button>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, i) => (
            <li
              key={photo.id}
              className={cn(
                "flex flex-col overflow-hidden rounded-xl border bg-card",
                busyId === photo.id && "opacity-60",
                photo.is_cover && "ring-2 ring-primary",
              )}
            >
              <div className="relative aspect-square bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- webp from Supabase */}
                <img src={portfolioUrl(photo.path)} alt={`Portfolio photo ${i + 1}`} className="size-full object-cover" />
                {photo.is_cover && (
                  <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                    Cover
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4">
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-none"
                  aria-label="Move earlier"
                  disabled={i === 0 || busyId !== null}
                  onClick={() => run(photo.id, () => movePhoto(photo.id, -1))}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-none"
                  aria-label={photo.is_cover ? "This is the cover photo" : "Make cover photo"}
                  disabled={photo.is_cover || busyId !== null}
                  onClick={() => run(photo.id, () => setCover(photo.id))}
                >
                  <Star className={cn("size-4", photo.is_cover && "fill-primary text-primary")} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-none"
                  aria-label="Move later"
                  disabled={i === photos.length - 1 || busyId !== null}
                  onClick={() => run(photo.id, () => movePhoto(photo.id, 1))}
                >
                  <ChevronRight className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 rounded-none text-destructive"
                  aria-label="Delete photo"
                  disabled={busyId !== null}
                  onClick={() => {
                    if (confirm("Delete this photo?")) run(photo.id, () => deletePhoto(photo.id))
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
