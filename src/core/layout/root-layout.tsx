import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "../shared/api";
import { colors } from "../shared/theme";
import { SessionProvider } from "../shared/session";
import { ToastProvider } from "../shared/ui";
import { BootstrapGate } from "./bootstrap-gate";
import { EntryRedirect } from "./entry-redirect";

export function RootLayout() {
  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <SafeAreaProvider>
        <SessionProvider>
          <QueryClientProvider client={queryClient}>
            <ToastProvider>
              <BootstrapGate>
                <EntryRedirect />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                  }}
                />
              </BootstrapGate>
            </ToastProvider>
          </QueryClientProvider>
        </SessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
