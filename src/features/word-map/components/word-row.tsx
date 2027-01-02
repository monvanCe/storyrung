import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { getWord } from "../services/words-api";

interface Props {
  word: UserWordListItem;
  knownAfter: number;
}

// Kelime satırı: kelime, ana dildeki genel anlam (WordDetail.unit.baseGloss, satır görününce çekilir), karşılaşma noktaları.
export function WordRow({ word, knownAfter }: Props) {
  const { t } = useTranslation();
  const detail = useQuery({ queryKey: ["word", word.unitId], queryFn: () => getWord(word.unitId), staleTime: Infinity, retry: false });
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: "/word/[lemmaId]", params: { lemmaId: word.unitId } })} style={styles.card}>
      <View>
        <Text style={styles.word}>{word.text}</Text>
        <Text style={styles.gloss}>{detail.data?.unit.baseGloss ?? ""}</Text>
      </View>
      <View style={styles.progress}>
        <View style={styles.dots}>
          {Array.from({ length: knownAfter }, (_, index) => (
            <View key={index} style={[styles.dot, index < word.encounters && styles.dotOn]} />
          ))}
        </View>
        <Text style={styles.count}>{t("wordMap.encounters", { count: Math.min(word.encounters, knownAfter), total: knownAfter })}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 8, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.noticeBorder, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  word: { fontFamily: fonts.reading, fontSize: 16 },
  gloss: { fontSize: 12, color: colors.textMuted },
  progress: { alignItems: "flex-end", gap: 4 },
  dots: { flexDirection: "row", gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.segment },
  dotOn: { backgroundColor: colors.accent },
  count: { fontSize: 11, color: colors.textMuted },
});
