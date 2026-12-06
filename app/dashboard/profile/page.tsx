import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Settings,
} from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPhone } from "@/lib/format";
import { BEST_TIME_LABELS, PREFERRED_CONTACT_LABELS, label } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow } from "@/components/profile/detail-row";
import { UserAvatar } from "@/components/profile/user-avatar";
import { CreativeSummary } from "@/components/profile/creative-summary";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { user, profile } = await requireProfile("/dashboard/profile");
  const supabase = await createClient();

  const [contact, settings] = await Promise.all([
    supabase
      .from("contact_details")
      .select("phone, address_line, locality, pincode")
      .eq("user_id", user.id)
      .maybeSingle(),
    getSettings(user.id),
  ]);
  if (contact.error) throw contact.error;

  const c = contact.data;
  const hasAddress = Boolean(c?.address_line || c?.locality || c?.pincode);
  const addressTail = [c?.locality, profile.city, c?.pincode].filter(Boolean).join(", ");
  const addLink = (
    <Link href="/dashboard/profile/edit" className="font-medium text-primary underline-offset-4 hover:underline">
      Add
    </Link>
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-8">
      <h1 className="sr-only">Your profile</h1>

      <Card>
        <CardContent className="flex items-center gap-4">
          <UserAvatar name={profile.full_name} path={profile.avatar_path} />
          <div className="min-w-0">
            <p className="truncate text-xl font-semibold">{profile.full_name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant={profile.role === "creative" ? "default" : "secondary"}>
                {profile.role === "creative" ? "Creative" : "Client"}
              </Badge>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {profile.city}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact details</CardTitle>
          <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Only you can see this. It&apos;s shared only when a booking is accepted.
          </p>
        </CardHeader>
        <CardContent className="divide-y">
          <DetailRow icon={Mail} label="Email">
            {user.email}
          </DetailRow>
          <DetailRow icon={Phone} label="Phone" empty={<>Not added · {addLink}</>}>
            {c?.phone ? formatPhone(c.phone) : undefined}
          </DetailRow>
          <DetailRow icon={MapPin} label="Address" empty={<>Not added · {addLink}</>}>
            {hasAddress ? (
              <>
                {c?.address_line && <span className="block">{c.address_line}</span>}
                <span className="block">{addressTail}</span>
              </>
            ) : undefined}
          </DetailRow>
          <DetailRow icon={MessageCircle} label="Preferred contact">
            {label(PREFERRED_CONTACT_LABELS, settings.preferred_contact)}
          </DetailRow>
          <DetailRow icon={Clock} label="Best time to reach">
            {label(BEST_TIME_LABELS, settings.best_time)}
          </DetailRow>
          <DetailRow icon={CalendarDays} label="Member since">
            {formatDate(profile.created_at, { day: undefined })}
          </DetailRow>
        </CardContent>
      </Card>

      <Link
        href="/dashboard/profile/edit"
        className={cn(buttonVariants({ variant: "default" }), "h-11 w-full")}
      >
        Edit details
      </Link>

      {profile.role === "creative" && <CreativeSummary userId={user.id} />}

      <Link
        href="/dashboard/settings"
        className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full gap-2")}
      >
        <Settings className="size-4" aria-hidden />
        Settings
      </Link>
    </div>
  );
}
