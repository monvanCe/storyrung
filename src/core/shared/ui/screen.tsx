import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, defaultGradient, type Gradient } from "../theme";

interface Props {
  children: ReactNode;
  gradient?: Gradient;
  // Panonun CSS zemini (radial-gradient vb.); verilirse `gradient` yerine kullanılır.
  background?: string;
  backgroundColor?: string;
}

export function Screen({ children, gradient = defaultGradient, background, backgroundColor = colors.background }: Props) {
  if (background) {
    return (
      <View style={[styles.fill, { backgroundColor, backgroundImage: background }]}>
        <StatusBar style="light" />
        <SafeAreaView style={styles.fill}>{children}</SafeAreaView>
      </View>
    );
  }
  return (
    <LinearGradient colors={gradient.colors} locations={gradient.locations} style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill}>{children}</SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
