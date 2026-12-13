import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { profile } from "../data/profile";
import { markAppReady } from "../hooks/useAppReady";

/**
 * Opening screen: glowing particles fly in and morph through a phone, a browser
 * window, a server rack and a neural network (mobile · web · backend · AI), looping.
 *   - moving the pointer (mouse or finger) scatters them; they spring back;
 *   - press and hold anywhere (or hold Space) to fill the launch bar; when full,
 *     the particles burst outward and the curtain opens onto the site;
 *   - Enter or Escape opens it at once, and it opens on its own after a few idle
 *     seconds, so nobody is stuck here. Reduced-motion users skip it entirely.
 */

const HOLD_MS = 600; // press-and-hold time to launch
const BURST_MS = 400; // particles fly apart before the curtain opens
const DOT = 2.5; // particle size in px
const REPEL_RADIUS = 90;
const SPRING = 0.05;
const FRICTION = 0.78;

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

const CY = 0.44; // vertical centre of each scene, as a fraction of the screen height
const GAP = 4; // sampling step: one particle every GAP px of the drawing
const THIN = GAP * 1.15; // thinnest stroke that still samples as an unbroken line of dots
const MORPH_MS = 800; // each scene holds this long before the particles morph into the next

type Box = (x: number, y: number, bw: number, bh: number, r: number, fill?: boolean) => void;
/** Draws a scene in white and returns its bounds [x, y, width, height]. */
type Draw = (g: CanvasRenderingContext2D, box: Box, w: number, h: number) => [number, number, number, number];

const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};

/** Phone home screen: frame, notch, chart widget, app icons, dock, home bar. */
const drawPhone: Draw = (g, box, w, h) => {
  const ph = Math.min(h * 0.58, 600);
  const pw = ph * 0.49;
  const x0 = w / 2 - pw / 2;
  const y0 = h * CY - ph / 2;
  g.lineWidth = GAP * 1.6;
  box(x0, y0, pw, ph, pw * 0.16, false); // frame
  box(w / 2 - pw * 0.15, y0 + ph * 0.035, pw * 0.3, ph * 0.035, ph); // notch

  const pad = pw * 0.11;
  const inner = pw - pad * 2;
  // chart widget: an outlined card with rising bars
  const cardY = y0 + ph * 0.12;
  const cardH = ph * 0.17;
  g.lineWidth = THIN;
  box(x0 + pad, cardY, inner, cardH, pw * 0.06, false);
  [0.35, 0.55, 0.45, 0.75, 0.9].forEach((v, i) => {
    const bh = cardH * 0.62 * v;
    box(x0 + pad + inner * 0.12 + i * inner * 0.16, cardY + cardH * 0.82 - bh, inner * 0.1, bh, 2);
  });
  // app icons: 4 × 3 grid
  const icon = inner / (4 + 3 * 0.38);
  const step = icon * 1.38;
  const gridY = cardY + cardH + ph * 0.05;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) box(x0 + pad + c * step, gridY + r * step, icon, icon, icon * 0.28);
  // dock with four icons, then the home indicator
  const dockY = y0 + ph * 0.8;
  box(x0 + pad * 0.7, dockY, pw - pad * 1.4, icon * 1.5, icon * 0.5, false);
  for (let c = 0; c < 4; c++) box(x0 + pad + c * step, dockY + icon * 0.25, icon, icon, icon * 0.28);
  box(w / 2 - pw * 0.17, y0 + ph * 0.94, pw * 0.34, GAP, GAP);
  return [x0, y0, pw, ph];
};

