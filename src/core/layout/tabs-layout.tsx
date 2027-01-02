import { router, Tabs } from "expo-router";
import { useTranslation } from "../localization";
import { colors } from "../shared/theme";
import { TabBar } from "../shared/ui";

// Panodaki alt çubuk simgeleri (24×24 görünüm kutusu); daireler yay yoluna çevrilmiştir.
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const ICONS = {
  index: ["M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 3 15.5-3.5 1z"],
  words: [circle(6, 7, 2.5), circle(17, 6, 2.5), circle(12, 17, 2.5), "M8 8l3 7M15 8l-2 7M8.5 7h6"],
  plus: ["M12 5v14M5 12h14"],
  ladder: ["M7 3v18M17 3v18M7 8h10M7 13h10M7 18h10"],
  profile: [circle(12, 8, 4), "M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"],
};

// Beş yuva: Kütüphane, Kelimeler, altın "+" (Yeni hikaye, sekme değil), Merdiven, Profil.
export function TabsLayout() {
  const { t } = useTranslation();
  const tabs = [
    { name: "index", label: t("tabs.library"), icon: ICONS.index },
    { name: "words", label: t("tabs.words"), icon: ICONS.words },
    { name: "ladder", label: t("tabs.ladder"), icon: ICONS.ladder },
    { name: "profile", label: t("tabs.profile"), icon: ICONS.profile },
  ];
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={({ state, descriptors }) =>
        // LevelUp quiz, geçti ve geçemedi adımlarında çubuğu gizler (ekran tabBarStyle.display ile bildirir).
        (descriptors[state.routes[state.index].key].options.tabBarStyle as { display?: string } | undefined)?.display === "none" ? null : (
          <TabBar
            tabs={tabs}
            activeName={state.routes[state.index].name}
            onSelect={(name) => descriptors[state.routes[state.index].key].navigation.navigate(name)}
            action={{ label: t("tabs.newStory"), icon: ICONS.plus, onPress: () => router.push("/new-story") }}
          />
        )
      }
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}
