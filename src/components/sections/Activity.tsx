import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Table2 } from "lucide-react";
import clsx from "clsx";
import activity from "../../data/activity.json";
import { useInView } from "../../hooks/useInView";
import { CountUp } from "../CountUp";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

/**
 * Commit activity from private repos, aggregated by scripts/build-activity.py.
 * Sequential single-hue scale; separate light and dark steps. Hover a cell for
 * the exact count; "View as table" gives the same data without color.
 */

const LIGHT = ["bg-zinc-100", "bg-violet-200", "bg-violet-400", "bg-violet-600", "bg-violet-800"];
const DARK = ["dark:bg-white/[0.05]", "dark:bg-violet-950", "dark:bg-violet-800", "dark:bg-violet-500", "dark:bg-violet-300"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const fmt = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

export function Activity() {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [table, setTable] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bars = useInView<HTMLDivElement>(0.3);

  const start = parse(activity.start);
  const generated = parse(activity.generatedAt);
  const weeks = Math.ceil(activity.days.length / 7);

  // Level thresholds from the quartiles of non-zero days, so the scale fits the data.
  const thresholds = useMemo(() => {
    const nz = activity.days.filter((d) => d > 0).sort((a, b) => a - b);
    const q = (p: number) => nz[Math.floor((nz.length - 1) * p)] ?? 1;
    return [q(0.25), q(0.5), q(0.75)];
  }, []);
  const level = (n: number) => (n === 0 ? 0 : n <= thresholds[0] ? 1 : n <= thresholds[1] ? 2 : n <= thresholds[2] ? 3 : 4);

  const monthLabels = useMemo(() => {
    const out: { col: number; label: string }[] = [];
    for (let w = 0; w < weeks; w++) {
      const d = new Date(start);
      d.setDate(d.getDate() + w * 7);
      if (d.getDate() <= 7) out.push({ col: w, label: MONTHS[d.getMonth()] });
    }
    return out;
  }, [weeks, start]);

  const monthly = useMemo(() => {
    const m = new Map<string, number>();
    activity.days.forEach((n, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      if (d > generated) return;
      const k = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      m.set(k, (m.get(k) ?? 0) + n);
    });
    return [...m.entries()];
  }, [start, generated]);

  // On narrow screens, start scrolled to the most recent weeks.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [table]);

  const showTip = (e: MouseEvent<HTMLDivElement>, i: number) => {
    const grid = gridRef.current;
    if (!grid) return;
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const n = activity.days[i];
    const r = (e.target as HTMLElement).getBoundingClientRect();
    const g = grid.getBoundingClientRect();
    setTip({ x: r.left - g.left + r.width / 2, y: r.top - g.top, text: `${n === 0 ? "No" : n} commit${n === 1 ? "" : "s"} · ${fmt(d)}` });
  };

  const maxRepo = activity.repos[0].count;
  const maxDay = Math.max(...activity.byWeekday.map((d) => d.count));
  const FULL_DAYS: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
  const peakDay = FULL_DAYS[activity.byWeekday.find((d) => d.count === maxDay)!.day];
  const peakHour = activity.byHour.indexOf(Math.max(...activity.byHour));
  const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
  const weekend = activity.byWeekday.slice(5).reduce((s, d) => s + d.count, 0);

  const tiles = [
    { value: activity.total, label: "commits", note: `since ${MONTHS[parse(activity.firstCommit).getMonth()]} ${parse(activity.firstCommit).getFullYear()}` },
    { value: activity.activeDays, label: "days with commits", note: "and counting" },
    { value: activity.longestStreak, label: "day best streak", note: `current: ${activity.currentStreak} days` },
    { value: activity.busiestDay.count, label: "commits in one day", note: fmt(parse(activity.busiestDay.date)) },
  ];

  return (
    <Section id="activity" index="06" title="Shipping, every week">
      <Reveal>
        <p className="max-w-2xl text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
          Real numbers from my git history across the apps and packages I work on. These repos are private, so here's the shape of the work instead of the code.
        </p>
      </Reveal>

      <Reveal className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="card p-4">
            <p className="text-2xl font-semibold text-zinc-900 sm:text-3xl dark:text-white">
              <CountUp value={t.value} />
            </p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t.label}</p>
            <p className="mt-0.5 font-mono text-[0.6875rem] text-zinc-400">{t.note}</p>
          </div>
        ))}
      </Reveal>

      <Reveal className="mt-4">
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              <span className="font-semibold text-zinc-900 dark:text-white">{activity.lastYear.toLocaleString("en-US")}</span> commits in the last year
            </p>
            <button
              onClick={() => setTable((t) => !t)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2 py-1 font-mono text-[0.6875rem] text-zinc-500 transition hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
            >
              <Table2 size={12} /> {table ? "view as graph" : "view as table"}
            </button>
          </div>

          {table ? (
            <div data-lenis-prevent className="mt-4 max-h-72 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="font-mono text-[0.6875rem] text-zinc-500">
                  <tr><th className="py-1.5 font-normal">Month</th><th className="py-1.5 text-right font-normal">Commits</th></tr>
                </thead>
                <tbody className="text-zinc-700 dark:text-zinc-300">
                  {monthly.map(([m, n]) => (
                    <tr key={m} className="border-t border-zinc-100 dark:border-white/[0.05]">
                      <td className="py-1.5">{m}</td>
                      <td className="py-1.5 text-right tabular-nums">{n.toLocaleString("en-US")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div ref={scrollRef} className="mt-4 overflow-x-auto pb-1">
              <div ref={gridRef} className="relative w-max" onMouseLeave={() => setTip(null)}>
                {/* month labels */}
                <div className="ml-8 grid h-4 font-mono text-[0.625rem] text-zinc-400" style={{ gridTemplateColumns: `repeat(${weeks}, 17px)` }} aria-hidden>
                  {monthLabels.map((m) => (
                    <span key={m.col} style={{ gridColumnStart: m.col + 1 }}>{m.label}</span>
                  ))}
                </div>
                <div className="flex">
                  <div className="mr-2 grid w-6 grid-rows-7 gap-[3px] font-mono text-[0.625rem] leading-[14px] text-zinc-400" aria-hidden>
                    {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => <span key={i}>{d}</span>)}
                  </div>
                  <div className="grid grid-flow-col grid-rows-7 gap-[3px]" aria-hidden>
                    {activity.days.map((n, i) => {
                      const d = new Date(start);
                      d.setDate(d.getDate() + i);
                      const future = d > generated;
                      const lv = level(n);
                      return (
                        <div
                          key={i}
                          onMouseEnter={(e) => !future && showTip(e, i)}
                          className={clsx(
                            "h-[14px] w-[14px] rounded-[3px] transition-transform hover:scale-125",
                            future ? "opacity-0" : [LIGHT[lv], DARK[lv]],
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
                {tip && (
                  <div
                    className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[0.6875rem] text-white shadow-lg dark:bg-white dark:text-zinc-900"
                    style={{ left: tip.x, top: tip.y - 6 }}
                  >
                    {tip.text}
                  </div>
                )}
              </div>
              <p className="sr-only">
                Commit heatmap for the last 53 weeks. Use “view as table” for monthly totals.
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[0.625rem] text-zinc-400" aria-hidden>
            less
            {LIGHT.map((c, i) => <span key={i} className={clsx("h-[11px] w-[11px] rounded-[3px]", c, DARK[i])} />)}
            more
          </div>
        </div>
      </Reveal>

      <div ref={bars.ref} className="mt-4 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Reveal className="card p-5">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">Where the commits go</p>
          <p className="font-mono text-[0.6875rem] text-zinc-400">all time, by repo</p>
          <ul className="mt-4 space-y-3">
            {activity.repos.map((r, i) => (
              <li key={r.name} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm" title={`${r.name}: ${r.count} commits`}>
                <span className="truncate text-zinc-700 dark:text-zinc-300">{r.name}</span>
                <span className="h-1.5 rounded-full bg-zinc-100 dark:bg-white/[0.05]">
                  <span
                    className="block h-full rounded-full bg-violet-500 transition-[width] duration-1000 ease-out"
                    style={{ width: bars.inView ? `${Math.max(2, (r.count / maxRepo) * 100)}%` : "0%", transitionDelay: `${i * 70}ms` }}
                  />
                </span>
                <span className="text-right font-mono text-xs tabular-nums text-zinc-500">{r.count.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={100} className="card flex flex-col p-5">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">When I ship</p>
          <p className="font-mono text-[0.6875rem] text-zinc-400">all time, by weekday</p>
          <div className="mt-4 flex h-36 items-end gap-2">
            {activity.byWeekday.map((d, i) => (
              <div key={d.day} className="group flex flex-1 flex-col items-center gap-1.5" title={`${d.day}: ${d.count} commits`}>
                <span className={clsx("font-mono text-[0.625rem] tabular-nums text-zinc-500", d.count === maxDay ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                  {d.count}
                </span>
                <span
                  className={clsx("w-full max-w-7 rounded-t-[4px] transition-[height] duration-1000 ease-out", d.count === maxDay ? "bg-violet-500" : "bg-violet-500/40")}
                  style={{ height: bars.inView ? `${(d.count / maxDay) * 100}px` : "0px", transitionDelay: `${i * 60}ms` }}
                />
                <span className="font-mono text-[0.625rem] text-zinc-400">{d.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[0.8125rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Busiest on <span className="text-zinc-900 dark:text-white">{peakDay}s</span>, peak hour around{" "}
            <span className="text-zinc-900 dark:text-white">{hourLabel(peakHour)}</span>, and only {Math.round((weekend / activity.total) * 100)}% on weekends.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
