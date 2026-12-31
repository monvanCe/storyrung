import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../theme";
import { DynamicSvg } from "./dynamic-svg";
import { Text } from "./text";

interface Props {
  tabs: { name: string; label: string; icon: string[] }[];
  activeName: string;
  onSelect: (name: string) => void;
}

// Alt sekme çubuğu: etkin sekme altın renkte.
export function TabBar({ tabs, activeName, onSelect }: Props) {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.bar}>
      <View style={styles.row}>
        {tabs.map((tab) => {
          const active = tab.name === activeName;
          const color = active ? colors.accent : colors.textMuted;
          return (
            <Pressable
              key={tab.name}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => onSelect(tab.name)}
              style={styles.tab}
            >
              <DynamicSvg paths={tab.icon} size={22} color={color} />
              <Text variant="caption" style={{ color }}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.nav, borderTopWidth: 1, borderTopColor: colors.navBorder },
  row: { flexDirection: "row" },
  tab: { flex: 1, alignItems: "center", gap: 2, paddingVertical: spacing.sm + 2, minHeight: 56 },
});
