import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Choice } from "@/core/shared/ui";

interface Props<T extends string> {
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}

// "Kitaplığım / Katalog" mod anahtarı: yuvarlatılmış kap, seçili düğme altın zeminli.
export function ModeSwitch<T extends string>({ options, selected, onSelect }: Props<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.wrap}>
      {options.map((option) => (
        <View key={option.value} style={styles.slot}>
          <Choice
            role="tab"
            label={option.label}
            selected={option.value === selected}
            onPress={() => onSelect(option.value)}
            style={styles.segment}
            selectedStyle={styles.segmentOn}
            labelStyle={styles.label}
            selectedLabelStyle={styles.labelOn}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 12, marginHorizontal: 16, padding: 4, borderRadius: 16, backgroundColor: colors.surface, flexDirection: "row", gap: 4 },
  slot: { flex: 1 },
  segment: { minHeight: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "transparent" },
  segmentOn: { backgroundColor: colors.accent },
  label: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.chipText },
  labelOn: { color: colors.onAccent },
});
