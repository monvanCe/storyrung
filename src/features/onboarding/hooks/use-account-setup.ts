import { router } from "expo-router";
import { useCallback, useState } from "react";
import { tError } from "@/core/localization";
import { ApiException } from "@/core/shared/api";
import { useSession } from "@/core/shared/session";
import { useToast } from "@/core/shared/ui";
import { createAccount } from "../services/account-setup";

// Hesabı açar ve seviye belirleme adımına geçer; hata olursa bildirir, ekranda kalır.
export function useAccountSetup() {
  const { setMe, setOnboardingDone } = useSession();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const start = useCallback(
    async (selection: LanguageSelection) => {
      setBusy(true);
      try {
        const me = await createAccount(selection);
        setOnboardingDone(false);
        setMe(me);
        router.replace("/onboarding");
      } catch (error) {
        toast(tError(error instanceof ApiException ? error.code : "NETWORK"));
        setBusy(false);
      }
    },
    [setMe, setOnboardingDone, toast],
  );

  return { start, busy };
}
