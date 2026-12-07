import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Github, Linkedin, Mail, PenLine, Sparkles } from "lucide-react";
import { profile } from "../../data/profile";
import { useTypewriter } from "../../hooks/useTypewriter";
import { Magnetic } from "../Magnetic";
import { SplitHeadline } from "../SplitHeadline";
import { Terminal } from "../Terminal";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

type Props = { onOpenChat: () => void; onToggleTheme: () => void };

export function Hero({ onOpenChat, onToggleTheme }: Props) {
  const role = useTypewriter(profile.roles);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  // Scroll-linked exit: copy drifts up and fades, terminal lags behind (parallax).
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const termY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);

  const socials = [
    { href: profile.links.github, label: "GitHub", icon: Github },
    { href: profile.links.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: profile.links.blog, label: "Blog on Medium", icon: PenLine },
    { href: `mailto:${profile.email}`, label: "Email", icon: Mail },
  ];

  return (
    <section ref={ref} id="top" className="mx-auto grid min-h-[min(100vh,960px)] w-full max-w-[120rem] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 sm:px-8 lg:px-12 xl:px-16 pb-16 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
      <motion.div style={{ y: copyY, opacity: fade }}>
        <h1 className="mt-7 text-4xl font-semibold tracking-tight text-zinc-900 [animation-delay:80ms] sm:text-5xl xl:text-6xl dark:text-white">
          <SplitHeadline text={`Hi, I'm ${profile.firstName}.`} />
        </h1>
        <p className="mt-3 h-9 animate-fade-up font-mono text-2xl font-medium [animation-delay:120ms] sm:h-10 sm:text-3xl">
          <span className="text-zinc-400 dark:text-zinc-600">&gt; </span>
          <span className="ai-text">{role}</span>
          <span className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.12em] animate-blink bg-violet-500" />
        </p>

        <p className="mt-6 max-w-xl animate-fade-up xl:max-w-2xl text-base leading-relaxed text-zinc-600 [animation-delay:160ms] dark:text-zinc-400">
          {profile.intro}
        </p>

        <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:220ms]">
          <Magnetic>
            <a href="#projects" className="group inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
              See what I've built
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </a>
          </Magnetic>
          <Magnetic>
            <button onClick={onOpenChat} className="group relative inline-flex items-center gap-2 rounded-xl p-px text-sm font-medium">
              <span className="ai-gradient absolute inset-0 animate-shimmer rounded-xl bg-[length:200%_auto]" />
              <span className="relative inline-flex items-center gap-2 rounded-[11px] bg-white px-4 py-[11px] text-zinc-900 dark:bg-[#09090b] dark:text-white">
                <Sparkles size={15} className="text-violet-500" /> Ask my AI
                <span className="kbd">{isMac ? "⌘" : "Ctrl"} K</span>
              </span>
            </button>
          </Magnetic>
        </div>

        <div className="mt-10 flex animate-fade-up items-center gap-5 text-zinc-500 [animation-delay:280ms] dark:text-zinc-400">
          {socials.map(({ href, label, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noreferrer"
              aria-label={label}
              className="transition hover:-translate-y-0.5 hover:text-zinc-900 dark:hover:text-white"
            >
              <Icon size={18} />
            </a>
          ))}
        </div>
      </motion.div>

      <motion.div style={{ y: termY, opacity: fade }} className="animate-fade-up [animation-delay:200ms]">
        <Terminal onToggleTheme={onToggleTheme} onOpenChat={onOpenChat} />
      </motion.div>
    </section>
  );
}
