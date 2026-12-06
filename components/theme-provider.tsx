"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

// Sets the "light" or "dark" class on <html> before first paint, from the
// choice in Settings (stored in localStorage) or the phone's system setting.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  )
}
