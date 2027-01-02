import { useState } from "react";
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import { colors } from "@/core/shared/theme";

interface Props {
  value: number; // 0–100
  onChange: (value: number) => void;
  accessibilityLabel: string;
}

const THUMB = 20;

// "Lamba ışığı" kaydırıcısı: 28 px yüksek, altın dolgulu, sürükleyerek 0–100 arası değer seçilir.
export function LampSlider({ value, onChange, accessibilityLabel }: Props) {
  const [width, setWidth] = useState(0);
  const pick = (event: GestureResponderEvent) => {
    const usable = Math.max(1, width - THUMB);
    onChange(Math.round(Math.min(1, Math.max(0, (event.nativeEvent.locationX - THUMB / 2) / usable)) * 100));
  };
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const left = (value / 100) * Math.max(0, width - THUMB);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => onChange(Math.min(100, Math.max(0, value + (event.nativeEvent.actionName === "increment" ? 10 : -10))))}
      onLayout={onLayout}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={pick}
      onResponderMove={pick}
      style={styles.wrap}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: left + THUMB / 2 }]} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 28, justifyContent: "center" },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.segment, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.accent },
  thumb: { position: "absolute", top: 4, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: colors.accent },
});
