import { useEffect, useRef, useState } from "react";
import { Moon, Search, Sparkles, Sun } from "lucide-react";
import clsx from "clsx";
import { motion } from "motion/react";
import { profile } from "../data/profile";
import type { Theme } from "../hooks/useTheme";

export const navItems = [
  { id: "about", label: "About" },
  { id: "apps", label: "Apps" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "architecture", label: "Build" },
  { id: "activity", label: "Activity" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export function Navbar({ theme, onToggleTheme, onOpenPalette, onOpenChat }: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
  onOpenChat: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    navItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className="fixed inset-x-3 top-3 z-40 sm:inset-x-4 sm:top-4">
      <div
        className={clsx(
          "glass relative mx-auto w-full max-w-[120rem] overflow-hidden rounded-full transition-[background-color,box-shadow] duration-500",
          scrolled && "glass-strong",
        )}
      >
        {/* specular sheen + scroll progress, both clipped to the pill */}
        <span aria-hidden className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-white/40" />
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/40 to-transparent opacity-60 dark:from-white/[0.07]" />
        <span ref={progress} aria-hidden className="ai-gradient absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0" />

        <nav className="relative flex h-14 items-center justify-between gap-4 pl-5 pr-2">
          <a href="#top" className="font-mono text-sm font-medium text-zinc-900 dark:text-white">
            <span className="text-violet-500">~/</span>
            {profile.handle}
            <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-[3px] animate-blink bg-violet-500" />
          </a>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => (
              <li key={item.id} className="relative">
                {active === item.id && (
                  <motion.span
                    layoutId="nav-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full border border-white/60 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.06)] dark:border-white/15 dark:bg-white/[0.10] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                  />
                )}
                <a
                  href={`#${item.id}`}
                  className={clsx(
                    "relative block rounded-full px-3 py-1.5 text-sm transition-colors",
                    active === item.id
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenPalette}
              className="hidden items-center gap-2 rounded-full border border-zinc-900/10 bg-white/40 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:text-zinc-800 sm:flex dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:text-white"
            >
              <Search size={14} />
              Search
              <span className="kbd">{isMac ? "⌘" : "Ctrl"} K</span>
            </button>
            <button
              onClick={onOpenChat}
              className="group relative flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium text-white"
            >
              <span className="ai-gradient absolute inset-0 animate-shimmer bg-[length:200%_auto] opacity-90 transition-opacity group-hover:opacity-100" />
              <span className="absolute inset-x-2 top-0 h-px bg-white/60" />
              <Sparkles size={14} className="relative" />
              <span className="relative">Ask AI</span>
            </button>
            <button
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-white/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
