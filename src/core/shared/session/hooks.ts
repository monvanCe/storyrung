import { useContext } from "react";
import { SessionContext, type SessionValue } from "./session-context";

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

export function isPremium(plan: Plan): boolean {
  return plan === "premium";
}

export function usePlan(): Plan {
  return useSession().state.plan;
}

export function useLevel(): CefrLevel {
  return useSession().state.level;
}
