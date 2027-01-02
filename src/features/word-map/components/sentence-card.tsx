import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  parts: { text: string; bold: boolean }[];
  meta: string;
}

// Görülen cümle: kelime kalın ve altın; altında hikaye, bölüm ve zaman.
export function SentenceCard({ parts, meta }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.sentence}>
        {parts.map((part, index) => (
          <Text key={index} style={part.bold ? styles.bold : undefined}>
            {part.text}
          </Text>
        ))}
      </Text>
      <Text style={styles.meta}>{meta}</Text>
    </View>
  );
}

// Henüz görülmemiş cümle: gizli ipucu, kesik çizgili kart.
export function HiddenSentenceCard({ teaser, meta }: { teaser: string; meta: string }) {
  return (
    <View style={[styles.card, styles.hidden]}>
      <Text style={[styles.sentence, styles.teaser]}>{teaser}</Text>
      <Text style={styles.meta}>{meta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.borderRaised, gap: 4 },
  hidden: { backgroundColor: colors.notice, borderStyle: "dashed" },
  sentence: { fontFamily: fonts.reading, fontSize: 15, lineHeight: 22.5 },
  bold: { fontFamily: fonts.readingMedium, color: colors.accentHigh },
  teaser: { fontFamily: fonts.readingItalic, color: colors.textMuted },
  meta: { fontSize: 12, color: colors.textMuted },
});
