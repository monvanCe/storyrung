import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { SKY_HEIGHT, SKY_WIDTH } from "../consts/word-map";

function Star({ node }: { node: SkyNode }) {
  const twinkle = useAnimation({
    keyframes: { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.35 } },
    duration: 2.6,
    timing: "ease-in-out",
    iterations: "infinite",
    delay: node.delay,
  });
  const size = node.radius * 2;
  const bright = node.status === "known";
  return (
    <Animated.View
      style={[
        styles.star,
        { left: node.x * SKY_WIDTH - node.radius, top: node.y * SKY_HEIGHT - node.radius, width: size, height: size, borderRadius: node.radius },
        { backgroundColor: bright ? colors.accent : colors.starDim },
        twinkle,
      ]}
    />
  );
}

interface Props {
  nodes: SkyNode[];
  labels: SkyLabel[];
  knownCount: number;
  countText: string;
}

// Yıldız haritası kartı: yıldızlar süzülerek parlar (twinkle 2.6 s), dört kelime etiketi, sol altta sayaç.
export function SkyCard({ nodes, labels, knownCount, countText }: Props) {
  const { t, language } = useTranslation();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t("wordMap.skyLabel")} style={[styles.card, { backgroundImage: backgrounds.skyCard }]}>
      <View style={styles.field} pointerEvents="none">
        {nodes.map((node) => (
          <Star key={node.unitKey} node={node} />
        ))}
        {labels.map((label) => (
          <Text
            key={label.unitKey}
            style={[styles.label, { left: label.left, top: label.top, fontSize: label.size }, label.bright ? styles.labelBright : styles.labelDim]}
          >
            {label.headword}
          </Text>
        ))}
      </View>
      <View style={styles.counter}>
        <Text style={styles.count}>{knownCount.toLocaleString(language)}</Text>
        <Text style={styles.countLabel}>{countText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 12, marginHorizontal: 16, height: 230, borderRadius: 24, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  field: { position: "absolute", left: 0, top: 0, width: SKY_WIDTH, height: SKY_HEIGHT },
  star: { position: "absolute" },
  label: { position: "absolute", fontFamily: fonts.reading },
  labelBright: { color: colors.accentHigh, textShadowColor: "rgba(242, 200, 121, 0.7)", textShadowRadius: 10, textShadowOffset: { width: 0, height: 0 } },
  labelDim: { color: colors.textMuted },
  counter: { position: "absolute", left: 16, bottom: 12 },
  count: { fontFamily: fonts.display, fontSize: 30, lineHeight: 33, color: colors.accent },
  countLabel: { fontSize: 12, color: colors.textMuted },
});
