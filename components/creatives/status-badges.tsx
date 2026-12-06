import { Crown, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-marigold px-2 py-0.5 text-xs font-semibold text-black",
        className,
      )}
    >
      <Crown className="size-3" aria-hidden />
      Featured
    </span>
  )
}

export function AvailableNowBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-good-soft px-2 py-0.5 text-xs font-semibold text-good",
        className,
      )}
    >
      <Zap className="size-3 fill-current" aria-hidden />
      Available now
    </span>
  )
}
