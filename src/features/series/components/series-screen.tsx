import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/core/localization";
import { ApiException } from "@/core/shared/api";
import { readSetting, writeSetting } from "@/core/shared/db";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, ErrorState, LoadingState, Screen, Text } from "@/core/shared/ui";
import { useLocalProgress } from "@/shared/story-cover";
import { NOTIFY_SETTING } from "../consts/series";
import { useChapterPercent } from "../hooks/use-chapter-percent";
import { useSeriesView } from "../hooks/use-series-view";
import { deleteStory, requestNextChapter, setSeriesStatus } from "../services/series-api";
import { nextParts } from "@/core/shared/utils";
import { ChapterRow } from "./chapter-row";
import { DeleteSheet, NotifySheet, SeriesMenuSheet } from "./owner-sheets";
import { SeriesHero } from "./series-hero";

const ASKED_SETTING = "notify.asked";

// Seri ve çok bölümlü hikaye detayı: kapak, etiketler, bölüm listesi; kütüphane serisinde takip, kişisel seride menü.
export function SeriesScreen({ kind }: { kind: "series" | "story" }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const client = useQueryClient();
  const { data, error, refetch, follow } = useSeriesView(kind, id);
  const localFinished = useLocalProgress().get(id) ?? 0;
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const finished = localFinished;
  const published = data?.chapters.filter((chapter) => chapter.isPublished) ?? [];
  const current = published[Math.min(finished, published.length - 1)];
  const allRead = published.length > 0 && finished >= published.length;
  const percent = useChapterPercent(allRead ? null : (current?.id ?? null));
  const errorCode = error instanceof ApiException ? error.code : error ? "INTERNAL" : null;

  const refresh = () => {
    client.invalidateQueries({ queryKey: [kind, id] });
    client.invalidateQueries({ queryKey: ["me-library"] });
  };
  const changeStatus = async (status: SeriesSummary["status"]) => {
    setMenuOpen(false);
    await setSeriesStatus(id, status);
    refresh();
  };
  const requestNext = async () => {
    setMenuOpen(false);
    const job = await requestNextChapter(id);
    router.push(`/writing/${job.jobId}`);
  };
  const confirmDelete = async () => {
    setDeleteOpen(false);
    await deleteStory(id);
    refresh();
    router.canGoBack() ? router.back() : router.navigate("/library");
  };
  const toggleFollow = () => {
    if (!data) return;
    follow.mutate(!data.following);
    if (!data.following && readSetting(ASKED_SETTING) === null) {
      writeSetting(ASKED_SETTING, "1");
      setNotifyOpen(true);
    }
  };

  const rows = data ? (data.isSeries ? data.chapters.filter((chapter, index) => chapter.isPublished || index === published.length) : data.chapters) : [];
  const stateOf = (chapter: ChapterSummary): ChapterState =>
    !chapter.isPublished ? "later" : chapter.index <= finished ? "done" : chapter.index === finished + 1 && percent !== null ? "now" : "next";
  const next = data?.nextChapterAt ? nextParts(data.nextChapterAt) : null;
  const when = next ? t(`series.${next.day === "date" ? "onDate" : next.day}`, { time: next.time, date: next.date }) : "";
  const nextLine = !data?.isSeries
    ? null
    : data.owner === "personal" && data.status === "paused"
      ? t("series.pausedNote")
      : next
        ? t(data.owner === "personal" ? "series.nextReady" : "series.nextPublished", { index: published.length + 1, when })
        : null;

  const action = !data?.isSeries ? null : data.owner === "personal" ? (
    <Pressable accessibilityRole="button" accessibilityLabel={t("series.menu")} onPress={() => setMenuOpen(true)} style={styles.menu}>
      <Text style={styles.menuText}>⋯</Text>
    </Pressable>
  ) : (
    <Choice
      label={data.following ? t("series.following") : t("series.follow")}
      selected={data.following}
      onPress={toggleFollow}
      style={styles.follow}
      selectedStyle={styles.followOn}
      labelStyle={styles.followText}
      selectedLabelStyle={styles.followTextOn}
    />
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {!data && !errorCode && <LoadingState label={t("states.loading")} />}
        {!data && errorCode && <ErrorState
            title={t("states.errorTitle")}
            text={t("states.errorText")}
            retryLabel={t("states.retry")}
            onRetry={() => refetch()}
            otherLabel={t("states.downloads")}
            onOther={() => router.replace("/library")}
          />}
        {data && <SeriesHero coverSeed={data.coverSeed} action={action} />}
        {data && (
          <>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{data.title}</Text>
              <View style={styles.tags}>
                <Tag text={t(`genre.${data.genre}`)} />
                <Tag text={data.level} accent />
                <Tag text={t("card.chapters", { count: data.chapterCount })} />
                {data.characterNames.length > 0 && <Tag text={data.characterNames.join(t("series.and"))} />}
              </View>
              {data.premise && <Text style={styles.premise}>{data.premise}</Text>}
            </View>
            <Text style={styles.heading}>{t("series.chapters")}</Text>
            <View style={styles.list}>
              {rows.map((chapter, index) => (
                <ChapterRow
                  key={chapter.id}
                  chapter={chapter}
                  state={stateOf(chapter)}
                  percent={stateOf(chapter) === "now" ? percent : null}
                  index={index}
                  onPress={() => router.push(`/read/${chapter.id}`)}
                />
              ))}
            </View>
            {nextLine && <Text style={styles.nextLine}>{nextLine}</Text>}
          </>
        )}
      </ScrollView>
      {data && (
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            disabled={!current || allRead}
            onPress={() => current && router.push(`/read/${current.id}`)}
            style={[styles.continue, (!current || allRead) && styles.continueOff]}
          >
            <Text style={styles.continueText}>
              {allRead ? t("series.allRead") : finished === 0 ? t("series.start") : t("series.continue", { index: current?.index ?? finished + 1 })}
            </Text>
          </Pressable>
        </View>
      )}
      <NotifySheet
        visible={notifyOpen}
        onClose={() => setNotifyOpen(false)}
        onAccept={() => {
          writeSetting(NOTIFY_SETTING, "1");
          setNotifyOpen(false);
        }}
      />
      <SeriesMenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        paused={data?.status === "paused"}
        onRequestNext={requestNext}
        onTogglePause={() => changeStatus(data?.status === "paused" ? "active" : "paused")}
        onFinish={() => changeStatus("finished")}
        onDelete={() => {
          setMenuOpen(false);
          setDeleteOpen(true);
        }}
      />
      <DeleteSheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={confirmDelete} />
    </Screen>
  );
}

