import { profile } from "../data/profile";
import { TechIcon } from "./TechIcon";

const ROW_A = ["Flutter", "Dart", "BLoC", "Clean Architecture", "Socket.IO", "WebSockets", "100ms", "LiveKit", "Firebase", "Hive", "Google Maps", "Provider"];
const ROW_B = ["Codemagic", "Shorebird", "CI/CD", "Datadog", "REST", "Auth0", "Keycloak", "Claude Code", "AI / LLMs", "React", "JavaScript", "TypeScript", "Tailwind", "Git"];

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="flex overflow-hidden">
      <div className={`flex shrink-0 gap-3 pr-3 ${reverse ? "animate-marquee-reverse" : "animate-marquee"} group-hover:[animation-play-state:paused]`}>
        {doubled.map((t, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-zinc-200 bg-white/60 py-2 pl-2.5 pr-4 text-sm text-zinc-700 backdrop-blur dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-100 text-violet-500 dark:bg-white/[0.06] dark:text-violet-300">
              <TechIcon name={t} size={15} />
            </span>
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
