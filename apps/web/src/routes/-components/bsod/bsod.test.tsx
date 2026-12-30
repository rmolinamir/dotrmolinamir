import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PowerButton, PowerScreen } from "../power/power";
import {
  BSOD_RESTART_DELAY_MS,
  POWER_RESTART_DELAY_MS,
  POWER_RESTART_TRANSITION_MS,
  RESTART_IDLE_MS,
} from "../system/restart";
import { SystemProvider, useSystem } from "../system/system-provider";
import { BSODScreen } from "./bsod";

const { navigate, route } = vi.hoisted(() => ({
  navigate: vi.fn().mockResolvedValue(undefined),
  route: { isNotFound: true },
}));

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const router = { navigate };
  return {
    ...(await importOriginal<typeof import("@tanstack/react-router")>()),
    useRouter: () => router,
  };
});

vi.mock("@/hooks/use-not-found", () => ({
  useNotFound: () => route,
}));

vi.mock("shaders/react", () => ({
  CRTScreen: () => null,
  DotGrid: () => null,
  Glitch: () => null,
  Shader: () => null,
  Shatter: () => null,
  SolidColor: () => null,
}));

function PowerFlow() {
  const { power, shutdown } = useSystem();

  if (power === "off") {
    return (
      <PowerScreen>
        <PowerButton />
      </PowerScreen>
    );
  }

  return route.isNotFound ? (
    <BSODScreen />
  ) : (
    <button type="button" onClick={shutdown}>
      Shut down
    </button>
  );
}

function renderPowerFlow() {
  return render(
    <React.StrictMode>
      <SystemProvider>
        <PowerFlow />
      </SystemProvider>
    </React.StrictMode>,
  );
}

const POWER_SCREEN_DELAY_MS =
  POWER_RESTART_DELAY_MS + POWER_RESTART_TRANSITION_MS;
const FULL_RESTART_DELAY_MS = BSOD_RESTART_DELAY_MS + POWER_SCREEN_DELAY_MS;

describe("BSOD restart", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigate.mockClear();
    navigate.mockImplementation(() => {
      route.isNotFound = false;
      return Promise.resolve();
    });
    route.isNotFound = true;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("automatically advances through both countdowns", () => {
    renderPowerFlow();
    act(() => vi.advanceTimersByTime(BSOD_RESTART_DELAY_MS - 1));
    expect(screen.getByRole("button", { name: "RESTART" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Restart now" })).toBeTruthy();
    act(() => vi.advanceTimersByTime(POWER_SCREEN_DELAY_MS - 1));
    expect(navigate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
    expect(screen.getByRole("button", { name: "Shut down" })).toBeTruthy();
  });

  it("allows the BSOD button to skip only the first countdown", () => {
    renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    expect(screen.getByRole("button", { name: "Restart now" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(POWER_SCREEN_DELAY_MS));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
  });

  it("pauses the BSOD countdown on activity and resumes without losing progress", () => {
    renderPowerFlow();
    const button = screen.getByRole("button", { name: "RESTART" });
    const countdown = button.closest(".bsod-restart-countdown");

    act(() => vi.advanceTimersByTime(BSOD_RESTART_DELAY_MS - 500));
    fireEvent.pointerMove(window);
    expect(countdown?.hasAttribute("data-countdown-paused")).toBe(true);

    act(() => vi.advanceTimersByTime(RESTART_IDLE_MS - 1));
    fireEvent.keyDown(window, { key: "Tab" });
    act(() => vi.advanceTimersByTime(RESTART_IDLE_MS - 1));
    expect(countdown?.hasAttribute("data-countdown-paused")).toBe(true);
    expect(screen.getByRole("button", { name: "RESTART" })).toBeTruthy();

    act(() => vi.advanceTimersByTime(1));
    expect(countdown?.hasAttribute("data-countdown-paused")).toBe(false);
    act(() => vi.advanceTimersByTime(499));
    expect(screen.getByRole("button", { name: "RESTART" })).toBeTruthy();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Restart now" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("pauses the power ring and resumes from the same progress", () => {
    renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    const button = screen.getByRole("button", { name: "Restart now" });
    const countdown = button.closest(".power-button-chroma");

    act(() => vi.advanceTimersByTime(POWER_SCREEN_DELAY_MS - 300));
    fireEvent.wheel(window);
    expect(countdown?.hasAttribute("data-countdown-paused")).toBe(true);

    act(() => vi.advanceTimersByTime(RESTART_IDLE_MS));
    expect(countdown?.hasAttribute("data-countdown-paused")).toBe(false);
    act(() => vi.advanceTimersByTime(299));
    expect(navigate).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
  });

  it("cleans up the first countdown when leaving the BSOD", () => {
    const { unmount } = renderPowerFlow();
    fireEvent.pointerMove(window);
    unmount();
    act(() => vi.advanceTimersByTime(FULL_RESTART_DELAY_MS + RESTART_IDLE_MS));
    expect(navigate).not.toHaveBeenCalled();
  });

  it("allows the power button to skip the countdown without restarting twice", () => {
    renderPowerFlow();
    fireEvent.pointerMove(window);
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    fireEvent.pointerDown(window);
    fireEvent.click(screen.getByRole("button", { name: "Restart now" }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
    act(() => vi.advanceTimersByTime(FULL_RESTART_DELAY_MS));
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("cancels the countdown when leaving the power screen", () => {
    const { unmount } = renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    fireEvent.pointerMove(window);
    unmount();
    act(() => vi.advanceTimersByTime(FULL_RESTART_DELAY_MS + RESTART_IDLE_MS));
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps ordinary shutdowns off until the power button is pressed", () => {
    route.isNotFound = false;
    renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "Shut down" }));
    act(() => vi.advanceTimersByTime(FULL_RESTART_DELAY_MS));
    expect(screen.getByRole("button", { name: "Power on" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Power on" }));
    expect(screen.getByRole("button", { name: "Shut down" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
