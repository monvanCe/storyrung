import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import { tIn, useTranslation } from "@/core/localization";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Button, DynamicSvg, IconButton, Screen, Text, useAnimation } from "@/core/shared/ui";
import { codeBadge, displayName } from "../utils/language-labels";

const MAX_ROWS = 8;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  title: string;
  note?: string;
  options: LanguageOption[];
  selected: LanguageCode;
  disabledCode?: LanguageCode;
  levels: Partial<Record<LanguageCode, CefrLevel>>;
  busy: boolean;
  onSelect: (code: LanguageCode) => void;
  onBack: () => void;
  onContinue: () => void;
}

interface RowProps {
  option: LanguageOption;
  sub: string;
  level?: CefrLevel;
  on: boolean;
  off: boolean;
  onPress: () => void;
}

function Row({ option, sub, level, on, off, onPress }: RowProps) {
  const enter = useAnimation({ keyframes: { from: { opacity: 0, transform: [{ translateY: 6 }] } }, duration: 0.3, timing: "ease-out", fill: "both" });
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: off }}
      disabled={off}
      onPress={onPress}
      style={[styles.row, on && styles.rowOn, off && styles.rowOff, enter]}
    >
      <View style={[styles.code, on && styles.codeOn]}>
        <Text style={[styles.codeText, on && styles.codeTextOn]}>{codeBadge(option.code)}</Text>
      </View>
      <View style={styles.names}>
        <Text style={styles.name}>{option.name}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      {level && (
        <View style={styles.level}>
          <Text style={styles.levelText}>{level}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

// Uzun liste: tam ekran arama, en fazla 8 satır (panodaki LanguageSelectSearch).
export function LanguageSearch({ title, note, options, selected, disabledCode, levels, busy, onSelect, onBack, onContinue }: Props) {
  const { t, language } = useTranslation();
  const [query, setQuery] = useState("");
  const q = query.trim().toLocaleLowerCase(language);
  const shown = options
    .filter((option) => {
      if (!q) return true;
      const name = displayName(option.code, language, option.name).toLocaleLowerCase(language);
      return option.name.toLocaleLowerCase(language).includes(q) || name.includes(q) || option.code.toLowerCase().includes(q);
    })
    .slice(0, MAX_ROWS);
  const current = options.find((option) => option.code === selected);

  const subFor = (option: LanguageOption) => {
    const base =
      option.code === disabledCode
        ? tIn(language, "language.sameAsNativeShort")
        : displayName(option.code, language, option.name) + (option.direction === "rtl" ? ` · ${t("language.rtl")}` : "");
    return levels[option.code] ? `${base} · ${t("language.progressSaved")}` : base;
  };

  return (
    <Screen background={backgrounds.languageSelect}>
      <View style={styles.header}>
        <IconButton accessibilityLabel={t("language.back")} onPress={onBack}>
          <DynamicSvg paths={["M15 5l-7 7 7 7"]} size={22} color={colors.text} strokeWidth={2} />
        </IconButton>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.searchBox}>
        <DynamicSvg paths={["M4 11a7 7 0 1 0 14 0a7 7 0 1 0 -14 0", "M20 20l-4-4"]} size={18} color={colors.textMuted} strokeWidth={2} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel={t("language.search")}
          placeholder={t("language.searchPlaceholder")}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
      </View>
      {note && <Text style={styles.note}>{note}</Text>}
      <ScrollView style={styles.listWrap} contentContainerStyle={styles.list}>
        <View style={styles.listCard}>
          {shown.map((option) => (
            <Row
              key={option.code}
              option={option}
              sub={subFor(option)}
              level={levels[option.code]}
              on={option.code === selected}
              off={option.code === disabledCode}
              onPress={() => onSelect(option.code)}
            />
          ))}
          {shown.length === 0 && <Text style={styles.empty}>{t("language.empty")}</Text>}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button label={t("language.continue", { name: current?.name ?? "" })} loading={busy} onPress={onContinue} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 22, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 4 },
  title: { fontFamily: fonts.display, fontSize: 22 },
  searchBox: {
    marginTop: 12,
    marginHorizontal: 16,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, minHeight: 48, color: colors.text, fontFamily: fonts.ui, fontSize: 15, outlineStyle: "none" } as never,
  note: { marginTop: 8, marginHorizontal: 24, fontSize: 12, color: colors.textMuted },
  listWrap: { flexGrow: 0 },
  list: { marginTop: 12, paddingHorizontal: 16 },
  listCard: { borderRadius: 18, backgroundColor: colors.surface, overflow: "hidden" },
  row: {
    minHeight: 56,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.navBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowOn: { backgroundColor: colors.selected },
  rowOff: { opacity: 0.4 },
  code: { minWidth: 36, height: 30, paddingHorizontal: 6, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: colors.chip },
  codeOn: { backgroundColor: colors.accent },
  codeText: { fontFamily: fonts.uiSemiBold, fontSize: 11 },
  codeTextOn: { color: colors.onAccent },
  names: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.uiSemiBold, fontSize: 16 },
  sub: { fontSize: 12, color: colors.textMuted },
  level: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8, backgroundColor: colors.accentSurface },
  levelText: { fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.accentHigh },
  empty: { paddingVertical: 24, paddingHorizontal: 16, textAlign: "center", fontSize: 14, color: colors.textMuted },
  footer: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30 },
});
