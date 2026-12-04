import { Skeleton } from "@/components/ui/skeleton"

// Shown by loading.tsx files while a page's data loads.
export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-11 w-full" />
      {Array.from({ length: cards }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-xl" />
      ))}
    </div>
  )
}
