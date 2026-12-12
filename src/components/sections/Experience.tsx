import { useState } from "react";
import { ChevronRight, GraduationCap } from "lucide-react";
import clsx from "clsx";
import { profile } from "../../data/profile";
import { Reveal } from "../Reveal";
import { TechIcon } from "../TechIcon";

/** Bullets shown before "show more", so the open role stays scannable. */
const HIGHLIGHTS_PREVIEW = 4;

const MONO_TINTS = ["from-violet-500 to-indigo-500", "from-sky-500 to-cyan-400", "from-emerald-500 to-teal-400", "from-rose-400 to-orange-400", "from-amber-400 to-yellow-300"];

/** A coloured monogram standing in for the company logo. */
function Monogram({ name }: { name: string }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span aria-hidden className={clsx("grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-base font-semibold text-white shadow-md", MONO_TINTS[h % MONO_TINTS.length])}>
      {name[0]}
    </span>
  );
}
import { Section } from "../Section";

const shortHash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};

/** Left gutter of the git graph: a main line, plus a side branch for overlapping roles. */
function Gutter({ branch, head, last }: { branch?: boolean; head: boolean; last: boolean }) {
  return (
    <div className="relative w-10 shrink-0" aria-hidden>
      {/* main line */}
      <span className={clsx("absolute left-[11px] top-0 w-[2px] bg-zinc-200 dark:bg-white/10", last ? "h-4" : "h-full")} />
      {branch ? (
        <>
          <svg className="absolute left-0 top-0 h-6 w-10 overflow-visible text-violet-400/60">
            <path d="M12 0 C 12 10, 30 6, 30 18" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="absolute left-[29px] top-[18px] bottom-6 w-[2px] bg-violet-400/60" />
          <svg className="absolute bottom-0 left-0 h-6 w-10 overflow-visible text-violet-400/60">
            <path d="M30 0 C 30 14, 12 10, 12 24" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="absolute left-[24px] top-[13px] h-3 w-3 rounded-full border-2 border-violet-400 bg-white dark:bg-[#09090b]" />
        </>
      ) : (
        <span
          className={clsx(
            "absolute left-[6px] top-[13px] h-3 w-3 rounded-full",
            head ? "ai-gradient ring-4 ring-violet-500/20" : "border-2 border-zinc-400 bg-white dark:border-zinc-500 dark:bg-[#09090b]",
          )}
        />
      )}
    </div>
  );
}

export function Experience() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const [full, setFull] = useState<Set<number>>(() => new Set());
  const jobs = profile.experience;
  const allOpen = open.size === jobs.length;

  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  return (
    <Section id="experience" index="03" title="Where I've worked">
      <Reveal>
        <div className="mb-6 flex items-center justify-between gap-4 font-mono text-xs text-zinc-500">
          <span>
            <span className="text-violet-500">$</span> git log --graph <span className="text-zinc-400">--career</span>
          </span>
          <button
            onClick={() => setOpen(allOpen ? new Set() : new Set(jobs.map((_, i) => i)))}
            className="rounded-md border border-zinc-200 px-2 py-1 transition hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
          >
            {allOpen ? "--oneline" : "--verbose"}
          </button>
        </div>
      </Reveal>

      <ol>
        {jobs.map((job, i) => {
          const isOpen = open.has(i);
          const hasDetails = !!(job.summary || job.highlights?.length);
          return (
            <li key={job.company + job.role} className="flex">
              <Gutter branch={job.branch} head={i === 0} last={i === jobs.length - 1} />
              <Reveal className="min-w-0 flex-1 pb-6">
                <button
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-zinc-100/70 dark:hover:bg-white/[0.03]"
                >
                  <ChevronRight
                    size={15}
                    className={clsx("mt-1 shrink-0 text-zinc-400 transition-transform", isOpen && "rotate-90", !hasDetails && "opacity-0")}
                  />
                  <Monogram name={job.company} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs">
                      <span className="text-amber-600 dark:text-amber-300">{shortHash(job.company + job.role)}</span>
                      {i === 0 && (
                        <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 text-sky-600 dark:text-sky-300">HEAD → {job.company.toLowerCase()}</span>
                      )}
                      {job.branch && (
                        <span className="rounded border border-violet-500/30 bg-violet-500/10 px-1.5 text-violet-600 dark:text-violet-300">branch: {job.company.toLowerCase()}</span>
                      )}
                      <span className="text-zinc-500">{job.period}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-medium text-zinc-900 dark:text-white">
                      {job.role} <span className="text-zinc-400">@</span>{" "}
                      <span className="text-violet-600 dark:text-violet-400">{job.company}</span>
                    </h3>
                    {!isOpen && job.summary && <p className="mt-1 truncate text-sm text-zinc-500">{job.summary}</p>}
                    {!isOpen && !!job.stack?.length && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-zinc-500 dark:text-zinc-400">
                        {job.stack.slice(0, 8).map((t) => (
                          <span key={t} title={t} className="grid h-7 w-7 place-items-center rounded-lg border border-zinc-200 bg-white/60 dark:border-white/10 dark:bg-white/[0.03]">
                            <TechIcon name={t} size={14} />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>

                {/* animated expand: grid rows 0fr → 1fr */}
                <div className={clsx("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <div className="px-3 pb-2 sm:pl-[5.25rem]">
                      {job.summary && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{job.summary}</p>}
                      {!!job.highlights?.length && (
                        <ul className="mt-3 space-y-2">
                          {(full.has(i) ? job.highlights : job.highlights.slice(0, HIGHLIGHTS_PREVIEW)).map((h) => (
                            <li key={h} className="flex gap-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                              <span className="mt-[3px] font-mono text-xs text-emerald-600 dark:text-emerald-400">+</span>
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                      {(job.highlights?.length ?? 0) > HIGHLIGHTS_PREVIEW && (
                        <button
                          onClick={() =>
                            setFull((s) => {
                              const n = new Set(s);
                              n.has(i) ? n.delete(i) : n.add(i);
                              return n;
                            })
                          }
                          className="mt-2 font-mono text-xs text-violet-600 hover:underline dark:text-violet-400"
                        >
                          {full.has(i) ? "show less" : `+ ${job.highlights!.length - HIGHLIGHTS_PREVIEW} more`}
                        </button>
                      )}
                      {!!job.stack?.length && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {job.stack.map((t) => (
                            <span key={t} className="chip gap-1.5">
                              <TechIcon name={t} size={11} />
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ol>

      <Reveal className="mt-10">
        <div className="card p-6">
          <p className="flex items-center gap-2 font-mono text-xs text-zinc-500">
            <GraduationCap size={15} className="text-violet-500" /> education
          </p>
          <ul className="mt-4 space-y-4">
            {profile.education.map((e) => (
              <li key={e.school} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-white">{e.degree}</p>
                  <p className="text-sm text-zinc-500">{e.school}</p>
                </div>
                <span className="font-mono text-xs text-zinc-500">{e.period}</span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
