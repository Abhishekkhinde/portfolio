import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { profile, projectCategories } from "../data/profile";
import activity from "../data/activity.json";
import { answer } from "../lib/assistant";
import { Linkify } from "./Linkify";
import { scrollToId } from "../lib/scroll";
import { whenAppReady } from "../hooks/useAppReady";
import { burst } from "../lib/burst";

/**
 * A small fake shell. Known commands print portfolio data; anything that reads
 * like a question is streamed back from the offline assistant.
 * The terminal is always dark, in both site themes, like a real one.
 */

type Line = { id: number; kind: "cmd" | "out" | "ai"; text?: string; node?: ReactNode; done?: boolean };
type Ctx = { onToggleTheme: () => void; onOpenChat: () => void; history: string[] };
type Result = ReactNode | "clear" | "ai" | null;

const SECTIONS = ["about", "apps", "experience", "projects", "build", "activity", "skills", "contact"];
const COMPLETIONS = [
  "help", "whoami", "about", "now", "git log", "ls", "ls projects", "skills", "stats", "neofetch", "contact",
  "open github", "open linkedin", "open blog", "open email", "theme", "clear", "history", "chat", "sudo hire-me",
  "cat about.md", "cat now.txt", ...SECTIONS.map((s) => `cd ${s}`),
];
const HELP: [string, string][] = [
  ["whoami", "who is this?"],
  ["now", "what I'm doing right now"],
  ["git log", "career history"],
  ["ls projects", "things I've built"],
  ["skills", "tech stack"],
  ["stats", "commit activity"],
  ["neofetch", "system info, but it's me"],
  ["contact", "ways to reach me"],
  ["open <github|linkedin|blog|email>", "open a link"],
  ["cd <section>", "jump to a section"],
  ["theme", "toggle light / dark"],
  ["clear", "clear the screen"],
];

const Dim = ({ children }: { children: ReactNode }) => <span className="text-zinc-500">{children}</span>;
const Acc = ({ children }: { children: ReactNode }) => <span className="text-violet-400">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <span className="text-emerald-400">{children}</span>;
const Yel = ({ children }: { children: ReactNode }) => <span className="text-amber-300">{children}</span>;

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const shortHash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
const blocks = (values: number[]) => {
  const max = Math.max(...values);
  return values.map((v) => "▁▂▃▄▅▆▇█"[Math.round((v / max) * 7)]).join("");
};
const LINKS: Record<string, string> = {
  github: profile.links.github,
  linkedin: profile.links.linkedin,
  blog: profile.links.blog,
  medium: profile.links.blog,
  email: `mailto:${profile.email}`,
};

