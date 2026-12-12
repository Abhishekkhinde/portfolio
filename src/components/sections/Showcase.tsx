import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Bell, Calendar, FileText, HeartPulse, MessageCircle, Phone as PhoneIcon, Receipt, Video, Wallet } from "lucide-react";
import clsx from "clsx";
import { Section } from "../Section";
import { scrollToElement } from "../../lib/scroll";
import { profile, type StoreLinks } from "../../data/profile";
import { StoreBadges } from "../StoreBadges";

/**
 * Scroll-driven showcase: a phone stays pinned while the text beside it
 * scrolls; each block swaps the phone to an animated mock of that app.
 * Mock screens are illustrative (made-up data), not production UI.
 */

type AppId = "clinician" | "patient" | "allara" | "chat";

const APPS: { id: AppId; name: string; kicker: string; body: string; points: string[]; accent: string; stores?: StoreLinks }[] = [
  {
    id: "clinician",
    name: "Clinician App",
    kicker: "for clinicians & field staff",
    body: "The app I lead: a clinician's whole day in one place. Appointments, tasks, patients, telehealth visits and AI-written visit notes.",
    points: ["30+ feature modules · Clean Architecture + BLoC", "100ms video visits with a LiveKit fallback", "AI Scribe summaries from visit transcripts"],
    accent: "from-violet-500 to-indigo-500",
    stores: profile.projects.find((p) => p.name === "Clinician App")?.stores,
  },
  {
    id: "patient",
    name: "Patient App",
    kicker: "for patients",
    body: "Benefits, a digital wallet, reimbursements and remote monitoring, in the patient's own language.",
    points: ["Benefits & digital wallet, reimbursements", "Lab appointments, health articles, RPM vitals", "Multi-language from day one"],
    accent: "from-sky-500 to-cyan-400",
  },
  {
    id: "allara",
    name: "Allara",
    kicker: "patient app for a client",
    body: "Scheduling, lab bookings, recipes and a blog, shipped with Codemagic CI/CD and patched over the air with Shorebird.",
    points: ["Lab scheduling & appointments", "Recipes, blog & chat", "Codemagic + Shorebird code push"],
    accent: "from-rose-400 to-orange-400",
    stores: profile.projects.find((p) => p.name === "Allara")?.stores,
  },
  {
    id: "chat",
    name: "Real-time Chat SDK",
    kicker: "shared package",
    body: "One chat package, plugged into every app. Socket.IO underneath, BLoC on top, and reconnection that survives bad hospital Wi-Fi.",
    points: ["WebSockets via Socket.IO", "Typing, delivery & live updates", "Auto-reconnect and room re-join"],
    accent: "from-emerald-400 to-teal-500",
  },
];

/* ───────────────────────────── phone ───────────────────────────── */

function Phone({ app, tilt }: { app: AppId; tilt?: ReturnType<typeof useSpring> }) {
  return (
    <motion.div
      style={tilt ? { rotateY: tilt, transformPerspective: 1200 } : undefined}
      className="relative mx-auto h-[600px] w-[292px] shrink-0 rounded-[48px] border-[10px] border-zinc-900 bg-zinc-900 shadow-[0_40px_120px_-20px_rgba(124,58,237,0.45)] ring-1 ring-white/10 dark:border-zinc-800"
    >
      {/* side buttons */}
      <span className="absolute -left-[13px] top-28 h-12 w-[3px] rounded-l bg-zinc-700" />
      <span className="absolute -right-[13px] top-36 h-20 w-[3px] rounded-r bg-zinc-700" />
      <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-[#f6f6fb] text-zinc-900">
        {/* status bar + island */}
        <div className="relative z-20 flex h-11 items-center justify-between px-7 pt-1 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="absolute left-1/2 top-2 h-[26px] w-[88px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => <span key={h} className="w-[3px] rounded-sm bg-zinc-900" style={{ height: h }} />)}
            </span>
            <span className="ml-1 h-[10px] w-[20px] rounded-[3px] border border-zinc-900 p-[1px]"><span className="block h-full w-3/4 rounded-[1px] bg-zinc-900" /></span>
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={app}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 top-11"
          >
            {app === "clinician" && <ClinicianScreen />}
            {app === "patient" && <PatientScreen />}
            {app === "allara" && <AllaraScreen />}
            {app === "chat" && <ChatScreen />}
          </motion.div>
        </AnimatePresence>
        {/* home indicator */}
        <span className="absolute bottom-2 left-1/2 z-20 h-[5px] w-28 -translate-x-1/2 rounded-full bg-zinc-900/80" />
      </div>
    </motion.div>
  );
}

