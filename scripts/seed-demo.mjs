// Adds (or with --remove, deletes) demo creatives so Browse isn't empty
// while testing. Uses the secret key, so it only ever runs from a laptop.
//
//   npm run seed:demo
//   npm run seed:demo -- --remove
//
// Demo accounts use the reserved .invalid domain, so they can never receive
// email, and every demo phone is DEMO_PHONE so WhatsApp buttons never
// message a stranger. Bios say "Demo profile" so nobody mistakes them for real.
import { createClient } from "@supabase/supabase-js"
import { randomBytes } from "node:crypto"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY
const phone = process.env.DEMO_PHONE
if (!url || !secret) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local")
if (!/^\+91[6-9]\d{9}$/.test(phone ?? "")) throw new Error("Set DEMO_PHONE in .env.local as +91XXXXXXXXXX")

const DOMAIN = "demo.trialapp.invalid"
const supabase = createClient(url, secret, { auth: { persistSession: false } })

const DEMOS = [
  { name: "Aarav Mehta", city: "Delhi", area: "Hauz Khas", cats: ["photographer", "videographer"], now: true, pct: 20,
    packages: [["Party coverage (3 hrs)", 9000], ["Half-day shoot", 15000], ["Wedding day", 45000]] },
  { name: "Riya Kapoor", city: "Gurugram", area: "DLF Phase 4", cats: ["makeup_artist"], now: true, pct: 15,
    packages: [["Party makeup", 4000], ["Bridal makeup", 25000]] },
  { name: "Kabir Singh", city: "Noida", area: "Sector 18", cats: ["dj"], now: false, pct: 25,
    packages: [["House party (4 hrs)", 12000], ["Wedding sangeet", 35000]] },
  { name: "Meera Iyer", city: "Delhi", area: "Saket", cats: ["chef"], now: true, pct: 10,
    packages: [["Dinner for 6", 8000], ["Party menu for 25", 30000]] },
  { name: "Ishaan Verma", city: "Delhi", area: "Lajpat Nagar", cats: ["musician"], now: false, pct: 0,
    packages: [["Acoustic set (1 hr)", 10000], ["Live band (3 hrs)", 60000]] },
  { name: "Ananya Rao", city: "Mumbai", area: "Bandra West", cats: ["fashion_designer"], now: false, pct: 0,
    packages: [["Styling session", 6000], ["Custom outfit", 20000]] },
  { name: "Vihaan Shah", city: "Mumbai", area: "Andheri West", cats: ["photographer", "editor"], now: true, pct: 20,
    packages: [["Portrait session", 7000], ["Product shoot", 18000]] },
  { name: "Sara D'Souza", city: "Navi Mumbai", area: "Vashi", cats: ["artist"], now: false, pct: 0,
    packages: [["Live event painting", 15000], ["Portrait commission", 9000]] },
]

function slugify(name) {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-demo`
}

async function demoUsers() {
  const found = []
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw error
    found.push(...data.users.filter((u) => u.email?.endsWith(`@${DOMAIN}`)))
    if (data.users.length < 1000) return found
  }
}

async function remove() {
  const users = await demoUsers()
  for (const u of users) {
    // Deleting the auth user cascades to every row that belongs to them.
    const { error } = await supabase.auth.admin.deleteUser(u.id)
    if (error) throw error
  }
  console.log(`Removed ${users.length} demo creatives.`)
}

async function add() {
  const existing = new Set((await demoUsers()).map((u) => u.email))
  let added = 0
  for (const d of DEMOS) {
    const slug = slugify(d.name)
    const email = `${slug}@${DOMAIN}`
    if (existing.has(email)) continue

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password: randomBytes(24).toString("base64url"),
      email_confirm: true,
    })
    if (error) throw error
    const id = data.user.id

    const steps = [
      supabase.from("profiles").insert({ id, role: "creative", full_name: d.name, city: d.city }),
      supabase.from("contact_details").insert({ user_id: id, phone }),
      supabase.from("creative_profiles").insert({
        user_id: id,
        slug,
        bio: `Demo profile for testing. ${d.name.split(" ")[0]} works across ${d.city} and nearby.`,
        area: d.area,
        published: true,
        asap_surcharge_pct: d.pct,
        available_until: d.now ? new Date(Date.now() + 8 * 3600_000).toISOString() : null,
      }),
      supabase.from("creative_categories").insert(d.cats.map((category) => ({ user_id: id, category }))),
      supabase.from("creative_packages").insert(
        d.packages.map(([name, price], position) => ({ user_id: id, name, price, position })),
      ),
    ]
    // In order: each row needs the one before it.
    for (const step of steps) {
      const { error: stepError } = await step
      if (stepError) throw stepError
    }
    added += 1
  }
  console.log(`Added ${added} demo creatives (${DEMOS.length - added} already existed).`)
}

await (process.argv.includes("--remove") ? remove() : add())
