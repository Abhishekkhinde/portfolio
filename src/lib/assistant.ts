import { profile, projectCategories } from "../data/profile";
import activity from "../data/activity.json";

/**
 * A tiny, fully offline "assistant".
 * It matches the question to an intent and composes an answer from profile.ts.
 * Swap `answer()` for a real LLM call later if you want — the UI won't change.
 */

type Intent = { keys: string[]; reply: () => string };

const list = (items: string[]) => items.map((i) => `• ${i}`).join("\n");

const intents: Intent[] = [
  {
    keys: ["hello", "hi", "hey", "yo", "sup"],
    reply: () =>
      `Hey! I'm ${profile.firstName}'s portfolio assistant. Ask me about his experience, projects, skills, or how to get in touch.`,
  },
  {
    keys: ["scribe", "transcript"],
    reply: () =>
      "He worked on AI Scribe in the clinician app: it runs AI inference on visit transcripts to generate summaries, with the flow managed in BLoC.",
  },
  {
    keys: ["ai", "llm", "claude", "gpt", "agent"],
    reply: () =>
      "He works as an AI engineer too: exploring and building AI-powered features, and using AI every day to plan, write, review and document code without lowering the bar. This assistant is a small demo: it answers offline from the site's data.",
  },
  {
    keys: ["websocket", "websockets", "socket", "real-time", "realtime", "chat", "messaging"],
    reply: () =>
      "He built real-time features over WebSockets (Socket.IO): the shared chat SDK used by the clinician and patient apps, with live messaging, socket events handled in BLoC, and reliable reconnection.",
  },
  {
    keys: ["tele", "telehealth", "video", "call", "100ms", "twilio", "livekit"],
    reply: () =>
      "He works on the telehealth (tele) module: 100ms video visits, guest invites, Twilio phone dial-in, participant status and video-quality reporting, with a LiveKit fallback. He also contributed to the team's 100ms Flutter fork.",
  },
  {
    keys: ["patient app", "patient"],
    reply: () =>
      "On the patient app he built benefits & digital wallet, reimbursements, lab appointments, health articles, onboarding, multi-language support, RPM and appointments.",
  },
  {
    keys: ["experience", "work", "job", "company", "career", "role", "current"],
    reply: () =>
      profile.experience
        .map((e) => `${e.role} @ ${e.company} (${e.period})${e.summary ? `\n${e.summary}` : ""}`)
        .join("\n\n"),
  },
  {
    keys: ["project", "built", "build", "portfolio", "shipped", "made"],
    reply: () =>
      `He has ${profile.projects.length} projects on this site:\n\n${projectCategories
        .map((c) => {
          const names = profile.projects.filter((p) => p.category === c.id).map((p) => p.name);
          return names.length ? `${c.label}: ${names.join(", ")}` : "";
        })
        .filter(Boolean)
        .join("\n")}\n\nUse the filters in "Projects" to explore them.`,
  },
  {
    keys: ["commit", "commits", "activity", "streak", "stats", "numbers", "contribution", "productive", "how much"],
    reply: () =>
      `${activity.total.toLocaleString("en-US")} commits since ${activity.firstCommit.slice(0, 7)}, across ${activity.activeDays} active days. Best streak: ${activity.longestStreak} days. Busiest day: ${activity.busiestDay.count} commits. Most of it lands in the Clinician app (${activity.repos[0].count.toLocaleString("en-US")} commits). See the Activity section for the full graph.`,
  },
  {
    keys: ["allara"],
    reply: () =>
      "Allara is a patient app he built at Azodha: scheduling, lab scheduling, recipes, blog, chat and dashboard, with Stytch authentication, Codemagic CI/CD and Shorebird code push. It is live on the App Store (https://apps.apple.com/us/app/allara/id1660816488) and Google Play (https://play.google.com/store/apps/details?id=dev.azo.allara).",
  },
  {
    keys: ["personal", "side project", "side", "github", "hobby", "own"],
    reply: () =>
      `Outside work he has built ${profile.projects.filter((p) => p.category === "personal").length} personal Flutter projects, including a Provider-based sneaker store, an expense manager with charts, an offline SQLite to-do app, a music player and a Razorpay home-rental app. They're on GitHub: ${profile.links.github}`,
  },
  {
    keys: ["clinician app", "provider app"],
    reply: () =>
      "The Clinician app is the app for clinicians and field staff he leads: 30+ modules on Clean Architecture + BLoC, covering appointments, tasks, patient management, RPM, telehealth, AI Scribe, consents, notes and medications. Fully localized and built on a shared design system. It is live on the App Store (https://apps.apple.com/us/app/azodha-clinician-app/id6773867462) and Google Play (https://play.google.com/store/apps/details?id=com.azodha.clinicianapp).",
  },
  {
    keys: ["state management", "state", "provider", "cubit", "riverpod", "getx"],
    reply: () =>
      "For state management he mainly uses BLoC (and Cubit where it fits) for business and API state, ValueNotifier for small widget-local UI state, and he is also comfortable with Provider, which he first learned and used at Biencaps, his first company.",
  },
  {
    keys: ["skill", "stack", "tech", "language", "tools", "know", "flutter", "react", "dart"],
    reply: () =>
      profile.skills.map((g) => `${g.label}: ${g.items.join(", ")}`).join("\n"),
  },
  {
    keys: ["lead", "leading", "leader", "leadership", "team", "manage", "mentor", "senior"],
    reply: () =>
      `${profile.firstName} leads the mobile team at Azodha. He plans and breaks down features, owns architecture and system design, reviews code, mentors developers, and runs the release process and CI/CD for the apps.`,
  },
  {
    keys: ["release", "ci", "cd", "deploy", "deployment", "pipeline", "devops", "store", "codemagic", "shorebird", "code push", "ota", "patch", "hotfix"],
    reply: () =>
      "He owns the mobile release process: Codemagic CI/CD with automated builds and PR quality checks, App Store / Play Store releases, and Shorebird code push to ship over-the-air fixes without waiting for store review, across 3 apps.",
  },
  {
    keys: ["system design", "solutioning", "design the", "planning", "architecture", "structure", "bloc", "clean", "pattern", "approach", "code quality"],
    reply: () =>
      "He owns architecture, solutioning and system design for the mobile team. His apps are built in layers: data (models, data sources, repositories) → domain (pure entities, use cases) → presentation (BLoC for business state, small widgets). Every string is localized, every color comes from the design system, and every module has a README that stays in sync with the code.",
  },
  {
    keys: ["contact", "email", "reach", "hire", "available", "touch", "connect", "linkedin", "github"],
    reply: () =>
      `The best way to reach ${profile.firstName}:\n\nEmail: ${profile.email}\nGitHub: ${profile.links.github}\nLinkedIn: ${profile.links.linkedin}\nBlog: ${profile.links.blog}`,
  },
  {
    keys: ["education", "degree", "college", "university", "study", "studied", "graduate", "school"],
    reply: () =>
      `${list(profile.education.map((e) => `${e.degree}, ${e.school} (${e.period})`))}`,
  },
  {
    keys: ["blog", "medium", "write", "writing", "article"],
    reply: () => `He writes on Medium: ${profile.links.blog}`,
  },
  {
    keys: ["resume", "cv"],
    reply: () =>
      profile.resumeUrl
        ? `You can grab the resume here: ${profile.resumeUrl}`
        : "The resume link is coming soon. For now, email works best: " + profile.email,
  },
  {
    keys: ["where", "location", "based", "live", "remote"],
    reply: () => `Based in ${profile.location}.`,
  },
  // Generic intent last: on a score tie, the more specific intent above wins.
  {
    keys: ["who", "about", "yourself", "introduce", "summary", "bio"],
    reply: () => `${profile.intro}\n\n${profile.about[0]}`,
  },
];

export const suggestions = [
  "What does he work on?",
  "Show me his projects",
  "What's his tech stack?",
  "How does he structure apps?",
  "How can I contact him?",
];

export function answer(question: string): string {
  const q = question.toLowerCase();
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of intents) {
    const score = intent.keys.reduce(
      // short keys ("hi", "ai", "cv") must be whole words so "his" doesn't match "hi"
      (s, k) => s + (new RegExp(k.length <= 3 ? `\\b${k}\\b` : `\\b${k}`).test(q) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  if (best) return best.reply();
  return `I can only answer questions about ${profile.firstName}: his experience, projects, skills, or how to reach him. Try one of the suggestions below.`;
}