const stagger = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.15 + i * 0.08, duration: 0.35 },
});

function ScreenHeader({ title, sub, right }: { title: string; sub: string; right?: ReactNode }) {
  return (
    <motion.div {...stagger(0)} className="flex items-start justify-between px-5 pt-2">
      <div>
        <p className="text-[11px] text-zinc-500">{sub}</p>
        <p className="text-lg font-semibold tracking-tight">{title}</p>
      </div>
      {right}
    </motion.div>
  );
}

function ClinicianScreen() {
  const appts = [
    { t: "09:30", n: "Maria G.", k: "Tele visit", c: "bg-violet-100 text-violet-700", icon: Video },
    { t: "11:00", n: "James T.", k: "Home visit · 4.2 km", c: "bg-sky-100 text-sky-700", icon: Calendar },
    { t: "13:15", n: "Aisha K.", k: "RPM review", c: "bg-emerald-100 text-emerald-700", icon: HeartPulse },
  ];
  return (
    <div className="relative h-full">
      <ScreenHeader
        sub="Thursday, Dec 3"
        title="Good morning, Dr. Lee"
        right={<span className="relative mt-1 grid h-8 w-8 place-items-center rounded-full bg-white shadow-sm"><Bell size={14} /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" /></span>}
      />
      <motion.div {...stagger(1)} className="mx-5 mt-4 grid grid-cols-3 gap-2 text-center">
        {[["6", "visits"], ["4", "tasks"], ["2", "alerts"]].map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-white py-2.5 shadow-sm">
            <p className="text-base font-semibold">{v}</p>
            <p className="text-[10px] text-zinc-500">{l}</p>
          </div>
        ))}
      </motion.div>
      <motion.p {...stagger(2)} className="mx-5 mt-5 text-xs font-semibold text-zinc-500">Today</motion.p>
      <div className="mx-5 mt-2 space-y-2">
        {appts.map((a, i) => (
          <motion.div key={a.n} {...stagger(3 + i)} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
            <span className={clsx("grid h-9 w-9 place-items-center rounded-xl", a.c)}><a.icon size={15} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium">{a.n}</p>
              <p className="text-[11px] text-zinc-500">{a.k}</p>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">{a.t}</span>
          </motion.div>
        ))}
      </div>
      <motion.button {...stagger(6)} className="mx-5 mt-4 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3 text-[13px] font-medium text-white">
        <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-white/70" /><span className="relative h-2 w-2 rounded-full bg-white" /></span>
        Join visit with Maria
      </motion.button>
      {/* AI scribe toast */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, type: "spring", stiffness: 260, damping: 22 }}
        className="absolute inset-x-4 bottom-8 flex items-center gap-3 rounded-2xl bg-zinc-900 p-3 text-white shadow-xl"
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400"><FileText size={14} /></span>
        <div className="text-[11px] leading-tight">
          <p className="font-medium">AI Scribe</p>
          <p className="text-zinc-400">Visit summary ready for review</p>
        </div>
      </motion.div>
    </div>
  );
}

