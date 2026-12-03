import { useTheme } from "@acme/ui/components/theme";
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

export function Wallpaper() {
  const { theme } = useTheme();
  const { viewportAspect } = useSystem();
  const vignetteRadius =
    0.33 * Math.min(1.4, Math.max(1, viewportAspect / (16 / 9)));

  return (
    <>
      <div
        aria-hidden="true"
        className="z-backdrop bg-background absolute inset-0 bg-[url(/vibrant-wallpaper-light.webp)] bg-size-[100%_100%] bg-no-repeat dark:bg-[url(/vibrant-wallpaper-dark.webp)]"
      />
      <Shader aria-hidden="true" className="z-wallpaper absolute inset-0">
        <CRTScreen
          pixelSize={140}
          colorShift={1.2}
          scanlineIntensity={0.32}
          scanlineFrequency={220}
          brightness={1.11}
          contrast={1.06}
          vignetteIntensity={1.16}
          vignetteRadius={vignetteRadius}
        >
          <Glitch intensity={0.1} speed={0.5}>
            <Liquify intensity={0.8} radius={1.5} edges="mirror">
              <FlowField strength={0.4} detail={1.2} speed={0.1} edges="mirror">
                <ImageTexture url={WALLPAPERS[theme]} />
              </FlowField>
            </Liquify>
          </Glitch>
        </CRTScreen>
      </Shader>
    </>
  );
}
