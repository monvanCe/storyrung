import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, radii, spacing } from "@/core/shared/theme";

export function StepBar({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessibilityLabel={t("onboarding.step", { current, total })}>
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[styles.bar, index < current && styles.filled]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm - 2 },
  bar: { width: 22, height: 4, borderRadius: radii.sm / 3, backgroundColor: colors.segment },
  filled: { backgroundColor: colors.accent },
});
