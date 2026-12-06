import { getCreativeCards } from "@/lib/creatives"
import { Hero } from "@/components/landing/hero"
import { CategoryTiles } from "@/components/landing/category-tiles"
import { CreativeStrip } from "@/components/landing/creative-strip"
import { HowItWorks } from "@/components/landing/how-it-works"
import { WhyUs } from "@/components/landing/why-us"
import { CreatorCta } from "@/components/landing/creator-cta"

export default async function Home() {
  const [availableNow, top] = await Promise.all([
    getCreativeCards({ availableNow: true, limit: 8 }),
    getCreativeCards({ limit: 8 }),
  ])
  // Don't show the same people twice.
  const shown = new Set(availableNow.map((c) => c.userId))
  const popular = top.filter((c) => !shown.has(c.userId)).slice(0, 8)

  return (
    <>
      <Hero />
      <CategoryTiles />
      <CreativeStrip title="Available now" href="/browse?now=1" creatives={availableNow} />
      <CreativeStrip title="Popular creatives" href="/browse" creatives={popular} />
      <HowItWorks />
      <WhyUs />
      <CreatorCta />
    </>
  )
}
