import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { avatarUrl } from "@/lib/storage"
import { cn } from "@/lib/utils"

// "Riya Sharma" -> "RS"; one-word names give one letter.
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("")
}

export function UserAvatar({
  name,
  path,
  src: override,
  className,
  fallbackClassName,
}: {
  name: string
  path: string | null
  // A local preview (blob: URL) shown before the server copy is ready.
  src?: string | null
  className?: string
  fallbackClassName?: string
}) {
  const src = override ?? avatarUrl(path)
  return (
    <Avatar className={cn("size-20", className)}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback className={cn("text-xl font-semibold", fallbackClassName)}>{initials(name)}</AvatarFallback>
    </Avatar>
  )
}
