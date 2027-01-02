import { useEffect, useState } from "react";
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedProps,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, G, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { colors } from "@/core/shared/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const RUNGS = [
  { d: "M141 400 L197 400", delay: 0.2 },
  { d: "M147 335 L203 335", delay: 0.5 },
  { d: "M153 270 L209 270", delay: 0.8 },
  { d: "M159 205 L215 205", delay: 1.1 },
  { d: "M165 140 L221 140", delay: 1.4 },
  { d: "M171 75 L227 75", delay: 1.7 },
];
const DUST = [
  { cx: 250, cy: 200, r: 1.6, delay: 0 },
  { cx: 300, cy: 260, r: 1.2, delay: 1.5 },
  { cx: 275, cy: 150, r: 1.4, delay: 3 },
  { cx: 330, cy: 230, r: 1, delay: 4.2 },
  { cx: 220, cy: 300, r: 1.3, delay: 2.2 },
];
// [x, y, genişlik, yükseklik, renk]
const BOOKS: [number, number, number, number, string][] = [
  [34, 96, 14, 74, colors.spineBlue], [50, 88, 11, 82, colors.spinePurple], [63, 104, 16, 66, colors.spineTeal],
  [82, 92, 10, 78, colors.spineBrown], [95, 110, 15, 60, colors.spineGreen], [113, 98, 12, 72, colors.spineOlive],
  [230, 94, 13, 76, colors.spineTeal], [246, 104, 16, 66, colors.spinePurple], [265, 90, 11, 80, colors.spineBlue],
  [279, 108, 14, 62, colors.spineBrown], [296, 96, 12, 74, colors.spineGreen], [311, 102, 15, 68, colors.spineOlive],
  [329, 92, 11, 78, colors.spinePurple],
  [34, 206, 15, 74, colors.spineBrown], [52, 214, 12, 66, colors.spineGreen], [67, 200, 14, 80, colors.spineTeal],
  [84, 218, 11, 62, colors.spinePurple],
  [250, 210, 14, 70, colors.spineBlue], [267, 202, 11, 78, colors.spineOlive], [281, 214, 16, 66, colors.spineTeal],
  [300, 206, 12, 74, colors.spineBrown],
  [34, 318, 13, 72, colors.spinePurple], [50, 326, 15, 64, colors.spineBlue], [68, 312, 11, 78, colors.spineGreen],
  [272, 320, 14, 70, colors.spineOlive], [289, 312, 12, 78, colors.spineTeal], [304, 324, 15, 66, colors.spinePurple],
];

// SVG öğelerinde CSS animasyonu web'de çalışmadığı için animasyonlar Reanimated ile aynı süre, gecikme ve eğrilerle yazılır.

// rungOn 3.6s ease-out both: %0-15 soluk, %15-35 altın, sonra sabit.
// Rengi web'de animatedProps güncellemediği için ilerleme React durumuna aktarılır (yalnızca 0,72 sn sürer).
function Rung({ d, delay }: { d: string; delay: number }) {
  const reduce = useReducedMotion();
  const progress = useSharedValue(reduce ? 1 : 0);
  const [value, setValue] = useState(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    progress.value = withDelay(
      (delay + 0.15 * 3.6) * 1000,
      withTiming(1, { duration: 0.2 * 3.6 * 1000, easing: Easing.bezier(0, 0, 0.58, 1) }),
    );
  }, [reduce, delay, progress]);
  useAnimatedReaction(
    () => progress.value,
    (current) => runOnJS(setValue)(current),
  );
  return <Path d={d} stroke={interpolateColor(value, [0, 1], [colors.segmentBorder, colors.accent])} />;
}

// dust 6s linear infinite: gecikme boyunca taban stil görünür (opaklık 1), sonra 0 → .9 (%20) → 0, 90 px yukarı.
function Dust({ cx, cy, r, delay }: { cx: number; cy: number; r: number; delay: number }) {
  const reduce = useReducedMotion();
  const progress = useSharedValue(-1);
  useEffect(() => {
    if (reduce) return;
    progress.value = withDelay(
      delay * 1000,
      withSequence(withTiming(0, { duration: 0 }), withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1, false)),
    );
  }, [reduce, delay, progress]);
  const props = useAnimatedProps(() => {
    const p = progress.value;
    if (p < 0) return { cy, opacity: 1 };
    return { cy: cy - 90 * p, opacity: interpolate(p, [0, 0.2, 1], [0, 0.9, 0]) };
  });
  return <AnimatedCircle cx={cx} r={r} animatedProps={props} />;
}

// Welcome üst sahnesi: gece kütüphane rafı, merdiven (basamaklar sırayla yanar), lamba ışığı (glow 4s) ve toz.
export function WelcomeScene() {
  const reduce = useReducedMotion();
  const opacity = useSharedValue(reduce ? 1 : 0.75);
  useEffect(() => {
    if (!reduce) opacity.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.bezier(0.42, 0, 0.58, 1) }), -1, true);
  }, [reduce, opacity]);
  const glow = useAnimatedProps(() => ({ opacity: opacity.value }));
  return (
    <Svg width={390} height={360} viewBox="0 0 390 430" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <RadialGradient id="lamp" cx="70%" cy="22%" r="60%">
          <Stop offset="0" stopColor={colors.accent} stopOpacity={0.42} />
          <Stop offset="0.5" stopColor={colors.accent} stopOpacity={0.08} />
          <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={390} height={430} fill={colors.nav} />
      <AnimatedRect width={390} height={430} fill="url(#lamp)" animatedProps={glow} />
      <G fill={colors.shelf}>
        {[60, 170, 280, 390].map((y) => (
          <Rect key={y} x={20} y={y} width={350} height={8} />
        ))}
      </G>
      <G>
        {BOOKS.map(([x, y, width, height, fill]) => (
          <Rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} fill={fill} />
        ))}
      </G>
      <G stroke={colors.textSubtle} strokeWidth={5} strokeLinecap="round">
        <Path d="M140 430 L176 40" />
        <Path d="M196 430 L232 40" />
      </G>
      <G strokeWidth={5} strokeLinecap="round">
        {RUNGS.map((rung) => (
          <Rung key={rung.d} {...rung} />
        ))}
      </G>
      <G fill={colors.accentHigh}>
        {DUST.map((dust) => (
          <Dust key={`${dust.cx}-${dust.cy}`} {...dust} />
        ))}
      </G>
    </Svg>
  );
}
