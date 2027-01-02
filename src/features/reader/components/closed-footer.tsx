import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

// Kart ve rapor kapalıyken alt blok: ipucu ve "Bölümü bitir".
export function ClosedFooter({ chapterId }: { chapterId: string }) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>{t("reader.hint")}</Text>
      <Pressable accessibilityRole="link" onPress={() => router.push(`/chapter-end/${chapterId}`)} style={styles.finish}>
        <Text style={styles.finishText}>{t("reader.finish")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, bottom: 24, gap: 10, alignItems: "center" },
  hint: { fontSize: 13, color: colors.textMuted, textAlign: "center" },
  finish: { alignSelf: "stretch", minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, alignItems: "center", justifyContent: "center" },
  finishText: { fontSize: 15 },
});
