import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

// "★ 4.8 (12)". Creatives without reviews show "New" instead of 0 stars.
export function Rating({
  rating,
  className,
}: {
  rating: { average: number; count: number } | null
  className?: string
}) {
  if (!rating) {
    return <span className={cn("text-xs font-medium text-muted-foreground", className)}>New</span>
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", className)}>
      <Star className="size-3.5 fill-marigold text-marigold" aria-hidden />
      {rating.average.toFixed(1)}
      <span className="font-normal text-muted-foreground">({rating.count})</span>
      <span className="sr-only">
        {rating.average.toFixed(1)} out of 5 from {rating.count} reviews
      </span>
    </span>
  )
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn("size-4", n <= value ? "fill-marigold text-marigold" : "text-muted-foreground/40")}
        />
      ))}
    </span>
  )
}
