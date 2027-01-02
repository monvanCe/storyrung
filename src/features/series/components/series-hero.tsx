import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { colors, screenBackgrounds } from "@/core/shared/theme";
import { DynamicSvg, IconButton, useAnimation } from "@/core/shared/ui";
import { coverColor } from "@/shared/story-cover";
import { BACK_ICON, LANTERN_PATH } from "../consts/series";

interface Props {
  coverSeed: string;
  action: ReactNode; // sağ üst: takip düğmesi ya da kişisel seri menüsü
}

// Kahraman alanı: gradyan zemin, geri oku, sağ üst eylem ve 5 sn'de bir süzülen kapak (float).
export function SeriesHero({ coverSeed, action }: Props) {
  const { t } = useTranslation();
  const float = useAnimation({
    keyframes: {
      "0%, 100%": { transform: [{ translateY: 0 }, { rotate: "-3deg" }] },
      "50%": { transform: [{ translateY: -6 }, { rotate: "-2deg" }] },
    },
    duration: 5,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return (
    <View style={styles.hero}>
      <View style={styles.back}>
        <IconButton accessibilityLabel={t("library.back")} onPress={() => (router.canGoBack() ? router.back() : router.navigate("/library"))}>
          <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
        </IconButton>
      </View>
      <View style={styles.action}>{action}</View>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.cover, { backgroundColor: coverColor(coverSeed) }, float]}
      >
        <Svg width={62} height={78} viewBox="0 0 44 54" fill="none" stroke={colors.accent} strokeWidth={1.4}>
          <Path d={LANTERN_PATH} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 260, backgroundImage: screenBackgrounds.seriesHero },
  back: { position: "absolute", left: 16, top: 22, zIndex: 2 },
  action: { position: "absolute", right: 16, top: 22, zIndex: 2 },
  cover: {
    position: "absolute",
    top: 40,
    left: "50%",
    marginLeft: -66,
    width: 132,
    height: 186,
    alignItems: "center",
    justifyContent: "center",
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    borderLeftWidth: 10,
    borderLeftColor: colors.coverSpine,
    boxShadow: "0 24px 50px rgba(0,0,0,.55), 0 0 50px rgba(242,200,121,.18)",
  },
});
