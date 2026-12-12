import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** ⌘ vs Ctrl. False on the server and during hydration, so the first render matches. */
export function useIsMac() {
  return useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
}
