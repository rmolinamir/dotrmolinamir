import { Button } from "@acme/ui/components/button";
import { cn } from "@acme/ui/lib/utils";
import { useRouter } from "@tanstack/react-router";
import { Power } from "lucide-react";
import * as React from "react";
import { useNotFound } from "@/hooks/use-not-found";
import {
  POWER_RESTART_DELAY_MS,
  POWER_RESTART_TRANSITION_MS,
  useRestartCountdown,
} from "../system/restart";
import { useSystem } from "../system/system-provider";

type PowerScreen = React.ComponentProps<"div">;

export function PowerScreen({ className, ...props }: PowerScreen) {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        "bg-foreground dark:bg-background",
        className,
      )}
      {...props}
    />
  );
}

type PowerButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "children" | "onClick"
>;

export function PowerButton({ className, ...props }: PowerButtonProps) {
  const { isNotFound } = useNotFound();
  const { boot } = useSystem();
  const router = useRouter();
  const booting = React.useRef(false);

  const powerOn = React.useCallback(() => {
    if (booting.current) return;
    booting.current = true;
    boot();
    if (isNotFound) void router.navigate({ to: "/" });
  }, [boot, isNotFound, router]);

  const { complete, ref } = useRestartCountdown({
    delayMs: POWER_RESTART_TRANSITION_MS,
    durationMs: POWER_RESTART_DELAY_MS,
    enabled: isNotFound,
    onComplete: powerOn,
  });

  return (
    <div
      ref={ref}
      data-restarting={isNotFound ? "" : undefined}
      style={
        {
          "--power-restart-duration": `${POWER_RESTART_DELAY_MS}ms`,
          "--power-restart-transition": `${POWER_RESTART_TRANSITION_MS}ms`,
        } as React.CSSProperties
      }
      className={cn(
        "power-button-chroma transition-transform duration-200 ease-out",
        "hover:drop-shadow-[0_0_12px_var(--chart-5)]",
        "hover:[--chroma-opacity:1] hover:[--chroma-speed:2.2s]",
        "hover:[--chroma-boost-opacity:0.7] hover:[--chroma-brightness:1.15]",
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "text-chart-5 relative size-22 p-16 transition-transform duration-150",
          "hover:scale-[1.2] active:scale-95",
          className,
        )}
        aria-label={isNotFound ? "Restart now" : "Power on"}
        onClick={complete}
        {...props}
      >
        <Power className="size-22" />
      </Button>
      {isNotFound && (
        <span
          role="status"
          className="sr-only motion-reduce:not-sr-only motion-reduce:absolute motion-reduce:top-full motion-reduce:mt-4 motion-reduce:w-max motion-reduce:max-w-[80vw] motion-reduce:text-center motion-reduce:text-background dark:motion-reduce:text-foreground"
        >
          Restarting automatically after a short period of inactivity.
        </span>
      )}
    </div>
  );
}
