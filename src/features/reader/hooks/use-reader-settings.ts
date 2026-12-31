import { useSyncExternalStore } from "react";
import {
  getReaderSettings,
  subscribeReaderSettings,
  updateReaderSettings,
} from "../utils/settings-store";

export function useReaderSettings(): {
  settings: ReaderSettings;
  update: (patch: Partial<ReaderSettings>) => void;
} {
  const settings = useSyncExternalStore(
    subscribeReaderSettings,
    getReaderSettings,
  );
  return { settings, update: updateReaderSettings };
}
