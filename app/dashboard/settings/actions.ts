"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { saveSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { browsePrefsSchema, contactPrefsSchema, passwordSchema } from "@/lib/validation";

type ActionState = { error?: string; success?: string };

const SAVE_ERROR = "Something went wrong saving your settings. Please try again.";

function revalidate() {
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/profile");
}

export async function saveContactPrefs(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { user } = await requireProfile("/dashboard/settings");

  const parsed = contactPrefsSchema.safeParse({
    preferred_contact: formData.get("preferred_contact"),
    best_time: formData.get("best_time"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (await saveSettings(user.id, parsed.data)) return { error: SAVE_ERROR };
  revalidate();
  return { success: "Contact preferences saved" };
}

export async function saveBrowsePrefs(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard/settings");
  if (profile.role !== "client") return { error: "Only clients have browse preferences." };

  const parsed = browsePrefsSchema.safeParse({
    default_browse_city: formData.get("default_browse_city") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (await saveSettings(user.id, parsed.data)) return { error: SAVE_ERROR };
  revalidate();
  return { success: "Browse preference saved" };
}

type Visibility = "published" | "accepting_bookings";

export async function setCreativeVisibility(
  field: Visibility,
  value: boolean,
): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard/settings");
  if (profile.role !== "creative") return { error: "Only creatives can change this." };
  // Server Actions take any POSTed arguments, so check them like form input.
  if ((field !== "published" && field !== "accepting_bookings") || typeof value !== "boolean") {
    return { error: SAVE_ERROR };
  }

  const supabase = await createClient();

  // A half-filled profile must never show up in browse, so publishing is
  // checked here, not just by hiding the switch.
  if (field === "published" && value) {
    const [categories, packages] = await Promise.all([
      supabase.from("creative_categories").select("category", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("creative_packages").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);
    if (categories.error || packages.error) return { error: SAVE_ERROR };
    const missing = [
      !categories.count && "at least one category",
      !packages.count && "at least one package",
    ].filter(Boolean);
    if (missing.length) {
      return { error: `Add ${missing.join(" and ")} to your creative profile before publishing.` };
    }
  }

  const { data, error } = await supabase
    .from("creative_profiles")
    .update(field === "published" ? { published: value } : { accepting_bookings: value })
    .eq("user_id", user.id)
    .select("user_id");
  if (error) return { error: SAVE_ERROR };
  if (!data.length) return { error: "Set up your creative profile first." };

  revalidate();
  return { success: "Saved" };
}

export async function changePassword(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { user } = await requireProfile("/dashboard/settings");

  const parsed = passwordSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();

  // Supabase doesn't ask for the old password, so a borrowed unlocked phone
  // could change it. Signing in again proves the person knows it.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current_password,
  });
  if (signInError) {
    return {
      error:
        signInError.code === "invalid_credentials"
          ? "Current password is incorrect"
          : "Something went wrong. Please try again.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.new_password });
  if (error) {
    if (error.code === "same_password") {
      return { error: "New password must be different from your current one" };
    }
    if (error.code === "weak_password") return { error: "That password is too weak. Try a longer one." };
    return { error: "Couldn't change your password. Please try again." };
  }

  return { success: "Password changed" };
}
