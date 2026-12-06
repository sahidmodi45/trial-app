"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { accountSchema } from "@/lib/validation";

type ActionState = { error?: string; success?: string };

const SAVE_ERROR = "Something went wrong saving your details. Please try again.";

export async function updateAccount(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { user } = await requireProfile("/dashboard/profile/edit");

  const parsed = accountSchema.safeParse({
    full_name: formData.get("full_name"),
    city: formData.get("city"),
    phone: formData.get("phone") ?? "",
    address_line: formData.get("address_line") ?? "",
    locality: formData.get("locality") ?? "",
    pincode: formData.get("pincode") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { full_name, city, ...contact } = parsed.data;
  const supabase = await createClient();

  // role is never sent: it has no update grant and is fixed after onboarding.
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name, city })
    .eq("id", user.id);
  if (profileError) return { error: SAVE_ERROR };

  const { data: existing, error: readError } = await supabase
    .from("contact_details")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (readError) return { error: SAVE_ERROR };

  // Onboarding normally creates the row; insert covers anyone it missed.
  const { error: contactError } = existing
    ? await supabase.from("contact_details").update(contact).eq("user_id", user.id)
    : await supabase.from("contact_details").insert({ user_id: user.id, ...contact });
  if (contactError) return { error: SAVE_ERROR };

  revalidatePath("/dashboard/profile");
  return { success: "Profile updated" };
}

// The browser uploads the file itself (no 1 MB Server Action body limit),
// then tells the server which path to record.
export async function setAvatar(path: string): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard/profile/edit");

  // Only a file in the user's own folder, named the way the uploader names it.
  const pattern = new RegExp(`^${user.id}/avatar-[0-9a-f-]{36}\\.webp$`);
  if (!pattern.test(path)) return { error: "That upload didn't work. Please try again." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: path })
    .eq("id", user.id);
  if (error) return { error: "Couldn't save your photo. Please try again." };

  // Best effort: an orphaned old file only costs storage, so don't fail the save.
  if (profile.avatar_path && profile.avatar_path !== path) {
    await supabase.storage.from("avatars").remove([profile.avatar_path]);
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/profile/edit");
  return { success: "Photo updated" };
}

export async function removeAvatar(): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard/profile/edit");
  if (!profile.avatar_path) return {};

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: null })
    .eq("id", user.id);
  if (error) return { error: "Couldn't remove your photo. Please try again." };

  await supabase.storage.from("avatars").remove([profile.avatar_path]);

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/profile/edit");
  return { success: "Photo removed" };
}
