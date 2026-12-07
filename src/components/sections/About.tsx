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

export function About() {
  return (
    <Section id="about" index="01" title="A bit about me">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Reveal className="space-y-5 text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {profile.about.map((para) => (
            <p key={para}>{para}</p>
          ))}
          <dl className="grid grid-cols-3 gap-4 pt-4">
            {profile.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-2xl font-semibold text-zinc-900 dark:text-white">
                  <CountUp value={s.value} suffix={s.suffix} />
                </dd>
                <dd className="mt-1 text-xs text-zinc-500">{s.label}</dd>
              </div>
            ))}
          </dl>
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
