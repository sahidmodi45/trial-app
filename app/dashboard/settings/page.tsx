import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { requireProfile } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BrowsePrefsForm } from "./browse-prefs-form";
import { ContactPrefsForm } from "./contact-prefs-form";
import { PasswordForm } from "./password-form";
import { ThemePicker } from "./theme-picker";
import { VisibilitySwitches } from "./visibility-switches";

export const metadata: Metadata = { title: "Settings" };

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default async function SettingsPage() {
  const { user, profile } = await requireProfile("/dashboard/settings");
  const isCreative = profile.role === "creative";
  const supabase = await createClient();

  const [settings, creative] = await Promise.all([
    getSettings(user.id),
    isCreative
      ? supabase
          .from("creative_profiles")
          .select("published, accepting_bookings")
          .eq("user_id", user.id)
          .maybeSingle()
      : null,
  ]);
  if (creative?.error) throw creative.error;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Section
        title="Contact preferences"
        description="Shown to the other person once a booking is accepted."
      >
        <ContactPrefsForm initial={settings} />
      </Section>

      {!isCreative && (
        <Section title="Browse" description="We'll open Browse on this city for you.">
          <BrowsePrefsForm initial={settings.default_browse_city} />
        </Section>
      )}

      {isCreative && (
        <Section title="Creative visibility">
          {creative?.data ? (
            <VisibilitySwitches initial={creative.data} />
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                Set up your creative profile first, then choose when clients can see it.
              </p>
              <Link
                href="/dashboard/profile/creative"
                className={cn(buttonVariants({ variant: "default" }), "h-11 w-full")}
              >
                Set up creative profile
              </Link>
            </div>
          )}
        </Section>
      )}

      <Section title="Appearance" description="Saved on this device only.">
        <ThemePicker />
      </Section>

      <Section title="Change password">
        <PasswordForm />
      </Section>

      <Section title="Account">
        <dl className="mb-4 flex flex-col gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Signed in as</dt>
            <dd className="font-medium break-words">{user.email}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Account type</dt>
            <dd className="font-medium">
              {isCreative ? "Creative" : "Client"}
              <span className="block font-normal text-muted-foreground">
                Your account type can&apos;t be changed.
              </span>
            </dd>
          </div>
        </dl>
        <form action={signOut}>
          <button
            type="submit"
            className={cn(buttonVariants({ variant: "destructive" }), "h-11 w-full gap-2")}
          >
            <LogOut className="size-4" aria-hidden />
            Log out
          </button>
        </form>
      </Section>
    </div>
  );
}
