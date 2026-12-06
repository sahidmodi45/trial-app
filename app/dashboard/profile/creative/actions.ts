"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { creativeProfileSchema } from "@/lib/validation";

type ActionState = { error?: string; success?: string };

const SAVE_ERROR = "Something went wrong saving your profile. Please try again.";

export async function saveCreativeProfile(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const { user, profile } = await requireProfile("/dashboard/profile/creative");
  if (profile.role !== "creative") return { error: "Only creatives can have a profile." };

  // Package rows arrive as parallel lists, one entry per row in the form.
  const names = formData.getAll("package_name");
  const prices = formData.getAll("package_price");
  const descriptions = formData.getAll("package_description");

  const parsed = creativeProfileSchema.safeParse({
    slug: formData.get("slug"),
    categories: formData.getAll("categories"),
    bio: formData.get("bio") ?? "",
    instagram: formData.get("instagram") ?? "",
    area: formData.get("area") ?? "",
    asap_surcharge_pct: formData.get("asap_surcharge_pct") ?? "",
    packages: names.map((name, i) => ({
      name,
      price: prices[i],
      description: descriptions[i] ?? "",
    })),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { slug, categories, bio, instagram, area, packages, asap_surcharge_pct } = parsed.data;
  const supabase = await createClient();

  const { data: existing, error: readError } = await supabase
    .from("creative_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (readError) return { error: SAVE_ERROR };

  // Not an upsert: user_id has no update grant, so an upsert fails with 42501.
  const { error: profileError } = existing
    ? await supabase
        .from("creative_profiles")
        .update({ slug, bio, instagram, area, asap_surcharge_pct })
        .eq("user_id", user.id)
    : await supabase
        .from("creative_profiles")
        .insert({ user_id: user.id, slug, bio, instagram, area, asap_surcharge_pct });
  if (profileError?.code === "23505") return { error: "That link is taken, try another" };
  if (profileError) return { error: SAVE_ERROR };

  const { error: deleteCategoriesError } = await supabase
    .from("creative_categories")
    .delete()
    .eq("user_id", user.id);
  if (deleteCategoriesError) return { error: SAVE_ERROR };

  const { error: categoriesError } = await supabase
    .from("creative_categories")
    .insert(categories.map((category) => ({ user_id: user.id, category })));
  if (categoriesError) return { error: SAVE_ERROR };

  const { error: deletePackagesError } = await supabase
    .from("creative_packages")
    .delete()
    .eq("user_id", user.id);
  if (deletePackagesError) return { error: SAVE_ERROR };

  if (packages.length > 0) {
    const { error: packagesError } = await supabase
      .from("creative_packages")
      .insert(packages.map((pkg, position) => ({ ...pkg, user_id: user.id, position })));
    if (packagesError) return { error: SAVE_ERROR };
  }

  revalidatePath("/dashboard/profile/creative");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  revalidatePath("/browse");
  revalidatePath(`/c/${slug}`);
  return { success: "Profile saved" };
}
