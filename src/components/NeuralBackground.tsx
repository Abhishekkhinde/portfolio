import { useEffect, useRef } from "react";

/**
 * A living "neural network" behind the hero: drifting nodes, links between
 * neighbours, signals that travel along links, and a cursor that pulls nearby
 * nodes and wires itself in. Canvas 2D, pauses when off-screen or the tab is
 * hidden, and draws a single still frame for reduced-motion users.
 */

type Node = { x: number; y: number; vx: number; vy: number; r: number };
type Pulse = { a: number; b: number; t: number; speed: number };

const LINK = 140; // max link distance (px)
const CURSOR = 180; // cursor influence radius (px)

export function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1;
    let nodes: Node[] = [];
    let pulses: Pulse[] = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let frame = 0;
    let visible = true;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(95, Math.round((w * h) / 13000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.6,
      }));
      pulses = [];
    };

    const colors = () => {
      const dark = document.documentElement.classList.contains("dark");
      return dark
        ? { node: "167,139,250", link: "139,92,246", pulseA: "#a78bfa", pulseB: "#22d3ee", alpha: 1 }
        : { node: "124,58,237", link: "124,58,237", pulseA: "#7c3aed", pulseB: "#0891b2", alpha: 0.75 };
    };

    const draw = () => {
      const c = colors();
      ctx.clearRect(0, 0, w, h);

      // move
      for (const n of nodes) {
        if (!reduce) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        if (mouse.active) {
          const dx = mouse.x - n.x, dy = mouse.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < CURSOR && d > 1) {
            n.x += (dx / d) * 0.6;
            n.y += (dy / d) * 0.6;
          }
        }
      }

      // links
      const near: [number, number][] = [];
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            near.push([i, j]);
            ctx.strokeStyle = `rgba(${c.link},${(1 - d / LINK) * 0.22 * c.alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // cursor wires
      if (mouse.active) {
        for (const n of nodes) {
          const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
          if (d < CURSOR) {
            ctx.strokeStyle = `rgba(${c.link},${(1 - d / CURSOR) * 0.5 * c.alpha})`;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      // nodes
      for (const n of nodes) {
        const lit = mouse.active && Math.hypot(mouse.x - n.x, mouse.y - n.y) < CURSOR;
        ctx.fillStyle = `rgba(${c.node},${(lit ? 0.95 : 0.5) * c.alpha})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, lit ? n.r + 0.8 : n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // signals travelling along links
      if (!reduce) {
        if (near.length && pulses.length < 14 && Math.random() < 0.08) {
          const [a, b] = near[Math.floor(Math.random() * near.length)];
          pulses.push(Math.random() < 0.5 ? { a, b, t: 0, speed: 0.012 + Math.random() * 0.02 } : { a: b, b: a, t: 0, speed: 0.012 + Math.random() * 0.02 });
        }
        pulses = pulses.filter((p) => {
          p.t += p.speed;
          const A = nodes[p.a], B = nodes[p.b];
          if (!A || !B || p.t >= 1 || Math.hypot(A.x - B.x, A.y - B.y) > LINK) return false;
          const x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 6);
          g.addColorStop(0, p.t < 0.5 ? c.pulseA : c.pulseB);
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
      }
    };

    const loop = () => {
      draw();
      if (visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (reduce) draw();
      else frame = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = mouse.y > 0 && mouse.y < r.height && e.pointerType === "mouse";
    };
    const onLeave = () => (mouse.active = false);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    const ro = new ResizeObserver(() => {
      resize();
      start();
    });
    const onVisibility = () => !document.hidden && visible && start();

    resize();
    io.observe(canvas);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: "linear-gradient(to bottom, #000 55%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent)",
      }}
    />
  );
}
