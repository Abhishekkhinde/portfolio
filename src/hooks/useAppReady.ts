import { useEffect, useState } from "react";

/** True once the intro has finished (html gets the `ready` class and an `app-ready` event fires). */
export const isAppReady = () => document.documentElement.classList.contains("ready");

export function markAppReady() {
  document.documentElement.classList.add("ready");
  window.dispatchEvent(new Event("app-ready"));
}

export function useAppReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    if (isAppReady()) return setReady(true);
    const on = () => setReady(true);
    window.addEventListener("app-ready", on);
    return () => window.removeEventListener("app-ready", on);
  }, [ready]);
  return ready;
}

/** Run `fn` now if the app is ready, otherwise as soon as it becomes ready. */
export function whenAppReady(fn: () => void) {
  if (isAppReady()) return fn();
  window.addEventListener("app-ready", fn, { once: true });
}
