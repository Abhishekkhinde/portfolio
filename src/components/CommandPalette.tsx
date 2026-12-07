import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, Copy, CornerDownLeft, FileText, Github, Hash, Linkedin, Moon, PenLine, Sparkles } from "lucide-react";
import clsx from "clsx";
import { profile } from "../data/profile";
import { navItems } from "./Navbar";
import { scrollToId } from "../lib/scroll";

type Command = { id: string; label: string; group: string; icon: ReactNode; run: () => void; hint?: string };

type Props = { open: boolean; onClose: () => void; onToggleTheme: () => void; onAsk: (q: string) => void };

export function CommandPalette({ open, onClose, onToggleTheme, onAsk }: Props) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<Command[]>(() => {
    const go = (id: string) => () => scrollToId(id);
    const openUrl = (url: string) => () => window.open(url, "_blank", "noreferrer");
    const list: Command[] = [
      ...navItems.map((n) => ({ id: `nav-${n.id}`, label: `Go to ${n.label}`, group: "Navigate", icon: <Hash size={15} />, run: go(n.id) })),
      { id: "theme", label: "Toggle theme", group: "Actions", icon: <Moon size={15} />, run: onToggleTheme },
      { id: "email", label: "Copy email", group: "Actions", icon: <Copy size={15} />, run: () => navigator.clipboard?.writeText(profile.email), hint: profile.email },
      { id: "gh", label: "Open GitHub", group: "Links", icon: <Github size={15} />, run: openUrl(profile.links.github) },
      { id: "li", label: "Open LinkedIn", group: "Links", icon: <Linkedin size={15} />, run: openUrl(profile.links.linkedin) },
      { id: "blog", label: "Read my blog (Medium)", group: "Links", icon: <PenLine size={15} />, run: openUrl(profile.links.blog) },
    ];
    if (profile.resumeUrl) list.push({ id: "cv", label: "Open resume", group: "Links", icon: <FileText size={15} />, run: openUrl(profile.resumeUrl) });
    return list;
  }, [onToggleTheme]);

  const results = useMemo<Command[]>(() => {
    const q = query.trim().toLowerCase();
    const matched = q ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)) : commands;
    if (!q) return matched;
    // Anything typed can also be sent to the assistant
    return [
      ...matched,
      { id: "ask", label: `Ask AI: "${query.trim()}"`, group: "Assistant", icon: <Sparkles size={15} />, run: () => onAsk(query.trim()) },
    ];
  }, [query, commands, onAsk]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setCursor(0), [query]);

  if (!open) return null;

  const runAt = (i: number) => {
    const cmd = results[i];
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (c + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => (c - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(cursor);
    }
  };

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[15vh]">
      <div onClick={onClose} className="absolute inset-0 animate-[fade-up_.15s_ease-out] bg-black/40 backdrop-blur-sm" />
      <div role="dialog" aria-label="Command palette" className="relative w-full max-w-lg animate-fade-up overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0f0f12]">
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 dark:border-white/10">
          <span className="font-mono text-sm text-violet-500">❯</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a command or ask a question…"
            aria-label="Command"
            className="w-full bg-transparent py-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-white"
            style={{ boxShadow: "none" }}
          />
          <span className="kbd">esc</span>
        </div>
        <ul data-lenis-prevent className="max-h-80 overflow-y-auto p-2" role="listbox">
          {results.map((cmd, i) => {
            const header = cmd.group !== lastGroup ? cmd.group : null;
            lastGroup = cmd.group;
            return (
              <li key={cmd.id}>
                {header && <p className="px-3 pb-1 pt-3 font-mono text-[0.625rem] uppercase tracking-wider text-zinc-400">{header}</p>}
                <button
                  role="option"
                  aria-selected={i === cursor}
                  onMouseMove={() => setCursor(i)}
                  onClick={() => runAt(i)}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm",
                    i === cursor ? "bg-zinc-100 text-zinc-900 dark:bg-white/[0.06] dark:text-white" : "text-zinc-600 dark:text-zinc-400",
                    cmd.id === "ask" && "text-violet-600 dark:text-violet-300",
                  )}
                >
                  <span className="opacity-70">{cmd.icon}</span>
                  <span className="flex-1 truncate">{cmd.label}</span>
                  {cmd.hint && <span className="hidden truncate font-mono text-[0.6875rem] text-zinc-400 sm:block">{cmd.hint}</span>}
                  {i === cursor && (cmd.id === "ask" ? <ArrowRight size={14} /> : <CornerDownLeft size={14} className="opacity-50" />)}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
