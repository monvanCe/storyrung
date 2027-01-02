import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  items: { value: string; label: string }[];
}

// Üç sayı kutusu: öğrenilen, bu hafta yeni, son kitapta bilinen oranı.
export function StatBoxes({ items }: Props) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={item.label} style={styles.box}>
          <Text style={styles.value}>{item.value}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", gap: 8, marginTop: 14, marginHorizontal: 16 },
  box: { flex: 1, padding: 12, borderRadius: 16, backgroundColor: colors.surface },
  value: { fontFamily: fonts.uiSemiBold, fontSize: 20 },
  label: { fontSize: 12, color: colors.textMuted },
});
