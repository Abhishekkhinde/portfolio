import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "../data/profile";
import { markAppReady } from "../hooks/useAppReady";

/**
 * Opening screen: glowing particles fly in and form the name.
 *   - moving the pointer (mouse or finger) scatters them; they spring back;
 *   - press and hold anywhere (or hold Space) to fill the launch bar; when full,
 *     the particles burst outward and the curtain opens onto the site;
 *   - Enter or Escape opens it at once, and it opens on its own after a few idle
 *     seconds, so nobody is stuck here. Reduced-motion users skip it entirely.
 */

const HOLD_MS = 900; // press-and-hold time to launch
const IDLE_MS = 6000; // open by itself after this long without interaction
const BURST_MS = 650; // particles fly apart before the curtain opens
const DOT = 2.5; // particle size in px
const REPEL_RADIUS = 90;
const SPRING = 0.022;
const FRICTION = 0.86;

// Site accent gradient, left to right: violet-500 → fuchsia-500 → cyan-400
const STOPS: [number, number, number][] = [
  [139, 92, 246],
  [217, 70, 239],
  [34, 211, 238],
];

type Particle = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; color: string };

function colorAt(t: number) {
  const seg = t < 0.5 ? 0 : 1;
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const [a, b] = [STOPS[seg], STOPS[seg + 1]];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(", ")})`;
}

/** Points on the name, rendered into an offscreen canvas and sampled every `gap` px. */
function sampleName(w: number, h: number) {
  const lines = w < 720 ? profile.name.split(" ") : [profile.name];
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const g = off.getContext("2d", { willReadFrequently: true })!;
  const font = (px: number) => `800 ${px}px "Inter Variable", system-ui, sans-serif`;
  g.font = font(100);
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  const size = Math.min((w * 0.84 * 100) / widest, (h * 0.42) / lines.length);
  g.font = font(size);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  const lineH = size * 1.05;
  const top = h * 0.44 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, i) => g.fillText(l, w / 2, top + i * lineH));

  const gap = w < 720 ? 4 : 5;
  const data = g.getImageData(0, 0, w, h).data;
  const points: [number, number][] = [];
  for (let y = 0; y < h; y += gap) {
    for (let x = 0; x < w; x += gap) if (data[(y * w + x) * 4 + 3] > 128) points.push([x, y]);
  }
  return points;
}

export function Intro() {
  // Rendered on the server too, so the page never flashes before the intro covers it.
  const [show, setShow] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShow(false);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    const pointer = { x: -1e4, y: -1e4 };
    let holding = false;
    let hold = 0; // 0..1
    let burstAt = 0; // timestamp the burst started, 0 = not launched
    let lastActive = performance.now();
    let frame = 0;
    let last = performance.now();

    const layout = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const points = sampleName(w, h);
      // keep existing particles where they are and only give them new targets
      particles = points.map(([tx, ty], i) => {
        const p = particles[i];
        return {
          x: p ? p.x : Math.random() * w,
          y: p ? p.y : Math.random() * h,
          vx: p ? p.vx : 0,
          vy: p ? p.vy : 0,
          tx,
          ty,
          color: colorAt(tx / w),
        };
      });
    };

    const launch = () => {
      if (burstAt) return;
      burstAt = performance.now();
      for (const p of particles) {
        const dx = p.x - w / 2;
        const dy = p.y - h * 0.44;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 8 + Math.random() * 14;
        p.vx = (dx / d) * speed;
        p.vy = (dy / d) * speed;
      }
    };

    const tick = (t: number) => {
      const dt = Math.min(t - last, 50);
      last = t;

      if (!burstAt) {
        hold = holding ? Math.min(1, hold + dt / HOLD_MS) : Math.max(0, hold - dt / (HOLD_MS / 2));
        if (hold >= 1 || t - lastActive > IDLE_MS) launch();
      }
      barRef.current!.style.transform = `scaleX(${burstAt ? 1 : hold})`;

      const burst = burstAt ? Math.min(1, (t - burstAt) / BURST_MS) : 0;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1 - burst;
      for (const p of particles) {
        if (!burstAt) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < REPEL_RADIUS && d > 0) {
            const f = (1 - d / REPEL_RADIUS) * 6;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
          // holding pulls the name in tighter, like a spring being loaded
          const k = SPRING * (1 + hold * 2);
          p.vx = (p.vx + (p.tx - p.x) * k) * FRICTION;
          p.vy = (p.vy + (p.ty - p.y) * k) * FRICTION;
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, DOT, DOT);
      }

      if (burst >= 1) {
        teardown(); // the component stays mounted after the curtain opens; stop listening
        return setShow(false);
      }
      frame = requestAnimationFrame(tick);
    };

    const active = () => (lastActive = performance.now());
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      active();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      holding = true;
    };
    const onUp = (e: PointerEvent) => {
      holding = false;
      if (e.pointerType !== "mouse") pointer.x = pointer.y = -1e4; // a lifted finger stops pushing
    };
    const onKeyDown = (e: KeyboardEvent) => {
      active();
      if (e.key === " ") {
        e.preventDefault();
        holding = true;
      } else if (e.key === "Enter" || e.key === "Escape") launch();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === " ") holding = false;
    };

    let cancelled = false;
    const teardown = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
    // Wait for the font so the name is sampled in Inter, not the fallback.
    document.fonts.load('800 100px "Inter Variable"').finally(() => {
      if (cancelled) return;
      layout();
      frame = requestAnimationFrame(tick);
    });
    window.addEventListener("resize", layout);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return teardown;
  }, []);

  return (
    <AnimatePresence onExitComplete={markAppReady}>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] touch-none select-none overflow-hidden"
          exit={{ pointerEvents: "none" }}
          aria-hidden
        >
          {/* curtain halves */}
          <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-x-0 top-0 h-1/2 bg-[#09090b]" />
          <motion.div exit={{ y: "100%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#09090b]" />
          <div className="pointer-events-none absolute left-1/2 top-[44%] h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-4 px-6 text-center font-mono">
              <p className="text-xs text-zinc-400 sm:text-sm">{profile.roles.slice(0, 2).join("  ·  ")}</p>
              <span className="relative h-1 w-44 overflow-hidden rounded-full bg-white/10">
                <span ref={barRef} className="ai-gradient absolute inset-0 origin-left scale-x-0" />
              </span>
              <p className="text-[11px] text-zinc-500">
                <span className="hidden sm:inline">move to play · </span>hold anywhere to launch
                <span className="hidden sm:inline"> · enter to skip</span>
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
