"use client";

import { useRef, useState, useTransition } from "react";
import imageCompression from "browser-image-compression";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { removeAvatar, setAvatar } from "./actions";
import { FormMessage } from "@/components/profile/form-message";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { avatarUrl } from "@/lib/storage";

const MAX_INPUT_BYTES = 15 * 1024 * 1024;

export function AvatarUpload({
  userId,
  name,
  path,
}: {
  userId: string;
  name: string;
  path: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, startRemove] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const busy = uploading || removing;
  const src = preview ?? avatarUrl(path);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again after an error
    if (!file) return;
    setError(null);

    if (!file.type.startsWith("image/")) return setError("Pick an image file (JPG, PNG, HEIC or WebP).");
    if (file.size > MAX_INPUT_BYTES) return setError("That photo is over 15 MB. Pick a smaller one.");

    setUploading(true);
    try {
      // Re-encoding through a canvas also drops EXIF, including GPS location.
      const webp = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 512,
        fileType: "image/webp",
        useWebWorker: true,
      });
      // A new name every time, so the CDN never serves the old photo.
      const newPath = `${userId}/avatar-${crypto.randomUUID()}.webp`;
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(newPath, webp, { contentType: "image/webp" });
      if (uploadError) throw uploadError;

      const result = await setAvatar(newPath);
      if (result.error) {
        await supabase.storage.from("avatars").remove([newPath]);
        setError(result.error);
        return;
      }
      setPreview(URL.createObjectURL(webp));
      toast.success("Photo updated");
    } catch {
      setError("Couldn't upload that photo. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function onRemove() {
    setError(null);
    startRemove(async () => {
      const result = await removeAvatar();
      if (result.error) return setError(result.error);
      setPreview(null);
      toast.success("Photo removed");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label="Change profile photo"
          className="relative rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <UserAvatar name={name} path={path} src={preview} />
          <span className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground">
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" />}
          </span>
        </button>

        <div className="flex flex-col gap-1">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Uploading..." : src ? "Change photo" : "Add photo"}
          </Button>
          {src && !uploading && (
            <Button type="button" variant="ghost" className="h-11" disabled={busy} onClick={onRemove}>
              {removing ? "Removing..." : "Remove"}
            </Button>
          )}
        </div>

        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      </div>
      <FormMessage error={error ?? undefined} />
    </div>
  );
}
