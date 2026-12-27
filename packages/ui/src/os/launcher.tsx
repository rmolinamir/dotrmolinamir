import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { cn } from "../lib/utils";

export type LauncherSize = "sm" | "md" | "lg";

export type LauncherProps = useRender.ComponentProps<"button"> & {
  size?: LauncherSize;
};

function Launcher({
  size = "md",
  className,
  render,
  type = "button",
  ...props
}: LauncherProps) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "group border border-transparent px-3 py-2 transition",
          "hover:border-border/60 hover:bg-background/40",
          className,
        ),
        type: render ? undefined : type,
      },
      props,
    ),
    render,
    state: { size },
  });
}

export type LauncherContentProps = React.ComponentPropsWithoutRef<"div">;

function LauncherContent({ className, ...props }: LauncherContentProps) {
  return (
    <div
      className={cn("flex flex-col items-center gap-2 text-center", className)}
      {...props}
    />
  );
}

export type LauncherIconProps = React.ComponentPropsWithoutRef<"span">;

function LauncherIcon({ className, ...props }: LauncherIconProps) {
  return (
    <span
      className={cn(
        "bg-background text-foreground ring-border/40 flex items-center justify-center overflow-hidden shadow-sm ring-1",
        "transition select-none group-hover:shadow-md",
        "[&>img]:pointer-events-none [&>img]:select-none [&>svg]:pointer-events-none [&>svg]:select-none",
        "group-data-[size=sm]:h-10 group-data-[size=sm]:w-10",
        "group-data-[size=md]:h-12 group-data-[size=md]:w-12",
        "group-data-[size=lg]:h-14 group-data-[size=lg]:w-14",
        className,
      )}
      {...props}
    />
  );
}

export type LauncherLabelProps = React.ComponentPropsWithoutRef<"span">;

function LauncherLabel({ className, ...props }: LauncherLabelProps) {
  return (
    <span
      className={cn(
        "text-foreground max-w-30 text-center leading-tight font-medium",
        "group-data-[size=sm]:text-[11px]",
        "group-data-[size=md]:text-xs",
        "group-data-[size=lg]:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export type LauncherDescriptionProps = React.ComponentPropsWithoutRef<"span">;

function LauncherDescription({
  className,
  ...props
}: LauncherDescriptionProps) {
  return (
    <span
      className={cn(
        "text-muted-foreground max-w-30 text-center text-[10px] leading-snug",
        className,
      )}
      {...props}
    />
  );
}

export {
  Launcher,
  LauncherContent,
  LauncherDescription,
  LauncherIcon,
  LauncherLabel,
};
