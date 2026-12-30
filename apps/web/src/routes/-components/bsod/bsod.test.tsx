import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PowerButton } from "../power/power";
import { SystemProvider, useSystem } from "../system/system-provider";
import { BSODScreen } from "./bsod";

const { navigate, route } = vi.hoisted(() => ({
  navigate: vi.fn(),
  route: { isNotFound: true },
}));

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  useRouter: () => ({ navigate }),
}));

vi.mock("@/hooks/use-not-found", () => ({ useNotFound: () => route }));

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
  if (power === "off") return <PowerButton />;
  if (route.isNotFound) return <BSODScreen />;
  return (
    <button type="button" onClick={shutdown}>
      Shut down
    </button>
  );
}

function renderPowerFlow() {
  return render(<PowerFlow />, { wrapper: SystemProvider });
}

function getButton(name: string) {
  return screen.getByRole("button", { name });
}

// jsdom has no AnimationEvent, so React listens for the prefixed event instead.
function endAnimation(element: Element) {
  fireEvent(element, new Event("webkitAnimationEnd", { bubbles: true }));
}

describe("BSOD restart", () => {
  let finishNavigation: () => void;

  beforeEach(() => {
    route.isNotFound = true;
    navigate.mockReset().mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishNavigation = () => {
            route.isNotFound = false;
            resolve();
          };
        }),
    );
  });

  it("restarts by itself when both countdowns end", async () => {
    const { container } = renderPowerFlow();
    const outline = container.querySelector("rect");
    if (!outline) throw new Error("Missing the countdown outline.");

    endAnimation(outline);
    endAnimation(getButton("Restart now"));
    expect(navigate).toHaveBeenCalledExactlyOnceWith({
      replace: true,
      to: "/",
    });

    await act(async () => finishNavigation());
    expect(getButton("Shut down")).toBeTruthy();
  });

  it("skips both countdowns on click and stays off until home is ready", async () => {
    renderPowerFlow();
    fireEvent.click(getButton("RESTART"));
    fireEvent.click(getButton("Restart now"));
    expect(navigate).toHaveBeenCalledOnce();
    expect(getButton("Restart now")).toBeTruthy();

    await act(async () => finishNavigation());
    expect(getButton("Shut down")).toBeTruthy();
  });

  it("boots without navigating after an ordinary shutdown", () => {
    route.isNotFound = false;
    renderPowerFlow();
    fireEvent.click(getButton("Shut down"));
    fireEvent.click(getButton("Power on"));
    expect(getButton("Shut down")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
