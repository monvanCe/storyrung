import { colors } from "./colors";

interface Gradient {
  colors: readonly [string, string, ...string[]];
  locations: readonly [number, number, ...number[]];
}

// Okuma ekranındaki "Lamba ışığı" (0–100): 20'nin altı kapalı (düz), 20–59 hafif, 60 ve üstü sıcak.
export function lampBackground(lamp: number): { background: string | undefined; backgroundColor: string } {
  if (lamp < 20) return { background: undefined, backgroundColor: colors.lampOff };
  if (lamp < 60) {
    return {
      background: `radial-gradient(90% 50% at 50% 0%, ${colors.lampSoft} 0%, ${colors.background} 70%)`,
      backgroundColor: colors.background,
    };
  }
  return {
    background: `radial-gradient(90% 55% at 50% 0%, ${colors.lampWarm} 0%, ${colors.lampBase} 45%, ${colors.background} 80%)`,
    backgroundColor: colors.background,
  };
}

export const defaultGradient: Gradient = {
  colors: [colors.backgroundGlow, colors.background],
  locations: [0, 0.6],
};

export type { Gradient };
