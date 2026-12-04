import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

// "Riya Sharma" -> "riya-sharma". Accents are dropped so "José" becomes "jose".
function suggestSlug(fullName: string): string {
  const slug = fullName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return slug.length >= 3 ? slug : "";
}

export default async function ProfilePage() {
  const { user, profile } = await requireProfile("/dashboard/profile/creative");
  if (profile.role !== "creative") redirect("/dashboard/profile");

  const supabase = await createClient();
  const [creative, categories, packages] = await Promise.all([
    supabase.from("creative_profiles").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("creative_categories").select("category").eq("user_id", user.id),
    supabase
      .from("creative_packages")
      .select("id, name, price, description")
      .eq("user_id", user.id)
      .order("position"),
  ]);
  if (creative.error) throw creative.error;
  if (categories.error) throw categories.error;
  if (packages.error) throw packages.error;

  return (
    <ProfileForm
      initial={{
        slug: creative.data?.slug ?? suggestSlug(profile.full_name),
        categories: categories.data.map((row) => row.category),
        bio: creative.data?.bio ?? "",
        instagram: creative.data?.instagram ?? "",
        area: creative.data?.area ?? "",
        asap_surcharge_pct: String(creative.data?.asap_surcharge_pct ?? 0),
        packages: packages.data.map((pkg) => ({
          key: pkg.id,
          name: pkg.name,
          price: String(pkg.price),
          description: pkg.description ?? "",
        })),
      }}
    />
  );
}
