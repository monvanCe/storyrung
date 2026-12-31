import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { spacing } from "@/core/shared/theme";
import { Button, Screen, Text } from "@/core/shared/ui";
import { useStory } from "@/shared/chapter-download";
import { DEMO_STORY_ID } from "../consts/demo";

export function HomeScreen() {
  const { t } = useTranslation();
  const { state, reload } = useStory(DEMO_STORY_ID);

  return (
    <Screen>
      <View style={styles.center}>
        <Text variant="heading">{t("home.demoTitle")}</Text>
        {state.status === "ready" &&
          state.data.chapters.map((chapter) => (
            <Button
              key={chapter.id}
              variant="secondary"
              label={`${t("reader.chapter", { index: chapter.index })} · ${chapter.title}`}
              onPress={() => router.push(`/read/${chapter.id}`)}
            />
          ))}
        {state.status === "error" && <Button label={t("common.retry")} onPress={reload} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, padding: spacing.xl },
});
