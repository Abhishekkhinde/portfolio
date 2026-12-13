import { useEffect, useRef } from "react";

/**
 * Code cursor (mouse only): a blinking caret at the pointer, trailed by `<` `/>`
 * brackets. The brackets spread over interactive elements, close on click, and
 * wrap the nearest [data-cursor] label into a tag such as <open/>.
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
      ring.current!.dataset.state = dot.current!.dataset.state = isInput ? "input" : text ? "label" : interactive ? "hover" : "idle";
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
      <div ref={dot} data-state="idle" className="group absolute left-0 top-0">
        <div className="-ml-px -mt-2 h-4 w-0.5 animate-blink rounded-full bg-violet-500 group-data-[state=label]:opacity-0" />
      </div>
      <div ref={ring} data-state="idle" data-pressed="false" className="group absolute left-0 top-0">
        <div
          className="flex -translate-x-1/2 -translate-y-1/2 items-center whitespace-nowrap font-mono text-sm font-semibold text-violet-500/70 transition-all duration-300 ease-out
            gap-3 group-data-[pressed=true]:gap-1
            group-data-[state=hover]:gap-6 group-data-[state=hover]:text-violet-400
            group-data-[state=label]:gap-0 group-data-[state=label]:rounded-md group-data-[state=label]:bg-violet-600 group-data-[state=label]:px-2 group-data-[state=label]:py-1 group-data-[state=label]:text-white
            group-data-[state=input]:opacity-0"
        >
          <span>&lt;</span>
          <span ref={label} className="hidden text-[11px] group-data-[state=label]:inline" />
          <span>/&gt;</span>
        </div>
      </div>
    </div>
  );
}
