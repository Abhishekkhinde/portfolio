# Portfolio

Personal portfolio site: clean, developer-focused, with AI-style interactions.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · motion · lucide-react · simple-icons · pnpm
(same stack as the Azodha web portals)

## Run

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # production build into .next/ (the page is prerendered as static HTML)
pnpm start      # serve the production build on http://localhost:5173
```

## Edit your content

Everything lives in **`src/data/profile.ts`**: name, intro, about, stats, links,
experience, projects, skills. Search for `TODO` to find placeholders.
The sections *and* the assistant read from this file, so one edit updates both.

Resume: drop `resume.pdf` into `public/` and set `resumeUrl: "/resume.pdf"`.

## Refresh the activity graph

The Activity section reads `src/data/activity.json`, built from your local git history:

```bash
python3 scripts/build-activity.py ~/Desktop/Azodha
```

It writes **only aggregate counts** (commits per day, per repo, per weekday/hour). No commit
messages, file names or code leave the repos. Re-run it whenever you want fresh numbers.

## Features

| Feature | Where |
|---|---|
| Hero with typewriter roles + "ask me" prompt box | `components/sections/Hero.tsx` |
| **Ask AI** chat panel: thinking dots, token streaming, suggestions | `components/ChatPanel.tsx`, `hooks/useChat.ts` |
| Offline Q&A engine (keyword intents over profile data) | `lib/assistant.ts` |
| **⌘K / Ctrl+K command palette**: navigate, toggle theme, copy email, or send any text to the assistant | `components/CommandPalette.tsx` |
| Dark / light theme (remembered) | `hooks/useTheme.ts` |
| Grid + cursor-glow background, scroll reveal | `components/Background.tsx`, `components/Reveal.tsx` |
| **Hero terminal**: `help`, `whoami`, `git log`, `ls projects`, `stats`, `neofetch`, `cd <section>`, `sudo hire-me`…; tab-complete, ↑/↓ history; questions go to the assistant | `components/Terminal.tsx` |
| **Experience as a git graph**: expandable commits, side branch for overlapping roles, `--verbose` toggle | `components/sections/Experience.tsx` |
| **Projects**: category tabs, cursor spotlight + 3D tilt, "show all" | `components/sections/Projects.tsx` |
| **How I build**: run a REST, WebSocket or streaming AI-assistant request through Clean Architecture layers, with code per layer | `components/sections/Architecture.tsx` |
| **Activity**: real commit heatmap, count-up stats, repo & weekday bars, table view | `components/sections/Activity.tsx` |
| **Skills ↔ projects**: click a skill to see the projects that use it | `components/sections/Skills.tsx`, `lib/techMatch.ts` |
| **Neural-network hero background** (canvas, reacts to the cursor, pauses off-screen) | `components/NeuralBackground.tsx` |
| **Apps I've shipped**: pinned phone that swaps animated app mockups as you scroll | `components/sections/Showcase.tsx` |
| Decoding section titles, magnetic buttons, tech marquee, hero scroll parallax | `components/ScrambleText.tsx`, `Magnetic.tsx`, `Marquee.tsx`, `sections/Hero.tsx` |
| Scroll progress bar, count-up numbers | `components/Navbar.tsx`, `components/CountUp.tsx` |
| **Interactive particle intro** on every load: glowing particles morph through a phone, a browser window, a server rack and a neural network (mobile · web · backend · AI) on a loop; the pointer or a finger scatters them; press and hold (or hold Space) to launch, which bursts them and opens the curtain. Enter/Escape skips, and it opens on its own after one loop (about 3 s) | `components/Intro.tsx`, `hooks/useAppReady.ts` |
| **Custom cursor** that changes label over things you can act on (`type`, `run`, `open`, `drag`, `N proj`; desktop only) | `components/Cursor.tsx` (set it with `data-cursor="…"`) |
| Lenis smooth scrolling (inner scroll areas opt out with `data-lenis-prevent`) | `lib/scroll.ts` |
| Letter-by-letter hero headline | `components/SplitHeadline.tsx` |
| **3D skills globe**: drag to spin; click a skill to filter projects | `components/SkillsGlobe.tsx` |
| **Easter eggs**: `?` shortcuts, `/` focus terminal, `t` theme, Konami code → "flutter mode" code rain; confetti on email copy and `sudo hire-me` | `components/EasterEggs.tsx`, `lib/burst.ts` |
| All motion respects `prefers-reduced-motion` | — |

## Notes

- The assistant is **fully offline**: no API key, no network calls. To use a real LLM
  later, replace `answer()` in `lib/assistant.ts` with a call to your own backend
  (never put an API key in frontend code). The UI already streams.
- Respects `prefers-reduced-motion`.
- Next.js entry points: `src/app/layout.tsx` (metadata, fonts, the no-flash theme script) and
  `src/app/page.tsx`, which renders the client-side `src/App.tsx`. The page is prerendered on the
  server, so anything that reads `window`, `document` or `navigator` must run in an effect or a
  handler, not during render (see `hooks/useIsMac.ts`, `hooks/useTheme.ts`).
- Deploy on Vercel with the **Next.js** framework preset (or any host that runs `next start`).
