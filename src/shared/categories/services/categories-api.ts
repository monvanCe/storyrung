import { http } from "@/core/shared/api";

export async function getCategories(): Promise<Category[]> {
  return (await http.get<{ items: Category[] }>("/categories")).items;
}
