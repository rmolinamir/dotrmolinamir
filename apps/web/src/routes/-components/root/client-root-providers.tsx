import { type Theme, ThemeProvider } from "@acme/ui/components/theme";
import { ClientOnly } from "@tanstack/react-router";
import type * as React from "react";
import { saveThemePreference } from "@/lib/theme-preference";
import { SystemProvider } from "../system/system-provider";

type RootLayoutProps = {
  children: React.ReactNode;
  initialTheme?: Theme;
};

export function ClientRootProviders({
  children,
  initialTheme,
}: RootLayoutProps) {
  return (
    <ClientOnly>
      <SystemProvider>
        <ThemeProvider
          defaultTheme="system"
          initialTheme={initialTheme}
          onThemeChange={saveThemePreference}
        >
          {children}
        </ThemeProvider>
      </SystemProvider>
    </ClientOnly>
  );
}
