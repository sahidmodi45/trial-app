// Launch cities: Delhi NCR first, then Mumbai. To open a new city, add a
// region here; every form and filter reads from this list.
export const REGIONS = {
  "Delhi NCR": ["Delhi", "Gurugram", "Noida", "Greater Noida", "Ghaziabad", "Faridabad"],
  "Mumbai Region": ["Mumbai", "Navi Mumbai", "Thane"],
} as const

export type Region = keyof typeof REGIONS

// "as const" makes this a fixed set: the form rules accept only these values.
export const CITIES = Object.values(REGIONS).flat() as unknown as readonly [
  (typeof REGIONS)[Region][number],
  ...(typeof REGIONS)[Region][number][],
]

export type City = (typeof CITIES)[number]

export const REGION_NAMES = Object.keys(REGIONS) as Region[]

export function isRegion(value: string): value is Region {
  return value in REGIONS
}

export function isCity(value: string): value is City {
  return (CITIES as readonly string[]).includes(value)
}

// Browse can filter by a whole region ("Delhi NCR") or one city.
export function citiesFor(place: string): readonly string[] {
  if (isRegion(place)) return REGIONS[place]
  if (isCity(place)) return [place]
  return []
}

export function regionOf(city: string): Region | null {
  return REGION_NAMES.find((r) => (REGIONS[r] as readonly string[]).includes(city)) ?? null
}
