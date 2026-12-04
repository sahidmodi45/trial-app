"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { saveBrowsePrefs } from "./actions";
import { CitySelect } from "@/components/city-select";
import { FormMessage } from "@/components/profile/form-message";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function BrowsePrefsForm({ initial }: { initial: string | null }) {
  const [state, formAction, pending] = useActionState(saveBrowsePrefs, undefined);
  const [city, setCity] = useState(initial ?? "");

  useEffect(() => {
    if (state?.success) toast.success(state.success);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="default_browse_city">Default city when browsing</Label>
        <CitySelect
          name="default_browse_city"
          defaultValue={city}
          onChange={setCity}
          includeAll
          includeRegions
          allLabel="No default"
        />
      </div>
      <FormMessage error={state?.error} />
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? "Saving..." : "Save browse preference"}
      </Button>
    </form>
  );
}
