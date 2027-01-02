import type { StyleProp, ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { colors } from "@/core/shared/theme";
import { useAnimation } from "@/core/shared/ui";

// lampGlow 3.2s ease-in-out sonsuz: yalnızca parlama (box-shadow) nabız atar, renk ve opaklık değişmez.
export function Lamp({ style }: { style: StyleProp<ViewStyle> }) {
  const glow = useAnimation({
    keyframes: {
      "0%, 100%": { boxShadow: "0 0 14px 2px rgba(242,200,121,.45)" },
      "50%": { boxShadow: "0 0 26px 6px rgba(242,200,121,.75)" },
    },
    duration: 3.2,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ backgroundColor: colors.accent }, style, glow]} />;
}
