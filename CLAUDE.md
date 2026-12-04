@AGENTS.md

# Trial App

An "Urban Company for creative services" in India. Clients find and book creatives (photographers, videographers, editors, musicians, DJs, chefs, painters, fashion designers, makeup artists) in Delhi NCR and Mumbai (lib/cities.ts). Creatives list a profile and a portfolio. A client sends a booking request, either "as soon as possible" or for a date and time; the creative accepts or declines; once it is accepted, both see each other's phone number and a WhatsApp button. No payments, no chat. Premium ("featured") listings are sold offline and switched on by an admin.

## Stack

Next.js (App Router, TypeScript), Tailwind + shadcn/ui, Supabase (Postgres, Auth with email+password, Storage, RLS), Vercel (auto-deploys main), Supabase CLI via npx (migrations in supabase/migrations).

## Commands

npm run dev | build | lint | typecheck
npm run db:new -- <name>          create a migration file
npm run db:push                   apply new migrations to the linked Supabase project
npm run db:types                  regenerate lib/database.types.ts after any schema change
npm run seed:demo [-- --remove]   add or remove demo creatives (needs SUPABASE_SECRET_KEY in .env.local)

## Where things live

app/                  pages; each page's writes live in actions.ts next to it (Server Actions)
components/ui/        shadcn components; add with "npx shadcn@latest add <name>"; do not hand-edit
components/           app components grouped by feature (landing, profile, ...)
lib/supabase/         clients: client.ts (browser), server.ts (server), proxy.ts (session refresh)
lib/auth.ts           getUser / requireUser / requireProfile; use these to protect pages
lib/validation.ts     zod schemas for every form
lib/format.ts, storage.ts, labels.ts, settings.ts, cities.ts   helpers
supabase/migrations/  the database schema, in order
docs/                 ARCHITECTURE.md (how it works), RUNBOOK.md (how to operate it)

## Data (the migrations are the source of truth)

profiles (role client|creative, full_name, city, avatar_path; creatives public, clients visible only to themselves)
contact_details (phone +91XXXXXXXXXX, address_line, locality, pincode; private to the owner)
user_settings (preferred_contact, best_time, default_browse_city; private; a missing row means the defaults in lib/settings.ts)
creative_profiles (slug, bio, instagram, area, published, accepting_bookings, available_until (the "Available now" window, max 12 h), asap_surcharge_pct, featured (admin only: no grant; set it in the SQL editor); one per creative)
creative_categories, creative_packages (name, price in rupees), portfolio_photos, portfolio_videos
bookings (status pending|accepted|declined|cancelled, urgency asap|scheduled, package name/price copied at request time). No insert/update grants: created by the request_booking function, changed by set_booking_status.
reviews (one per accepted booking, written by the client after the event date through submit_review; public), creative_ratings (view: average and count per creative)
saved_creatives (a user's shortlist; private)
Buckets (public): "portfolio" (webp photos), "portfolio-videos", "avatars" (webp). Paths are <user_id>/...; the DB stores paths and lib/storage.ts turns them into URLs.
Upserts fail with 42501 because user_id has no update grant: select, then insert or update.

## Security rules (enforced in the database; never rely on the UI alone)

- Every table has RLS on and explicit GRANTs in its migration. A new table without grants fails with "permission denied".
- Creatives, portfolios, categories and basic profiles are public. Users edit only their own data.
- Phone numbers and addresses live only in contact_details. They are visible to the owner, and to the other person on an ACCEPTED booking.
- Bookings are visible only to their client and creative. Status changes ONLY through the set_booking_status database function: the creative accepts or declines a pending booking; the client cancels a pending or accepted one.
- The secret key (SUPABASE_SECRET_KEY) is only for scripts/. Never import it in app/ or components/, and never prefix it NEXT_PUBLIC_.
- On the server, identify the user with lib/auth.ts (getClaims inside). Never trust getSession() on the server.

## Conventions

- Server Components by default. Add "use client" only for interactivity (uploads, buttons with a pending state).
- Reads happen in Server Components. Writes happen in Server Actions (actions.ts), which validate with zod, call Supabase, then revalidatePath or redirect.
- Schema changes: a NEW migration (npm run db:new) containing the table, RLS, policies and grants together; then db:push and db:types. Never edit an old migration. Never change tables in the Supabase dashboard.
- Mobile first: design at 375px wide, tap targets of 44px or more, single-column forms.
- Money is whole rupees (int), shown with formatINR. Dates are 'YYYY-MM-DD', shown with formatDate (IST).
- Phone numbers are stored as +91XXXXXXXXXX.
- Keep files small and names plain. Comment the why, not the what.
- Free tiers only. Do not add paid services, ORMs, state libraries or API routes.

## Definition of done (every change)

build, lint and typecheck pass; checked at 375px in the browser; tested on the Vercel preview on a phone; migration pushed and types regenerated if the schema changed; the Status section below updated if something significant changed.

## Git

One branch per change (git switch -c <name>/<task>) -> commit -> push -> gh pr create --fill -> test the preview URL -> merge. main deploys to production automatically.

## Status

Built: config, layout, header, footer, landing (hero, categories, available-now and popular strips, how-it-works, why-us, creator CTA), auth + onboarding (keeps ?next= and ?role= through sign-up), forgot/reset password, bottom tab bar, creative profile editor (up to 5 packages, urgent fee), profile view and edit with avatar upload, settings, portfolio manager (/dashboard/portfolio: photos with cover and order, video links and short uploads), browse (/browse: category, city or region, available now, name search; preselects default_browse_city), public creative page (/c/<slug>: gallery, videos, packages, reviews, save, share), booking request (/c/<slug>/book: package or custom, ASAP or scheduled), bookings list and detail (/dashboard/bookings: accept, decline, cancel, contact reveal with WhatsApp and call, reviews), dashboards for both roles (setup checklist, available-now toggle, requests, upcoming), saved creatives (/dashboard/saved), help, terms, privacy, 404/error/loading pages, sitemap, robots, manifest, demo seed script.
Next: email or push notifications for new requests (pages auto-refresh every 30 s for now), admin page for featured listings and moderation.
Later: payments and commission (Razorpay), email change, account deletion, language.
