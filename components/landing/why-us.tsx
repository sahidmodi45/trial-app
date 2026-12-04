import { BadgeIndianRupee, ShieldCheck, Star, Zap } from "lucide-react"

const POINTS = [
  { title: "Fast", text: "“Available now” creatives can be with you in hours.", icon: Zap },
  { title: "Clear prices", text: "Packages are priced up front. No surprises.", icon: BadgeIndianRupee },
  { title: "Real reviews", text: "Only clients with a confirmed booking can review.", icon: Star },
  { title: "Private", text: "Your number is shared only after a booking is accepted.", icon: ShieldCheck },
] as const

export function WhyUs() {
  return (
    <section className="bg-muted/60">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold">Why book here</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {POINTS.map(({ title, text, icon: Icon }) => (
            <li key={title} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
              <Icon className="size-6 text-primary" aria-hidden />
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
