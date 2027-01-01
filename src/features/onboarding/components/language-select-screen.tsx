import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { spacing } from "@/core/shared/theme";
import { Button, Screen } from "@/core/shared/ui";
import { readKnownLevels } from "../services/known-levels";
import { useAccountSetup } from "../hooks/use-account-setup";
import { decideLanguageStep, targetOptionsFor } from "../utils/language-step";
import { LanguageList } from "./language-list";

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
  const [levels, setLevels] = useState<Partial<Record<LanguageCode, CefrLevel>>>({});
  useEffect(() => {
    readKnownLevels().then(setLevels);
  }, []);
  if (!languages || !step) return <Screen>{null}</Screen>;

  const nativeCode = native ?? step.native;
  const targetOptions = targetOptionsFor(languages, nativeCode);
  const targetCode = targetOptions.some((option) => option.code === (target ?? step.target))
    ? (target ?? step.target)
    : targetOptions[0].code;
  const targetName = targetOptions.find((option) => option.code === targetCode)?.name ?? "";

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {step.askNative && (
          <LanguageList
            title={t("language.nativeTitle")}
            options={languages.native}
            selected={nativeCode}
            levels={{}}
            onSelect={setNative}
          />
        )}
        {step.askTarget && (
          <LanguageList
            title={t("language.targetTitle")}
            options={targetOptions}
            selected={targetCode}
            levels={levels}
            onSelect={setTarget}
          />
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label={t("language.continue", { name: targetName })}
          loading={busy}
          onPress={() => start({ nativeLanguage: nativeCode, targetLanguage: targetCode })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
