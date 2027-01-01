import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, fontSizes, radii, sizes, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { LANGUAGE_SEARCH_MIN } from "../consts/onboarding";
import { filterLanguages } from "../utils/language-step";

interface Props {
  title: string;
  options: LanguageOption[];
  selected: LanguageCode;
  levels: Partial<Record<LanguageCode, CefrLevel>>;
  onSelect: (code: LanguageCode) => void;
}

export function LanguageList({ title, options, selected, levels, onSelect }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const searchable = options.length > LANGUAGE_SEARCH_MIN;
  const shown = filterLanguages(options, searchable ? query : "");

  return (
    <View style={styles.block}>
      <Text variant="heading">{title}</Text>
      {searchable && (
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel={t("language.search")}
          placeholder={t("language.searchPlaceholder")}
          placeholderTextColor={colors.textMuted}
          style={styles.search}
        />
      )}
      <View style={styles.list}>
        {shown.map((option) => {
          const active = option.code === selected;
          return (
            <Pressable
              key={option.code}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(option.code)}
              style={[styles.row, active && styles.rowActive]}
            >
              <View style={[styles.code, active && styles.codeActive]}>
                <Text variant="caption" color={active ? "onAccent" : "text"} style={styles.codeText}>
                  {option.code.toUpperCase()}
                </Text>
              </View>
              <View style={styles.names}>
                <Text style={styles.name}>{option.name}</Text>
                {levels[option.code] && (
                  <Text variant="caption" color="textMuted">
                    {t("language.progressSaved")}
                  </Text>
                )}
              </View>
              {levels[option.code] && (
                <View style={styles.level}>
                  <Text variant="caption" color="accentHigh" style={styles.codeText}>
                    {levels[option.code]}
                  </Text>
                </View>
              )}
              {option.flagEmoji && <Text>{option.flagEmoji}</Text>}
            </Pressable>
          );
        })}
        {shown.length === 0 && (
          <Text color="textMuted" style={styles.empty}>
            {t("language.empty")}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.md },
  search: {
    minHeight: sizes.touchTarget + 6,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.ui,
    fontSize: fontSizes.bodyLarge - 1,
  },
  list: { borderRadius: radii.lg, backgroundColor: colors.surface, overflow: "hidden" },
  row: {
    minHeight: 56,
    paddingHorizontal: spacing.lg - 2,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.navBorder,
  },
  rowActive: { backgroundColor: colors.accentSurface },
  code: {
    minWidth: 36,
    height: 30,
    paddingHorizontal: spacing.sm - 2,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.chip,
  },
  codeActive: { backgroundColor: colors.accent },
  codeText: { fontFamily: fonts.uiSemiBold },
  names: { flex: 1, gap: 2 },
  level: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.md - 2,
    backgroundColor: colors.accentSurface,
  },
  name: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.bodyLarge },
  empty: { padding: spacing.xl, textAlign: "center" },
});
