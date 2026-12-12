import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import activity from "../data/activity.json";
import { markAppReady } from "../hooks/useAppReady";
import { highlight } from "../lib/highlight";

/**
 * Opening "live coding" sequence, shown on every page load (~3.6 s):
 *   1. an editor types a small Flutter widget, line by line, with a caret;
 *   2. a phone preview fills in as each line of the widget is written;
 *   3. a terminal runs `flutter run` and reports the build;
 *   4. the window zooms away and the curtain opens onto the site.
 * Any key or click skips it; reduced-motion users skip it entirely.
 */

const COMMITS = activity.total;

const CODE = `import 'package:flutter/material.dart';

void main() => runApp(const Portfolio());

class Portfolio extends StatelessWidget {
  const Portfolio({super.key});

  @override
  Widget build(BuildContext context) {
    return Developer(
      name: 'Abhishek Khinde',
      role: 'Mobile Team Lead',
      stack: ['Flutter', 'BLoC', 'AI'],
      commits: ${COMMITS},
    );
  }
}`;

const TYPE_MS = 2300; // time to type the whole snippet
const BUILD_MS = 650; // terminal finishes after typing
const HOLD_MS = 450; // show the finished app before opening

const LOGS: { at: number; text: string; tone?: "cmd" | "ok" }[] = [
  { at: 0, text: "$ flutter run -d portfolio --release", tone: "cmd" },
  { at: 0.18, text: "Resolving dependencies… bloc, socket_io, shorebird" },
  { at: 0.45, text: "Compiling lib/main.dart for the web…" },
  { at: 0.75, text: "Wiring neural network, terminal and AI assistant…" },
  { at: 1, text: "✓ Built portfolio in 2.9s · launching", tone: "ok" },
];

