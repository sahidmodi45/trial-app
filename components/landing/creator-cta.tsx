import Link from "next/link"
import { Check } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const PERKS = [
  "Free to join and list your portfolio",
  "Set your own packages and prices",
  "Turn on “Available now” for last-minute gigs",
  "Clients contact you directly on WhatsApp",
]

export function CreatorCta() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="flex flex-col gap-5 rounded-2xl bg-primary p-6 text-primary-foreground sm:p-10">
        <h2 className="text-2xl font-bold sm:text-3xl">Are you a creative? Get booked.</h2>
        <ul className="flex flex-col gap-2">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <Check className="mt-0.5 size-5 shrink-0" aria-hidden />
              {perk}
            </li>
          ))}
        </ul>
        <Link
          href="/signup?role=creative"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "h-12 w-full px-6 text-base sm:w-fit",
          )}
        >
          Join as a creative
        </Link>
      </div>
    </section>
  )
}
