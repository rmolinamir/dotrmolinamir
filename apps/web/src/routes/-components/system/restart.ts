import * as React from "react";

export const BSOD_RESTART_DELAY_MS = 4_000;
export const POWER_RESTART_DELAY_MS = 2_500;
export const POWER_RESTART_TRANSITION_MS = 420;
export const RESTART_IDLE_MS = 1_000;

const activityEvents = [
  "pointermove",
  "pointerdown",
  "keydown",
  "wheel",
  "focusin",
] as const;

type RestartCountdownOptions = {
  enabled: boolean;
  durationMs: number;
  delayMs?: number;
  onComplete: () => void;
};

export function useRestartCountdown({
  enabled,
  durationMs,
  delayMs = 0,
  onComplete,
}: RestartCountdownOptions) {
  const ref = React.useRef<HTMLDivElement>(null);
  const cancelRef = React.useRef<(() => void) | null>(null);

  const complete = React.useCallback(() => {
    cancelRef.current?.();
    onComplete();
  }, [onComplete]);

  React.useEffect(() => {
    const target = ref.current;
    if (!enabled || !target) return;
    const element = target;

    let remaining = durationMs + delayMs;
    let startedAt = 0;
    let deadline: number | undefined;
    let idle: number | undefined;

    function resume() {
      idle = undefined;
      element.removeAttribute("data-countdown-paused");
      startedAt = Date.now();
      deadline = window.setTimeout(complete, remaining);
    }

    function pause() {
      if (deadline !== undefined) {
        window.clearTimeout(deadline);
        deadline = undefined;
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
        element.setAttribute("data-countdown-paused", "");
      }

      window.clearTimeout(idle);
      idle = window.setTimeout(resume, RESTART_IDLE_MS);
    }

    function cancel() {
      window.clearTimeout(deadline);
      window.clearTimeout(idle);
      element.removeAttribute("data-countdown-paused");
      for (const event of activityEvents) {
        window.removeEventListener(event, pause, true);
      }
      cancelRef.current = null;
    }

    cancelRef.current = cancel;
    for (const event of activityEvents) {
      window.addEventListener(event, pause, {
        capture: true,
        passive: true,
      });
    }
    resume();

    return cancel;
  }, [complete, delayMs, durationMs, enabled]);

  return { complete, ref };
}
