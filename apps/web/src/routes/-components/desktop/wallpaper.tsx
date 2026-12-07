import { useTheme } from "@acme/ui/components/theme";
import { useEffect, useState } from "react";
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
const INTRO_DURATION_MS = 2500;
// Fraction of the intro that passes before the CRT grade fades in.
const CRT_INTRO_START = 0.5;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Eased progress from 0 to 1 once `started` turns true. Stays at 0 until
 * then, so the shader's first frames render the wallpaper untouched —
 * indistinguishable from the CSS fallback behind the canvas.
 */
function useIntroProgress(started: boolean) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!started) return;

    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const t = clamp01((now - startedAt) / INTRO_DURATION_MS);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  return progress;
}

/**
 * Turns true once the URL has decoded (or failed to). The shader fetches
 * and decodes its own copy of the image, and its first frame can beat
 * that decode — this gate keeps the intro from starting on a placeholder.
 */
function useImageDecoded(url: string) {
  const [decoded, setDecoded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.src = url;
    image
      .decode()
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setDecoded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return decoded;
}

export function Wallpaper() {
  const { theme } = useTheme();
  const { viewportAspect } = useSystem();
  const [shaderReady, setShaderReady] = useState(false);

  const wallpaper = WALLPAPERS[theme];
  const imageDecoded = useImageDecoded(wallpaper);
  const t = useIntroProgress(shaderReady && imageDecoded);

  const warp = easeInOutCubic(t);
  const crt = easeInOutCubic(
    clamp01((t - CRT_INTRO_START) / (1 - CRT_INTRO_START)),
  );
  const vignetteRadius =
    0.33 * Math.min(1.4, Math.max(1, viewportAspect / (16 / 9)));

  return (
    <>
      <div
        aria-hidden="true"
        className="z-backdrop bg-background absolute inset-0 bg-[url(/vibrant-wallpaper-light.webp)] bg-cover bg-center bg-no-repeat dark:bg-[url(/vibrant-wallpaper-dark.webp)]"
      />
      {/* Flat stack: each effect applies to everything drawn before it.
          Same result as the old nested tree, but CRTScreen needs to sit
          on top as a sibling so its opacity crossfades against the
          composed image below it. */}
      <Shader
        aria-hidden="true"
        className="z-wallpaper absolute inset-0"
        onReady={() => setShaderReady(true)}
      >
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
