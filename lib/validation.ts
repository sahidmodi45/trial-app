import { z } from "zod"
import { CITIES } from "@/lib/cities"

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

export const CREATIVE_CATEGORIES = ["photographer", "videographer", "editor", "artist"] as const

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
  packages: z.array(creativePackage).max(3, { error: "You can add at most 3 packages" }),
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
    .union([z.enum(CITIES), z.literal("")], { message: "Select a city" })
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
