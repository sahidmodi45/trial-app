import Link from "next/link"
import { CATEGORY_LABELS } from "@/lib/labels"
import { CREATIVE_CATEGORIES } from "@/lib/validation"
import { CategoryIcon } from "@/components/creatives/category-icon"

export function CategoryTiles() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-bold">What do you need?</h2>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
        {CREATIVE_CATEGORIES.map((slug) => {
          return (
            <li key={slug}>
              <Link
                href={`/browse?category=${slug}`}
                className="flex h-full min-h-24 flex-col items-center justify-center gap-2 rounded-xl border bg-card p-3 text-center transition-colors hover:border-primary hover:bg-accent"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-primary">
                  <CategoryIcon category={slug} className="size-5" />
                </span>
                <span className="text-xs leading-tight font-medium sm:text-sm">{CATEGORY_LABELS[slug]}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
