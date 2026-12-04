"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"
import { Search, Zap } from "lucide-react"
import { CitySelect } from "@/components/city-select"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

// Filters live in the URL, so a filtered list can be shared and the back
// button works. The form also works as a plain GET form without JavaScript.
export function BrowseFilters({ place }: { place: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    startTransition(() => router.replace(`/browse?${next}`, { scroll: false }))
  }

  return (
    <form
      action="/browse"
      onSubmit={(e) => {
        e.preventDefault()
        update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() || null })
      }}
      className="flex flex-col gap-3"
      data-pending={pending || undefined}
    >
      {params.get("category") && <input type="hidden" name="category" value={params.get("category")!} />}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          name="q"
          defaultValue={params.get("q") ?? ""}
          placeholder="Search by name"
          aria-label="Search by name"
          className="h-11 pl-9"
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
        <CitySelect
          name="place"
          defaultValue={place === "all" ? "" : place}
          includeAll
          includeRegions
          allLabel="All cities"
          onChange={(value) => update({ place: value || "all" })}
        />
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 text-sm font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-4 text-good" aria-hidden />
            Available now
          </span>
          <Switch
            checked={params.get("now") === "1"}
            onCheckedChange={(checked) => update({ now: checked ? "1" : null })}
          />
        </label>
      </div>
    </form>
  )
}
