import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { ScrambleText } from "./ScrambleText";

export function Section({ id, index, title, children }: { id: string; index: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-[120rem] px-5 sm:px-8 lg:px-12 xl:px-16 py-20 sm:py-24">
      <Reveal>
        <p className="font-mono text-xs text-violet-600 dark:text-violet-400">
          <span className="text-zinc-400 dark:text-zinc-600">// {index}</span> {id}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
          <ScrambleText text={title} />
        </h2>
      </Reveal>
      <div className="mt-10">{children}</div>
    </section>
  );
}
