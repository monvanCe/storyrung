import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, Text } from "@/core/shared/ui";

// Seviye satırı: seviye kodu ve "değiştir ya da merdivenine bak"; Merdiven sekmesine (LevelUp) gider.
export function LevelRow({ level, label }: { level: CefrLevel; label: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.navigate("/ladder")} style={styles.row}>
      <Text style={styles.level}>{level}</Text>
      <Text style={styles.label}>{label}</Text>
      <DynamicSvg paths={["M9 5l7 7-7 7"]} size={16} color={colors.textMuted} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 10, marginHorizontal: 16, minHeight: 50, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 12 },
  level: { fontFamily: fonts.display, fontSize: 18, color: colors.accent },
  label: { flex: 1, fontSize: 14 },
});
