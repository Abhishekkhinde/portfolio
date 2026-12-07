import { useEffect, useRef } from "react";

/**
 * Dot + trailing ring cursor (mouse only). The ring grows over interactive
 * elements and shows a label from the nearest [data-cursor] attribute.
 * Positions are written straight to the DOM, so it never re-renders.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const pos = { x: -100, y: -100 }, trail = { x: -100, y: -100 };
    let frame = 0, hovering = false, shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown) {
        shown = true;
        root.classList.add("custom-cursor");
        trail.x = pos.x;
        trail.y = pos.y;
      }
      const t = e.target as Element | null;
      const tagged = t?.closest?.("[data-cursor]") as HTMLElement | null;
      const interactive = t?.closest?.("a,button,[role=tab],[data-cursor]");
      const text = tagged?.dataset.cursor ?? "";
      const isInput = !!t?.closest?.("input,textarea");
      hovering = !!interactive;
      ring.current!.dataset.state = isInput ? "input" : text ? "label" : interactive ? "hover" : "idle";
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
    };
    const onDown = () => ring.current && (ring.current.dataset.pressed = "true");
    const onUp = () => ring.current && (ring.current.dataset.pressed = "false");
    const onLeave = () => {
      shown = false;
      root.classList.remove("custom-cursor");
      pos.x = pos.y = trail.x = trail.y = -100;
    };
    const loop = () => {
      trail.x += (pos.x - trail.x) * (hovering ? 0.25 : 0.18);
      trail.y += (pos.y - trail.y) * (hovering ? 0.25 : 0.18);
      dot.current!.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      ring.current!.style.transform = `translate(${trail.x}px, ${trail.y}px)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90] hidden [@media(pointer:fine)]:block">
      <div ref={dot} className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-violet-500" />
      <div ref={ring} data-state="idle" data-pressed="false" className="group absolute left-0 top-0">
        <div
          className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-violet-500/60 transition-all duration-300 ease-out
            h-8 w-8 group-data-[pressed=true]:scale-75
            group-data-[state=hover]:h-12 group-data-[state=hover]:w-12 group-data-[state=hover]:border-violet-400 group-data-[state=hover]:bg-violet-500/10
            group-data-[state=label]:h-16 group-data-[state=label]:w-16 group-data-[state=label]:border-transparent group-data-[state=label]:bg-violet-600
            group-data-[state=input]:h-6 group-data-[state=input]:w-[3px] group-data-[state=input]:rounded-sm group-data-[state=input]:border-0 group-data-[state=input]:bg-violet-500/50"
        >
          <span ref={label} className="font-mono text-[10px] font-medium text-white opacity-0 transition-opacity group-data-[state=label]:opacity-100" />
        </div>
      </div>
    </div>
  );
}
