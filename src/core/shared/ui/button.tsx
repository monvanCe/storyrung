import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from "react-native";
import { colors, fonts, fontSizes, radii, sizes, spacing } from "../theme";
import { Text } from "./text";

type Variant = "primary" | "secondary" | "ghost";

interface Props extends Omit<PressableProps, "children"> {
  label: string;
  variant?: Variant;
  loading?: boolean;
}

const backgrounds = { primary: colors.accent, secondary: colors.surface, ghost: "transparent" } as const;
const borders = { primary: colors.accent, secondary: colors.borderStrong, ghost: "transparent" } as const;

export function Button({ label, variant = "primary", loading = false, disabled, style, ...rest }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={(state) => [
        styles.base,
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
        <Text
          color={variant === "primary" ? "onAccent" : "text"}
          style={{ fontFamily: fonts.uiSemiBold, fontSize: fontSizes.bodyLarge }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inactive: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
});
