"use client"

import { useActionState, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Film, Link2, Loader2, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { FormMessage } from "@/components/profile/form-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { addVideoLink, addVideoUpload, deleteVideo } from "./actions"

const MAX_VIDEOS = 5
const MAX_UPLOADS = 2
const MAX_BYTES = 20 * 1024 * 1024
const EXT: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }

type Video = { id: string; source: string; url: string | null; path: string | null }

export function VideoManager({ userId, videos }: { userId: string; videos: Video[] }) {
  const router = useRouter()
  const [url, setUrl] = useState("")
  const [state, formAction, pending] = useActionState(
    async (prev: Awaited<ReturnType<typeof addVideoLink>> | undefined, formData: FormData) => {
      const result = await addVideoLink(prev, formData)
      if (result.success) {
        toast.success(result.success)
        setUrl("")
      }
      return result
    },
    undefined,
  )
  const [uploading, setUploading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const fileRef = useRef<HTMLInputElement>(null)
  const uploads = videos.filter((v) => v.source === "upload").length
  const full = videos.length >= MAX_VIDEOS

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const ext = EXT[file.type]
    if (!ext) return void toast.error("Use an MP4, WebM or MOV video.")
    if (file.size > MAX_BYTES) return void toast.error("That video is over 20 MB. Trim it, or add a YouTube link instead.")

    setUploading(true)
    try {
      const path = `${userId}/${crypto.randomUUID()}.${ext}`
      const supabase = createClient()
      const { error } = await supabase.storage.from("portfolio-videos").upload(path, file, { contentType: file.type })
      if (error) throw error
      const result = await addVideoUpload(path)
      if (result.error) throw new Error(result.error)
      toast.success("Video added")
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error && err.message.startsWith("A portfolio") ? err.message : "Couldn't upload that video.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form action={formAction} className="flex flex-col gap-2">
        <Label htmlFor="url">Add a YouTube, Vimeo or Instagram link</Label>
        <div className="flex gap-2">
          <Input
            id="url"
            name="url"
            type="url"
            inputMode="url"
            placeholder="https://youtu.be/..."
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={full}
            className="h-11"
          />
          <Button type="submit" className="h-11 gap-1" disabled={pending || full}>
            <Link2 className="size-4" aria-hidden />
            Add
          </Button>
        </div>
        <FormMessage error={state?.error} />
      </form>

      <Button
        type="button"
        variant="outline"
        className="h-11 gap-2"
        disabled={uploading || full || uploads >= MAX_UPLOADS}
        onClick={() => fileRef.current?.click()}
      >
        {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
        {uploading ? "Uploading..." : uploads >= MAX_UPLOADS ? "2 uploaded clips max" : "Upload a short clip (20 MB max)"}
      </Button>
      <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={onPick} />

      {videos.length > 0 && (
        <ul className="flex flex-col divide-y rounded-xl border bg-card">
          {videos.map((v) => (
            <li key={v.id} className="flex items-center gap-3 p-3">
              {v.source === "link" ? (
                <Link2 className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              ) : (
                <Film className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="min-w-0 flex-1 truncate text-sm">
                {v.source === "link" ? v.url : "Uploaded clip"}
              </span>
              <Button
                type="button"
                variant="ghost"
                className="size-11 text-destructive"
                aria-label="Delete video"
                disabled={busyId !== null}
                onClick={() => {
                  if (!confirm("Delete this video?")) return
                  setBusyId(v.id)
                  startTransition(async () => {
                    const result = await deleteVideo(v.id)
                    setBusyId(null)
                    if (result.error) toast.error(result.error)
                    else toast.success("Video removed")
                  })
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">{videos.length}/{MAX_VIDEOS} videos</p>
    </div>
  )
}
