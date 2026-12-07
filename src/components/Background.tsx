import { useEffect, useRef, type CSSProperties } from "react";

/** Faint grid + a soft glow that follows the cursor. Updates CSS vars, so no re-renders. */
export function Background() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--x", `${e.clientX}px`);
        el.style.setProperty("--y", `${e.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ "--x": "50%", "--y": "-10%" } as CSSProperties}>
      <div
        className="absolute inset-0 opacity-[0.5] dark:opacity-100"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgb(127 127 127 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(127 127 127 / 0.08) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)",
        }}
      />
      <div className="absolute left-1/2 top-[-18rem] h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px] dark:bg-violet-600/15" />
      <div
        className="absolute inset-0 transition-opacity"
        style={{ background: "radial-gradient(500px circle at var(--x) var(--y), rgb(139 92 246 / 0.07), transparent 60%)" }}
      />
    </div>
  );
}
