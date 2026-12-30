import { Button } from "@acme/ui/components/button";
import { cn } from "@acme/ui/lib/utils";
import { useRouter } from "@tanstack/react-router";
import { Power } from "lucide-react";
import { useNotFound } from "@/hooks/use-not-found";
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
  const { navigate } = useRouter();

  function powerOn() {
    if (!isNotFound) return boot();
    // Leave the BSOD before booting so that it can't show up again, and replace
    // the broken URL so that going back doesn't return to it.
    void navigate({ replace: true, to: "/" }).then(boot);
  }

  return (
    <div
      data-restarting={isNotFound ? "" : undefined}
      // Only the restart ring ends. The regular ring spins forever.
      onAnimationEnd={powerOn}
      className={cn(
        "power-button-chroma transition-transform duration-200 ease-out",
        "hover:drop-shadow-[0_0_12px_var(--chart-5)]",
        "hover:[--chroma-opacity:1] hover:[--chroma-speed:2.2s]",
        "hover:[--chroma-boost-opacity:0.7] hover:[--chroma-brightness:1.15]",
        "focus-within:[--power-restart-state:paused] hover:[--power-restart-state:paused]",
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
        onClick={powerOn}
        {...props}
      >
        <Power className="size-22" />
      </Button>
    </div>
  );
}
