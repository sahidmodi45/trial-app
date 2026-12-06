import { ChevronDown } from "lucide-react"

import { REGION_NAMES, REGIONS, isCity, isRegion } from "@/lib/cities"

// A native <select> so it works without JavaScript and submits with any form.
export function CitySelect({
  name,
  defaultValue,
  required,
  includeAll,
  allLabel = "All cities",
  includeRegions,
  onChange,
}: {
  name: string
  defaultValue?: string
  required?: boolean
  includeAll?: boolean
  allLabel?: string
  // Adds "All of Delhi NCR" style options, for filters.
  includeRegions?: boolean
  // Pass to control it, so a form action's reset can't change the choice.
  onChange?: (value: string) => void
}) {
  // A city we no longer list (from before the NCR + Mumbai launch) shows as
  // unselected, so saving never silently swaps it for the first option.
  const known = defaultValue && (isCity(defaultValue) || (includeRegions && isRegion(defaultValue)))
  const value = known ? defaultValue : ""
  const controlled = onChange
    ? { value, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value) }
    : { defaultValue: value }

  return (
    <div className="relative w-full">
      <select
        id={name}
        name={name}
        {...controlled}
        required={required}
        className="h-11 w-full appearance-none dark:[color-scheme:dark] rounded-lg border border-input bg-transparent px-2.5 pr-9 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
      >
        {includeAll ? (
          <option value="" className="bg-popover text-popover-foreground">{allLabel}</option>
        ) : (
          !value && (
            <option value="" disabled className="bg-popover text-popover-foreground">
              Select your city
            </option>
          )
        )}
        {REGION_NAMES.map((region) => (
          <optgroup key={region} label={region} className="bg-popover text-popover-foreground">
            {includeRegions && (
              <option value={region} className="bg-popover text-popover-foreground">
                All of {region}
              </option>
            )}
            {REGIONS[region].map((city) => (
              <option key={city} value={city} className="bg-popover text-popover-foreground">
                {city}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
