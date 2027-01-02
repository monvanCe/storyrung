import { Pressable, StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  tabs: { status: WordStatus; label: string }[];
  selected: WordStatus;
  onSelect: (status: WordStatus) => void;
}

// Durum sekmeleri (tablist): seçili sekme altın dolgu.
export function WordTabs({ tabs, selected, onSelect }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      {tabs.map((tab) => {
        const on = tab.status === selected;
        return (
          <Pressable key={tab.status} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onSelect(tab.status)} style={[styles.tab, on && styles.on]}>
            <Text style={[styles.text, on && styles.textOn]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { marginTop: 16, marginHorizontal: 16, marginBottom: 8, padding: 4, borderRadius: 14, backgroundColor: colors.surface, flexDirection: "row", gap: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  on: { backgroundColor: colors.accent },
  text: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.chipText },
  textOn: { color: colors.onAccent },
});
