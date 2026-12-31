import { Tabs } from "expo-router";
import { useTranslation } from "../localization";
import { colors } from "../shared/theme";
import { TabBar } from "../shared/ui";

const ICONS = {
  index: ["M4 11l8-7 8 7", "M6 10v10h12V10"],
  library: ["M5 4h5v16H5z", "M12 4h3l4 16h-3z"],
  words: ["M12 3l2.2 5.6 6 .4-4.6 3.8 1.5 5.8L12 15.4 6.9 18.6l1.5-5.8L3.8 9l6-.4z"],
  profile: ["M12 12a4 4 0 100-8 4 4 0 000 8z", "M4 21c0-4 3.5-6 8-6s8 2 8 6"],
};

// Dört sekme: Ana sayfa, Kütüphane, Kelimeler, Profil. Diğer rotalar sekmelerin üstünde açılır.
export function TabsLayout() {
  const { t } = useTranslation();
  const tabs = [
    { name: "index", label: t("tabs.home"), icon: ICONS.index },
    { name: "library", label: t("tabs.library"), icon: ICONS.library },
    { name: "words", label: t("tabs.words"), icon: ICONS.words },
    { name: "profile", label: t("tabs.profile"), icon: ICONS.profile },
  ];
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={({ state, descriptors }) => (
        <TabBar
          tabs={tabs}
          activeName={state.routes[state.index].name}
          onSelect={(name) => descriptors[state.routes[state.index].key].navigation.navigate(name)}
        />
      )}
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}
