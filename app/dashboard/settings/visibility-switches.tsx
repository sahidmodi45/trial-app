"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setCreativeVisibility } from "./actions";
import { FormMessage } from "@/components/profile/form-message";
import { Switch } from "@/components/ui/switch";

type Field = "published" | "accepting_bookings";

const ROWS: { field: Field; label: string; help: string }[] = [
  {
    field: "published",
    label: "Show my profile in Browse",
    help: "Clients can find you once your profile has a category and a package.",
  },
  {
    field: "accepting_bookings",
    label: "Accepting new bookings",
    help: "Turn off when you're busy. Your profile stays visible, but clients can't send new requests.",
  },
];

// Each switch saves as soon as it's flipped, and flips back if the save fails.
export function VisibilitySwitches({ initial }: { initial: Record<Field, boolean> }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string>();
  const [pendingField, setPendingField] = useState<Field | null>(null);
  const [, startTransition] = useTransition();

  function toggle(field: Field, value: boolean) {
    setError(undefined);
    setValues((v) => ({ ...v, [field]: value }));
    setPendingField(field);
    startTransition(async () => {
      const result = await setCreativeVisibility(field, value);
      setPendingField(null);
      if (result.error) {
        setValues((v) => ({ ...v, [field]: !value }));
        setError(result.error);
      } else {
        toast.success("Saved");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      {ROWS.map(({ field, label, help }) => (
        <label key={field} className="flex min-h-11 cursor-pointer items-start justify-between gap-4 py-2">
          <span>
            <span className="block font-medium">{label}</span>
            <span className="block text-sm text-muted-foreground">{help}</span>
          </span>
          <Switch
            checked={values[field]}
            disabled={pendingField !== null}
            onCheckedChange={(checked) => toggle(field, checked)}
            className="mt-1"
          />
        </label>
      ))}
      <FormMessage error={error} />
    </div>
  );
}
