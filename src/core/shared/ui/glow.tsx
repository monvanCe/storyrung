import { useEffect, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { durations, glow } from "../theme";

export function Glow({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    pulse.value = withRepeat(withTiming(1, { duration: durations.glow / 2 }), -1, true);
  }, [pulse, reduceMotion]);

  const animated = useAnimatedStyle(() => ({
    shadowRadius: glow.shadowRadius + pulse.value * 12,
    shadowOpacity: 0.45 + pulse.value * 0.3,
  }));

  return <Animated.View style={[glow, animated, style]}>{children}</Animated.View>;
}
