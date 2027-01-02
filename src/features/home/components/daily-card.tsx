import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, Text } from "@/core/shared/ui";
import { useChapter } from "@/shared/chapter-download";
import { itemParts } from "@/shared/story-cover";
import { WORDS_PER_MINUTE } from "../consts/home";
import { Lamp } from "./lamp";
import { Rise } from "./rise";

interface Props {
  item: LibraryItem;
  chapterId: string;
  onPress: () => void;
}

// "Günün bölümü": takip edilen seride yeni bölüm; süre bölümün kelime sayısından hesaplanır.
export function DailyCard({ item, chapterId, onPress }: Props) {
  const { t } = useTranslation();
  const { state } = useChapter(chapterId);
  const chapter = state.status === "ready" ? state.data : null;
  const minutes = chapter ? Math.max(1, Math.ceil(chapter.wordCount / WORDS_PER_MINUTE)) : 0;
  return (
    <Rise style={styles.wrap}>
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
        <Lamp style={styles.dot} />
        <View style={styles.text}>
          <Text style={styles.title}>{t("home.dailyChapter", { title: itemParts(item).title, index: chapter?.index ?? "" })}</Text>
          <Text style={styles.sub}>{t("home.dailySub", { minutes })}</Text>
        </View>
        <DynamicSvg paths={["M9 5l7 7-7 7"]} size={16} color={colors.textSubtle} strokeWidth={2} />
      </Pressable>
    </Rise>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16 },
  card: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.reading, fontSize: 16 },
  sub: { fontSize: 12, color: colors.textMuted },
});
