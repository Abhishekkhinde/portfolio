import Lenis from "lenis";

/**
 * One shared Lenis instance for inertial smooth scrolling.
 * Everything that jumps to a section goes through scrollToId so the motion is consistent.
 */
let lenis: Lenis | null = null;

export function initSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -72 } });
  let frame = 0;
  const raf = (t: number) => {
    lenis?.raf(t);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);
  return () => {
    cancelAnimationFrame(frame);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string, offset = -72) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenis) lenis.scrollTo(el, { offset });
  else el.scrollIntoView({ behavior: "smooth" });
  return true;
}

export function scrollToElement(el: HTMLElement, offset = 0) {
  if (lenis) lenis.scrollTo(el, { offset });
  else el.scrollIntoView({ behavior: "smooth", block: "center" });
}

/** Pause page scrolling while a modal is open. */
export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
}
