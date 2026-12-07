import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { lockScroll, scrollToId } from "../lib/scroll";

/**
 * Keyboard layer:
 *   ?  shortcuts panel      /  jump to the terminal      t  toggle theme
 *   ↑↑↓↓←→←→BA  "flutter mode": brand-colored code rain
 */

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const SHORTCUTS: [string, string][] = [
  [isMac ? "⌘ K" : "Ctrl K", "command palette / search"],
  ["/", "jump to the terminal"],
  ["t", "toggle light / dark"],
  ["?", "this panel"],
  ["Esc", "close anything"],
  ["↑ ↑ ↓ ↓ ← → ← → B A", "???"],
];

function CodeRain({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = (c.width = innerWidth * dpr), h = (c.height = innerHeight * dpr);
    ctx.scale(dpr, dpr);
    const size = 16, cols = Math.ceil(innerWidth / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -50);
    const glyphs = "01{}<>/=;:flutterdartbloc⟨⟩λ∑".split("");
    const palette = ["#a78bfa", "#d946ef", "#22d3ee", "#34d399"];
    let frame = 0;
    const start = performance.now();
    const draw = (t: number) => {
      ctx.fillStyle = "rgba(9,9,11,0.12)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size - 2}px "JetBrains Mono Variable", monospace`;
      drops.forEach((y, i) => {
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, y * size);
        drops[i] = y * size > innerHeight && Math.random() > 0.97 ? 0 : y + 1;
      });
      if (t - start < 5200) frame = requestAnimationFrame(draw);
      else onDone();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [onDone]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export function EasterEggs({ onToggleTheme }: { onToggleTheme: () => void }) {
  const [help, setHelp] = useState(false);
  const [rain, setRain] = useState(false);
  const seq = useRef<string[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable=true]");
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq.current = [...seq.current, key].slice(-KONAMI.length);
      if (seq.current.join() === KONAMI.join()) {
        seq.current = [];
        setRain(true);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "?") {
        e.preventDefault();
        setHelp((h) => !h);
      } else if (e.key === "/") {
        e.preventDefault();
        scrollToId("top", 0);
        setTimeout(() => document.querySelector<HTMLInputElement>('input[aria-label^="Terminal"]')?.focus({ preventScroll: true }), 500);
      } else if (key === "t") {
        onToggleTheme();
      } else if (e.key === "Escape") {
        setHelp(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onToggleTheme]);

  useEffect(() => lockScroll(help), [help]);

  return (
    <>
      <AnimatePresence>
        {help && (
          <motion.div className="fixed inset-0 z-[70] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setHelp(false)} />
            <motion.div
              role="dialog"
              aria-label="Keyboard shortcuts"
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 10, scale: 0.98 }}
              className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0f0f12]"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs text-zinc-500">keyboard shortcuts</p>
                <button onClick={() => setHelp(false)} aria-label="Close" className="rounded-md p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"><X size={16} /></button>
              </div>
              <ul className="mt-4 space-y-3">
                {SHORTCUTS.map(([k, d]) => (
                  <li key={k} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">{d}</span>
                    <span className="kbd whitespace-nowrap !text-[0.6875rem]">{k}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rain && (
          <motion.div className="fixed inset-0 z-[95] bg-[#09090b]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRain(false)}>
            <CodeRain onDone={() => setRain(false)} />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
              className="absolute inset-0 grid place-items-center"
            >
              <div className="rounded-2xl border border-white/10 bg-black/70 px-8 py-6 text-center backdrop-blur">
                <p className="ai-text font-mono text-2xl font-semibold">flutter mode unlocked ✦</p>
                <p className="mt-2 font-mono text-xs text-zinc-400">you found the easter egg. now go hire this person.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
