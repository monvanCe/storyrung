interface Entitlement {
  plan: Plan;
  source: "app_store" | "play_store" | "promo" | "none";
  productId: string | null;               // "storyrung_premium_yearly"
  isTrial: boolean;
  expiresAt: string | null;
  willRenew: boolean;
  updatedAt: string;
}
