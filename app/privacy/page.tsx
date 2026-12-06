import type { Metadata } from "next"
import { ProsePage } from "@/components/content/prose-page"

export const metadata: Metadata = { title: "Privacy policy" }

// Plain-language starting point. Have a lawyer review before a public launch.
export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy policy" updated="4 Dec 2026">
      <h2>What we collect</h2>
      <ul>
        <li>Account: email address and password (stored hashed by our auth provider).</li>
        <li>Profile: name, city, profile photo, and for creatives their portfolio, packages and bio.</li>
        <li>Contact details: phone number and, if you add it, your address.</li>
        <li>Bookings and reviews you send or receive.</li>
      </ul>
      <h2>Who can see it</h2>
      <ul>
        <li>Creative profiles, portfolios, packages and reviews are public.</li>
        <li>Client profiles are private, except to creatives you send a request to.</li>
        <li>
          Your phone number, address and contact preferences are private. They are shown only to the other person
          on a booking that has been accepted.
        </li>
      </ul>
      <h2>Photos</h2>
      <p>
        Photos are re-encoded in your browser before upload, which removes hidden location (GPS) data from phone
        pictures.
      </p>
      <h2>Where it is stored</h2>
      <p>
        Data is stored with Supabase and the site is hosted on Vercel. We do not sell your data or use it for
        advertising.
      </p>
      <h2>Your choices</h2>
      <p>
        You can edit your details any time from your profile. To delete your account and data, contact us and we
        will remove it.
      </p>
    </ProsePage>
  )
}
