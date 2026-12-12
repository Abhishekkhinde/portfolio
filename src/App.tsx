"use client";


import { useCallback, useEffect, useState } from "react";
import { initSmoothScroll, lockScroll, scrollToId } from "./lib/scroll";
import { Cursor } from "./components/Cursor";
import { EasterEggs } from "./components/EasterEggs";
import { Intro } from "./components/Intro";
import { Sparkles } from "lucide-react";
import { profile } from "./data/profile";
import { useChat } from "./hooks/useChat";
import { useTheme } from "./hooks/useTheme";
import { Background } from "./components/Background";
import { Marquee } from "./components/Marquee";
import { NeuralBackground } from "./components/NeuralBackground";
import { Showcase } from "./components/sections/Showcase";
import { ChatPanel } from "./components/ChatPanel";
import { CommandPalette } from "./components/CommandPalette";
import { Navbar } from "./components/Navbar";
import { About } from "./components/sections/About";
import { Activity } from "./components/sections/Activity";
import { Architecture } from "./components/sections/Architecture";
import { Contact } from "./components/sections/Contact";
import { Experience } from "./components/sections/Experience";
import { Hero } from "./components/sections/Hero";
import { Projects } from "./components/sections/Projects";
import { Skills } from "./components/sections/Skills";

export default function App() {
  const { theme, toggle } = useTheme();
  const chat = useChat();
  const [chatOpen, setChatOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tech, setTech] = useState<string | null>(null);

  const pickTech = useCallback((t: string) => {
    setTech(t);
    scrollToId("projects");
  }, []);

  const openChat = useCallback(() => setChatOpen(true), []);
  const askAndOpen = useCallback(
    (q: string) => {
      setChatOpen(true);
      chat.ask(q);
    },
    [chat],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setChatOpen(false);
        setPaletteOpen((o) => !o);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = chatOpen || paletteOpen ? "hidden" : "";
    lockScroll(chatOpen || paletteOpen);
  }, [chatOpen, paletteOpen]);

  useEffect(() => initSmoothScroll(), []);

  return (
    <>
      <Intro />
      <Cursor />
      <EasterEggs onToggleTheme={toggle} />
      <Background />
      <Navbar theme={theme} onToggleTheme={toggle} onOpenPalette={() => setPaletteOpen(true)} onOpenChat={openChat} />

      <main>
        <div className="relative">
          <NeuralBackground />
          <Hero onOpenChat={openChat} onToggleTheme={toggle} />
        </div>
        <Marquee />
        <About />
        <Showcase />
        <Experience />
        <Projects tech={tech} onClearTech={() => setTech(null)} />
        <Architecture />
        <Activity />
        <Skills onPickTech={pickTech} />
        <Contact onOpenChat={openChat} />
      </main>

      <footer className="mx-auto flex w-full max-w-[120rem] flex-col items-center justify-between gap-2 border-t border-zinc-200 px-5 sm:px-8 lg:px-12 xl:px-16 py-8 font-mono text-xs text-zinc-500 sm:flex-row dark:border-white/[0.06]">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>built with React · TypeScript · Tailwind</span>
      </footer>

      {/* Floating assistant button */}
      <button
        onClick={openChat}
        aria-label="Ask AI"
        className={`fixed bottom-5 right-5 z-30 grid h-12 w-12 place-items-center rounded-full text-white shadow-lg shadow-violet-500/30 transition hover:scale-105 ${chatOpen ? "pointer-events-none opacity-0" : ""}`}
      >
        <span className="ai-gradient absolute inset-0 animate-shimmer rounded-full bg-[length:200%_auto]" />
        <Sparkles size={20} className="relative" />
      </button>

      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} messages={chat.messages} busy={chat.busy} onAsk={chat.ask} onReset={chat.reset} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onToggleTheme={toggle} onAsk={askAndOpen} />
    </>
  );
}
