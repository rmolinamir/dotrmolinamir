import { Button } from "@acme/ui/components/button";
import { ClientOnly, useRouter } from "@tanstack/react-router";
import { Frown } from "lucide-react";
import * as React from "react";
import {
  CRTScreen,
  DotGrid,
  Glitch,
  Shader,
  Shatter,
  SolidColor,
} from "shaders/react";
import { useSystem } from "../system/system-provider";

const RESTART_DELAY_MS = 10_000;

export function BSODScreen() {
  const { viewportAspect } = useSystem();
  const router = useRouter();
  const restarting = React.useRef(false);
  const restart = React.useCallback(() => {
    if (restarting.current) return;
    restarting.current = true;
    void router.navigate({ reloadDocument: true, replace: true, to: "/" });
  }, [router]);

  React.useEffect(() => {
    const timeout = window.setTimeout(restart, RESTART_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [restart]);

  const vignetteRadius =
    0.33 * Math.min(1.4, Math.max(1, viewportAspect / (16 / 9)));

  return (
    <div className="relative flex h-dvh w-dvw items-center justify-center overflow-hidden bg-[#0b2ea3] text-[#e6f0ff]">
      <ClientOnly>
        <Shader aria-hidden="true" className="absolute inset-0">
          <CRTScreen
            pixelSize={140}
            colorShift={1.2}
            scanlineIntensity={0.25}
            scanlineFrequency={200}
            brightness={1.11}
            contrast={1.06}
            vignetteIntensity={1.16}
            vignetteRadius={vignetteRadius}
          >
            <Shatter intensity={12} crackWidth={9}>
              <SolidColor color="#0b2ea3" />
              <DotGrid
                color="#d9e9ff"
                density={70}
                dotSize={0.018}
                twinkle={0.04}
              />
              <Glitch intensity={0.28} speed={0.55} />
            </Shatter>
          </CRTScreen>
        </Shader>
      </ClientOnly>

      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 text-left font-mono">
        <div className="relative flex size-16 items-center justify-center">
          <Frown aria-hidden="true" className="size-12" />
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full -rotate-90"
            viewBox="0 0 64 64"
          >
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="opacity-25"
            />
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              className="motion-safe:animate-[bsod-restart-ring_linear_forwards]"
              style={{ animationDuration: `${RESTART_DELAY_MS}ms` }}
            />
          </svg>
        </div>
        <div className="space-y-2 leading-relaxed text-[#f1f6ff] [text-shadow:0_1px_0_rgba(0,0,0,0.35)]">
          <p>Your PC ran into a problem and needs to restart.</p>
          <p role="status" className="sr-only motion-reduce:not-sr-only">
            Restarting automatically. Select Restart to restart now.
          </p>
          <code>
            ERROR: <b>YOU_ARE_ABSOLUTELY_RIGHT</b>
          </code>
        </div>
        <Button
          onClick={restart}
          variant="ghost"
          className="w-fit border border-[#f1f6ff]! text-lg font-medium text-[#f1f6ff]! underline underline-offset-4 opacity-90 transition hover:bg-[#f1f6ff]! hover:text-[#0b2ea3]!"
        >
          RESTART
        </Button>
      </div>
    </div>
  );
}
