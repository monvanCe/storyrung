import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { Button } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "@/shared/ladder";
import { LEVELS } from "../consts/level";
import { numberPossessive } from "../utils/tr-numbers";
import { LevelPicker } from "./level-picker";
import { SectionText } from "./section-text";

interface Props {
  level: CefrLevel;
  books: number;
  picking: boolean;
  picked: CefrLevel;
  busy: boolean;
  onOpen: () => void;
  onPick: (level: CefrLevel) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

// Öneri yokken: ilerleme metni ve "Seviyemi elle değiştir" (seviye listesi açılır).
export function NeutralSection({ level, books, picking, picked, busy, onOpen, onPick, onConfirm, onCancel }: Props) {
  const { t } = useTranslation();
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  const done = Math.min(books, BOOKS_PER_RUNG);
  const text = next
    ? t("level.neutralText", { total: BOOKS_PER_RUNG, done, doneText: numberPossessive(done), remaining: Math.max(0, BOOKS_PER_RUNG - done), target: t(`level.to.${next}` as never) })
    : t("level.neutralTop", { total: BOOKS_PER_RUNG, done, doneText: numberPossessive(done) });
  return (
    <>
      <SectionText title={t("level.neutralTitle", { level })} text={text} />
      {picking ? (
        <LevelPicker picked={picked} busy={busy} onPick={onPick} onConfirm={onConfirm} onCancel={onCancel} />
      ) : (
        <View style={styles.actions}>
          <Button label={t("level.manual")} variant="secondary" onPress={onOpen} style={styles.manual} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  actions: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30 },
  manual: { minHeight: 48 },
});
