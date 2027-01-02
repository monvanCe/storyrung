import { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useLevel } from "@/core/shared/session";
import { EmptyState, ErrorState, LoadingState, Screen } from "@/core/shared/ui";
import { useCategories } from "@/shared/categories";
import { useCatalog, useMyLibrary } from "../hooks/use-library-pages";
import { CatalogControls } from "./catalog-controls";
import { ItemGrid } from "./item-grid";
import { LibraryTopBar } from "./library-top-bar";
import { ModeSwitch } from "./mode-switch";
import { MyLibraryTabs } from "./my-library-tabs";

type Mode = "mine" | "catalog";

// Kütüphane: Kitaplığım (Okuyorum / Bitti / Hepsi) ve Katalog (tür çipleri, filtre) — Ana ekrandan açılan alt ekran.
export function LibraryScreen() {
  const { t } = useTranslation();
  const sessionLevel = useLevel();
  const [mode, setMode] = useState<Mode>("mine");
  const [filter, setFilter] = useState<MyLibraryFilter>("in_progress");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [level, setLevel] = useState<CefrLevel>(sessionLevel);
  const [kind, setKind] = useState<CatalogKind>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const categories = useCategories();
  const mine = useMyLibrary(filter);
  const everything = useMyLibrary("all");
  const catalog = useCatalog(categoryId, level, kind);
  const active = mode === "mine" ? mine : catalog;

  const header = (
    <View>
      <LibraryTopBar />
      <ModeSwitch
        selected={mode}
        onSelect={setMode}
        options={[
          { value: "mine", label: t("library.mine") },
          { value: "catalog", label: t("library.catalog") },
        ]}
      />
      {mode === "mine" ? (
        <MyLibraryTabs
          selected={filter}
          onSelect={setFilter}
          options={[
            { value: "in_progress", label: t("library.reading") },
            { value: "finished", label: t("library.finished") },
            { value: "all", label: t("library.allCount", { count: everything.items.length }) },
          ]}
        />
      ) : (
        <CatalogControls
          categories={categories.data ?? []}
          categoryId={categoryId}
          onCategory={setCategoryId}
          level={level}
          onLevel={setLevel}
          kind={kind}
          onKind={setKind}
          filterOpen={filterOpen}
          onToggleFilter={() => setFilterOpen((open) => !open)}
        />
      )}
    </View>
  );

  const state = active.isPending ? (
    <LoadingState label={t("states.loading")} />
  ) : active.isError ? (
    <ErrorState
      title={t("states.errorTitle")}
      text={t("states.errorText")}
      retryLabel={t("states.retry")}
      onRetry={() => active.refetch()}
      otherLabel={t("states.downloads")}
      onOther={() => setMode("mine")}
    />
  ) : mode === "mine" ? (
    <EmptyState title={t("states.emptyTitle")} text={t("states.emptyText")} actionLabel={t("states.emptyAction")} onAction={() => setMode("catalog")} />
  ) : null;

  return (
    <Screen>
      <ItemGrid
        items={active.items}
        header={header}
        empty={state}
        onLoadMore={() => active.hasNextPage && !active.isFetchingNextPage && active.fetchNextPage()}
      />
    </Screen>
  );
}