/** Browser window: title bar with dots, address bar, hero (text, button, image), three cards. */
const drawBrowser: Draw = (g, box, w, h) => {
  const bw = Math.min(w * 0.88, h * 0.95, 640);
  const bh = bw * 0.64;
  const x0 = w / 2 - bw / 2;
  const y0 = h * CY - bh / 2;
  const barH = bh * 0.12;
  const pad = bw * 0.07;
  g.lineWidth = GAP * 1.6;
  box(x0, y0, bw, bh, bw * 0.04, false); // window
  box(x0, y0 + barH, bw, GAP, 0); // title bar edge
  for (let i = 0; i < 3; i++) dot(g, x0 + bw * 0.05 + i * bw * 0.04, y0 + barH / 2, bh * 0.022);
  g.lineWidth = THIN;
  box(x0 + bw * 0.3, y0 + barH * 0.25, bw * 0.4, barH * 0.5, barH, false); // address bar

  // hero: headline, subline and button on the left, an image on the right
  const heroY = y0 + barH + bh * 0.1;
  box(x0 + pad, heroY, bw * 0.42, bh * 0.08, GAP);
  box(x0 + pad, heroY + bh * 0.13, bw * 0.3, bh * 0.04, GAP);
  box(x0 + pad, heroY + bh * 0.22, bw * 0.16, bh * 0.08, bh, false);
  const imgX = x0 + bw * 0.58;
  const imgW = x0 + bw - pad - imgX;
  const imgH = bh * 0.32;
  box(imgX, heroY, imgW, imgH, GAP * 2, false);
  dot(g, imgX + imgW * 0.3, heroY + imgH * 0.38, imgH * 0.13);
  g.beginPath();
  [[0.12, 0.85], [0.48, 0.5], [0.66, 0.68], [0.76, 0.58], [0.9, 0.85]].forEach(([fx, fy]) => g.lineTo(imgX + imgW * fx, heroY + imgH * fy));
  g.stroke();

  // three content cards along the bottom
  const cardsY = heroY + imgH + bh * 0.08;
  const cGap = pad * 0.5;
  const cardW = (bw - pad * 2 - cGap * 2) / 3;
  const cardH = y0 + bh - pad * 0.8 - cardsY;
  for (let i = 0; i < 3; i++) {
    const cx = x0 + pad + i * (cardW + cGap);
    box(cx, cardsY, cardW, cardH, GAP * 2, false);
    box(cx + cardW * 0.12, cardsY + cardH * 0.25, cardW * 0.5, cardH * 0.16, GAP);
  }
  return [x0, y0, bw, bh];
};

/** Server rack: three stacked units, each with status lights and drive bays. */
const drawServer: Draw = (g, box, w, h) => {
  const rw = Math.min(h * 0.5, w * 0.8, 420);
  const uh = rw * 0.24;
  const gap = rw * 0.07;
  const rh = uh * 3 + gap * 2;
  const x0 = w / 2 - rw / 2;
  const y0 = h * CY - rh / 2;
  for (let i = 0; i < 3; i++) {
    const uy = y0 + i * (uh + gap);
    g.lineWidth = GAP * 1.6;
    box(x0, uy, rw, uh, rw * 0.04, false);
    for (let l = 0; l < 2; l++) dot(g, x0 + rw * (0.09 + l * 0.08), uy + uh / 2, uh * 0.1);
    for (let d = 0; d < 4; d++) box(x0 + rw * (0.42 + d * 0.13), uy + uh * 0.3, rw * 0.09, uh * 0.4, GAP);
  }
  return [x0, y0, rw, rh];
};

/** Neural network: four layers of nodes, every node linked to the next layer. */
const drawNetwork: Draw = (g, _box, w, h) => {
  const nw = Math.min(h * 0.62, w * 0.86, 580);
  const nh = nw * 0.8;
  const x0 = w / 2 - nw / 2;
  const y0 = h * CY - nh / 2;
  const nodes = [3, 5, 5, 2].map((n, li) =>
    Array.from({ length: n }, (_, i) => [x0 + nw * (0.08 + li * 0.28), y0 + (nh * (i + 0.5)) / n] as const),
  );
  g.lineWidth = THIN;
  nodes.slice(0, -1).forEach((layer, li) => {
    for (const [ax, ay] of layer)
      for (const [bx, by] of nodes[li + 1]) {
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
      }
  });
  for (const layer of nodes) for (const [x, y] of layer) dot(g, x, y, nw * 0.04);
  return [x0, y0, nw, nh];
};

