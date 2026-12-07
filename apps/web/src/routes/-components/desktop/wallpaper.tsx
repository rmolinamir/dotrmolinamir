import { useTheme } from "@acme/ui/components/theme";
import { cn } from "@acme/ui/lib/utils";
import { useEffect, useRef, useState } from "react";
import {
  CRTScreen,
  FlowField,
  Glitch,
  ImageTexture,
  Liquify,
  Shader,
} from "shaders/react";
import { useSystem } from "../system/system-provider";

const LIGHT_WALLPAPER = "/vibrant-wallpaper-light.webp";
const DARK_WALLPAPER = "/vibrant-wallpaper-dark.webp";

const WALLPAPERS = { dark: DARK_WALLPAPER, light: LIGHT_WALLPAPER };

// Deformation targets. The intro ramps each value up from a neutral
// standstill (the plain fallback image) to these full-strength values.
const FLOW_FIELD_STRENGTH = 0.4;
const LIQUIFY_INTENSITY = 0.8;
const GLITCH_INTENSITY = 0.1;

// One-shot intro: the wallpaper holds still as the fallback image, then
// deforms into its final look. Slow start and landing keep both ends of
// the transition invisible.
const INTRO_DURATION_MS = 16000;
// Fraction of the intro that passes before the CRT grade fades in.
const CRT_INTRO_START = 0.5;
// CRTScreen fades in through its opacity. The fade runs from a small
// floor to a cap just under 1: crossing 0 → nonzero rebuilds the shader
// composition at onset, and reaching exactly 1 hot-swaps to a fused
// composition at the end — both show as a one-frame flicker. Staying
// strictly between the boundaries keeps a single composition for the
// page's lifetime; the 0.1% of ungraded image that bleeds through at
// 0.999 is invisible.
const CRT_OPACITY_FLOOR = 0.02;
const CRT_OPACITY_MAX = 0.999;

// The CSS fallback stays the visible wallpaper until the shader has
// drawn a frame and its own copy of the current image has had time to
// decode and commit; only then does the canvas fade in over it.
const REVEAL_DELAY_MS = 150;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Eased progress from 0 to 1 once `started` turns true. Stays at 0 until
 * then, resumes where it left off if interrupted, and never replays
 * after finishing — so the canvas can fade in over the identical CSS
 * fallback without a visible jump, then deform, without the deformation
 * restarting on theme switches.
 */
function useIntroProgress(started: boolean) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    if (!started || progressRef.current >= 1) return;

    let frame = 0;
    const startedAt =
      performance.now() - progressRef.current * INTRO_DURATION_MS;
    const tick = (now: number) => {
      const t = clamp01((now - startedAt) / INTRO_DURATION_MS);
      progressRef.current = t;
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  return progress;
}

export function Wallpaper() {
  const { theme } = useTheme();
  const { viewportAspect } = useSystem();
  const [shaderReady, setShaderReady] = useState(false);
  const [decodedUrl, setDecodedUrl] = useState<string | null>(null);
  const [revealedUrl, setRevealedUrl] = useState<string | null>(null);

  const wallpaper = WALLPAPERS[theme];
  const settled = revealedUrl === wallpaper;

  // Track when the current wallpaper URL has decoded. The shader fetches
  // and decodes its own copy of the image, and until that lands its
  // canvas can show placeholder or stale frames — the CSS fallback below
  // stays the visible layer in the meantime.
  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.src = wallpaper;
    image
      .decode()
      .then(() => {
        if (!cancelled) setDecodedUrl(wallpaper);
      })
      .catch(() => {
        // A broken image must not reveal the canvas; stay on the fallback.
      });
    return () => {
      cancelled = true;
    };
  }, [wallpaper]);

  // Once the shader runs and the image has decoded, give the shader's
  // own copy a beat to commit, then fade the canvas in over the fallback.
  useEffect(() => {
    if (!shaderReady || decodedUrl !== wallpaper) return;
    const timeout = window.setTimeout(() => {
      setRevealedUrl(wallpaper);
    }, REVEAL_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [shaderReady, decodedUrl, wallpaper]);

  const t = useIntroProgress(settled);
  const warp = easeInOutCubic(t);
  const crt =
    CRT_OPACITY_FLOOR +
    (CRT_OPACITY_MAX - CRT_OPACITY_FLOOR) *
      easeInOutCubic(
        clamp01((t - CRT_INTRO_START) / (1 - CRT_INTRO_START)),
      );
  const vignetteRadius =
    0.33 * Math.min(1.4, Math.max(1, viewportAspect / (16 / 9)));

  return (
    <>
      {/* The wallpaper's face whenever the canvas is hidden: at startup,
          on WebGPU-less browsers, and while a new theme's image decodes. */}
      <div
        aria-hidden="true"
        className="z-backdrop bg-background absolute inset-0 bg-[url(/vibrant-wallpaper-light.webp)] bg-cover bg-center bg-no-repeat dark:bg-[url(/vibrant-wallpaper-dark.webp)]"
      />
      <Shader
        aria-hidden="true"
        className={cn(
          "z-wallpaper absolute inset-0 transition-opacity duration-300",
          settled ? "opacity-100" : "opacity-0",
        )}
        onReady={() => setShaderReady(true)}
      >
        {/* Flat stack: each effect applies to everything drawn before it.
            Same result as the old nested tree, but CRTScreen needs to sit
            on top as a sibling so its opacity crossfades against the
            composed image below it. */}
        <ImageTexture objectFit="cover" url={wallpaper} />
        <FlowField
          detail={1.2}
          edges="mirror"
          speed={0.1}
          strength={FLOW_FIELD_STRENGTH * warp}
        />
        <Liquify
          edges="mirror"
          intensity={LIQUIFY_INTENSITY * warp}
          radius={1.5}
        />
        <Glitch intensity={GLITCH_INTENSITY * warp} speed={0.5} />
        <CRTScreen
          brightness={1.11}
          colorShift={1.2}
          contrast={1.06}
          opacity={crt}
          pixelSize={140}
          scanlineFrequency={220}
          scanlineIntensity={0.32}
          vignetteIntensity={1.16}
          vignetteRadius={vignetteRadius}
        />
      </Shader>
    </>
  );
}
