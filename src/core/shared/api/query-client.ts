import { QueryClient } from "@tanstack/react-query";

// Uzak listelerin (kütüphane, öneriler, kategoriler) önbelleği. Çevrimdışıyken sorgular beklemez: yerel veri sorguları çalışır, ağ sorguları hata durumuna düşer.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: false, networkMode: "offlineFirst" } },
});
