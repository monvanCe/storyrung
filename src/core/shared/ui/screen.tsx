import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { defaultGradient, type Gradient } from "../theme";

export function Screen({ children, gradient = defaultGradient }: { children: ReactNode; gradient?: Gradient }) {
  return (
    <LinearGradient colors={gradient.colors} locations={gradient.locations} style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill}>{children}</SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