function Tag({ text, accent = false }: { text: string; accent?: boolean }) {
  return (
    <View style={[styles.tag, accent && styles.tagAccent]}>
      <Text style={[styles.tagText, accent && { color: colors.accentHigh }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 16 },
  follow: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.accent, justifyContent: "center" },
  followOn: { backgroundColor: colors.chipOn },
  followText: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.onAccent },
  followTextOn: { color: colors.accentHigh },
  menu: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.cardBorder, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  menuText: { fontFamily: fonts.uiSemiBold, fontSize: 18 },
  error: { alignItems: "center", gap: 16, padding: 24 },
  titleBlock: { paddingTop: 14, paddingHorizontal: 24, gap: 8 },
  title: { fontFamily: fonts.readingMedium, fontSize: 25, lineHeight: 30 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.chip },
  tagAccent: { backgroundColor: colors.accentSurface },
  tagText: { fontSize: 12 },
  premise: { fontSize: 14, lineHeight: 21, color: colors.chipText },
  heading: { marginTop: 16, marginBottom: 8, marginHorizontal: 24, fontFamily: fonts.uiSemiBold, fontSize: 13, letterSpacing: 1.3, textTransform: "uppercase", color: colors.textMuted },
  list: { marginHorizontal: 16, borderRadius: 18, backgroundColor: colors.surface, overflow: "hidden" },
  nextLine: { marginTop: 10, marginHorizontal: 24, fontSize: 13, color: colors.textMuted },
  footer: { paddingHorizontal: 16, paddingBottom: 30 },
  continue: { minHeight: 54, borderRadius: 16, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  continueOff: { opacity: 0.5 },
  continueText: { fontFamily: fonts.uiSemiBold, fontSize: 16, color: colors.onAccent },
});