function PatientScreen() {
  const [bal, setBal] = useState(0);
  useEffect(() => {
    let f = 0;
    const s = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - s) / 1100);
      setBal(Math.round(1250 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, []);
  const spark = "M0 30 L18 26 L36 28 L54 18 L72 22 L90 12 L108 16 L126 8 L144 14 L162 6 L180 10 L198 4";
  return (
    <div>
      <ScreenHeader sub="Hi Sam 👋" title="Your health" />
      <motion.div {...stagger(1)} className="mx-5 mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-400 p-4 text-white shadow-lg shadow-sky-500/30">
        <div className="flex items-center justify-between text-[11px] opacity-90"><span>Benefits wallet</span><Wallet size={14} /></div>
        <p className="mt-3 text-[26px] font-semibold tabular-nums">${bal.toLocaleString("en-US")}</p>
        <p className="text-[11px] opacity-90">available this year</p>
        <div className="mt-3 h-1.5 rounded-full bg-white/30"><motion.div initial={{ width: 0 }} animate={{ width: "62%" }} transition={{ delay: 0.4, duration: 1 }} className="h-full rounded-full bg-white" /></div>
      </motion.div>
      <div className="mx-5 mt-4 grid grid-cols-4 gap-2">
        {[[Calendar, "Labs"], [Receipt, "Claims"], [FileText, "Articles"], [HeartPulse, "Vitals"]].map(([Icon, l], i) => {
          const I = Icon as typeof Calendar;
          return (
            <motion.div key={l as string} {...stagger(2 + i)} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white py-3 shadow-sm">
              <I size={16} className="text-sky-600" />
              <span className="text-[10px] text-zinc-600">{l as string}</span>
            </motion.div>
          );
        })}
      </div>
      <motion.div {...stagger(6)} className="mx-5 mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div><p className="text-[11px] text-zinc-500">Heart rate · RPM</p><p className="text-lg font-semibold">72 <span className="text-[11px] font-normal text-zinc-500">bpm</span></p></div>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-700">normal</span>
        </div>
        <svg viewBox="0 0 198 34" className="mt-2 h-10 w-full overflow-visible">
          <motion.path d={spark} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 0 }} transition={{ delay: 0.6, duration: 1.4, ease: "easeInOut" }} />
        </svg>
      </motion.div>
      <motion.div {...stagger(7)} className="mx-5 mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-[12px] shadow-sm">
        <span>Language</span><span className="font-medium text-sky-600">English · Español · हिन्दी</span>
      </motion.div>
    </div>
  );
}

