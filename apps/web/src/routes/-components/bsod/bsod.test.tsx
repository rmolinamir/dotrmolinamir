import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PowerButton, PowerScreen } from "../power/power";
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

describe("BSOD restart", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigate.mockClear();
    route.isNotFound = true;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts the countdown only on the power screen", () => {
    renderPowerFlow();
    act(() => vi.advanceTimersByTime(10_000));
    expect(navigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    expect(screen.getByRole("button", { name: "Restart now" })).toBeTruthy();
    act(() => vi.advanceTimersByTime(9_999));
    expect(navigate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
  });

  it("allows the power button to skip the countdown without restarting twice", () => {
    renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    fireEvent.click(screen.getByRole("button", { name: "Restart now" }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({ to: "/" });
    act(() => vi.advanceTimersByTime(10_000));
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("cancels the countdown when leaving the power screen", () => {
    const { unmount } = renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    unmount();
    act(() => vi.advanceTimersByTime(10_000));
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps ordinary shutdowns off until the power button is pressed", () => {
    route.isNotFound = false;
    renderPowerFlow();
    fireEvent.click(screen.getByRole("button", { name: "Shut down" }));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByRole("button", { name: "Power on" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Power on" }));
    expect(screen.getByRole("button", { name: "Shut down" })).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
