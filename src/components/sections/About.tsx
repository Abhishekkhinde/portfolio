import { useState } from "react";
import clsx from "clsx";
import { Brain, ChevronDown, GitCommitHorizontal, Layers, Package, Smartphone, Timer, Users } from "lucide-react";
import { profile } from "../../data/profile";
import { CountUp } from "../CountUp";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

/** Renders the profile as a small TypeScript object, so the about section reads like code. */
function CodeCard() {
  const k = "text-violet-600 dark:text-violet-400";
  const s = "text-emerald-600 dark:text-emerald-400";
  const p = "text-zinc-400 dark:text-zinc-500";
  const top = profile.skills.flatMap((g) => g.items).slice(0, 4);
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-1.5 border-b border-zinc-200 px-4 py-3 dark:border-white/[0.08]">
        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/10" />
        <span className="ml-3 font-mono text-[0.6875rem] text-zinc-400">about.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[0.7812rem] leading-6 text-zinc-700 dark:text-zinc-300">
        <span className={k}>const</span> me = {"{"}
        {"\n"}  name: <span className={s}>"{profile.name}"</span>,
        {"\n"}  role: <span className={s}>"{profile.title}"</span>,
        {"\n"}  based: <span className={s}>"{profile.location}"</span>,
        {"\n"}  stack: [{top.map((t, i) => (
          <span key={t}><span className={s}>"{t}"</span>{i < top.length - 1 ? ", " : ""}</span>
        ))}],
        {"\n"}  focus: <span className={s}>"clean, testable, shippable"</span>,
        {"\n"}  coffee: <span className={k}>true</span>, <span className={p}>// mandatory</span>
        {"\n"}{"}"};
      </pre>
    </div>
  );
}

/** The about text as four glanceable tiles; the full paragraphs sit behind "Read the full story". */
const FOCUS = [
  { icon: Smartphone, title: "Mobile apps", text: "Cross-platform Flutter for iOS & Android", tint: "text-violet-500 bg-violet-500/10" },
  { icon: Layers, title: "Architecture", text: "Clean layers, small widgets, real tests", tint: "text-sky-500 bg-sky-500/10" },
  { icon: Users, title: "Team lead", text: "Plan, design & review with the team", tint: "text-emerald-500 bg-emerald-500/10" },
  { icon: Brain, title: "AI in the loop", text: "AI features & AI-assisted workflows", tint: "text-fuchsia-500 bg-fuchsia-500/10" },
];
const STAT_ICONS = [Timer, GitCommitHorizontal, Package];

export function About() {
  const [more, setMore] = useState(false);
  return (
    <Section id="about" index="01" title="A bit about me">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Reveal>
          <div className="grid grid-cols-2 gap-3">
            {FOCUS.map(({ icon: Icon, title, text, tint }) => (
              <div key={title} className="card group p-4 transition hover:-translate-y-0.5 hover:border-violet-400/40">
                <span className={clsx("grid h-10 w-10 place-items-center rounded-xl transition group-hover:scale-110", tint)}>
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-white">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">{text}</p>
              </div>
            ))}
          </div>

          <dl className="mt-3 grid grid-cols-3 gap-3">
            {profile.stats.map((s, i) => {
              const Icon = STAT_ICONS[i];
              return (
                <div key={s.label} className="card relative overflow-hidden p-4">
                  <Icon aria-hidden size={56} strokeWidth={1.25} className="absolute -bottom-3 -right-3 text-violet-500/10" />
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="ai-text text-xl font-semibold sm:text-3xl">
                    <CountUp value={s.value} suffix={s.suffix} />
                  </dd>
                  <dd className="mt-1 text-xs text-zinc-500">{s.label}</dd>
                </div>
              );
            })}
          </dl>

          <button
            onClick={() => setMore((m) => !m)}
            aria-expanded={more}
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 transition hover:text-violet-600 dark:hover:text-violet-300"
          >
            <ChevronDown size={14} className={clsx("transition-transform", more && "rotate-180")} />
            {more ? "show less" : "read the full story"}
          </button>
          <div className={clsx("grid transition-[grid-template-rows] duration-300 ease-out", more ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
            <div className="space-y-4 overflow-hidden text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile.about.map((para) => (
                <p key={para} className="first:mt-3">{para}</p>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={120} className="space-y-4">
          <CodeCard />
          <div className="card p-5">
            <p className="flex items-center gap-2 font-mono text-xs text-zinc-500">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              now
            </p>
            <ul className="mt-3 space-y-2">
              {profile.now.map((n) => (
                <li key={n} className="flex gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <span className="text-violet-500">→</span> {n}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
