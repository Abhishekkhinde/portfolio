import { useState, type MouseEvent } from "react";
import { Check, Copy, Github, Linkedin, Mail, PenLine, Sparkles } from "lucide-react";
import { profile } from "../../data/profile";
import { Magnetic } from "../Magnetic";
import { burst } from "../../lib/burst";
import { Reveal } from "../Reveal";
import { Section } from "../Section";

export function Contact({ onOpenChat }: { onOpenChat: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      burst(r.left + r.width / 2, r.top + r.height / 2);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <Section id="contact" index="08" title="Let's build something">
      <Reveal>
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" aria-hidden />
          <p className="relative max-w-xl text-[0.9375rem] leading-relaxed text-zinc-600 dark:text-zinc-400">
            Have a role, a project, or just want to talk about Flutter, architecture, or AI tooling? My inbox is open. I usually reply within a day or two.
          </p>
          <div className="relative mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
              <Mail size={16} /> Say hello
            </a>
            </Magnetic>
            <button onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-3 font-mono text-xs text-zinc-600 transition hover:border-zinc-300 dark:border-white/10 dark:text-zinc-300 dark:hover:border-white/20">
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? "copied!" : profile.email}
            </button>
            <button onClick={onOpenChat} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-violet-600 transition hover:bg-violet-500/10 dark:text-violet-400">
              <Sparkles size={15} /> or ask my AI
            </button>
          </div>
          <div className="relative mt-10 flex gap-4 text-zinc-500">
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:text-zinc-900 dark:hover:text-white"><Github size={16} /> GitHub</a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:text-zinc-900 dark:hover:text-white"><Linkedin size={16} /> LinkedIn</a>
            <a href={profile.links.blog} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:text-zinc-900 dark:hover:text-white"><PenLine size={16} /> Blog</a>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
