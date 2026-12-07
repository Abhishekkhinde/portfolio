import clsx from "clsx";
import type { StoreLinks } from "../data/profile";

/** "Download on the App Store" / "Get it on Google Play" pill links. */
export function StoreBadges({ stores, appName, className, size = "md" }: { stores?: StoreLinks; appName: string; className?: string; size?: "sm" | "md" }) {
  if (!stores?.appStore && !stores?.playStore) return null;
  const pill = clsx(
    "group inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 font-medium text-zinc-800 backdrop-blur transition hover:-translate-y-0.5 hover:border-violet-400/60 hover:text-zinc-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-violet-400/50 dark:hover:text-white",
    size === "sm" ? "px-2.5 py-1 text-[0.6875rem]" : "px-3.5 py-1.5 text-xs",
  );
  const icon = size === "sm" ? 13 : 15;
  return (
    <div className={clsx("flex flex-wrap gap-2", className)}>
      {stores.appStore && (
        <a href={stores.appStore} target="_blank" rel="noreferrer" data-cursor="open" aria-label={`${appName} on the App Store`} className={pill}>
          <AppleLogo size={icon} />
          App Store
        </a>
      )}
      {stores.playStore && (
        <a href={stores.playStore} target="_blank" rel="noreferrer" data-cursor="open" aria-label={`${appName} on Google Play`} className={pill}>
          <PlayLogo size={icon} />
          Google Play
        </a>
      )}
    </div>
  );
}

function AppleLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.68ZM14.1 5.84c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.28Z" />
    </svg>
  );
}

function PlayLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M3.6 2.3 13.5 12l-9.9 9.7c-.35-.2-.6-.6-.6-1.1V3.4c0-.5.25-.9.6-1.1Z" fill="#00D7FE" />
      <path d="m16.8 8.7-3.3 3.3-9.9-9.7c.3-.2.8-.2 1.2 0l12 6.4Z" fill="#00F076" />
      <path d="m16.8 15.3-12 6.4c-.4.2-.9.2-1.2 0l9.9-9.7 3.3 3.3Z" fill="#FF3A44" />
      <path d="M20.4 10.3c.8.4.8 1.6 0 2l-3.6 2.9-3.3-3.2 3.3-3.3 3.6 1.6Z" fill="#FFD500" />
    </svg>
  );
}
