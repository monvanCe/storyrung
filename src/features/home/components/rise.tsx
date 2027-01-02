import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useAnimation } from "@/core/shared/ui";

// riseIn .7s ease-out both: 14 px aşağıdan yükselip belirir.
export function Rise({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const rise = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 14 }] } },
    duration: 0.7,
    timing: "ease-out",
    fill: "both",
  });
  return <Animated.View style={[style, rise]}>{children}</Animated.View>;
}
