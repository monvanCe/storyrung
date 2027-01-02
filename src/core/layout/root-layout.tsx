import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSyncBridge } from "../listeners";
import { queryClient } from "../shared/api";
import { colors } from "../shared/theme";
import { SessionProvider } from "../shared/session";
import { ToastProvider } from "../shared/ui";
import { BootstrapGate } from "./bootstrap-gate";
import { EntryRedirect } from "./entry-redirect";

// Oturum ve sorgu önbelleği sağlayıcılarının içinde çalışan köprüler.
function Bridges() {
  useSyncBridge();
  return null;
}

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
                <Bridges />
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
