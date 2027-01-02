import { Pressable, StyleSheet, View, type DimensionValue } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors, fonts } from "../theme";
import { LanternGlow } from "./lantern-glow";
import { useAnimation } from "./motion";
import { Text } from "./text";

// shimmer: 400 px'lik koyu-açık-koyu deseni soldan sağa kayar (1.4 s, doğrusal, sonsuz).
const SHIMMER = `linear-gradient(90deg, ${Array.from({ length: 5 }, (_, index) => `${colors.surface} ${index * 400}px, ${colors.surfaceRaised} ${index * 400 + 200}px`).join(", ")}, ${colors.surface} 2000px)`;

function Skeleton({ height, width = "100%", radius = 12, flex }: { height: number; width?: DimensionValue; radius?: number; flex?: number }) {
  const shimmer = useAnimation({
    keyframes: { from: { transform: [{ translateX: 0 }] }, to: { transform: [{ translateX: 400 }] } },
    duration: 1.4,
    timing: "linear",
    iterations: "infinite",
  });
  return (
    <View style={[styles.skeleton, { height, width, borderRadius: radius }, flex ? { flex } : null]}>
      <Animated.View style={[styles.shimmer, { backgroundImage: SHIMMER }, shimmer]} />
    </View>
  );
}

// Yükleniyor kalıbı: panodaki iskelet (büyük kart, iki kutu, şeritler).
export function LoadingState({ label }: { label: string }) {
  return (
    <View accessible accessibilityLabel={label} aria-busy style={styles.loading}>
      <Skeleton height={120} radius={22} />
      <Skeleton height={14} width="40%" />
      <View style={styles.pair}>
        <Skeleton height={170} flex={1} />
        <Skeleton height={170} flex={1} />
      </View>
      <Skeleton height={14} width="60%" />
      <Skeleton height={64} />
      <Skeleton height={64} />
    </View>
  );
}

interface EmptyProps {
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
}

// Boş kalıbı: nefes alan fener, başlık, açıklama ve tek eylem.
export function EmptyState({ title, text, actionLabel, onAction }: EmptyProps) {
  return (
    <View style={styles.center}>
      <LanternGlow />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      <Pressable accessibilityRole="button" onPress={onAction} style={[styles.button, styles.primary, styles.single]}>
        <Text style={styles.primaryText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

interface ErrorProps {
  title: string;
  text: string;
  retryLabel: string;
  onRetry: () => void;
  otherLabel: string;
  onOther: () => void;
}

// Hata kalıbı: üstü çizili bağlantı ikonu, başlık, açıklama; "Tekrar dene" ve ikinci bir çıkış.
export function ErrorState({ title, text, retryLabel, onRetry, otherLabel, onOther }: ErrorProps) {
  return (
    <View style={styles.center}>
      <Svg width={56} height={56} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" accessibilityElementsHidden>
        <Path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0" stroke={colors.textMuted} strokeWidth={1.6} />
        <Path d="M3 3l18 18" stroke={colors.dangerBorder} strokeWidth={1.6} />
      </Svg>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
      <View style={styles.pair}>
        <Pressable accessibilityRole="button" onPress={onRetry} style={[styles.button, styles.primary]}>
          <Text style={styles.primaryText}>{retryLabel}</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={onOther} style={[styles.button, styles.outline]}>
          <Text style={styles.outlineText}>{otherLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { overflow: "hidden", backgroundColor: colors.surface },
  shimmer: { position: "absolute", top: 0, bottom: 0, left: -400, width: 2400 },
  loading: { paddingTop: 20, paddingHorizontal: 16, gap: 12 },
  pair: { flexDirection: "row", gap: 12 },
  center: { marginTop: 60, marginHorizontal: 28, alignItems: "center", gap: 14 },
  title: { fontFamily: fonts.display, fontSize: 22, textAlign: "center" },
  text: { fontSize: 15, lineHeight: 23.25, textAlign: "center", color: colors.chipText },
  button: { marginTop: 6, minHeight: 50, paddingHorizontal: 20, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  single: { minHeight: 52, paddingHorizontal: 24 },
  primary: { backgroundColor: colors.accent },
  primaryText: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.onAccent },
  outline: { borderWidth: 1, borderColor: colors.cardBorder },
  outlineText: { fontSize: 15 },
});
