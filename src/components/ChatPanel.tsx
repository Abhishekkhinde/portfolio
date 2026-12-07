import { useEffect, useRef } from "react";
import { Bot, RotateCcw, X } from "lucide-react";
import clsx from "clsx";
import { profile } from "../data/profile";
import { suggestions } from "../lib/assistant";
import type { Message } from "../hooks/useChat";
import { Linkify } from "./Linkify";
import { PromptInput } from "./PromptInput";

type Props = {
  open: boolean;
  onClose: () => void;
  messages: Message[];
  busy: boolean;
  onAsk: (q: string) => void;
  onReset: () => void;
};

export function ChatPanel({ open, onClose, messages, busy, onAsk, onReset }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  return (
    <div className={clsx("fixed inset-0 z-50", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={clsx("absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")}
      />
      <aside
        role="dialog"
        aria-label="Ask AI"
        className={clsx(
          "absolute bottom-0 right-0 flex h-[85vh] w-full flex-col border-zinc-200 bg-white shadow-2xl transition-transform duration-300 ease-out sm:top-0 sm:h-full sm:max-w-md sm:border-l dark:border-white/10 dark:bg-[#0c0c0f]",
          "rounded-t-2xl sm:rounded-none",
          open ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-full sm:translate-y-0",
        )}
      >
        <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="ai-gradient grid h-8 w-8 place-items-center rounded-lg text-white">
              <Bot size={16} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-white">Ask about {profile.firstName}</p>
              <p className="flex items-center gap-1.5 font-mono text-[0.6875rem] text-zinc-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> runs offline · answers from this site
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button onClick={onReset} aria-label="New chat" className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/5 dark:hover:text-white">
                <RotateCcw size={15} />
              </button>
            )}
            <button onClick={onClose} aria-label="Close" className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/5 dark:hover:text-white">
              <X size={16} />
            </button>
          </div>
        </header>

        <div ref={listRef} data-lenis-prevent className="flex-1 space-y-5 overflow-y-auto px-5 py-6" aria-live="polite">
          {messages.length === 0 && (
            <div className="animate-fade-up">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Hi! I can answer questions about {profile.firstName}'s work. Try one of these:
              </p>
              <div className="mt-4 flex flex-col items-start gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => onAsk(s)}
                    className="rounded-full border border-zinc-200 px-3 py-1.5 text-left text-xs text-zinc-600 transition hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:text-zinc-300 dark:hover:border-violet-500/60 dark:hover:text-violet-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex animate-fade-up justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-zinc-900 px-4 py-2.5 text-sm text-white dark:bg-white/10">{m.text}</p>
              </div>
            ) : (
              <div key={m.id} className="flex animate-fade-up gap-3">
                <div className="ai-gradient mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-white">
                  <Bot size={13} />
                </div>
                {m.text === "" ? (
                  <span className="flex items-center gap-1 pt-2" aria-label="Thinking">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-500" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <Linkify text={m.text} />
                    {!m.done && <span className="ml-0.5 inline-block h-4 w-[6px] translate-y-[3px] animate-blink bg-violet-500" />}
                  </p>
                )}
              </div>
            ),
          )}
        </div>

        <div className="border-t border-zinc-200 p-4 dark:border-white/10">
          <PromptInput ref={inputRef} onSubmit={onAsk} disabled={busy} placeholder="Ask anything about my work…" />
        </div>
      </aside>
    </div>
  );
}
