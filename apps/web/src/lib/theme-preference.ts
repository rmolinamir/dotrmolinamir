import type { Theme } from "@acme/ui/components/theme";
import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

const THEME_COOKIE = "desktop-theme";

export const readThemePreference = createServerFn({ method: "GET" }).handler(
  (): Theme | null => {
    const theme = getCookie(THEME_COOKIE);
    return theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : null;
  },
);

export function saveThemePreference(theme: Theme) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  // biome-ignore lint/suspicious/noDocumentCookie: Write the fixed enum value in browsers without Cookie Store.
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
