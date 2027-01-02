import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { codeBadge } from "../utils/language-labels";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  code: string;
  name: string;
  sub: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}

// Dil seçim satırı (panodaki .lg): 60 yükseklik, köşe 16, seçilince altın kenar ve koyu zemin, geçişler .25 sn.
export function LanguageRow({ code, name, sub, selected, disabled = false, onPress }: Props) {
  const reduce = useReducedMotion();
  const rowTransition = reduce ? undefined : { transitionProperty: ["borderColor", "backgroundColor", "opacity"], transitionDuration: "0.25s" };
  const codeTransition = reduce ? undefined : { transitionProperty: ["backgroundColor"], transitionDuration: "0.25s" };
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.row, selected && styles.rowOn, disabled && styles.rowOff, rowTransition as never]}
    >
      <Animated.View style={[styles.code, selected && styles.codeOn, codeTransition as never]}>
        <Text style={[styles.codeText, selected && styles.codeTextOn]}>{codeBadge(code)}</Text>
      </Animated.View>
      <View style={styles.names}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.selected },
  rowOff: { opacity: 0.4 },
  code: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: colors.chip },
  codeOn: { backgroundColor: colors.accent },
  codeText: { fontFamily: fonts.uiSemiBold, fontSize: 13 },
  codeTextOn: { color: colors.onAccent },
  names: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.uiSemiBold, fontSize: 16 },
  sub: { fontSize: 12, color: colors.textMuted },
});
