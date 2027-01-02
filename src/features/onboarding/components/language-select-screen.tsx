import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { tIn, useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Button, Screen, Text } from "@/core/shared/ui";
import { LANGUAGE_SEARCH_MIN } from "../consts/onboarding";
import { useAccountSetup } from "../hooks/use-account-setup";
import { readKnownLevels } from "../services/known-levels";
import { codeBadge } from "../utils/language-labels";
import { decideLanguageStep, targetOptionsFor } from "../utils/language-step";
import { BeamRow } from "./beam-row";
import { LanguageRow } from "./language-row";
import { LanguageSearch } from "./language-search";
import { StepBar } from "./step-bar";

type Stage = "cards" | "native" | "target";

// Her iki liste de gösterilir (ekran yalnızca ikisi de tek seçenekliyse atlanır). 8'den uzun liste tam ekran aramalı seçiciye geçer.
export function LanguageSelectScreen() {
  const { t } = useTranslation();
  const { languages, appConfig } = useSession();
  const { start, busy } = useAccountSetup();
  const step = useMemo(
    () => (languages && appConfig ? decideLanguageStep(languages, appConfig.defaultLanguages) : null),
    [languages, appConfig],
  );
  const [native, setNative] = useState<LanguageCode | null>(null);
  const [target, setTarget] = useState<LanguageCode | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [levels, setLevels] = useState<Partial<Record<LanguageCode, CefrLevel>>>({});
  useEffect(() => {
    readKnownLevels().then(setLevels);
  }, []);
  if (!languages || !step) return <Screen>{null}</Screen>;

  const nativeCode = native ?? step.native;
  // Tüm hedef diller listelenir; ana dille eşleşmesine izin verilmeyenler (ör. ana dilin kendisi) kapalı görünür.
  const targetOptions = languages.target;
  const allowed = new Set(targetOptionsFor(languages, nativeCode).map((option) => option.code));
  const targetCode = allowed.has(target ?? step.target) ? (target ?? step.target) : ([...allowed][0] ?? step.target);
  const nativeName = languages.native.find((option) => option.code === nativeCode)?.name ?? "";
  const nativeLong = languages.native.length > LANGUAGE_SEARCH_MIN;
  const targetLong = targetOptions.length > LANGUAGE_SEARCH_MIN;
  const current: Stage = stage ?? (nativeLong && targetLong ? "native" : "cards");
  const confirm = () => start({ nativeLanguage: nativeCode, targetLanguage: targetCode });
  const afterNative = () => (targetLong ? setStage("target") : confirm());

  if (current === "native") {
    return (
      <LanguageSearch
        title={t("language.nativeTitle")}
        options={languages.native}
        selected={nativeCode}
        levels={{}}
        busy={busy}
        onSelect={setNative}
        onBack={() => router.back()}
        onContinue={afterNative}
      />
    );
  }
  if (current === "target") {
    return (
      <LanguageSearch
        title={t("language.targetTitle")}
        note={t("language.searchNote", { name: nativeName })}
        options={targetOptions}
        selected={targetCode}
        disabledCode={nativeCode}
        levels={levels}
        busy={busy}
        onSelect={setTarget}
        onBack={() => (nativeLong && targetLong ? setStage("native") : setStage("cards"))}
        onContinue={confirm}
      />
    );
  }

  const next = () => (nativeLong ? setStage("native") : targetLong ? setStage("target") : confirm());
  return (
    <Screen background={backgrounds.languageSelect}>
      <View style={styles.top}>
        <StepBar current={1} total={3} />
        <Pressable accessibilityRole="link" onPress={() => router.back()} style={styles.back}>
          <Text color="accent" style={styles.backLabel}>
            {t("language.back")}
          </Text>
        </Pressable>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{t("language.title")}</Text>
        <Text style={styles.description}>{t("language.description")}</Text>
      </View>
      <BeamRow from={codeBadge(nativeCode)} to={codeBadge(targetCode)} />
      {!nativeLong && (
        <View style={styles.section}>
          <Text style={styles.heading}>{t("language.nativeTitle")}</Text>
          {languages.native.map((option) => (
            <LanguageRow
              key={option.code}
              code={option.code}
              name={option.name}
              sub={tIn(option.code, "language.nativeSub", { name: option.name })}
              selected={option.code === nativeCode}
              onPress={() => setNative(option.code)}
            />
          ))}
        </View>
      )}
      {!targetLong && (
        <View style={styles.section}>
          <Text style={styles.heading}>{t("language.targetTitle")}</Text>
          {targetOptions.map((option) => {
            const same = !allowed.has(option.code);
            return (
              <LanguageRow
                key={option.code}
                code={option.code}
                name={option.name}
                sub={same ? tIn(option.code, "language.sameAsNative") : tIn(option.code, "language.targetSub")}
                selected={option.code === targetCode}
                disabled={same}
                onPress={() => setTarget(option.code)}
              />
            );
          })}
        </View>
      )}
      <View style={styles.footer}>
        <Button label={t("language.continueShort")} loading={busy} onPress={next} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 26, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  back: { minHeight: 44, justifyContent: "center" },
  backLabel: { fontSize: 14 },
  copy: { paddingTop: 10, paddingHorizontal: 24, gap: 8 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32.2 },
  description: { fontSize: 15, lineHeight: 22.5, color: colors.textMuted },
  section: { paddingTop: 18, paddingHorizontal: 16, gap: 8 },
  heading: {
    marginHorizontal: 8,
    marginBottom: 2,
    fontFamily: fonts.uiSemiBold,
    fontSize: 13,
    letterSpacing: 1.3,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  footer: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30 },
});
