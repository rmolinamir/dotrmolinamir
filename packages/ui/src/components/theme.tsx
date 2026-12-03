import { Moon, Sun } from "lucide-react";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type DocumentTheme = "dark" | "light";

type Theme = DocumentTheme | "system";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const initialState: ThemeContextValue = {
  setTheme: () => null,
  theme: "system",
};

const ThemeContext = createContext<ThemeContextValue>(initialState);

export const DEFAULT_THEME_STORAGE_KEY = "vite-ui-theme";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
  animateTheme?: boolean;
  themeChangeCooldownMs?: number;
};

export function ThemeProvider({
  children,
  defaultTheme,
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  animateTheme = true,
  themeChangeCooldownMs = 0,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () =>
      (localStorage.getItem(storageKey) as Theme) ||
      defaultTheme ||
      getSystemTheme(),
  );
  const appliedTheme = useRef(theme);
  const themeChangeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const initializeTheme = React.useEffectEvent(() => {
    updateDocumentTheme(toDocumentTheme(theme));
  });

  useEffect(() => {
    initializeTheme();
  }, []);

  useEffect(() => {
    return () => clearTimeout(themeChangeTimer.current);
  }, []);

  function applyTheme(newTheme: Theme) {
    const previousTheme = appliedTheme.current;
    if (newTheme === previousTheme) return;

    localStorage.setItem(storageKey, newTheme);
    appliedTheme.current = newTheme;
    setTheme(newTheme);

    const previousDocumentTheme = toDocumentTheme(previousTheme);
    const newDocumentTheme = toDocumentTheme(newTheme);

    if (previousDocumentTheme === newDocumentTheme) return;

    if (animateTheme) {
      safeViewTransition(() => updateDocumentTheme(newDocumentTheme));
    } else {
      updateDocumentTheme(newDocumentTheme);
    }
  }

  const value = {
    setTheme: (newTheme: Theme) => {
      if (!themeChangeCooldownMs) {
        applyTheme(newTheme);
        return;
      }

      if (themeChangeTimer.current === undefined) {
        if (newTheme === appliedTheme.current) return;
        applyTheme(newTheme);
        themeChangeTimer.current = setTimeout(() => {
          themeChangeTimer.current = undefined;
        }, themeChangeCooldownMs);
        return;
      }

      clearTimeout(themeChangeTimer.current);
      themeChangeTimer.current = setTimeout(() => {
        themeChangeTimer.current = undefined;
        applyTheme(newTheme);
      }, themeChangeCooldownMs);
    },
    theme,
  } satisfies ThemeContextValue;

  return (
    <ThemeContext.Provider {...props} value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");

  const value = useMemo(() => {
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
      .matches
      ? "dark"
      : "light";
    return {
      ...context,
      theme: context.theme === "system" ? systemTheme : context.theme,
    };
  }, [context]);

  return value;
}

type ThemeToggleProps = Omit<React.ComponentProps<typeof Button>, "children">;

export function ThemeMenu(props: ThemeToggleProps) {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" {...props}>
              <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
              <span className="bg-background sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Change theme</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-foreground/55 text-xs select-none">
          Themes
        </DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LightThemeOnly({ children }: React.PropsWithChildren) {
  const { theme } = useTheme();

  if (theme !== "light") return null;

  return children;
}

export function DarkThemeOnly({ children }: React.PropsWithChildren) {
  const { theme } = useTheme();

  if (theme !== "dark") return null;

  return children;
}

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function safeViewTransition(callback: ViewTransitionUpdateCallback) {
  if (!document.startViewTransition) return callback();
  return document.startViewTransition(callback);
}

function toDocumentTheme(theme: Theme) {
  return theme === "system" ? getSystemTheme() : theme;
}

function updateDocumentTheme(theme: DocumentTheme) {
  const root = window.document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
}
