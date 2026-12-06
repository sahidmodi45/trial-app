import type { Metadata } from "next"
import { ProsePage } from "@/components/content/prose-page"

export const metadata: Metadata = {
  title: "Help & FAQ",
  description: "How booking works on Trial App, for clients and creatives.",
}

const FAQ = [
  {
    q: "How do I book someone?",
    a: "Open a creative's page, tap “Request a booking”, choose a package (or ask for a custom one), say when and where, and send. The creative accepts or declines. Once they accept, you both see each other's phone number and can talk on WhatsApp.",
  },
  {
    q: "Can I get someone today?",
    a: "Yes. Choose “As soon as possible” when you book, or tap “Find someone now” to see creatives who have marked themselves available for the next few hours. Some creatives charge an urgent fee, shown before you send.",
  },
  {
    q: "How do I pay?",
    a: "You pay the creative directly, the way you agree with them (UPI, cash or bank transfer). Trial App doesn't take payments or charge clients any booking fee.",
  },
  {
    q: "What if nobody replies?",
    a: "Urgent requests without a reply in 3 hours show as “No reply”. You can cancel and book someone else at any time before the booking is confirmed.",
  },
  {
    q: "Can I cancel?",
    a: "Clients can cancel a request or a confirmed booking from the booking page. Please let the creative know as early as possible, and agree any cancellation terms with them directly.",
  },
  {
    q: "Who can see my phone number and address?",
    a: "Only you, until you have an accepted booking. Then the other person on that booking can see them so you can coordinate.",
  },
  {
    q: "How do reviews work?",
    a: "Only a client with a confirmed booking can review, once the booking date has passed. That keeps reviews honest.",
  },
  {
    q: "I'm a creative. How do I get more bookings?",
    a: "Add at least 3 strong portfolio photos with your best one as the cover, clear packages with prices, and a profile photo. Turn on “Available now” when you're free for last-minute work: you'll appear at the top of Browse. Reply to requests quickly.",
  },
  {
    q: "Does it cost creatives anything?",
    a: "Listing is free. Featured placement (top of Browse with a Featured badge) is available. Contact us to ask about it.",
  },
]

export default function HelpPage() {
  return (
    <ProsePage title="Help & FAQ">
      <div className="flex flex-col divide-y rounded-xl border bg-card">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group p-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {q}
              <span aria-hidden className="text-xl text-muted-foreground transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-sm">{a}</p>
          </details>
        ))}
      </div>
    </ProsePage>
  )
}
