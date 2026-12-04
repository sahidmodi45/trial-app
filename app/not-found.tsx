import Link from "next/link"
import { SearchX } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <SearchX className="size-12 text-muted-foreground" aria-hidden />
      <h1 className="text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="text-muted-foreground">
        The link may be old, or this creative may have hidden their profile.
      </p>
      <Link href="/browse" className={cn(buttonVariants(), "h-11 w-full")}>
        Browse creatives
      </Link>
      <Link href="/" className={cn(buttonVariants({ variant: "ghost" }), "h-11 w-full")}>
        Go home
      </Link>
    </div>
  )
}
