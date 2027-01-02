import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "../theme";
import { DynamicSvg } from "./dynamic-svg";
import { Text } from "./text";

interface TabItem {
  name: string;
  label: string;
  icon: string[];
}

interface Props {
  tabs: TabItem[]; // ortadaki "+" düğmesinin solundaki ve sağındaki sekmeler birlikte, sırayla
  activeName: string;
  onSelect: (name: string) => void;
  action: { label: string; icon: string[]; onPress: () => void }; // ortadaki altın "+" (sekme değil)
}

// Alt çubuk (panodaki nav): 5 yuva; ortadaki altın "+" sekme değil, Yeni hikaye'yi açar.
export function TabBar({ tabs, activeName, onSelect, action }: Props) {
  const middle = Math.ceil(tabs.length / 2);
  const item = (tab: TabItem) => {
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
        <DynamicSvg paths={tab.icon} size={22} color={color} strokeWidth={1.8} />
        <Text style={[styles.label, { color }]}>{tab.label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={styles.bar}>
      {tabs.slice(0, middle).map(item)}
      <Pressable accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={styles.plus}>
        <DynamicSvg paths={action.icon} size={24} color={colors.onAccent} strokeWidth={2.2} />
      </Pressable>
      {tabs.slice(middle).map(item)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 26,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: colors.nav,
    borderTopWidth: 1,
    borderTopColor: colors.navBorder,
  },
  tab: { minWidth: 64, minHeight: 44, alignItems: "center", gap: 4 },
  label: { fontSize: 11 },
  plus: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 22px rgba(242,200,121,.4)",
  },
});
