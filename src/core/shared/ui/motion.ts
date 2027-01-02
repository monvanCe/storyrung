import { cubicBezier, useReducedMotion, type CSSAnimationKeyframes } from "react-native-reanimated";

type Timing = "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out" | ReturnType<typeof cubicBezier>;

// Panodaki bir `animation: name duration timing delay iteration fill` bildiriminin karşılığı.
export interface CssAnimation {
  keyframes: CSSAnimationKeyframes;
  duration: number; // saniye
  timing?: Timing;
  delay?: number; // saniye
  iterations?: number | "infinite";
  fill?: "none" | "forwards" | "backwards" | "both";
  direction?: "normal" | "alternate";
}

// "Hareketi azalt" açıkken panonun prefers-reduced-motion kuralı animasyonu kapatır: undefined döner.
export function useAnimation(animation: CssAnimation) {
  const reduce = useReducedMotion();
  if (reduce) return undefined;
  return {
    animationName: animation.keyframes,
    animationDuration: `${animation.duration}s`,
    animationTimingFunction: animation.timing ?? "ease",
    animationDelay: `${animation.delay ?? 0}s`,
    animationIterationCount: animation.iterations ?? 1,
    animationFillMode: animation.fill ?? "none",
    animationDirection: animation.direction ?? "normal",
  } as const;
}

export { cubicBezier };
