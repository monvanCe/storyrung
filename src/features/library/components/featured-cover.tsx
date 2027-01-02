import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { coverColor, itemParts } from "@/shared/story-cover";

interface Props {
  item: LibraryItem;
  onPress: () => void;
}

// "Öne çıkanlar" şeridindeki dar kapak: 104 px geniş, başlık kapakta, altında bilinen kelime oranı.
export function FeaturedCover({ item, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={part.title} onPress={onPress} style={styles.wrap}>
      <View style={[styles.cover, { backgroundColor: coverColor(part.coverSeed) }]}>
        <View style={styles.rule} />
        <Text style={styles.title}>{part.title}</Text>
      </View>
      <Text style={styles.known}>{t("card.knownShort", { percent: Math.round(item.knownRatio * 100) })}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 104, gap: 6 },
  cover: {
    height: 132,
    paddingVertical: 10,
    paddingHorizontal: 8,
    justifyContent: "space-between",
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: colors.coverShade,
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.35)",
  },
  rule: { width: 22, height: 2, backgroundColor: colors.accent },
  title: { fontFamily: fonts.reading, fontSize: 13, lineHeight: 16.25, color: colors.coverTitle },
  known: { fontSize: 11, color: colors.textMuted },
});
