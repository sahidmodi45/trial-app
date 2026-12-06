"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { resetPassword } from "../actions";
import { FormMessage } from "@/components/profile/form-message";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

type Status = "checking" | "ready" | "invalid";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(resetPassword, undefined);
  const [status, setStatus] = useState<Status>("checking");

  // The email link lands here with ?code=. The browser client swaps that
  // code for a session on start-up (it holds the PKCE verifier cookie set
  // when the reset was requested), then the server action can see the user.
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setStatus(data.session ? "ready" : "invalid"));
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
      </CardHeader>
      <CardContent>
        {status === "checking" && <p className="text-sm text-muted-foreground">Checking your link...</p>}
        {status === "invalid" && (
          <div className="flex flex-col gap-3 text-sm">
            <p>This link has expired or was already used. Reset links work once, on the device you requested them from.</p>
            <Link href="/forgot-password" className="inline-flex min-h-11 items-center font-medium underline">
              Send a new link
            </Link>
          </div>
        )}
        {status === "ready" && (
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">New password</Label>
              <Input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required className="h-11" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required className="h-11" />
            </div>
            <FormMessage error={state?.error} />
            <Button type="submit" disabled={pending} className="h-11 w-full">
              {pending ? "Saving..." : "Save new password"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
