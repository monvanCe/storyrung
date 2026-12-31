import { type ReactElement } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { spacing } from "@/core/shared/theme";
import { Button, Text } from "@/core/shared/ui";
import { useOpenItem } from "@/shared/chapter-download";
import { itemParts, StoryCard, useLocalProgress } from "@/shared/story-cover";

interface Props {
  items: LibraryItem[];
  header: ReactElement;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

// Kapakların iki sütunlu listesi; üstte ekranın kendi başlığı, altta "Daha fazla".
export function ItemGrid({
  items,
  header,
  hasMore,
  loadingMore,
  onLoadMore,
}: Props) {
  const { t } = useTranslation();
  const progress = useLocalProgress();
  const { open, errorCode } = useOpenItem();
  return (
    <FlatList
      data={items}
      numColumns={2}
      keyExtractor={(item) => `${item.kind}:${itemParts(item).id}`}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text color="textMuted" style={styles.empty}>
          {t("library.empty")}
        </Text>
      }
      ListFooterComponent={
        <View style={styles.footer}>
          {errorCode && (
            <Text color="textMuted">{t(`error.${errorCode}`)}</Text>
          )}
          {hasMore && (
            <Button
              variant="secondary"
              label={t("library.more")}
              loading={loadingMore}
              onPress={onLoadMore}
            />
          )}
        </View>
      }
      renderItem={({ item }) => (
        <StoryCard
          item={item}
          finishedChapters={progress.get(itemParts(item).id) ?? 0}
          onPress={() => open(item)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg + 2 },
  row: { gap: spacing.md + 2 },
  empty: { textAlign: "center", marginTop: spacing.xl },
  footer: { gap: spacing.md, marginTop: spacing.md },
});
