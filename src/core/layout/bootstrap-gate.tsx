import type { ReactNode } from "react";
import { View } from "react-native";
import { useBootstrap } from "../bootstrap";
import { useTranslation } from "../localization";
import { spacing } from "../shared/theme";
import { Button, Screen, Text } from "../shared/ui";

export function BootstrapGate({ children }: { children: ReactNode }) {
  const { ready, failed, retry } = useBootstrap();
  const { t } = useTranslation();

  if (failed) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, padding: spacing.xl }}>
          <Text variant="heading">{t("bootstrap.failed")}</Text>
          <Button label={t("common.retry")} onPress={retry} />
        </View>
      </Screen>
    );
  }
  return ready ? <>{children}</> : null;
}
