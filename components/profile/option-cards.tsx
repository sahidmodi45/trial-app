import { cn } from "@/lib/utils"

// Native radios styled as tappable cards (same look as the category picker).
// Native inputs submit with the form and work with the keyboard for free.
export function OptionCards<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  columns = 2,
}: {
  name: string
  legend: string
  options: readonly { value: T; label: string }[]
  value: string
  onChange: (value: T) => void
  columns?: 2 | 3
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((option) => {
          const checked = value === option.value
          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                checked ? "border-primary bg-primary/5" : "border-input",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="size-4 accent-primary"
              />
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
