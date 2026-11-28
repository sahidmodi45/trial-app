"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { saveContactPrefs } from "./actions";
import { FormMessage } from "@/components/profile/form-message";
import { OptionCards } from "@/components/profile/option-cards";
import { Button } from "@/components/ui/button";
import { BEST_TIME_LABELS, PREFERRED_CONTACT_LABELS } from "@/lib/labels";
import { BEST_TIMES, PREFERRED_CONTACTS } from "@/lib/validation";

const contactOptions = PREFERRED_CONTACTS.map((value) => ({
  value,
  label: PREFERRED_CONTACT_LABELS[value],
}));
const timeOptions = BEST_TIMES.map((value) => ({ value, label: BEST_TIME_LABELS[value] }));

export function ContactPrefsForm({
  initial,
}: {
  initial: { preferred_contact: string; best_time: string };
}) {
  const [state, formAction, pending] = useActionState(saveContactPrefs, undefined);
  const [contact, setContact] = useState(initial.preferred_contact);
  const [time, setTime] = useState(initial.best_time);

  useEffect(() => {
    if (state?.success) toast.success(state.success);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <OptionCards
        name="preferred_contact"
        legend="How should people reach you?"
        options={contactOptions}
        value={contact}
        onChange={setContact}
        columns={3}
      />
      <OptionCards
        name="best_time"
        legend="Best time to reach you"
        options={timeOptions}
        value={time}
        onChange={setTime}
      />
      <FormMessage error={state?.error} />
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? "Saving..." : "Save contact preferences"}
      </Button>
    </form>
  );
}
