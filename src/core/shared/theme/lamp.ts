import { colors } from "./colors";

interface Gradient {
  colors: readonly [string, string, ...string[]];
  locations: readonly [number, number, ...number[]];
}

export type LampLevel = 0 | 0.5 | 1;

// Okuma ekranındaki "Lamba ışığı": kapalı, hafif, sıcak.
export const lampGradients: Record<LampLevel, Gradient> = {
  0: { colors: [colors.lampOff, colors.lampOff], locations: [0, 1] },
  0.5: { colors: [colors.lampSoft, colors.background], locations: [0, 0.7] },
  1: { colors: [colors.lampWarm, colors.lampBase, colors.background], locations: [0, 0.45, 0.8] },
};

export const defaultGradient: Gradient = {
  colors: [colors.backgroundGlow, colors.background],
  locations: [0, 0.6],
};

export type { Gradient };
