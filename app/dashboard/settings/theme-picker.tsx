"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { OptionCards } from "@/components/profile/option-cards";

const options = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

const noop = () => () => {};

// Theme is a per-device choice kept by next-themes in localStorage, so it is
// not stored in the database.
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // The server can't know the saved theme; show nothing selected until hydrated.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <OptionCards
      name="theme"
      legend="Theme"
      options={options}
      value={mounted ? (theme ?? "system") : ""}
      onChange={setTheme}
      columns={3}
    />
  );
}
