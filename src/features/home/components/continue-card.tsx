import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { useChapter } from "@/shared/chapter-download";
import { coverColor, itemParts } from "@/shared/story-cover";
import { Rise } from "./rise";

interface Props {
  item: LibraryItem;
  chapterId: string | null;
  finishedChapters: number;
  onPress: () => void;
}

function NewWordsChip({ chapterId }: { chapterId: string }) {
  const { t } = useTranslation();
  const { state } = useChapter(chapterId);
  if (state.status !== "ready") return null;
  return (
    <View style={[styles.chip, styles.chipNew]}>
      <Text style={[styles.chipText, styles.chipNewText]}>{t("home.newWords", { count: state.data.newUnitIds.length })}</Text>
    </View>
  );
}

// "Okumaya devam et" kartı: fener çizimli kapak, seri ilerlemesi, bilinen ve yeni kelime çipleri.
export function ContinueCard({ item, chapterId, finishedChapters, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const done = Math.max(finishedChapters, item.progress?.chaptersFinished ?? 0);
  const ratio = part.chapterCount > 0 ? Math.min(1, done / part.chapterCount) : 0;
  const meta =
    item.kind === "series"
      ? t("home.chapterOf", { genre: t(`genre.${part.genre}`), current: Math.min(done + 1, part.chapterCount), total: part.chapterCount })
      : t("home.storyMeta", { genre: t(`genre.${part.genre}`), chapters: t("card.chapters", { count: part.chapterCount }) });
  return (
    <Rise style={styles.wrap}>
      <Pressable accessibilityRole="button" accessibilityLabel={part.title} onPress={onPress} style={styles.card}>
        <View style={[styles.cover, { backgroundColor: coverColor(part.coverSeed) }]}>
          <Svg width={44} height={54} viewBox="0 0 44 54" fill="none" stroke={colors.accent} strokeWidth={1.6} style={styles.art}>
            <Path d="M14 52h16M17 52l2-34h6l2 34M16 18h12l-2-6h-8zM22 12V6M6 10l8 4M38 10l-8 4" />
          </Svg>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{part.title}</Text>
          <Text style={styles.meta}>{meta}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
          </View>
          <View style={styles.chips}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{t("card.known", { percent: Math.round(item.knownRatio * 100) })}</Text>
            </View>
            {chapterId && <NewWordsChip chapterId={chapterId} />}
          </View>
        </View>
      </Pressable>
    </Rise>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 16 },
  card: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderRaised,
    flexDirection: "row",
    gap: 14,
    backgroundImage: `linear-gradient(160deg, ${colors.surfaceRaised}, ${colors.surface})`,
  },
  cover: {
    width: 74,
    height: 104,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: colors.coverSpine,
  },
  art: { position: "absolute", left: 6, top: 22 },
  body: { flex: 1, gap: 6, minWidth: 0 },
  title: { fontFamily: fonts.reading, fontSize: 17, lineHeight: 21.25 },
  meta: { fontSize: 12, color: colors.textMuted },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.segment, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3, backgroundColor: colors.accent },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 10, backgroundColor: colors.chip },
  chipText: { fontSize: 12 },
  chipNew: { backgroundColor: colors.accentSurface },
  chipNewText: { color: colors.accent },
});
