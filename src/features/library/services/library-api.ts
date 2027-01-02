import { http } from "@/core/shared/api";

interface CatalogQuery {
  categoryId: string | null;
  level: CefrLevel;
  kind: CatalogKind;
}

export function getLibrary(filter: CatalogQuery, cursor: string | null): Promise<Page<LibraryItem>> {
  return http.get<Page<LibraryItem>>("/library", {
    query: {
      categoryId: filter.categoryId ?? undefined,
      level: filter.level,
      kind: filter.kind === "all" ? undefined : filter.kind,
      cursor: cursor ?? undefined,
    },
  });
}

export function getMyLibrary(filter: MyLibraryFilter, cursor: string | null): Promise<Page<LibraryItem>> {
  return http.get<Page<LibraryItem>>("/me/library", { query: { filter, cursor: cursor ?? undefined } });
}

export function getCategory(id: string): Promise<CategoryDetail> {
  return http.get<CategoryDetail>(`/categories/${id}`);
}

// "Yakında" bir kategori için "Haber ver" isteği; iptal için DELETE.
export function setCategoryNotify(id: string, notify: boolean): Promise<{ notifyRequested: boolean }> {
  return notify
    ? http.post<{ notifyRequested: boolean }>(`/categories/${id}/notify`)
    : http.delete<{ notifyRequested: boolean }>(`/categories/${id}/notify`);
}
