import { profile } from "../../data/profile";
import { projectsUsing } from "../../lib/techMatch";
import { Reveal } from "../Reveal";
import { SkillsGlobe } from "../SkillsGlobe";
import { Section } from "../Section";

export function Skills({ onPickTech }: { onPickTech: (tech: string) => void }) {
  return (
    <Section id="skills" index="07" title="Toolbox">
      <Reveal>
        <p className="mb-6 font-mono text-xs text-zinc-500">
          <span className="text-violet-500">tip:</span> click a skill to see the projects that use it
        </p>
      </Reveal>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Reveal className="overflow-x-clip lg:sticky lg:top-24">
        <SkillsGlobe onPickTech={onPickTech} />
      </Reveal>
      <div className="card divide-y divide-zinc-200 dark:divide-white/[0.06]">
        {profile.skills.map((g, i) => (
          <Reveal key={g.label} delay={i * 50} className="grid gap-3 p-4 sm:grid-cols-[130px_1fr] sm:items-center">
            <p className="font-mono text-xs text-zinc-500">
              <span className="text-violet-500">{String(i + 1).padStart(2, "0")}</span> {g.label}
            </p>
            <div className="flex flex-wrap gap-2">
              {g.items.map((s) => {
                const n = projectsUsing(s).length;
                return n ? (
                  <button
                    key={s}
                    onClick={() => onPickTech(s)}
                    title={`See ${n} project${n === 1 ? "" : "s"} using ${s}`}
                    className="group inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1 text-sm text-zinc-700 transition hover:-translate-y-0.5 hover:border-violet-400 hover:text-violet-700 hover:shadow-md hover:shadow-violet-500/10 dark:border-white/10 dark:text-zinc-300 dark:hover:border-violet-500/60 dark:hover:text-violet-200"
                  >
                    {s}
                    <span className="rounded bg-zinc-100 px-1 font-mono text-[0.625rem] text-zinc-500 transition group-hover:bg-violet-500 group-hover:text-white dark:bg-white/[0.06]">{n}</span>
                  </button>
                ) : (
                  <span key={s} className="rounded-lg border border-dashed border-zinc-200 px-2.5 py-1 text-sm text-zinc-500 dark:border-white/10">
                    {s}
                  </span>
                );
              })}
            </div>
          </Reveal>
        ))}
      </div>
      </div>
    </Section>
  );
}
