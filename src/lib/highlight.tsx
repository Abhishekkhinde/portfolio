import type { ReactNode } from "react";

/** Tiny Dart-ish highlighter: comments, strings, keywords, types, numbers. Good enough for snippets. */
const TOKEN =
  /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(class|extends|implements|final|const|return|async|await|on|try|catch|switch|super|this|required|void|get|import|as|yield|override|static|late|if|else|new|true|false|null)\b|(@\w+)|\b([A-Z][A-Za-z0-9_]*)\b|\b(\d+)\b/gm;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = TOKEN.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const [text, comment, str, kw, anno, type, num] = m;
    const cls = comment
      ? "text-zinc-500 italic"
      : str
        ? "text-emerald-400"
        : kw
          ? "text-violet-400"
          : anno
            ? "text-amber-300"
            : type
              ? "text-sky-300"
              : num
                ? "text-amber-300"
                : "";
    out.push(<span key={i++} className={cls}>{text}</span>);
    last = m.index + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
