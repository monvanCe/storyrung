import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Choice } from "@/core/shared/ui";

interface Props {
  options: { value: MyLibraryFilter; label: string }[];
  selected: MyLibraryFilter;
  onSelect: (value: MyLibraryFilter) => void;
}

// Kitaplığım sekme şeridi: Okuyorum / Bitti / Hepsi · N.
export function MyLibraryTabs({ options, selected, onSelect }: Props) {
  return (
    <View style={styles.row}>
      {options.map((option) => (
        <Choice
          key={option.value}
          role="tab"
          label={option.label}
          selected={option.value === selected}
          onPress={() => onSelect(option.value)}
          style={styles.tab}
          selectedStyle={styles.tabOn}
          labelStyle={styles.label}
          selectedLabelStyle={styles.labelOn}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingTop: 12, paddingHorizontal: 16, flexDirection: "row", gap: 8 },
  tab: { minHeight: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: "transparent", justifyContent: "center" },
  tabOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.chipText },
  labelOn: { color: colors.onAccent },
});
