import { z } from "zod"
import { CITIES, REGION_NAMES } from "@/lib/cities"

const email = z.email({ error: "Enter a valid email" })

export const signUpSchema = z
  .object({
    email,
    password: z.string().min(8, { error: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, { error: "Password must be at least 8 characters" }),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export const signInSchema = z.object({
  email,
  password: z.string().min(1, { error: "Enter your password" }),
})

// "+91 98765 43210", "+91 98765-43210", "098765 43210" and "9876543210" all become +919876543210,
// the one format the database allows.
const phone = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""))
  .pipe(z.string().regex(/^[6-9][0-9]{9}$/, { error: "Enter a valid 10-digit Indian mobile number" }))
  .transform((digits) => `+91${digits}`)

export const onboardingSchema = z.object({
  role: z.enum(["client", "creative"]),
  full_name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters" })
    .max(60, { error: "Name must be 60 characters or fewer" }),
  city: z.enum(CITIES, { message: "Select a city" }),
  phone,
})

// Must match the check constraint on creative_categories.category.
export const CREATIVE_CATEGORIES = [
  "photographer",
  "videographer",
  "editor",
  "musician",
  "dj",
  "chef",
  "artist",
  "fashion_designer",
  "makeup_artist",
] as const

export type CreativeCategory = (typeof CREATIVE_CATEGORIES)[number]

export function isCategory(value: string): value is CreativeCategory {
  return (CREATIVE_CATEGORIES as readonly string[]).includes(value)
}

// Empty optional fields are stored as null, not "".
const optionalText = (max: number, error: string) =>
  z
    .string()
    .trim()
    .max(max, { error })
    .transform((s) => s || null)

// People paste "@riya.clicks" or "https://www.instagram.com/riya.clicks/?hl=en";
// only the handle is stored.
const instagram = z
  .string()
  .trim()
  .transform((s) =>
    s
      .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, ""),
  )
  .refine((s) => s === "" || /^[A-Za-z0-9._]{1,30}$/.test(s), {
    error: "Enter a valid Instagram handle",
  })
  .transform((s) => s || null)

const creativePackage = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Package name must be at least 2 characters" })
    .max(60, { error: "Package name must be 60 characters or fewer" }),
  // Up to 9 digits so it always fits the integer column.
  price: z
    .string()
    .trim()
    .regex(/^[0-9]{1,9}$/, { error: "Enter each package price in whole rupees" })
    .transform(Number),
  description: optionalText(300, "Package description must be 300 characters or fewer"),
})

export const creativeProfileSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { error: "Link must be at least 3 characters" })
    .max(40, { error: "Link must be 40 characters or fewer" })
    .regex(/^[a-z0-9-]+$/, { error: "Link can only use lowercase letters, numbers and hyphens" }),
  categories: z
    .array(z.enum(CREATIVE_CATEGORIES, { message: "Pick a valid category" }))
    .min(1, { error: "Pick at least one category" })
    .transform((list) => [...new Set(list)]),
  bio: optionalText(300, "Bio must be 300 characters or fewer"),
  instagram,
  area: optionalText(60, "Area must be 60 characters or fewer"),
  packages: z.array(creativePackage).max(5, { error: "You can add at most 5 packages" }),
  asap_surcharge_pct: z
    .string()
    .trim()
    .transform((s) => s || "0")
    .pipe(z.string().regex(/^[0-9]{1,3}$/, { error: "Enter the urgent booking fee as a whole number" }))
    .transform(Number)
    .pipe(z.number().max(100, { error: "Urgent booking fee can be at most 100%" })),
})

const fullName = z
  .string()
  .trim()
  .min(2, { error: "Name must be at least 2 characters" })
  .max(60, { error: "Name must be 60 characters or fewer" })

export const accountSchema = z.object({
  full_name: fullName,
  city: z.enum(CITIES, { message: "Select a city" }),
  phone,
  address_line: optionalText(120, "Address must be 120 characters or fewer"),
  locality: optionalText(60, "Locality must be 60 characters or fewer"),
  pincode: z
    .string()
    .trim()
    .refine((s) => s === "" || /^[1-9][0-9]{5}$/.test(s), { error: "Enter a 6-digit pincode" })
    .transform((s) => s || null),
})

