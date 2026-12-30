import { act, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SystemProvider } from "../system/system-provider";
import { BSODScreen } from "./bsod";

const { navigate } = vi.hoisted(() => ({
  navigate: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useRouter: () => ({ navigate }),
}));

vi.mock("shaders/react", () => ({
  CRTScreen: () => null,
  DotGrid: () => null,
  Glitch: () => null,
  Shader: () => null,
  Shatter: () => null,
  SolidColor: () => null,
}));

function renderBSOD() {
  return render(
    <React.StrictMode>
      <SystemProvider>
        <BSODScreen />
      </SystemProvider>
    </React.StrictMode>,
  );
}

describe("BSOD restart", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigate.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("automatically restarts once after ten seconds", () => {
    renderBSOD();
    act(() => vi.advanceTimersByTime(9_999));
    expect(navigate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({
      reloadDocument: true,
      replace: true,
      to: "/",
    });
  });

  it("allows an immediate restart without a duplicate automatic restart", () => {
    renderBSOD();
    fireEvent.click(screen.getByRole("button", { name: "RESTART" }));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({
      reloadDocument: true,
      replace: true,
      to: "/",
    });
    act(() => vi.advanceTimersByTime(10_000));
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("cancels the countdown when leaving the BSOD", () => {
    const { unmount } = renderBSOD();
    unmount();
    act(() => vi.advanceTimersByTime(10_000));
    expect(navigate).not.toHaveBeenCalled();
  });
});
