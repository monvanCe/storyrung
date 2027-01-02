import { type ReactElement } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useOpenItem } from "@/shared/chapter-download";
import { itemParts, StoryCard, useLocalProgress } from "@/shared/story-cover";

interface Props {
  items: LibraryItem[];
  header: ReactElement;
  onLoadMore: () => void;
  empty?: ReactElement | null; // liste boşken gösterilecek durum (yükleniyor, boş, hata)
}

// Kapakların iki sütunlu ızgarası (16 kenar, 14 sütun, 18 satır aralığı); liste sonuna gelince sonraki sayfa yüklenir.
export function ItemGrid({ items, header, onLoadMore, empty = null }: Props) {
  const progress = useLocalProgress();
  const { open } = useOpenItem();
  return (
    <FlatList
      data={items.length % 2 === 1 ? [...items, null] : items}
      numColumns={2}
      keyExtractor={(item) => (item ? `${item.kind}:${itemParts(item).id}` : "filler")}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={empty ?? undefined}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.6}
      renderItem={({ item, index }) =>
        item ? (
          <StoryCard item={item} index={index} finishedChapters={progress.get(itemParts(item).id) ?? 0} onPress={() => open(item)} />
        ) : (
          <View style={styles.filler} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  filler: { flex: 1 },
  content: { paddingBottom: 24 },
  row: { paddingHorizontal: 16, paddingTop: 18, gap: 14 },
});