function AllaraScreen() {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const [slot, setSlot] = useState<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setSlot(1), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div>
      <ScreenHeader sub="Book a lab visit" title="December" right={<Calendar size={18} className="mt-2 text-rose-500" />} />
      <motion.div {...stagger(1)} className="mx-5 mt-4 grid grid-cols-7 gap-1.5 text-center">
        {days.map((d, i) => (
          <div key={i} className={clsx("rounded-xl py-2", i === 3 ? "bg-rose-500 text-white shadow-md shadow-rose-500/30" : "bg-white shadow-sm")}>
            <p className="text-[9px] opacity-70">{d}</p>
            <p className="text-[13px] font-semibold">{i + 1}</p>
          </div>
        ))}
      </motion.div>
      <motion.p {...stagger(2)} className="mx-5 mt-5 text-xs font-semibold text-zinc-500">Available times</motion.p>
      <div className="mx-5 mt-2 grid grid-cols-3 gap-2">
        {["8:00", "9:30", "10:15", "11:45", "14:00", "16:30"].map((t, i) => (
          <motion.button
            key={t}
            {...stagger(3 + i * 0.5)}
            className={clsx("rounded-xl border py-2 text-[12px] transition-colors duration-300", slot === i ? "border-rose-500 bg-rose-500 text-white" : "border-zinc-200 bg-white")}
          >
            {t}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {slot !== null && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mx-5 mt-3 rounded-2xl bg-emerald-50 px-4 py-2.5 text-[12px] text-emerald-700">
            ✓ Thu, Dec 4 · 9:30 reserved
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div {...stagger(7)} className="mx-5 mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="h-20 bg-gradient-to-br from-orange-300 via-rose-300 to-pink-400" />
        <div className="p-3">
          <p className="text-[10px] uppercase tracking-wide text-rose-500">Recipe</p>
          <p className="text-[13px] font-medium">Mediterranean quinoa bowl</p>
          <p className="text-[11px] text-zinc-500">20 min · high fibre</p>
        </div>
      </motion.div>
    </div>
  );
}

function ChatScreen() {
  const script = [
    { me: false, t: "Hi! Your lab results are in 🧪" },
    { me: true, t: "Great, anything I should worry about?" },
    { me: false, t: "All within range. I'll add notes to your chart." },
    { me: true, t: "Thank you!" },
  ];
  const [n, setN] = useState(0);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const timers: number[] = [];
    let t = 300;
    script.forEach((m, i) => {
      if (!m.me) {
        timers.push(window.setTimeout(() => setTyping(true), t));
        t += 900;
      }
      timers.push(window.setTimeout(() => { setTyping(false); setN(i + 1); }, t));
      t += 700;
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="flex h-full flex-col">
      <motion.div {...stagger(0)} className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-[12px] font-semibold text-white">DL</span>
        <div className="flex-1">
          <p className="text-[13px] font-medium">Dr. Lee</p>
          <p className="flex items-center gap-1 text-[10px] text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> online · socket connected</p>
        </div>
        <PhoneIcon size={15} className="text-zinc-500" />
        <Video size={16} className="text-zinc-500" />
      </motion.div>
      <div className="flex-1 space-y-2 px-4 py-4">
        {script.slice(0, n).map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className={clsx("max-w-[78%] rounded-2xl px-3 py-2 text-[12px] leading-snug", m.me ? "ml-auto rounded-br-md bg-emerald-500 text-white" : "rounded-bl-md bg-white shadow-sm")}
          >
            {m.t}
          </motion.div>
        ))}
        <AnimatePresence>
          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-14 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-white py-3 shadow-sm">
              {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${d}ms` }} />)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mx-3 mb-7 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm">
        <MessageCircle size={14} className="text-zinc-400" />
        <span className="flex-1 text-[12px] text-zinc-400">Message…</span>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-[12px] text-white">↑</span>
      </div>
    </div>
  );
}

/* ─────────────────────────── section ─────────────────────────── */

export function Showcase() {
  const [active, setActive] = useState<AppId>("clinician");
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start end", "end start"] });
  const tilt = useSpring(useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [14, -14]), { stiffness: 80, damping: 20 });

  // Whichever text block crosses the middle of the screen drives the phone.
  useEffect(() => {
    const blocks = wrap.current?.querySelectorAll<HTMLElement>("[data-app]");
    if (!blocks) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.getAttribute("data-app") as AppId)),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <Section id="apps" index="02" title="Apps I've shipped">
      <div ref={wrap} className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          {APPS.map((a, i) => (
            <div key={a.id} data-app={a.id} className="flex min-h-[78vh] flex-col justify-center py-10 lg:py-0">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.5 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={clsx("transition-opacity duration-500 lg:max-w-md", active === a.id ? "lg:opacity-100" : "lg:opacity-30")}
              >
                <p className="font-mono text-xs text-zinc-500">
                  <span className={clsx("bg-gradient-to-r bg-clip-text text-transparent", a.accent)}>0{i + 1}</span> · {a.kicker}
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">{a.name}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{a.body}</p>
                <ul className="mt-5 space-y-2">
                  {a.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <span className={clsx("h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r", a.accent)} />
                      {p}
                    </li>
                  ))}
                </ul>
                <StoreBadges stores={a.stores} appName={a.name} className="mt-6" />
              </motion.div>
              {/* phone inline on small screens */}
              <div className="mt-10 scale-[0.85] lg:hidden">
                <Phone app={a.id} />
              </div>
            </div>
          ))}
        </div>

        {/* pinned phone on large screens */}
        <div className="hidden lg:block">
          <div className="sticky top-[calc(50vh-300px)]">
            <div className="relative">
              <div className={clsx("absolute inset-0 -z-10 rounded-full bg-gradient-to-br opacity-40 blur-3xl transition-all duration-700", APPS.find((a) => a.id === active)!.accent)} />
              <Phone app={active} tilt={tilt} />
            </div>
            <div className="mt-6 flex justify-center gap-2">
              {APPS.map((a) => (
                <button
                  key={a.id}
                  aria-label={`Show ${a.name}`}
                  onClick={() => {
                    const el = wrap.current?.querySelector<HTMLElement>(`[data-app="${a.id}"]`);
                    if (el) scrollToElement(el, -(window.innerHeight - el.offsetHeight) / 2);
                  }}
                  className={clsx("h-1.5 rounded-full transition-all duration-300", active === a.id ? "w-8 bg-violet-500" : "w-1.5 bg-zinc-300 dark:bg-zinc-700")}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center font-mono text-[11px] text-zinc-400">Illustrative mockups with made-up data, not production screens.</p>
    </Section>
  );
}
