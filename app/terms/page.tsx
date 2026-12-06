import type { Metadata } from "next"
import { ProsePage } from "@/components/content/prose-page"

export const metadata: Metadata = { title: "Terms of use" }

// Plain-language starting point. Have a lawyer review before a public launch.
export default function TermsPage() {
  return (
    <ProsePage title="Terms of use" updated="4 Dec 2026">
      <p>
        Trial App is a marketplace that connects clients with independent creatives (such as photographers,
        musicians, chefs and makeup artists). By using it you agree to these terms.
      </p>
      <h2>What we do</h2>
      <p>
        We let creatives list their work and packages, and let clients send booking requests. We are not a party to
        the agreement between a client and a creative, and we do not employ creatives.
      </p>
      <h2>Bookings and payment</h2>
      <ul>
        <li>A booking is confirmed only when the creative accepts it.</li>
        <li>Prices shown are set by creatives. Clients pay creatives directly; we do not handle payments.</li>
        <li>Cancellation terms, deposits and refunds are agreed between client and creative.</li>
      </ul>
      <h2>Your account</h2>
      <ul>
        <li>Give accurate details, including a phone number you can be reached on.</li>
        <li>Keep your password safe. You are responsible for activity on your account.</li>
        <li>Creatives must only upload work they made or have the right to show.</li>
      </ul>
      <h2>Not allowed</h2>
      <ul>
        <li>Fake profiles, fake reviews or misleading prices.</li>
        <li>Using contact details from a booking for spam or anything other than that booking.</li>
        <li>Harassment, discrimination or illegal activity.</li>
      </ul>
      <p>We may remove content or suspend accounts that break these rules.</p>
      <h2>Liability</h2>
      <p>
        Creatives are responsible for the services they provide. To the extent the law allows, Trial App is not
        liable for the quality of services, disputes between users, or losses arising from a booking.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms. Continuing to use Trial App after a change means you accept it.</p>
    </ProsePage>
  )
}
