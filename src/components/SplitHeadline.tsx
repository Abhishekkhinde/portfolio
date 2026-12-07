import { motion, useReducedMotion } from "motion/react";
import { useAppReady } from "../hooks/useAppReady";

/** Letters rise in one by one after the intro, and each one hops and lights up on hover. */
export function SplitHeadline({ text }: { text: string }) {
  const ready = useAppReady();
  const reduce = useReducedMotion();
  return (
    <span aria-label={text} className="inline-block">
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block cursor-default transition-colors duration-200 hover:text-violet-500"
            initial={reduce ? false : { y: "110%", rotate: 12, opacity: 0 }}
            animate={ready ? { y: 0, rotate: 0, opacity: 1 } : undefined}
            transition={{ delay: 0.15 + i * 0.035, type: "spring", stiffness: 420, damping: 28 }}
            whileHover={reduce ? undefined : { y: -8, transition: { type: "spring", stiffness: 500, damping: 12 } }}
          >
            {ch === " " ? " " : ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