function run(raw: string, ctx: Ctx): Result {
  const cmd = raw.trim();
  const lower = cmd.toLowerCase().replace(/\s+/g, " ");
  const [head, ...rest] = lower.split(" ");
  const arg = rest.join(" ");

  switch (lower) {
    case "help":
    case "?":
      return (
        <>
          {HELP.map(([c, d]) => (
            <div key={c} className="grid grid-cols-[minmax(0,15rem)_1fr] gap-3">
              <Acc>{c}</Acc>
              <Dim>{d}</Dim>
            </div>
          ))}
          <div className="mt-2">
            <Dim>…or just ask a question in plain English, e.g. </Dim>
            <Yel>does he know websockets?</Yel>
          </div>
        </>
      );
    case "about":
    case "cat about.md":
      return profile.about.slice(0, 2).join("\n\n");
    case "now":
    case "cat now.txt":
      return profile.now.map((n) => (
        <div key={n}>
          <Acc>→</Acc> {n}
        </div>
      ));
    case "git log":
    case "git log --oneline":
    case "experience":
      return profile.experience.map((e, i) => (
        <div key={e.company + e.role}>
          <Yel>{shortHash(e.company + e.role)}</Yel>{" "}
          {i === 0 && <span className="text-sky-300">(HEAD -&gt; {e.company.toLowerCase()}) </span>}
          {e.role} <Dim>@ {e.company} · {e.period}</Dim>
        </div>
      ));
    case "ls":
      return <span><Acc>about.md</Acc>  <Acc>now.txt</Acc>  <span className="text-sky-300">projects/</span>  <span className="text-sky-300">experience/</span>  <Acc>skills.json</Acc>  <Acc>contact.txt</Acc></span>;
    case "ls projects":
    case "ls projects/":
    case "projects":
      return (
        <>
          {projectCategories.map((c) => {
            const names = profile.projects.filter((p) => p.category === c.id).map((p) => p.name);
            return names.length ? (
              <div key={c.id} className="grid grid-cols-[7rem_1fr] gap-2">
                <span className="text-sky-300">{c.label.toLowerCase()}/</span>
                <span>{names.join("  ")}</span>
              </div>
            ) : null;
          })}
          <div className="mt-1"><Dim>{profile.projects.length} items · try </Dim><Acc>cd projects</Acc></div>
        </>
      );
    case "skills":
    case "stack":
    case "cat skills.json":
      return profile.skills.map((g) => (
        <div key={g.label} className="grid grid-cols-[9.5rem_1fr] gap-2">
          <Acc>{g.label}</Acc>
          <span>{g.items.join(" · ")}</span>
        </div>
      ));
    case "stats":
      return (
        <>
          <div><Dim>commits      </Dim><span className="text-white">{activity.total.toLocaleString("en-US")}</span> <Dim>since {activity.firstCommit.slice(0, 7)}</Dim></div>
          <div><Dim>active days  </Dim>{activity.activeDays}</div>
          <div><Dim>best streak  </Dim>{activity.longestStreak} days</div>
          <div><Dim>busiest day  </Dim>{activity.busiestDay.count} commits <Dim>({activity.busiestDay.date})</Dim></div>
          <div><Dim>mon → sun    </Dim><Acc>{blocks(activity.byWeekday.map((d) => d.count))}</Acc></div>
          <div className="mt-1"><Dim>full graph: </Dim><Acc>cd activity</Acc></div>
        </>
      );
    case "contact":
    case "cat contact.txt":
      return <Linkify text={`email     ${profile.email}\ngithub    ${profile.links.github}\nlinkedin  ${profile.links.linkedin}\nblog      ${profile.links.blog}`} />;
    case "neofetch":
      return <Neofetch />;
    case "theme":
      ctx.onToggleTheme();
      return <Dim>theme toggled</Dim>;
    case "clear":
    case "cls":
      return "clear";
    case "history":
      return ctx.history.map((h, i) => (
        <div key={i}><Dim>{String(i + 1).padStart(3)}  </Dim>{h}</div>
      ));
    case "chat":
      ctx.onOpenChat();
      return <Dim>opening chat…</Dim>;
    case "pwd":
      return "/home/abhishek/portfolio";
    case "date":
      return new Date().toString();
    case "exit":
    case "logout":
      return <Dim>there is no escape. type <Acc>help</Acc> instead.</Dim>;
    case "sudo hire-me":
    case "sudo hire me":
      const box = document.querySelector('input[aria-label^="Terminal"]')?.getBoundingClientRect();
      if (box) burst(box.left + 120, box.top);
      setTimeout(() => (window.location.href = `mailto:${profile.email}?subject=Let's%20work%20together`), 1400);
      return (
        <>
          <div><Dim>[sudo] password for recruiter:</Dim> ********</div>
          <div><Ok>✔ access granted.</Ok> opening your mail client…</div>
        </>
      );
  }

  if (head === "cd") {
    const target = arg.replace(/^[#/~]+/, "") === "build" ? "architecture" : arg.replace(/^[#/~]+/, "");
    if (!target || target === "~") return <Dim>already home</Dim>;
    const el = document.getElementById(target);
    if (!el) return <span>cd: no such section: {arg}. <Dim>try one of: {SECTIONS.join(", ")}</Dim></span>;
    scrollToId(target);
    return <Dim>→ #{arg}</Dim>;
  }
  if (head === "open") {
    const url = LINKS[arg];
    if (!url) return <span>open: unknown target. <Dim>try github, linkedin, blog or email</Dim></span>;
    if (url.startsWith("mailto:")) window.location.href = url;
    else window.open(url, "_blank", "noreferrer");
    return <Dim>opening {arg}…</Dim>;
  }
  if (head === "echo") return cmd.slice(5);
  if (head === "sudo") return <span>{profile.handle} is not in the sudoers file. <Dim>This incident will be reported.</Dim></span>;
  if (head === "rm") return <span>rm: permission denied <Dim>(nice try)</Dim></span>;
  if (["vim", "vi", "nano", "emacs"].includes(head)) return <Dim>you'd never get out. try help instead.</Dim>;
  if (head === "cat") return <span>cat: {arg}: No such file <Dim>(try about.md, now.txt, skills.json, contact.txt)</Dim></span>;
  if (head === "ask" || head === "ai") return arg ? "ai" : <Dim>usage: ask &lt;question&gt;</Dim>;

  // Multi-word input reads like a question → hand it to the assistant
  if (lower.includes(" ") || lower.endsWith("?")) return "ai";
  return (
    <span>
      command not found: {cmd}. <Dim>type </Dim><Acc>help</Acc><Dim>, or ask a question in plain English.</Dim>
    </span>
  );
}

function Neofetch() {
  const logo = ["    _    _  __", "   / \\  | |/ /", "  / _ \\ | ' / ", " / ___ \\| . \\ ", "/_/   \\_\\_|\\_\\", "", "  flutter · dart"];
  const info: [string, string][] = [
    ["OS", "Flutter · Dart"],
    ["Host", "Azodha · Mobile Team Lead"],
    ["Uptime", "building since Dec 2023"],
    ["Packages", "12 apps & packages"],
    ["Commits", activity.total.toLocaleString("en-US")],
    ["State", "BLoC · Cubit · Provider"],
    ["Realtime", "Socket.IO · 100ms"],
    ["CI/CD", "Codemagic · Shorebird"],
    ["Shell", "zsh + Claude Code"],
  ];
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <pre className="ai-text font-mono leading-5">{logo.join("\n")}</pre>
      <div className="leading-5">
        <div><Acc>abhishek</Acc>@<Acc>azodha</Acc></div>
        <div><Dim>─────────────────</Dim></div>
        {info.map(([k, v]) => (
          <div key={k}><Acc>{k}</Acc><Dim>: </Dim>{v}</div>
        ))}
        <div className="mt-2 flex gap-1">
          {["bg-violet-500", "bg-fuchsia-500", "bg-sky-400", "bg-emerald-400", "bg-amber-300", "bg-zinc-500"].map((c) => (
            <span key={c} className={`h-3 w-5 ${c}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

type Props = { onToggleTheme: () => void; onOpenChat: () => void };

export function Terminal({ onToggleTheme, onOpenChat }: Props) {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const history = useRef<string[]>([]);
  const histIdx = useRef(-1);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);
  const booting = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const ctx = useRef<Ctx>({ onToggleTheme, onOpenChat, history: history.current });
  ctx.current = { onToggleTheme, onOpenChat, history: history.current };

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const push = useCallback((l: Omit<Line, "id">) => {
    const id = nextId.current++;
    setLines((ls) => [...ls, { ...l, id }]);
    return id;
  }, []);

  useEffect(() => {
    const b = bodyRef.current;
    if (b) b.scrollTop = b.scrollHeight;
  }, [lines]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const streamAI = (q: string) => {
    setBusy(true);
    const full = answer(q);
    const id = push({ kind: "ai", text: "", done: false });
    const tokens = full.match(/\S+\s*|\s+/g) ?? [full];
    let i = 0;
    const step = () => {
      i = reduceMotion() ? tokens.length : Math.min(tokens.length, i + 1 + Math.floor(Math.random() * 2));
      const done = i >= tokens.length;
      setLines((ls) => ls.map((l) => (l.id === id ? { ...l, text: tokens.slice(0, i).join(""), done } : l)));
      if (done) setBusy(false);
      else later(step, 25 + Math.random() * 35);
    };
    later(step, reduceMotion() ? 0 : 500);
  };

  const execute = (raw: string) => {
    const cmd = raw.trim();
    push({ kind: "cmd", text: cmd });
    if (!cmd) return;
    history.current.push(cmd);
    histIdx.current = -1;
    const result = run(cmd, ctx.current);
    if (result === "clear") setLines([]);
    else if (result === "ai") streamAI(cmd.replace(/^(ask|ai)\s+/i, ""));
    else if (result !== null) push({ kind: "out", node: result });
  };

  // Boot sequence: types a couple of commands once the terminal is on screen.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const boot = () => {
      const script = ["whoami", "cat now.txt"];
      const hint = () =>
        push({
          kind: "out",
          node: <Dim>type <Acc>help</Acc> to look around, or ask anything in plain English ↓</Dim>,
        });
      if (reduceMotion()) {
        script.forEach(execute);
        hint();
        return;
      }
      booting.current = true;
      let t = 400;
      for (const cmd of script) {
        for (let i = 1; i <= cmd.length; i++) {
          const part = cmd.slice(0, i);
          later(() => booting.current && setInput(part), t);
          t += 45 + Math.random() * 50;
        }
        later(() => {
          if (!booting.current) return;
          setInput("");
          execute(cmd);
        }, t + 220);
        t += 750;
      }
      later(() => {
        if (!booting.current) return;
        booting.current = false;
        hint();
      }, t);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          whenAppReady(boot);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (booting.current) {
      // Visitor took over: stop the demo typing.
      booting.current = false;
      setInput("");
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (busy) return;
      execute(input);
      setInput("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const h = history.current;
      if (!h.length) return;
      let i = histIdx.current === -1 ? h.length : histIdx.current;
      i = e.key === "ArrowUp" ? Math.max(0, i - 1) : i + 1;
      if (i >= h.length) {
        histIdx.current = -1;
        setInput("");
      } else {
        histIdx.current = i;
        setInput(h[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const q = input.toLowerCase();
      if (!q) return;
      const matches = COMPLETIONS.filter((c) => c.startsWith(q));
      if (matches.length === 1) setInput(matches[0]);
      else if (matches.length > 1) {
        push({ kind: "cmd", text: input });
        push({ kind: "out", node: <Dim>{matches.join("   ")}</Dim> });
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const quick = ["help", "neofetch", "git log", "ls projects", "stats", "what's his tech stack?"];

  return (
    <div>
      <div
        onClick={() => inputRef.current?.focus({ preventScroll: true })}
        data-cursor="type"
        className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f] font-mono text-[0.7812rem] text-zinc-300 shadow-2xl shadow-violet-950/30 ring-1 ring-black/5"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          <span className="flex-1 text-center text-[0.6875rem] text-zinc-500">{profile.handle}@portfolio: ~</span>
          <span className="text-[0.625rem] text-zinc-600">zsh</span>
        </div>
        <div ref={bodyRef} data-lenis-prevent className="h-[330px] overflow-y-auto px-4 py-3 leading-6 sm:h-[370px]" aria-live="polite">
          {lines.map((l) =>
            l.kind === "cmd" ? (
              <div key={l.id} className="break-words">
                <PromptPrefix /> <span className="text-white">{l.text}</span>
              </div>
            ) : l.kind === "ai" ? (
              <div key={l.id} className="mb-1 whitespace-pre-wrap break-words">
                <span className="ai-text">✦ ai </span>
                {l.text ? <Linkify text={l.text} /> : <Dim>thinking…</Dim>}
                {!l.done && l.text && <span className="ml-0.5 inline-block h-3.5 w-[7px] translate-y-[2px] animate-blink bg-violet-400" />}
              </div>
            ) : (
              <div key={l.id} className="mb-1 whitespace-pre-wrap break-words">{l.node}</div>
            ),
          )}
          <div className="flex items-center">
            <PromptPrefix />
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => {
                booting.current = false;
                setInput(e.target.value);
              }}
              onKeyDown={onKeyDown}
              aria-label="Terminal input. Type help for commands."
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              className="ml-2 min-w-0 flex-1 bg-transparent text-[1rem] text-white caret-violet-400 outline-none sm:text-[0.7812rem]"
              style={{ boxShadow: "none" }}
            />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((q) => (
          <button
            key={q}
            onClick={() => {
              booting.current = false;
              setInput("");
              if (!busy) execute(q);
            }}
            className="rounded-md border border-zinc-200 px-2 py-1 font-mono text-[0.6875rem] text-zinc-500 transition hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:text-zinc-400 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
          >
            {q.includes(" ") && q.endsWith("?") ? `ask: ${q}` : `$ ${q}`}
          </button>
        ))}
      </div>
    </div>
  );
}

function PromptPrefix() {
  return (
    <span className="shrink-0 select-none">
      <Ok>{profile.handle}</Ok>
      <Dim>@</Dim>
      <span className="text-sky-300">portfolio</span> <Acc>~</Acc>
      <Dim> $</Dim>
    </span>
  );
}
