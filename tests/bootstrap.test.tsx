import { act } from "react";
import { createRoot } from "test-renderer";
import { BootstrapGate } from "@/core/layout/bootstrap-gate";
import { resetMock } from "@/core/shared/api/mock/controls";
import { clearTokens, getTokens } from "@/core/shared/api";
import { SessionProvider, useSession } from "@/core/shared/session";
import { Text } from "react-native";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => store.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void store.set(key, value),
    deleteItemAsync: async (key: string) => void store.delete(key),
  };
});
jest.mock("@/core/localization/storage", () => {
  const store = new Map<string, string>();
  return {
    readSetting: (key: string) => store.get(key) ?? null,
    writeSetting: (key: string, value: string) => void store.set(key, value),
  };
});
jest.mock("expo-sqlite/kv-store", () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItemSync: (key: string) => store.get(key) ?? null,
      setItemSync: (key: string, value: string) => void store.set(key, value),
    },
  };
});
jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
    useSharedValue: (value: number) => ({ value }),
    useAnimatedStyle: () => ({}),
    withRepeat: (value: number) => value,
    withTiming: (value: number) => value,
    FadeInDown: undefined,
    FadeOut: undefined,
  };
});
jest.mock("expo-font", () => ({ useFonts: () => [true, null] }));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));
jest.mock("@/core/shared/db", () => {
  const meta = new Map<string, string>();
  return {
    runMigrations: jest.fn(),
    getMeta: async (key: string) => meta.get(key) ?? null,
    setMeta: async (key: string, value: string) => void meta.set(key, value),
  };
});

function Probe() {
  const { state, appConfig, languages } = useSession();
  return (
    <Text>{`${state.userId}|${state.plan}|${state.targetLanguage}|${appConfig?.knownAfterEncounters}|${languages?.target.length}`}</Text>
  );
}

function textOf(node: unknown): string {
  return JSON.stringify(node);
}

beforeEach(async () => {
  resetMock();
  await clearTokens();
});

it("açılışta misafir oturumu oluşur ve /v1/me oturuma yazılır", async () => {
  const renderer = createRoot();
  await act(async () => {
    renderer.render(
      <SessionProvider>
        <BootstrapGate>
          <Probe />
        </BootstrapGate>
      </SessionProvider>,
    );
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
  expect(textOf(renderer.container)).toContain("mock-user-1|free|en|5|1");
  expect(await getTokens()).not.toBeNull();
});
