import { SidebarProvider } from "@acme/ui/components/sidebar";
import type { Theme } from "@acme/ui/components/theme";
import { TooltipProvider } from "@acme/ui/components/tooltip";
import { DEFAULT_TOOLTIP_DELAY_DURATION } from "@acme/ui/lib/constants";
import { ApplicationManagerProvider } from "@acme/ui/os/application-manager";
import { WindowManagerProvider } from "@acme/ui/os/window-manager";
import * as React from "react";
import { ClientRootProviders } from "./client-root-providers";

type RootLayoutProps = {
  children: React.ReactNode;
  initialTheme?: Theme;
};

export function RootProviders({ children, initialTheme }: RootLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <ApplicationManagerProvider>
      <WindowManagerProvider>
        <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <TooltipProvider delayDuration={DEFAULT_TOOLTIP_DELAY_DURATION}>
            <ClientRootProviders initialTheme={initialTheme}>
              {children}
            </ClientRootProviders>
          </TooltipProvider>
        </SidebarProvider>
      </WindowManagerProvider>
    </ApplicationManagerProvider>
  );
}
