"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "@/lib/validation";
import { requireUser } from "@/lib/auth";

type ActionState = { error?: string };

const GENERIC_ERROR = "Something went wrong. Please try again.";

export async function signUp(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    if (error.code === "user_already_exists") {
      return { error: "That email is already registered. Try logging in instead." };
    }
    return { error: GENERIC_ERROR };
  }

  // Carry where they were going (e.g. a booking form) and the role they
  // picked on the landing page through onboarding.
  const params = new URLSearchParams();
  const next = formData.get("next")?.toString();
  const role = formData.get("role")?.toString();
  if (next) params.set("next", safeNext(next));
  if (role === "creative" || role === "client") params.set("role", role);
  const query = params.toString();

  // redirect() throws, so it must stay outside any try/catch.
  redirect(query ? `/onboarding?${query}` : "/onboarding");
}

export async function signIn(
  _prevState: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: "Wrong email or password" };
    }
    return { error: GENERIC_ERROR };
  }

  redirect(safeNext(formData.get("next")?.toString()));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

type ResetState = { error?: string; success?: string };

// Always says the same thing, so the form can't be used to find out which
// emails have accounts.
export async function requestPasswordReset(
  _prevState: ResetState | undefined,
  formData: FormData,
): Promise<ResetState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site}/reset-password`,
  });
  if (error?.status === 429) return { error: "Too many attempts. Please wait a few minutes and try again." };

  return { success: "If that email has an account, we've sent a link to reset your password." };
}

// The reset link signs the user in (see reset-password-form.tsx); this sets
// the new password on that session.
export async function resetPassword(
  _prevState: ResetState | undefined,
  formData: FormData,
): Promise<ResetState> {
  await requireUser("/forgot-password");
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { error: "Choose a password you haven't used before." };
    if (error.code === "weak_password") return { error: "That password is too weak. Try a longer one." };
    return { error: GENERIC_ERROR };
  }
  redirect("/dashboard");
}
