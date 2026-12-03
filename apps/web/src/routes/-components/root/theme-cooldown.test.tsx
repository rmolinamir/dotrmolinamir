import { ThemeProvider, useTheme } from "@acme/ui/components/theme";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const storageKey = "theme-cooldown-test";

function ThemeControls() {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <output aria-label="Active theme">{theme}</output>
      <button type="button" onClick={() => setTheme("light")}>
        Light
      </button>
      <button type="button" onClick={() => setTheme("dark")}>
        Dark
      </button>
    </>
  );
}

afterEach(() => {
  vi.useRealTimers();
  localStorage.removeItem(storageKey);
  document.documentElement.classList.remove("light", "dark");
});

it("applies the first selection immediately and only the latest selection after a burst", () => {
  vi.useFakeTimers();
  render(
    <ThemeProvider
      animateTheme={false}
      defaultTheme="light"
      storageKey={storageKey}
      themeChangeCooldownMs={150}
    >
      <ThemeControls />
    </ThemeProvider>,
  );

  function expectTheme(theme: "light" | "dark") {
    expect(screen.getByLabelText("Active theme").textContent).toBe(theme);
    expect(document.documentElement.classList.contains(theme)).toBe(true);
    expect(localStorage.getItem(storageKey)).toBe(theme);
  }

  fireEvent.click(screen.getByRole("button", { name: "Dark" }));
  expectTheme("dark");

  fireEvent.click(screen.getByRole("button", { name: "Light" }));
  act(() => vi.advanceTimersByTime(100));
  fireEvent.click(screen.getByRole("button", { name: "Dark" }));
  act(() => vi.advanceTimersByTime(100));
  fireEvent.click(screen.getByRole("button", { name: "Light" }));
  act(() => vi.advanceTimersByTime(149));
  expectTheme("dark");

  act(() => vi.advanceTimersByTime(1));
  expectTheme("light");

  fireEvent.click(screen.getByRole("button", { name: "Dark" }));
  expectTheme("dark");
});
