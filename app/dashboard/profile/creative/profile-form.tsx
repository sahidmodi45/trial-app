"use client";

import { useActionState, useRef, useState } from "react";
import { saveCreativeProfile } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BackLink } from "@/components/profile/back-link";
import { CATEGORY_LABELS } from "@/lib/labels";
import { CREATIVE_CATEGORIES } from "@/lib/validation";
import { cn } from "@/lib/utils";

const MAX_PACKAGES = 5;

type PackageRow = { key: string; name: string; price: string; description: string };

type Props = {
  initial: {
    slug: string;
    categories: string[];
    bio: string;
    instagram: string;
    area: string;
    asap_surcharge_pct: string;
    packages: PackageRow[];
  };
};

export function ProfileForm({ initial }: Props) {
  const [state, formAction, pending] = useActionState(saveCreativeProfile, undefined);
  // Every field is controlled: React resets uncontrolled inputs after a form
  // action, which would wipe the form on every save.
  const [slug, setSlug] = useState(initial.slug);
  const [categories, setCategories] = useState(initial.categories);
  const [bio, setBio] = useState(initial.bio);
  const [instagram, setInstagram] = useState(initial.instagram);
  const [area, setArea] = useState(initial.area);
  const [packages, setPackages] = useState(initial.packages);
  const [surcharge, setSurcharge] = useState(initial.asap_surcharge_pct);
  const nextKey = useRef(0);

  function toggleCategory(category: string, checked: boolean) {
    setCategories((list) =>
      checked ? [...list, category] : list.filter((c) => c !== category),
    );
  }

  function updatePackage(key: string, field: keyof Omit<PackageRow, "key">, value: string) {
    setPackages((rows) => rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  function addPackage() {
    nextKey.current += 1;
    setPackages((rows) => [
      ...rows,
      { key: `new-${nextKey.current}`, name: "", price: "", description: "" },
    ]);
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col px-4 py-8">
      <BackLink href="/dashboard/profile">Profile</BackLink>
      <h1 className="mb-6 text-2xl font-semibold">Your creative profile</h1>
      <form action={formAction} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Profile link</Label>
          <Input
            id="slug"
            name="slug"
            required
            minLength={3}
            maxLength={40}
            pattern="[a-z0-9\-]+"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
            className="h-11"
          />
          <p className="text-sm text-muted-foreground">
            /c/{slug || "your-name"}
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">What do you do?</legend>
          <div className="grid grid-cols-2 gap-2">
            {CREATIVE_CATEGORIES.map((category) => {
              const checked = categories.includes(category);
              return (
                <label
                  key={category}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 text-sm font-medium transition-colors",
                    checked ? "border-primary bg-primary/5" : "border-input",
                  )}
                >
                  <input
                    type="checkbox"
                    name="categories"
                    value={category}
                    checked={checked}
                    onChange={(e) => toggleCategory(category, e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  {CATEGORY_LABELS[category]}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="bio">Bio (optional)</Label>
            <span
              className={cn(
                "text-xs",
                bio.length > 300 ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {bio.length}/300
            </span>
          </div>
          <Textarea
            id="bio"
            name="bio"
            maxLength={300}
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="instagram">Instagram (optional)</Label>
          <div className="flex gap-2">
            <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-muted-foreground">
              @
            </span>
            <Input
              id="instagram"
              name="instagram"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="your.handle"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="h-11"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="area">Area (optional)</Label>
          <Input
            id="area"
            name="area"
            maxLength={60}
            placeholder="e.g. Hauz Khas or Bandra West"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-11"
          />
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-sm font-medium">Packages (add at least one to publish, up to 5)</legend>
          {packages.map((pkg, i) => (
            <div key={pkg.key} className="flex flex-col gap-3 rounded-lg border p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor={`package_name_${pkg.key}`}>Package {i + 1} name</Label>
                <Input
                  id={`package_name_${pkg.key}`}
                  name="package_name"
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="e.g. Half day shoot"
                  value={pkg.name}
                  onChange={(e) => updatePackage(pkg.key, "name", e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`package_price_${pkg.key}`}>Price</Label>
                <div className="flex gap-2">
                  <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-muted-foreground">
                    ₹
                  </span>
                  <Input
                    id={`package_price_${pkg.key}`}
                    name="package_price"
                    required
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={9}
                    placeholder="8000"
                    value={pkg.price}
                    onChange={(e) => updatePackage(pkg.key, "price", e.target.value)}
                    className="h-11"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`package_description_${pkg.key}`}>Description (optional)</Label>
                <Textarea
                  id={`package_description_${pkg.key}`}
                  name="package_description"
                  maxLength={300}
                  rows={2}
                  value={pkg.description}
                  onChange={(e) => updatePackage(pkg.key, "description", e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-11"
                onClick={() => setPackages((rows) => rows.filter((row) => row.key !== pkg.key))}
              >
                Remove package
              </Button>
            </div>
          ))}
          {packages.length < MAX_PACKAGES && (
            <Button type="button" variant="outline" className="h-11" onClick={addPackage}>
              Add a package
            </Button>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="asap_surcharge_pct">Urgent booking fee (optional)</Label>
          <div className="flex gap-2">
            <Input
              id="asap_surcharge_pct"
              name="asap_surcharge_pct"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={3}
              placeholder="0"
              value={surcharge}
              onChange={(e) => setSurcharge(e.target.value)}
              className="h-11"
            />
            <span className="flex h-11 items-center rounded-lg border bg-muted px-3 text-muted-foreground">
              %
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Added to your package price when a client books you for &ldquo;as soon as possible&rdquo;.
          </p>
        </div>

        {state?.error && (
          <p className="text-sm text-destructive" aria-live="polite">
            {state.error}
          </p>
        )}
        {state?.success && !pending && (
          <p className="text-sm text-primary" aria-live="polite">
            {state.success}
          </p>
        )}
        <Button type="submit" disabled={pending} className="h-11 w-full">
          {pending ? "Saving..." : "Save profile"}
        </Button>
      </form>
    </div>
  );
}