/** The scenes the particles morph through, with the caption shown under them. */
const SCENES: { label: string; draw: Draw }[] = [
  { label: "mobile", draw: drawPhone },
  { label: "web", draw: drawBrowser },
  { label: "backend", draw: drawServer },
  { label: "AI", draw: drawNetwork },
];
const IDLE_MS = SCENES.length * MORPH_MS; // open by itself after one full loop without interaction

/** Renders a scene offscreen and samples it every GAP px, colouring points along its diagonal. */
function sample(draw: Draw, w: number, h: number) {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const g = off.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = g.strokeStyle = "#fff";
  const box: Box = (x, y, bw, bh, r, fill = true) => {
    g.beginPath();
    g.roundRect(x, y, bw, bh, r);
    if (fill) g.fill();
    else g.stroke();
  };
  const [x0, y0, sw, sh] = draw(g, box, w, h);

  const data = g.getImageData(0, 0, w, h).data;
  const points: [number, number, string][] = [];
  for (let y = 0; y < h; y += GAP) {
    for (let x = 0; x < w; x += GAP) {
      if (data[(y * w + x) * 4 + 3] > 128) points.push([x, y, colorAt(((x - x0) / sw + (y - y0) / sh) / 2)]);
    }
  }
  return points;
}

export function Intro() {
  // Rendered on the server too, so the page never flashes before the intro covers it.
  const [show, setShow] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const labelsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShow(false);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let scenes: [number, number, string][][] = [];
    let scene = -1;
    const start = performance.now();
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
      scenes = SCENES.map((s) => sample(s.draw, w, h));
      // enough particles for the biggest scene; keep existing ones where they are
      const count = Math.max(...scenes.map((pts) => pts.length));
      particles = Array.from({ length: count }, (_, i) => {
        const p = particles[i];
        return p ?? { x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, tx: 0, ty: 0, color: "" };
      });
      aim(Math.max(scene, 0));
    };

    /** Point every particle at scene `k`; smaller scenes reuse their points. */
    const aim = (k: number) => {
      scene = k;
      const pts = scenes[k];
      particles.forEach((p, i) => ([p.tx, p.ty, p.color] = pts[i % pts.length]));
      labelsRef.current.forEach((el, i) => el && (el.dataset.active = String(i === k)));
    };

    const launch = () => {
      if (burstAt) return;
      burstAt = performance.now();
      for (const p of particles) {
        const dx = p.x - w / 2;
        const dy = p.y - h * CY;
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
        const k = Math.floor(Math.max(0, t - start) / MORPH_MS) % SCENES.length; // the first frame can predate `start`
        if (k !== scene) aim(k);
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
          // holding pulls the scene in tighter, like a spring being loaded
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

    const teardown = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", layout);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
    layout();
    frame = requestAnimationFrame(tick);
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
          <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-x-0 top-0 h-1/2 bg-[#09090b]" />
          <motion.div exit={{ y: "100%" }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#09090b]" />
          <div className="pointer-events-none absolute left-1/2 top-[44%] h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-4 px-6 text-center font-mono">
              <p className="text-xs text-zinc-400 sm:text-sm">
                {profile.title}
                <span className="text-zinc-600">  ·  </span>
                {SCENES.map((s, i) => (
                  <span key={s.label}>
                    {i > 0 && <span className="text-zinc-600"> · </span>}
                    <span
                      ref={(el) => {
                        labelsRef.current[i] = el;
                      }}
                      data-active={i === 0}
                      className="text-zinc-600 transition-colors duration-300 data-[active=true]:text-violet-300"
                    >
                      {s.label}
                    </span>
                  </span>
                ))}
              </p>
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
