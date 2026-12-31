import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { spacing } from "@/core/shared/theme";
import { Button, DynamicSvg, IconButton, Screen, Text } from "@/core/shared/ui";
import { localizedText } from "@/shared/categories";
import { useOpenItem } from "@/shared/chapter-download";
import { itemParts, StoryCard, useLocalProgress } from "@/shared/story-cover";
import { ApiException } from "@/core/shared/api";
import { useCatalog } from "../hooks/use-library-pages";
import { getCategory } from "../services/library-api";
import { ItemGrid } from "./item-grid";

const BACK_ICON = ["M15 5l-7 7 7 7"];

export function CategoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language } = useTranslation();
  const detail = useQuery({
    queryKey: ["category", id],
    queryFn: () => getCategory(id),
  });
  const catalog = useCatalog(id);
  const progress = useLocalProgress();
  const { open } = useOpenItem();
  const category = detail.data?.category;
  const errorCode =
    detail.error instanceof ApiException
      ? detail.error.code
      : detail.error
        ? "INTERNAL"
        : null;

  const header = (
    <View style={styles.header}>
      <IconButton
        accessibilityLabel={t("reader.back")}
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/")
        }
      >
        <DynamicSvg paths={BACK_ICON} />
      </IconButton>
      {category && (
        <>
          <Text variant="heading">
            {localizedText(category.title, language)}
          </Text>
          {category.description && (
            <Text color="textMuted">
              {localizedText(category.description, language)}
            </Text>
          )}
          {category.isComingSoon && (
            <Text color="accent">{t("category.comingSoon")}</Text>
          )}
        </>
      )}
      {errorCode && (
        <>
          <Text>{t(`error.${errorCode}`)}</Text>
          <Button label={t("common.retry")} onPress={() => detail.refetch()} />
        </>
      )}
      {!!detail.data?.featured.length && (
        <>
          <Text variant="label" color="textMuted">
            {t("category.featured")}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featured}
          >
            {detail.data.featured.map((item) => (
              <View key={itemParts(item).id} style={styles.featuredCard}>
                <StoryCard
                  item={item}
                  finishedChapters={progress.get(itemParts(item).id) ?? 0}
                  onPress={() => open(item)}
                />
              </View>
            ))}
          </ScrollView>
        </>
      )}
    </View>
  );

  return (
    <Screen>
      <ItemGrid
        items={category?.isComingSoon ? [] : catalog.items}
        header={header}
        hasMore={!!catalog.hasNextPage}
        loadingMore={catalog.isFetchingNextPage}
        onLoadMore={() => catalog.fetchNextPage()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, marginBottom: spacing.sm },
  featured: { gap: spacing.md + 2 },
  featuredCard: { width: 160 },
});
