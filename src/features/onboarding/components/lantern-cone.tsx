import { useEffect } from "react";
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from "react-native-svg";
import { colors } from "@/core/shared/theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Seviye belirleme üstündeki fener ve ışık konisi (cone: 4s ease-in-out sonsuz, opaklık .85 ↔ 1).
export function LanternCone() {
  const reduce = useReducedMotion();
  const opacity = useSharedValue(reduce ? 1 : 0.85);
  useEffect(() => {
    if (!reduce) opacity.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.bezier(0.42, 0, 0.58, 1) }), -1, true);
  }, [reduce, opacity]);
  const cone = useAnimatedProps(() => ({ opacity: opacity.value }));
  return (
    <Svg width={390} height={170} viewBox="0 0 390 170" style={{ position: "absolute" }}>
      <Defs>
        <LinearGradient id="lc" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.accent} stopOpacity={0.55} />
          <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <AnimatedPath d="M178 62 L240 62 L330 170 L88 170 Z" fill="url(#lc)" animatedProps={cone} />
      <Path d="M150 20 Q186 6 214 30" fill="none" stroke={colors.textSubtle} strokeWidth={5} strokeLinecap="round" />
      <Path d="M140 18 L150 20" stroke={colors.textSubtle} strokeWidth={5} strokeLinecap="round" />
      <Path d="M190 34 L228 34 L244 62 L174 62 Z" fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
      <Ellipse cx={209} cy={62} rx={20} ry={4} fill={colors.accentHigh} />
    </Svg>
  );
}
