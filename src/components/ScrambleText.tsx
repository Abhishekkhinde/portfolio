import { useEffect, useState } from "react";
import { useInView } from "../hooks/useInView";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#01ABCDEFabcdef";

/** Decodes text left-to-right from random glyphs the first time it scrolls into view. */
export function ScrambleText({ text, duration = 900 }: { text: string; duration?: number }) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.6);
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const solved = Math.floor(p * text.length);
      setOut(
        text
          .split("")
          .map((ch, i) => (i < solved || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, text, duration]);

  return (
    <span ref={ref} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}