export function Intro() {
  // Rendered on the server too, so the page never flashes before the intro covers it.
  const [show, setShow] = useState(true);
  const [typed, setTyped] = useState(0); // characters typed
  const [build, setBuild] = useState(0); // 0..1 overall build progress
  const doneRef = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShow(false);
  }, []);

  useEffect(() => {
    if (!show) {
      markAppReady();
      return;
    }
    const done = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setTyped(CODE.length);
      setBuild(1);
      setShow(false);
    };
    let frame = 0;
    let hold = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const el = t - start;
      // slightly uneven typing speed feels human
      const p = Math.min(1, el / TYPE_MS);
      const eased = p < 1 ? p + Math.sin(p * 40) * 0.006 : 1;
      setTyped(Math.min(CODE.length, Math.floor(eased * CODE.length)));
      setBuild(Math.min(1, el / (TYPE_MS + BUILD_MS)));
      if (el < TYPE_MS + BUILD_MS) frame = requestAnimationFrame(tick);
      else hold = window.setTimeout(done, HOLD_MS);
    };
    frame = requestAnimationFrame(tick);
    const skip = () => done();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hold);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [show]);

  const text = CODE.slice(0, typed);
  const lines = text.split("\n");
  const totalLines = CODE.split("\n").length;
  const has = (s: string) => text.includes(s);
  const finished = build >= 1;

  return (
    <AnimatePresence onExitComplete={markAppReady}>
      {show && (
        <motion.div key="intro" className="fixed inset-0 z-[100] flex overflow-hidden" exit={{ pointerEvents: "none" }} aria-hidden>
          {/* curtain halves */}
          <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.15 }} className="absolute inset-x-0 top-0 h-1/2 bg-[#09090b]" />
          <motion.div exit={{ y: "100%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.15 }} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#09090b]" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative m-auto flex w-full max-w-4xl items-center gap-8 px-4 sm:px-6"
          >
            {/* IDE window */}
            <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d12]/95 font-mono shadow-2xl shadow-violet-900/30">
              {/* title bar */}
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                <span className="ml-3 rounded-md bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-zinc-300">main.dart</span>
                <span className="hidden text-[11px] text-zinc-600 sm:inline">pubspec.yaml</span>
                <span
                  className={
                    "ml-auto rounded-full px-2 py-0.5 text-[10px] transition-colors " +
                    (finished ? "bg-emerald-500/15 text-emerald-400" : "bg-violet-500/15 text-violet-300")
                  }
                >
                  {finished ? "● running" : "● typing…"}
                </span>
              </div>

              {/* editor */}
              <div className="relative h-[20.5rem] overflow-hidden px-2 py-3 sm:h-[23rem] text-[11px] leading-[1.6] sm:text-[12.5px]">
                {Array.from({ length: totalLines }, (_, i) => {
                  const current = i === lines.length - 1 && !finished;
                  const content = lines[i];
                  return (
                    <div key={i} className={"flex whitespace-pre rounded " + (current ? "bg-white/[0.04]" : "")}>
                      <span className={"w-8 shrink-0 select-none pr-3 text-right " + (current ? "text-zinc-400" : "text-zinc-700")}>{i + 1}</span>
                      <span className="text-zinc-200">
                        {content !== undefined && highlight(content)}
                        {current && <span className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.2em] animate-blink bg-violet-400" />}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* terminal */}
              <div className="border-t border-white/[0.06] bg-black/40 px-4 py-3 text-[11px] leading-relaxed sm:text-[11.5px]">
                <div className="mb-1.5 flex items-center gap-3 text-[10px] uppercase tracking-wider text-zinc-600">
                  <span className="text-zinc-400">terminal</span>
                  <span>problems</span>
                  <span>debug console</span>
                </div>
                <div className="h-[7rem] space-y-0.5 overflow-hidden">
                  {LOGS.filter((l) => build >= l.at).map((l) => (
                    <motion.p
                      key={l.text}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={"truncate " + (l.tone === "cmd" ? "text-white" : l.tone === "ok" ? "text-emerald-400" : "text-zinc-500")}
                    >
                      {l.text}
                    </motion.p>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                    <div className="ai-gradient h-full rounded-full" style={{ width: `${Math.round(build * 100)}%` }} />
                  </div>
                  <span className="w-9 text-right tabular-nums text-zinc-500">{Math.round(build * 100)}%</span>
                </div>
              </div>
            </div>

            {/* live preview: the phone fills in as the code is written */}
            <div className="hidden shrink-0 md:block">
              <div className="relative h-[25rem] w-[12.5rem] rounded-[2.2rem] border border-white/15 bg-[#0d0d12] p-2 shadow-2xl shadow-violet-900/40">
                <div className="absolute left-1/2 top-3 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
                <div className="relative flex h-full flex-col overflow-hidden rounded-[1.7rem] bg-gradient-to-b from-[#16121f] to-[#0b0b10] px-4 pb-4 pt-10 font-sans">
                  <Slot on={has("runApp")} skeleton="h-14 w-14 rounded-2xl">
                    <div className="ai-gradient flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-semibold text-white">AK</div>
                  </Slot>
                  <div className="mt-4 space-y-2">
                    <Slot on={has("Khinde'")} skeleton="h-4 w-32">
                      <p className="text-[15px] font-semibold text-white">Abhishek Khinde</p>
                    </Slot>
                    <Slot on={has("Lead'")} skeleton="h-3 w-24">
                      <p className="text-[11px] text-violet-300">Mobile Team Lead</p>
                    </Slot>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {["Flutter", "BLoC", "AI"].map((s) => (
                      <Slot key={s} on={has(`'${s}'`)} skeleton="h-5 w-12 rounded-full">
                        <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-200">{s}</span>
                      </Slot>
                    ))}
                  </div>
                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Slot on={has(`${COMMITS},`)} skeleton="h-6 w-20">
                      <p className="text-xl font-semibold tabular-nums text-white">{COMMITS.toLocaleString("en-US")}</p>
                    </Slot>
                    <p className="mt-1 text-[10px] text-zinc-500">commits shipped</p>
                  </div>
                  <div className="mt-auto">
                    <div
                      className={
                        "rounded-xl py-2 text-center text-[11px] font-medium " +
                        (finished ? "ai-gradient text-white" : "bg-white/[0.04] text-zinc-600")
                      }
                    >
                      {finished ? "Open portfolio →" : "building…"}
                    </div>
                  </div>
                  {/* hot-reload flash on each new line */}
                  <motion.div
                    key={lines.length}
                    initial={{ opacity: 0.18 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="pointer-events-none absolute inset-0 bg-violet-400"
                  />
                </div>
              </div>
              <p className="mt-3 text-center font-mono text-[10px] text-zinc-600">live preview · hot reload</p>
            </div>
          </motion.div>

          <p className="absolute inset-x-0 bottom-6 text-center font-mono text-[11px] text-zinc-600">press any key to skip</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Shows a shimmering placeholder until `on`, then pops the real content in. */
function Slot({ on, skeleton, children }: { on: boolean; skeleton: string; children: ReactNode }) {
  return on ? (
    <motion.div initial={{ opacity: 0, scale: 0.85, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} className="w-fit">
      {children}
    </motion.div>
  ) : (
    <div className={"animate-pulse rounded-md bg-white/[0.07] " + skeleton} />
  );
}
