import { useEffect, useMemo, useState, type PointerEvent } from "react";
import { ArrowUpRight, Brain, ChevronDown, Github, Globe, Package, Rocket, Smartphone, Sparkles, Star, User, X, type LucideIcon } from "lucide-react";
import clsx from "clsx";
import { profile, projectCategories, type Project, type ProjectCategory } from "../../data/profile";
import { projectUsesTech } from "../../lib/techMatch";
import { Reveal } from "../Reveal";
import { Section } from "../Section";
import { StoreBadges } from "../StoreBadges";
import { TechIcon, hasBrand } from "../TechIcon";

/** Cover art per category: a gradient and an icon, so cards read at a glance. */
const COVERS: Record<ProjectCategory, { icon: LucideIcon; bg: string }> = {
  apps: { icon: Smartphone, bg: "from-violet-500/80 to-indigo-500/80" },
  features: { icon: Sparkles, bg: "from-sky-500/80 to-cyan-400/80" },
  sdks: { icon: Package, bg: "from-emerald-500/80 to-teal-400/80" },
  devops: { icon: Rocket, bg: "from-orange-500/80 to-amber-400/80" },
  ai: { icon: Brain, bg: "from-fuchsia-500/80 to-pink-500/80" },
  web: { icon: Globe, bg: "from-blue-500/80 to-sky-400/80" },
  personal: { icon: User, bg: "from-zinc-500/80 to-zinc-400/80" },
};

type Filter = "all" | ProjectCategory;

/** How many cards the "All" tab shows before "Show all". */
const ALL_PREVIEW = 12; // fills 2-, 3- and 4-column rows evenly

const finePointer = () =>
  window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cursor spotlight + slight 3D tilt. Writes CSS vars directly, so no re-renders. */
function onCardMove(e: PointerEvent<HTMLElement>) {
  if (!finePointer()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
  el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg)`;
}
function onCardLeave(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = "";
}

function Cover({ p }: { p: Project }) {
  const { icon: Icon, bg } = COVERS[p.category];
  const logos = p.stack.filter(hasBrand).slice(0, 3);
  return (
    <div className={clsx("relative -mx-3 -mt-3 flex h-28 items-center justify-between overflow-hidden rounded-xl bg-gradient-to-br px-5 text-white", bg)}>
      <div aria-hidden className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgb(255_255_255/0.6)_1px,transparent_1px)] [background-size:14px_14px]" />
      <Icon aria-hidden className="absolute -bottom-6 -right-4 h-28 w-28 rotate-[-12deg] opacity-15" strokeWidth={1.25} />
      <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-white/20 shadow-lg ring-1 ring-white/30 backdrop-blur transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
        <Icon size={26} strokeWidth={1.75} />
      </span>
      {logos.length > 0 && (
        <div className="relative flex -space-x-2">
          {logos.map((t) => (
            <span key={t} title={t} className="grid h-9 w-9 place-items-center rounded-full bg-white text-zinc-900 shadow-md ring-2 ring-white/40">
              <TechIcon name={t} size={17} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ p, index }: { p: Project; index: number }) {
  return (
    <article
      onPointerMove={onCardMove}
      onPointerLeave={onCardLeave}
      className="group relative h-full animate-fade-up rounded-2xl p-px transition-transform duration-200 ease-out will-change-transform"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      {/* gradient border that lights up on hover */}
      <div className="ai-gradient absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-60" />
      <div className="relative flex h-full flex-col overflow-hidden rounded-[15px] border border-zinc-200 bg-white p-5 transition-colors group-hover:border-transparent dark:border-white/[0.08] dark:bg-[#0c0c0f]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: "radial-gradient(360px circle at var(--mx, 50%) var(--my, 0%), rgb(139 92 246 / 0.12), transparent 65%)" }}
        />
        <Cover p={p} />
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[0.9375rem] font-medium text-zinc-900 dark:text-white">{p.name}</h3>
              {p.featured && <Star size={12} className="shrink-0 fill-amber-400 text-amber-400" aria-label="Featured" />}
            </div>
            <p className="mt-1 font-mono text-[0.6875rem] text-zinc-500">{p.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 text-zinc-400">
            {p.repo && (
              <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="code" aria-label={`${p.name} source code`} className="rounded-md p-1.5 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/5 dark:hover:text-white">
                <Github size={15} />
              </a>
            )}
            {p.link && (
              <a href={p.link} target="_blank" rel="noreferrer" data-cursor="open" aria-label={`Open ${p.name}`} className="rounded-md p-1.5 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/5 dark:hover:text-white">
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" title={p.description}>{p.description}</p>
        <StoreBadges stores={p.stores} appName={p.name} size="sm" className="relative mt-4" />
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.map((t) => (
            <span key={t} className="chip gap-1.5">
              <TechIcon name={t} size={11} />
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function Projects({ tech, onClearTech }: { tech: string | null; onClearTech: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState(false);

  // Picking a skill shows every matching project, regardless of tab.
  useEffect(() => {
    if (tech) {
      setFilter("all");
      setExpanded(true);
    }
  }, [tech]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: profile.projects.length };
    for (const p of profile.projects) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, []);

  const visible = useMemo(() => {
    const list = tech
      ? profile.projects.filter((p) => projectUsesTech(p, tech))
      : filter === "all"
        ? profile.projects
        : profile.projects.filter((p) => p.category === filter);
    // featured first, otherwise keep the order from profile.ts
    return [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [filter, tech]);

  const collapsed = filter === "all" && !expanded && visible.length > ALL_PREVIEW;
  const shown = collapsed ? visible.slice(0, ALL_PREVIEW) : visible;

  const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...projectCategories.filter((c) => counts[c.id])];

  return (
    <Section id="projects" index="04" title="Things I've built">
      {tech && (
        <div className="mb-4 flex animate-fade-up flex-wrap items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/5 px-4 py-3 text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">
            <span className="font-semibold text-zinc-900 dark:text-white">{visible.length}</span> project{visible.length === 1 ? "" : "s"} using{" "}
            <span className="font-mono text-violet-600 dark:text-violet-300">{tech}</span>
          </span>
          <button onClick={onClearTech} className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/5 dark:hover:text-white">
            <X size={13} /> clear
          </button>
        </div>
      )}
      <Reveal className={tech ? "hidden" : undefined}>
        <div role="tablist" aria-label="Filter projects" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.id)}
                className={clsx(
                  "relative flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                  active
                    ? "text-white"
                    : "border border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white",
                )}
              >
                {active && <span className="ai-gradient absolute inset-0 rounded-full" />}
                <span className="relative">{t.label}</span>
                <span className={clsx("relative font-mono text-[0.625rem]", active ? "text-white/80" : "text-zinc-400")}>{counts[t.id]}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* key on filter so cards re-animate when the tab changes */}
      <div key={filter + (tech ?? "")} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-4">
        {shown.map((p, i) => (
          <ProjectCard key={p.name} p={p} index={i} />
        ))}
      </div>

      {collapsed && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm text-zinc-600 transition hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:text-zinc-300 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
          >
            Show all {visible.length} projects <ChevronDown size={15} />
          </button>
        </div>
      )}
    </Section>
  );
}
