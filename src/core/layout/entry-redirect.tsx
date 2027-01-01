import { useRootNavigationState, usePathname, useRouter } from "expo-router";
import { useEffect } from "react";
import { useSession } from "../shared/session";

// Hesap yoksa karşılama akışına, hesap var ama seviye belirleme bitmediyse onboarding'e yönlendirir.
export function EntryRedirect() {
  const { state, onboardingDone } = useSession();
  const navigationKey = useRootNavigationState()?.key;
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!navigationKey) return;
    if (!state.userId) {
      if (pathname !== "/welcome" && pathname !== "/language")
        router.replace("/welcome");
    } else if (!onboardingDone && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [navigationKey, state.userId, onboardingDone, pathname, router]);

  return null;
}
