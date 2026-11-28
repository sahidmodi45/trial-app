import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { BackLink } from "@/components/profile/back-link";
import { AccountForm } from "./account-form";
import { AvatarUpload } from "./avatar-upload";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditProfilePage() {
  const { user, profile } = await requireProfile("/dashboard/profile/edit");
  const supabase = await createClient();

  const { data: contact, error } = await supabase
    .from("contact_details")
    .select("phone, address_line, locality, pincode")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col px-4 py-8">
      <BackLink href="/dashboard/profile">Profile</BackLink>
      <h1 className="mb-6 text-2xl font-semibold">Edit details</h1>

      <AvatarUpload userId={user.id} name={profile.full_name} path={profile.avatar_path} />

      <AccountForm
        email={user.email}
        initial={{
          full_name: profile.full_name,
          city: profile.city,
          // Shown without +91; the form has a fixed +91 prefix.
          phone: contact?.phone.replace(/^\+91/, "") ?? "",
          address_line: contact?.address_line ?? "",
          locality: contact?.locality ?? "",
          pincode: contact?.pincode ?? "",
        }}
      />
    </div>
  );
}
