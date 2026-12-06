"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateAccount } from "./actions";
import { CitySelect } from "@/components/city-select";
import { FormMessage } from "@/components/profile/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Fields = {
  full_name: string;
  city: string;
  phone: string;
  address_line: string;
  locality: string;
  pincode: string;
};

export function AccountForm({ email, initial }: { email: string; initial: Fields }) {
  const [state, formAction, pending] = useActionState(updateAccount, undefined);
  // Controlled, because React resets uncontrolled inputs after a form action,
  // which would wipe what the user typed when there is a validation error.
  const [fields, setFields] = useState(initial);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      router.push("/dashboard/profile");
    }
  }, [state, router]);

  function field(name: keyof Fields) {
    return {
      id: name,
      name,
      value: fields[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setFields((f) => ({ ...f, [name]: e.target.value })),
      className: "h-11",
    };
  }

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} readOnly disabled className="h-11" />
        <p className="text-sm text-muted-foreground">Email can&apos;t be changed yet.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="full_name">Full name</Label>
        <Input {...field("full_name")} required minLength={2} maxLength={60} autoComplete="name" />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="city">City</Label>
        <CitySelect
          name="city"
          defaultValue={fields.city}
          onChange={(city) => setFields((f) => ({ ...f, city }))}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Mobile number</Label>
        <div className="flex gap-2">
          <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-muted-foreground">
            +91
          </span>
          <Input
            {...field("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            required
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 text-sm font-medium">Address (optional)</legend>
        <p className="-mt-2 text-sm text-muted-foreground">
          Private. Shared only with the other person on an accepted booking.
        </p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="address_line">House / flat, street</Label>
          <Input {...field("address_line")} maxLength={120} autoComplete="street-address" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="locality">Locality</Label>
          <Input {...field("locality")} maxLength={60} placeholder="e.g. Koramangala" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            {...field("pincode")}
            inputMode="numeric"
            pattern="[1-9][0-9]{5}"
            maxLength={6}
            autoComplete="postal-code"
          />
        </div>
      </fieldset>

      <FormMessage error={state?.error} />
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? "Saving..." : "Save details"}
      </Button>
    </form>
  );
}
