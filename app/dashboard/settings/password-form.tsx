"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { changePassword } from "./actions";
import { FormMessage } from "@/components/profile/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Uncontrolled on purpose: React resets the form after every action, so
// passwords never linger in the fields.
export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, undefined);

  useEffect(() => {
    if (state?.success) toast.success(state.success);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="current_password">Current password</Label>
        <Input
          id="current_password"
          name="current_password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="new_password">New password</Label>
        <Input
          id="new_password"
          name="new_password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="h-11"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm_password">Confirm new password</Label>
        <Input
          id="confirm_password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="h-11"
        />
      </div>
      <FormMessage error={state?.error} />
      <Button type="submit" variant="outline" disabled={pending} className="h-11 w-full">
        {pending ? "Changing..." : "Change password"}
      </Button>
    </form>
  );
}
