"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Light / dark via a "dark" class on <html>. next-themes injects a tiny script
// that sets the class before the page paints, so there is no flash on load.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="termius.theme"
    >
      {children}
    </NextThemesProvider>
  );
}
