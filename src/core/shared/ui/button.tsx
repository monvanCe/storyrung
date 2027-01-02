import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from "react-native";
import { colors, fonts } from "../theme";
import { Text } from "./text";

type Variant = "primary" | "secondary" | "ghost";

interface Props extends Omit<PressableProps, "children"> {
  label: string;
  variant?: Variant;
  loading?: boolean;
}

// Panodaki düğmeler: ana 54 yükseklik / köşe 16 / 16-600; ikincil kenar #3B4770, 15-500; yazı düğmesi 44 yükseklik, #A9B0C2, 14-500.
const backgrounds = { primary: colors.accent, secondary: "transparent", ghost: "transparent" } as const;
const borders = { primary: colors.accent, secondary: colors.cardBorder, ghost: "transparent" } as const;
const labelColors = { primary: "onAccent", secondary: "text", ghost: "textMuted" } as const;
const labelFonts = { primary: fonts.uiSemiBold, secondary: fonts.uiMedium, ghost: fonts.uiMedium } as const;
const labelSizes = { primary: 16, secondary: 15, ghost: 14 } as const;

export function Button({ label, variant = "primary", loading = false, disabled, style, ...rest }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={(state) => [
        styles.base,
        variant === "ghost" ? styles.ghost : styles.solid,
        { backgroundColor: backgrounds[variant], borderColor: borders[variant] },
        inactive && styles.inactive,
        state.pressed && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? colors.onAccent : colors.accent} />
      ) : (
        <Text color={labelColors[variant]} style={{ fontFamily: labelFonts[variant], fontSize: labelSizes[variant] }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
  solid: { minHeight: 54, borderRadius: 16, borderWidth: 1 },
  ghost: { minHeight: 44 },
  inactive: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
});
