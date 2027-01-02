import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  encounters: number;
  total: number;
  note: string | null;
}

// Karşılaşma kartı: "N / 5", 5 segmentli çubuk ve sonraki geçiş notu.
export function EncounterCard({ encounters, total, note }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.title}>{t("wordDetail.encounter")}</Text>
        <Text style={styles.count}>{`${Math.min(encounters, total)} / ${total}`}</Text>
      </View>
      <View style={styles.bar}>
        {Array.from({ length: total }, (_, index) => (
          <View key={index} style={[styles.segment, index < encounters && styles.on]} />
        ))}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18, marginHorizontal: 16, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 18, backgroundColor: colors.surface, gap: 10 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontFamily: fonts.uiSemiBold, fontSize: 14 },
  count: { fontSize: 13, color: colors.textMuted },
  bar: { flexDirection: "row", gap: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.segment },
  on: { backgroundColor: colors.accent },
  note: { fontSize: 13, color: colors.chipText },
});
