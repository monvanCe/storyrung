import { Pressable, StyleSheet, View } from "react-native";
import {
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Option<T> {
  value: T;
  label: string;
}

interface Props<T> {
  label: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

export function ChoiceRow<T extends string | number | boolean>({
  label,
  options,
  selected,
  onSelect,
}: Props<T>) {
  return (
    <View style={styles.group}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <View style={styles.row}>
        {options.map((option) => {
          const active = option.value === selected;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(option.value)}
              style={[styles.option, active && styles.active]}
            >
              <Text color={active ? "accentHigh" : "text"} style={styles.label}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm },
  option: {
    flex: 1,
    minHeight: sizes.touchTarget,
    borderRadius: radii.md + 2,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  active: { borderColor: colors.accent, backgroundColor: colors.accentSurface },
  label: { fontFamily: fonts.uiMedium, fontSize: fontSizes.body },
});