export const PREFERRED_CONTACTS = ["whatsapp", "call", "either"] as const
export const BEST_TIMES = ["morning", "afternoon", "evening", "anytime"] as const

export const contactPrefsSchema = z.object({
  preferred_contact: z.enum(PREFERRED_CONTACTS, { message: "Pick how people should contact you" }),
  best_time: z.enum(BEST_TIMES, { message: "Pick a time" }),
})

export const browsePrefsSchema = z.object({
  default_browse_city: z
    .union([z.enum(CITIES), z.enum(REGION_NAMES as [string, ...string[]]), z.literal("")], {
      message: "Select a city",
    })
    .transform((s) => s || null),
})

export const passwordSchema = z
  .object({
    current_password: z.string().min(1, { error: "Enter your current password" }),
    new_password: z.string().min(8, { error: "New password must be at least 8 characters" }),
    confirm_password: z.string(),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  })

// ---------- Bookings ----------

const optionalWholeRupees = z
  .string()
  .trim()
  .refine((s) => s === "" || /^[0-9]{1,9}$/.test(s), { error: "Enter your budget in whole rupees" })
  .transform((s) => (s ? Number(s) : null))

export const bookingSchema = z
  .object({
    creative_id: z.uuid({ error: "Something went wrong. Please reload and try again." }),
    // "" means a custom request with no package.
    package_id: z.union([z.uuid(), z.literal("")]).transform((s) => s || null),
    urgency: z.enum(["asap", "scheduled"], { message: "Choose when you need them" }),
    event_date: z.string().trim(),
    start_time: z.string().trim(),
    city: z.enum(CITIES, { message: "Select the city" }),
    venue: z
      .string()
      .trim()
      .min(2, { error: "Enter the area or venue" })
      .max(120, { error: "Area or venue must be 120 characters or fewer" }),
    details: optionalText(500, "Details must be 500 characters or fewer"),
    budget: optionalWholeRupees,
  })
  .superRefine((v, ctx) => {
    if (!v.package_id && !v.details) {
      ctx.addIssue({ code: "custom", message: "Describe what you need for a custom package", path: ["details"] })
    }
    if (v.urgency !== "scheduled") return
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.event_date)) {
      ctx.addIssue({ code: "custom", message: "Pick a date", path: ["event_date"] })
    }
    if (!/^\d{2}:\d{2}$/.test(v.start_time)) {
      ctx.addIssue({ code: "custom", message: "Pick a start time", path: ["start_time"] })
    }
  })
  .transform((v) =>
    v.urgency === "asap" ? { ...v, event_date: null, start_time: null } : v,
  )

export const BOOKING_STATUSES = ["pending", "accepted", "declined", "cancelled"] as const

export const bookingStatusSchema = z.object({
  booking_id: z.uuid(),
  status: z.enum(["accepted", "declined", "cancelled"]),
  note: optionalText(200, "Keep the note under 200 characters"),
})

export const reviewSchema = z.object({
  booking_id: z.uuid(),
  rating: z.coerce
    .number({ error: "Pick a star rating" })
    .int()
    .min(1, { error: "Pick a star rating" })
    .max(5, { error: "Pick a star rating" }),
  comment: optionalText(500, "Review must be 500 characters or fewer"),
})

// ---------- Portfolio ----------

// Same hosts as the check constraint on portfolio_videos.url.
export const videoLinkSchema = z.object({
  url: z
    .string()
    .trim()
    .transform((s) => s.replace(/^http:\/\//i, "https://"))
    .refine(
      (s) => /^https:\/\/([a-z0-9-]+\.)?(youtube\.com|youtu\.be|vimeo\.com|instagram\.com)\//.test(s),
      { error: "Paste a YouTube, Vimeo or Instagram link" },
    ),
})
