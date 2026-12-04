"use client"

import { useActionState, useState } from "react"
import { CalendarDays, Zap } from "lucide-react"
import { CitySelect } from "@/components/city-select"
import { FormMessage } from "@/components/profile/form-message"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { asapPrice } from "@/lib/bookings"
import { formatINR } from "@/lib/format"
import { cn } from "@/lib/utils"
import { requestBooking } from "./actions"

type Pkg = { id: string; name: string; price: number; description: string | null }

type Props = {
  creativeId: string
  firstName: string
  packages: Pkg[]
  surchargePct: number
  availableNow: boolean
  today: string
  maxDate: string
  initial: { packageId: string; city: string; venue: string }
}

const choice =
  "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50"

export function BookingForm({
  creativeId,
  firstName,
  packages,
  surchargePct,
  availableNow,
  today,
  maxDate,
  initial,
}: Props) {
  const [state, formAction, pending] = useActionState(requestBooking, undefined)
  // Controlled, so a failed submit doesn't wipe what the client typed.
  const [packageId, setPackageId] = useState(initial.packageId)
  const [urgency, setUrgency] = useState<"asap" | "scheduled">(availableNow ? "asap" : "scheduled")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [city, setCity] = useState(initial.city)
  const [venue, setVenue] = useState(initial.venue)
  const [details, setDetails] = useState("")
  const [budget, setBudget] = useState("")

  const pkg = packages.find((p) => p.id === packageId)
  const total = pkg ? (urgency === "asap" ? asapPrice(pkg.price, surchargePct) : pkg.price) : null

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="creative_id" value={creativeId} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold">1. What do you need?</legend>
        {packages.map((p) => (
          <label key={p.id} className={cn(choice, packageId === p.id ? "border-primary bg-primary/5" : "border-input")}>
            <input
              type="radio"
              name="package_id"
              value={p.id}
              checked={packageId === p.id}
              onChange={() => setPackageId(p.id)}
              className="mt-1 size-4 accent-primary"
            />
            <span className="flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{p.name}</span>
                <span className="font-semibold">{formatINR(p.price)}</span>
              </span>
              {p.description && (
                <span className="mt-0.5 block text-sm text-muted-foreground">{p.description}</span>
              )}
            </span>
          </label>
        ))}
        <label className={cn(choice, packageId === "" ? "border-primary bg-primary/5" : "border-input")}>
          <input
            type="radio"
            name="package_id"
            value=""
            checked={packageId === ""}
            onChange={() => setPackageId("")}
            className="mt-1 size-4 accent-primary"
          />
          <span>
            <span className="font-medium">Custom package</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              Describe what you need below; {firstName} will reply with a quote.
            </span>
          </span>
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold">2. When?</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "asap", label: "As soon as possible", icon: Zap },
              { value: "scheduled", label: "Pick a date", icon: CalendarDays },
            ] as const
          ).map(({ value, label, icon: Icon }) => (
            <label
              key={value}
              className={cn(choice, "flex-col items-center gap-1 text-center text-sm font-medium", urgency === value ? "border-primary bg-primary/5" : "border-input")}
            >
              <input
                type="radio"
                name="urgency"
                value={value}
                checked={urgency === value}
                onChange={() => setUrgency(value)}
                className="sr-only"
              />
              <Icon className={cn("size-5", value === "asap" ? "text-good" : "text-primary")} aria-hidden />
              {label}
            </label>
          ))}
        </div>
        {urgency === "asap" ? (
          <p className="text-sm text-muted-foreground">
            {availableNow
              ? `${firstName} is available right now. `
              : `${firstName} hasn't marked themselves available right now, so a reply may take longer. `}
            {surchargePct > 0 && `Urgent bookings cost ${surchargePct}% extra.`}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="event_date">Date</Label>
              <Input
                id="event_date"
                name="event_date"
                type="date"
                required
                min={today}
                max={maxDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="start_time">Start time</Label>
              <Input
                id="start_time"
                name="start_time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-11"
              />
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 font-semibold">3. Where?</legend>
        <div className="flex flex-col gap-2">
          <Label htmlFor="city">City</Label>
          <CitySelect name="city" required defaultValue={city} onChange={setCity} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="venue">Area or venue</Label>
          <Input
            id="venue"
            name="venue"
            required
            minLength={2}
            maxLength={120}
            placeholder="e.g. DLF Phase 3, or The Leela Ambience"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="h-11"
          />
          <p className="text-xs text-muted-foreground">
            Your full address and phone are shared only if {firstName} accepts.
          </p>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 font-semibold">4. Details</legend>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="details">{packageId === "" ? "What do you need?" : "Anything to add? (optional)"}</Label>
            <span className={cn("text-xs", details.length > 500 ? "text-destructive" : "text-muted-foreground")}>
              {details.length}/500
            </span>
          </div>
          <Textarea
            id="details"
            name="details"
            required={packageId === ""}
            maxLength={500}
            rows={4}
            placeholder="Occasion, number of guests, hours needed, style you like..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>
        {packageId === "" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="budget">Your budget (optional)</Label>
            <div className="flex gap-2">
              <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-muted-foreground">₹</span>
              <Input
                id="budget"
                name="budget"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={9}
                placeholder="10000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="h-11"
              />
            </div>
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-3 rounded-xl bg-muted p-4 text-sm">
        {total !== null ? (
          <div className="flex items-baseline justify-between">
            <span>Price{urgency === "asap" && surchargePct > 0 ? " (incl. urgent fee)" : ""}</span>
            <span className="text-lg font-bold">{formatINR(total)}</span>
          </div>
        ) : (
          <p>{firstName} will reply with a price for your custom request.</p>
        )}
        <p className="text-muted-foreground">
          No payment now. You pay {firstName} directly once you&apos;ve agreed on the details.
        </p>
      </div>

      <FormMessage error={state?.error} />
      <Button type="submit" disabled={pending} className="h-12 w-full text-base">
        {pending ? "Sending..." : "Send booking request"}
      </Button>
    </form>
  )
}
