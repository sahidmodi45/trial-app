import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { CreativeCard as Card } from "@/lib/creatives"
import { CreativeCard } from "@/components/creatives/creative-card"

// A sideways-scrolling row of cards on phones, a grid on wider screens.
export function CreativeStrip({
  title,
  href,
  creatives,
}: {
  title: string
  href: string
  creatives: Card[]
}) {
  if (creatives.length === 0) return null
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={href} className="inline-flex min-h-11 items-center gap-0.5 text-sm font-medium text-primary">
          See all
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {creatives.map((c) => (
          <li key={c.userId} className="flex w-[78%] shrink-0 snap-start sm:w-auto">
            <CreativeCard creative={c} />
          </li>
        ))}
      </ul>
    </section>
  )
}
