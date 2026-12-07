import { useCallback, useEffect, useRef, useState } from "react";
import { answer } from "../lib/assistant";

export type Message = { id: number; role: "user" | "assistant"; text: string; done: boolean };

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Chat state with a "thinking" pause and token-by-token streaming of the reply. */
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  const nextId = useRef(0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = useCallback(
    (question: string) => {
      const q = question.trim();
      if (!q || busy) return;
      setBusy(true);
      const full = answer(q);
      const userId = nextId.current++;
      const botId = nextId.current++;
      setMessages((m) => [
        ...m,
        { id: userId, role: "user", text: q, done: true },
        { id: botId, role: "assistant", text: "", done: false },
      ]);

      const tokens = full.match(/\S+\s*|\s+/g) ?? [full];
      const finish = () => {
        setMessages((m) => m.map((x) => (x.id === botId ? { ...x, text: full, done: true } : x)));
        setBusy(false);
      };
      if (reduceMotion()) {
        timers.current.push(window.setTimeout(finish, 200));
        return;
      }

      let i = 0;
      const step = () => {
        i = Math.min(tokens.length, i + 1 + Math.floor(Math.random() * 2));
        const text = tokens.slice(0, i).join("");
        setMessages((m) => m.map((x) => (x.id === botId ? { ...x, text } : x)));
        if (i < tokens.length) timers.current.push(window.setTimeout(step, 25 + Math.random() * 45));
        else finish();
      };
      // simulated "thinking" before the first token
      timers.current.push(window.setTimeout(step, 550 + Math.random() * 350));
    },
    [busy],
  );

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMessages([]);
    setBusy(false);
  }, []);

  return { messages, busy, ask, reset };
}
