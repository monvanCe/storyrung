import { Pressable, StyleSheet, View } from "react-native";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props<T extends string> {
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
  variant: "segmented" | "pills";
}

// "segmented": Kitaplığım / Katalog; "pills": Okuyorum / Bitti / Hepsi.
export function SegmentedTabs<T extends string>({
  options,
  selected,
  onSelect,
  variant,
}: Props<T>) {
  return (
    <View
      style={variant === "segmented" ? styles.segmented : styles.pills}
      accessibilityRole="tablist"
    >
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(option.value)}
            style={[
              variant === "segmented" ? styles.segment : styles.pill,
              active && styles.active,
              variant === "pills" && !active && styles.pillIdle,
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: active ? colors.onAccent : colors.textMuted },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segmented: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    borderRadius: radii.lg - 2,
    backgroundColor: colors.surface,
  },
  pills: { flexDirection: "row", gap: spacing.sm },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md + 2,
  },
  pill: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  pillIdle: { borderWidth: 1, borderColor: colors.borderStrong },
  active: { backgroundColor: colors.accent },
  label: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.body },
});
