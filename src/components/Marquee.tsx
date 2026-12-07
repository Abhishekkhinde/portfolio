import { profile } from "../data/profile";

const ROW_A = ["Flutter", "Dart", "BLoC", "Clean Architecture", "Socket.IO", "WebSockets", "100ms", "Twilio", "Firebase", "Hive", "Google Maps", "Provider"];
const ROW_B = ["Codemagic", "Shorebird", "CI/CD", "Datadog", "REST", "Stytch", "Claude Code", "AI / LLMs", "React", "TypeScript", "Tailwind", "Git"];

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="flex overflow-hidden">
      <div className={`flex shrink-0 gap-3 pr-3 ${reverse ? "animate-marquee-reverse" : "animate-marquee"} group-hover:[animation-play-state:paused]`}>
        {doubled.map((t, i) => (
          <span
            key={i}
            className="whitespace-nowrap rounded-full border border-zinc-200 bg-white/60 px-4 py-1.5 font-mono text-xs text-zinc-600 backdrop-blur dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400"
          >
            <span className="mr-2 text-violet-500">◆</span>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Two rows of the stack drifting in opposite directions. Pauses on hover. */
export function Marquee() {
  return (
    <div
      className="group relative space-y-3 py-6"
      aria-label={`Tech I work with: ${profile.skills.flatMap((g) => g.items).slice(0, 12).join(", ")}`}
      style={{
        maskImage: "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
      }}
    >
      <div aria-hidden className="space-y-3">
        <Row items={ROW_A} />
        <Row items={ROW_B} reverse />
      </div>
    </div>
  );
}
