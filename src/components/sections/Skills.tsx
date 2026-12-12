import { profile } from "../../data/profile";
import { projectsUsing } from "../../lib/techMatch";
import { Reveal } from "../Reveal";
import { SkillsGlobe } from "../SkillsGlobe";
import { TechIcon } from "../TechIcon";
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
      <div className="grid gap-4 sm:grid-cols-2">
        {profile.skills.map((g, i) => (
          <Reveal key={g.label} delay={i * 50} className="card p-4">
            <p className="mb-3 font-mono text-xs text-zinc-500">
              <span className="text-violet-500">{String(i + 1).padStart(2, "0")}</span> {g.label}
            </p>
            <div className="grid grid-cols-4 gap-1">
              {g.items.map((s) => {
                const n = projectsUsing(s).length;
                const body = (
                  <>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-100 text-violet-600 transition group-hover:scale-110 dark:bg-white/[0.06] dark:text-violet-300">
                      <TechIcon name={s} size={18} />
                    </span>
                    <span className="line-clamp-2 text-center text-[0.6875rem] leading-tight text-zinc-600 dark:text-zinc-400">{s}</span>
                    {n > 0 && (
                      <span className="absolute right-1.5 top-1.5 rounded bg-violet-500/10 px-1 font-mono text-[0.5625rem] text-violet-600 dark:text-violet-300">{n}</span>
                    )}
                  </>
                );
                const cls =
                  "group relative flex flex-col items-center gap-1.5 rounded-xl border border-transparent px-1 py-2.5 transition";
                return n ? (
                  <button
                    key={s}
                    onClick={() => onPickTech(s)}
                    title={`See ${n} project${n === 1 ? "" : "s"} using ${s}`}
                    className={`${cls} hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-violet-500/[0.04]`}
                  >
                    {body}
                  </button>
                ) : (
                  <span key={s} className={cls}>
                    {body}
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
