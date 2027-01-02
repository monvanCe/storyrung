import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { getMe } from "@/core/shared/api";
import { useLevel } from "@/core/shared/session";
import { colors } from "@/core/shared/theme";
import { ErrorState, LoadingState, Screen, Text } from "@/core/shared/ui";
import { DEFAULT_ENCOUNTER_RULES } from "@/shared/word-progress";
import { fonts } from "@/core/shared/theme";
import { useWordLists } from "../hooks/use-word-lists";
import { buildSky } from "../utils/sky-layout";
import { LevelRow } from "./level-row";
import { SkyCard } from "./sky-card";
import { StatBoxes } from "./stat-boxes";
import { WordRow } from "./word-row";
import { WordTabs } from "./word-tabs";

// Kelimeler sekmesi: yıldız haritası, sayılar, seviye satırı, durum sekmeleri ve kelime listesi.
export function WordMapScreen() {
  const { t } = useTranslation();
  const level = useLevel();
  const [tab, setTab] = useState<WordStatus>("new");
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });
  const { pages, lists, all } = useWordLists();
  const knownAfter = DEFAULT_ENCOUNTER_RULES.knownAfter;
  const sky = useMemo(() => buildSky(all, knownAfter), [all, knownAfter]);
  const stats = me.data?.stats;
  const active = pages[tab];
  const ratio = stats?.lastBookKnownRatio;

  const header = (
    <View>
      <Text style={styles.title}>{t("wordMap.title")}</Text>
      <SkyCard nodes={sky.nodes} labels={sky.labels} knownCount={stats?.knownWords ?? lists.known.length} countText={t("wordMap.knownCount")} />
      <StatBoxes
        items={[
          { value: String(stats?.learningWords ?? lists.learning.length), label: t("wordMap.learning") },
          { value: String(stats?.newWordsThisWeek ?? 0), label: t("wordMap.thisWeek") },
          { value: ratio == null ? "–" : `%${Math.round(ratio * 100)}`, label: t("wordMap.lastBook") },
        ]}
      />
      <LevelRow level={level} label={t("wordMap.levelRow")} />
      <WordTabs
        tabs={[
          { status: "new", label: t("wordMap.tabNew") },
          { status: "learning", label: t("wordMap.tabLearning", { count: stats?.learningWords ?? lists.learning.length }) },
          { status: "known", label: t("wordMap.tabKnown") },
        ]}
        selected={tab}
        onSelect={setTab}
      />
    </View>
  );

  const state = active.isPending ? (
    <LoadingState label={t("states.loading")} />
  ) : active.isError ? (
    <ErrorState
      title={t("states.errorTitle")}
      text={t("states.errorText")}
      retryLabel={t("states.retry")}
      onRetry={() => active.refetch()}
      otherLabel={t("states.downloads")}
      onOther={() => setTab("known")}
    />
  ) : null;

  return (
    <Screen background={`linear-gradient(${colors.background}, ${colors.background})`}>
      <FlatList
        data={lists[tab]}
        keyExtractor={(word) => word.unitId}
        renderItem={({ item }) => <WordRow word={item} knownAfter={knownAfter} />}
        ListHeaderComponent={header}
        ListEmptyComponent={state ?? undefined}
        onEndReached={() => active.hasNextPage && !active.isFetchingNextPage && active.fetchNextPage()}
        onEndReachedThreshold={0.6}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { paddingTop: 22, paddingHorizontal: 20, fontFamily: fonts.display, fontSize: 22 },
});
