import { Fragment } from "react";

const pattern = /(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+)/g;

/** Turns URLs and email addresses inside plain text into links. */
export function Linkify({ text }: { text: string }) {
  return (
    <>
      {text.split(pattern).map((part, i) => {
        if (!part.match(pattern)) return <Fragment key={i}>{part}</Fragment>;
        const href = part.includes("@") && !part.startsWith("http") ? `mailto:${part}` : part;
        return (
          <a key={i} href={href} target="_blank" rel="noreferrer" className="text-violet-600 underline decoration-violet-500/30 underline-offset-2 hover:decoration-violet-500 dark:text-violet-400">
            {part}
          </a>
        );
      })}
    </>
  );
}
