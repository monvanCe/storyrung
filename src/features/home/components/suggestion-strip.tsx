import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors } from "@/core/shared/theme";
import { DynamicSvg, Text } from "@/core/shared/ui";
import { Lamp } from "./lamp";
import { Rise } from "./rise";

// Seviye önerisi şeridi: yalnızca öneri varken görünür. Yukarı öneri panodaki metni kullanır.
export function SuggestionStrip({ status, storyId }: { status: LevelStatus | undefined; storyId: string | null }) {
  const { t } = useTranslation();
  if (!status || status.suggestion === "none" || !status.targetLevel) return null;
  const up = status.suggestion === "up";
  return (
    <Rise style={styles.wrap}>
      <Pressable accessibilityRole="button" onPress={() => (up ? router.push("/ladder") : router.push({ pathname: "/level/down", params: storyId ? { storyId } : {} }))} style={styles.strip}>
        <Lamp style={styles.lamp} />
        <Text style={styles.text}>
          {up ? t("home.suggestUp", { next: t(`home.toLevel.${status.targetLevel}` as never) }) : t("levelStatus.down", { level: status.targetLevel })}
          {up && <Text style={styles.decide}>{` ${t("home.suggestDecide")}`}</Text>}
        </Text>
        <DynamicSvg paths={["M9 5l7 7-7 7"]} size={16} color={colors.textSubtle} strokeWidth={2} />
      </Pressable>
    </Rise>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 10, marginHorizontal: 16 },
  strip: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  lamp: { width: 10, height: 14, borderTopLeftRadius: 4, borderTopRightRadius: 4, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
  text: { flex: 1, fontSize: 14, lineHeight: 18.9 },
  decide: { color: colors.textMuted },
});
