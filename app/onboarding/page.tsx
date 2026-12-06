import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getProfile, requireUser, safeNext } from "@/lib/auth";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Welcome" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function OnboardingPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser("/onboarding");
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "";
  if (await getProfile()) redirect(safeNext(next));

  const role = params.role === "creative" || params.role === "client" ? params.role : "";
  return <OnboardingForm initialRole={role} next={next} />;
}
