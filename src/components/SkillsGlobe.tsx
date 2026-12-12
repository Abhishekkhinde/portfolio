import { useEffect, useMemo, useRef } from "react";
import { profile } from "../data/profile";
import { projectsUsing } from "../lib/techMatch";

/**
 * Skills on a 3D sphere. Spins on its own, drag to fling it (with inertia),
 * hover to pause, click a skill to see its projects. Transforms are written
 * directly to the DOM each frame; React renders the tags once.
 */

const RADIUS = 170;

export function SkillsGlobe({ onPickTech }: { onPickTech: (t: string) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);

  const items = useMemo(() => {
    const all = [...new Set(profile.skills.flatMap((g) => g.items))];
    // Fibonacci sphere: evenly spread points
    return all.map((name, i) => {
      const y = 1 - (i / (all.length - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * Math.PI * (3 - Math.sqrt(5));
      return { name, x: Math.cos(phi) * r, y, z: Math.sin(phi) * r, count: projectsUsing(name).length };
    });
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ax = -0.3, ay = 0; // current rotation
    let vx = 0, vy = reduce ? 0 : 0.004; // angular velocity
    let dragging = false, hovered = false, moved = 0;
    let last = { x: 0, y: 0 };
    let frame = 0;

    const render = () => {
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      items.forEach((p, i) => {
        // rotate around Y then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const scale = 0.55 + ((z2 + 1) / 2) * 0.65;
        const node = tags.current[i];
        if (!node) return;
        node.style.transform = `translate(-50%, -50%) translate3d(${x1 * RADIUS}px, ${y2 * RADIUS}px, 0) scale(${scale})`;
        node.style.opacity = String(0.25 + ((z2 + 1) / 2) * 0.75);
        node.style.zIndex = String(Math.round((z2 + 1) * 100));
        node.style.filter = z2 < -0.3 ? "blur(1px)" : "none";
      });
    };

    const loop = () => {
      if (!dragging) {
        if (!hovered) {
          // ease back to a gentle idle spin
          vy += ((reduce ? 0 : 0.004) - vy) * 0.02;
          vx += (0 - vx) * 0.02;
        } else {
          vx *= 0.9;
          vy *= 0.9;
        }
      }
      ax = Math.max(-1.2, Math.min(1.2, ax + vx));
      ay += vy;
      render();
      frame = requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      last = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      // Only capture once it's clearly a drag, so plain clicks still reach the tag.
      if (moved > 6 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      vy = dx * 0.005;
      vx = -dy * 0.005;
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => (dragging = false);
    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    // Swallow the click that ends a drag so it doesn't pick a skill.
    const click = (e: MouseEvent) => {
      if (moved > 6) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click, true);
    render();
    if (!reduce) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", click, true);
    };
  }, [items]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
      <div className="absolute inset-[12%] rounded-full bg-violet-600/10 blur-3xl" aria-hidden />
      <div className="absolute inset-[8%] rounded-full border border-dashed border-zinc-300/60 dark:border-white/10" aria-hidden />
      <div
        ref={stage}
        data-cursor="drag"
        className="absolute inset-0 touch-none select-none"
        role="group"
        aria-label="Skills globe. Drag to spin, click a skill to see its projects."
      >
        <div className="absolute left-1/2 top-1/2">
          {items.map((s, i) => (
            <button
              key={s.name}
              ref={(n) => { tags.current[i] = n; }}
              onClick={() => s.count && onPickTech(s.name)}
              data-cursor={s.count ? `${s.count} proj` : undefined}
              className={
                "absolute left-0 top-0 max-w-[11rem] truncate whitespace-nowrap rounded-full border px-3 py-1 text-[0.8125rem] font-medium backdrop-blur transition-colors will-change-transform " +
                (s.count
                  ? "border-violet-400/50 bg-white/80 text-zinc-800 hover:bg-violet-600 hover:text-white dark:border-violet-500/40 dark:bg-[#141019]/80 dark:text-zinc-100 dark:hover:bg-violet-600"
                  : "border-zinc-200 bg-white/60 text-zinc-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400")
              }
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <p className="absolute inset-x-0 -bottom-2 text-center font-mono text-[0.6875rem] text-zinc-400">drag to spin · click a skill</p>
    </div>
  );
}
