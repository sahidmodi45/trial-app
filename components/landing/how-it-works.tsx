import { CalendarCheck, MessageCircle, Search, Send } from "lucide-react"

const STEPS = [
  { title: "Find", text: "Browse portfolios, packages and reviews in your city.", icon: Search },
  { title: "Request", text: "Ask for right now or pick a date. No payment up front.", icon: Send },
  { title: "Confirm", text: "The creative accepts, usually within hours for urgent requests.", icon: CalendarCheck },
  { title: "Connect", text: "You both see each other's number. Sort the details on WhatsApp.", icon: MessageCircle },
] as const

export function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <h2 className="mb-6 text-2xl font-bold">How it works</h2>
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ title, text, icon: Icon }, i) => (
          <li key={title} className="flex gap-4 sm:flex-col sm:gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Icon className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
