import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { coverColor } from "../utils/cover-color";

interface Props {
  title: string;
  level: CefrLevel;
  seed: string;
  height?: number;
}

// Kapak cihazda coverSeed'den çizilir: renkli kitap sırtı, altın çizgi, başlık ve seviye rozeti.
export function StoryCover({ title, level, seed, height = 170 }: Props) {
  return (
    <View accessible={false} style={[styles.cover, { height, backgroundColor: coverColor(seed) }]}>
      <View style={styles.rule} />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{level}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    borderLeftWidth: 8,
    borderLeftColor: colors.coverShade,
    boxShadow: "0 10px 24px rgba(0, 0, 0, 0.35)",
  },
  rule: { width: 34, height: 2, backgroundColor: colors.accent },
  title: { fontFamily: fonts.readingMedium, fontSize: 17, lineHeight: 21.25, color: colors.coverTitle },
  badge: { alignSelf: "flex-start", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, backgroundColor: colors.coverBadge },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.accentHigh },
});
