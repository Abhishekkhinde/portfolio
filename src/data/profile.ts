/**
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for the whole site.
 *  Every section AND the "Ask AI" assistant read from this file,
 *  so updating your details here updates everything.
 *
 *  Anything marked `TODO` is a placeholder — replace it.
 * ─────────────────────────────────────────────────────────────
 */

export type Experience = {
  company: string;
  role: string;
  period: string;
  location?: string;
  /** Draw on a side branch in the git graph (for roles that overlapped). */
  branch?: boolean;
  summary?: string;
  highlights?: string[];
  stack?: string[];
};

export type Education = { school: string; degree: string; period: string };

export type ProjectCategory = "apps" | "features" | "sdks" | "devops" | "ai" | "web" | "personal";

export type Project = {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  category: ProjectCategory;
  link?: string;
  repo?: string;
  /** Public store listings, shown as "Get it on" badges. */
  stores?: StoreLinks;
  featured?: boolean;
};

export type StoreLinks = { appStore?: string; playStore?: string };

/** Filter tabs shown in the Projects section, in this order. */
export const projectCategories: { id: ProjectCategory; label: string }[] = [
  { id: "apps", label: "Apps" },
  { id: "features", label: "Features" },
  { id: "sdks", label: "SDKs & packages" },
  { id: "devops", label: "DevOps" },
  { id: "ai", label: "AI" },
  { id: "web", label: "Web" },
  { id: "personal", label: "Personal" },
];

export type SkillGroup = { label: string; items: string[] };

export const profile = {
  name: "Abhishek Khinde",
  firstName: "Abhishek",
  handle: "abhishek",
  title: "Software Engineer",
  roles: ["Software Engineer", "Mobile team lead", "Flutter Developer", "Mobile architect", "AI engineer"],
  location: "Pune, India",
  email: "abhisheknkhinde11@gmail.com",
  resumeUrl: "", // TODO: e.g. "/resume.pdf" (drop the file in /public)

  intro:
    "Software engineer in Pune leading the mobile team at Azodha. I architect and ship healthcare apps used by clinicians and patients every day: cross-platform Flutter apps for Android and iOS, the shared packages behind them, and the AI features and release pipelines around them.",

  about: [
    "I'm a Software Engineer at Azodha, where I lead the mobile team, and a Computer Engineering graduate from RMD Sinhgad School of Engineering, Pune. I started with Flutter internships in late 2023; today I plan and architect features, design solutions with the team, and own how our apps get built, tested and released.",
    "I specialize in cross-platform development, responsive UI, REST API integration, state management and debugging, and I work closely with design and product teams to ship smooth, intuitive experiences.",
    "I care about code that's easy for the next person to change: clear layers, small widgets, real tests, and docs that stay in sync with the code. Lately I build with AI tools in my daily loop and like shipping faster without lowering the bar.",
  ],

  stats: [
    { value: 3, suffix: " yrs", label: "building with Flutter" },
    { value: 4400, suffix: "+", label: "commits across apps & packages" },
    { value: 12, label: "apps & packages contributed to" },
  ],

  /** Shown in the About section and by `cat now.txt` in the terminal. */
  now: [
    "Leading the mobile team at Azodha",
    "Shipping weekly with Codemagic + Shorebird code push",
    "Building AI features and AI-assisted dev workflows",
    "Writing about Flutter on Medium",
  ],

  links: {
    github: "https://github.com/Abhishekkhinde",
    linkedin: "https://www.linkedin.com/in/abhishekkhinde/",
    blog: "https://medium.com/@Abhishekkhinde",
    x: "", // optional
  },

  experience: [
    {
      company: "Azodha",
      role: "Software Engineer · Mobile Team Lead",
      period: "Feb 2025 – Present",
      location: "Pune, India",
      summary:
        "Leading the mobile team that builds the clinician and patient apps for a care-delivery platform, and the shared Flutter packages behind them.",
      highlights: [
        "Lead the mobile team: plan sprints, break down features, review code and mentor developers.",
        "Own architecture, solutioning and system design for new features, from API contracts to app structure.",
        "Clinician app: 30+ feature modules on Clean Architecture + BLoC, with the most work in appointments, tasks, patient management, RPM, consents and medications.",
        "Patient app: built benefits & digital wallet, reimbursements, lab appointments, health articles, onboarding, multi-language support and RPM.",
        "Allara patient app: built lab scheduling, recipes, blog, scheduling and dashboard features, Stytch authentication, and its Codemagic + Shorebird release setup.",
        "Real-time features over WebSockets (Socket.IO): built the shared chat SDK, live messaging and reliable socket reconnection.",
        "Telehealth (tele module): 100ms video visits, guest invites, Twilio dial-in, video-quality reporting; contributed to the team's 100ms Flutter fork.",
        "AI engineering: worked on the AI Scribe module, running AI on visit transcripts to produce summaries, and use AI daily for planning, coding and review.",
        "Own the release process and CI/CD: Codemagic pipelines, automated builds and PR quality checks, App Store / Play Store releases, and over-the-air code push patches with Shorebird across 3 apps.",
        "Monitor production health with Datadog error tracking, keeping noisy third-party logs out of alerts.",
        "Built shared packages (design system, chat, auth, notifications, surveys, health documents, API client) and field-staff location tracking with maps.",
      ],
      stack: ["Flutter", "Dart", "BLoC", "Clean Architecture", "WebSockets", "Socket.IO", "100ms", "Telehealth", "System design", "CI/CD", "Codemagic", "Shorebird", "AI / LLMs", "Datadog"],
    },
    {
      company: "Quoppo",
      role: "Software Engineer",
      period: "Dec 2024 – Feb 2025",
      location: "Pune, India",
      summary:
        "Developed and maintained features for the company's Flutter mobile app, from UI to API integration.",
      highlights: [
        "Built new screens and features end to end: responsive UI, state management and REST API integration.",
        "Worked with designers and backend engineers to turn requirements into polished, working features.",
        "Fixed bugs and improved app performance and stability on Android and iOS.",
        "Took part in code reviews and kept code clean, reusable and easy to maintain.",
      ],
      stack: ["Flutter", "Dart", "REST APIs", "State management", "Git"],
    },
    {
      company: "Azodha",
      role: "Flutter Intern",
      period: "Oct 2024 – Dec 2024",
      location: "Pune, India",
      summary:
        "Joined the mobile team on a large healthcare Flutter app and learned to ship inside a production codebase.",
      highlights: [
        "Built UI screens and reusable widgets following the team's Clean Architecture and BLoC patterns.",
        "Integrated REST APIs: models, repositories and use cases, wired into BLoC state.",
        "Fixed bugs, added localized strings and used the shared design system for consistent UI.",
      ],
      stack: ["Flutter", "Dart", "BLoC", "Clean Architecture", "REST"],
    },
    {
      company: "Meskolabs",
      branch: true,
      role: "Flutter Intern",
      period: "Sep 2024 – Dec 2024",
      location: "Pune, India",
      summary:
        "Developed cross-platform mobile apps, optimized UI/UX, integrated APIs and made sure everything ran smoothly on Android and iOS.",
      highlights: [
        "Built and refined app screens with a focus on smooth, intuitive UI/UX.",
        "Integrated REST APIs and handled loading, error and empty states.",
        "Hands-on with state management, performance optimization and debugging to build scalable, efficient apps.",
      ],
      stack: ["Flutter", "Dart", "REST APIs", "State management"],
    },
    {
      company: "Biencaps Systems",
      role: "Flutter Intern",
      period: "Dec 2023 – Feb 2024",
      location: "Pune, India",
      summary:
        "Contributed to mobile app projects, working with senior developers to improve app performance and user experience.",
      highlights: [
        "Built Flutter UI screens and features under the guidance of senior developers.",
        "Learned and applied Provider for state management in production app features.",
        "Used Firebase for authentication and data storage in app features.",
        "Learned Git workflows, code reviews and debugging on real client projects.",
      ],
      stack: ["Flutter", "Dart", "Provider", "Firebase", "Git"],
    },
  ] as Experience[],

  education: [
    { school: "RMD Sinhgad School of Engineering, Pune", degree: "B.E. Computer Engineering", period: "2020 – 2024" },
    { school: "Janata English School & Junior College, Saikheda", degree: "XII, Science", period: "2018 – 2020" },
  ] as Education[],


  projects: [
    // ── Production apps ───────────────────────────────────────
    {
      name: "Clinician App",
      tagline: "Clinician & field-staff app",
      category: "apps",
      featured: true,
      description:
        "Large modular Flutter app: appointments, tasks, patient management, RPM, telehealth, AI Scribe, consents, notes and medications. 30+ modules on Clean Architecture + BLoC, fully localized, on a shared design system.",
      stack: ["Flutter", "BLoC", "Clean Architecture", "100ms", "Socket.IO", "l10n"],
      stores: {
        appStore: "https://apps.apple.com/us/app/azodha-clinician-app/id6773867462",
        playStore: "https://play.google.com/store/apps/details?id=com.azodha.clinicianapp",
      },
    },
    {
      name: "Patient App",
      tagline: "Patient-facing healthcare app",
      category: "apps",
      featured: true,
      description:
        "Benefits & digital wallet, reimbursements, lab appointments, health articles, onboarding, RPM and appointments, with multi-language support.",
      stack: ["Flutter", "BLoC", "REST", "l10n"],
    },
    {
      name: "Allara",
      tagline: "Patient app for Allara",
      category: "apps",
      featured: true,
      description:
        "Patient app built for Allara: scheduling, lab scheduling, recipes, blog, chat and dashboard, with Stytch authentication, Codemagic CI/CD and Shorebird code push.",
      stack: ["Flutter", "BLoC", "Stytch", "Codemagic", "Shorebird"],
      stores: {
        appStore: "https://apps.apple.com/us/app/allara/id1660816488",
        playStore: "https://play.google.com/store/apps/details?id=dev.azo.allara",
      },
    },

    // ── Features & modules ────────────────────────────────────
    {
      name: "Telehealth Module",
      tagline: "In-app video visits",
      category: "features",
      featured: true,
      description:
        "100ms video rooms with guest invites, Twilio phone dial-in, participant status, video-quality reporting and a LiveKit fallback. Contributed to the team's 100ms Flutter fork.",
      stack: ["Flutter", "100ms", "Twilio", "BLoC"],
    },
    {
      name: "Field-staff Location Tracking",
      tagline: "Live location, ETA & navigation",
      category: "features",
      description:
        "Background geolocation for field clinicians with live-location ETA chips, map view and Google Maps navigation, handled safely across logout and app lifecycle.",
      stack: ["Flutter", "Background geolocation", "Google Maps"],
    },
    {
      name: "Deep Linking",
      tagline: "One entry point for every link",
      category: "features",
      description:
        "Routes custom-scheme links, https universal links (iOS) and app links (Android) into the right screen, with the apple-app-site-association and assetlinks setup on the web side.",
      stack: ["Flutter", "Universal links", "App links", "GoRouter"],
    },
    {
      name: "Force Upgrade",
      tagline: "Per-platform minimum versions",
      category: "features",
      description:
        "Remote-configured update gate that can require a new version on iOS and Android separately, driven by an appcast file.",
      stack: ["Flutter", "Appcast", "Release"],
    },

    // ── SDKs & packages ───────────────────────────────────────
    {
      name: "Real-time Chat SDK",
      tagline: "WebSocket messaging package",
      category: "sdks",
      featured: true,
      description:
        "Shared Flutter chat package on Socket.IO used by the clinician and patient apps: live messaging, socket events in BLoC and reliable reconnection.",
      stack: ["Flutter", "WebSockets", "Socket.IO", "BLoC"],
    },
    {
      name: "Azo Design System",
      tagline: "Shared Flutter UI kit",
      category: "sdks",
      description:
        "Semantic colors, typography and base components (buttons, inputs, bottom sheets, toasts, badges, accordions, date pickers) shared by every mobile app.",
      stack: ["Flutter", "Design tokens", "Package"],
    },
    {
      name: "Shared Flutter Packages",
      tagline: "Auth, notifications, surveys & more",
      category: "sdks",
      description:
        "Reusable packages used across apps: auth, push notifications, surveys, health documents, an in-app chatbot and a Dio-based API client.",
      stack: ["Flutter", "Dart", "Dio", "Packages"],
    },

    // ── DevOps ────────────────────────────────────────────────
    {
      name: "Mobile CI/CD & Code Push",
      tagline: "Release pipeline for 3 apps",
      category: "devops",
      featured: true,
      description:
        "Codemagic CI/CD with automated builds and PR quality checks, App Store / Play Store releases, and Shorebird over-the-air code push to ship fixes without a store review.",
      stack: ["Codemagic", "Shorebird", "CI/CD", "Flutter"],
    },
    {
      name: "Production Monitoring",
      tagline: "Datadog error tracking",
      category: "devops",
      description:
        "Datadog logging and error tracking for the mobile apps, with filters that keep noisy third-party and network logs out of alerts.",
      stack: ["Datadog", "Logging", "Flutter"],
    },

    // ── AI ────────────────────────────────────────────────────
    {
      name: "AI Scribe",
      tagline: "AI summaries from visit transcripts",
      category: "ai",
      featured: true,
      description:
        "Clinician-app module that runs AI inference on visit transcripts to generate summaries, with state handled in BLoC to avoid duplicate runs.",
      stack: ["Flutter", "AI / LLMs", "BLoC"],
    },
    {
      name: "AI Coding Workflow",
      tagline: "Claude Code skills for the mobile team",
      category: "ai",
      description:
        "Wrote the team's Claude Code skills and commands: coding conventions, PR review, debugging, safe refactoring and codebase exploration, so AI follows our architecture rules.",
      stack: ["Claude Code", "AI agents", "Prompt engineering"],
    },
    {
      name: "This portfolio",
      tagline: "With an offline 'Ask AI' assistant",
      category: "ai",
      description:
        "React + Vite + Tailwind. The assistant answers from this site's own data, so there's no API key and nothing leaves your browser.",
      stack: ["React", "TypeScript", "Tailwind"],
      repo: "", // TODO: add once the repo exists
    },

    // ── Web ───────────────────────────────────────────────────
    {
      name: "Member Portal Contributions",
      tagline: "React web portal",
      category: "web",
      description:
        "Promotional banners with start/end scheduling, plus the app-site-association and asset-links setup for app links, in a React + TypeScript monorepo.",
      stack: ["React", "TypeScript", "pnpm"],
    },

    // ── Personal projects (GitHub) ────────────────────────────
    {
      name: "Sneaker Store",
      tagline: "E-commerce app",
      category: "personal",
      description: "Shoe store with categories, product grid, search, cart and profile. Provider for state, staggered grid layouts, JSON-driven catalog.",
      stack: ["Flutter", "Provider", "Staggered grid"],
      repo: "https://github.com/Abhishekkhinde/E-commerce-App",
    },
    {
      name: "Expense Manager",
      tagline: "Track spending by category",
      category: "personal",
      description: "Login and registration, transactions, categories, a trash bin and pie-chart spending graphs.",
      stack: ["Flutter", "Charts"],
      repo: "https://github.com/Abhishekkhinde/Flutter_Project/tree/main/expense_manager",
    },
    {
      name: "Advanced To-Do",
      tagline: "Offline task manager",
      category: "personal",
      description: "Tasks stored locally with SQLite, swipe-to-edit and delete, and date handling.",
      stack: ["Flutter", "SQLite", "Slidable"],
      repo: "https://github.com/Abhishekkhinde/Flutter_Project/tree/main/advanced_todo_list",
    },
    {
      name: "Music Player",
      tagline: "Audio playback UI",
      category: "personal",
      description: "Music app with audio playback, a seekable progress bar and a carousel of albums.",
      stack: ["Flutter", "audioplayers"],
      repo: "https://github.com/Abhishekkhinde/Flutter_Project/tree/main/music_app",
    },
    {
      name: "Home Rental",
      tagline: "Listings with payments",
      category: "personal",
      description: "Property listings with Razorpay payment integration.",
      stack: ["Flutter", "Razorpay"],
      repo: "https://github.com/Abhishekkhinde/Flutter_Project/tree/main/home_rental_app",
    },
    {
      name: "Firebase Google Sign-In",
      tagline: "Auth flow demo",
      category: "personal",
      description: "Login flow with Firebase Authentication and Google accounts.",
      stack: ["Flutter", "Firebase Auth"],
      repo: "https://github.com/Abhishekkhinde/firebase-in-flutter",
    },
    {
      name: "Clean Architecture Auth",
      tagline: "BLoC starter",
      category: "personal",
      description: "Feature-first Clean Architecture setup with a themed sign-up flow, the base I later used at scale.",
      stack: ["Flutter", "BLoC", "Clean Architecture"],
      repo: "https://github.com/Abhishekkhinde/bloc-app",
    },
    {
      name: "Google Maps App",
      tagline: "Maps integration",
      category: "personal",
      description: "Google Maps in Flutter with markers and camera control.",
      stack: ["Flutter", "Google Maps"],
      repo: "https://github.com/Abhishekkhinde/Google_Map-Flutter-App",
    },
    {
      name: "Flutter UI Collection",
      tagline: "8 more app UIs",
      category: "personal",
      description: "Travel (SQLite), wallet (phone input), quiz, plant shop, pet care, fitness, bicycle store and brand store apps.",
      stack: ["Flutter", "UI", "SQLite"],
      repo: "https://github.com/Abhishekkhinde/Flutter_Project",
    },
    {
      name: "Learning Log",
      tagline: "Daily Flutter, Dart & Java practice",
      category: "personal",
      description: "Hundreds of small exercises: widget drills, API binding with model classes, Dart fundamentals, Java and SQL.",
      stack: ["Dart", "Java", "MySQL"],
      repo: "https://github.com/Abhishekkhinde/DailyFlash",
    },
  ] as Project[],

  skills: [
    { label: "Mobile", items: ["Flutter", "Dart", "BLoC / Cubit", "Provider", "Clean Architecture", "Responsive UI", "iOS & Android release"] },
    { label: "Languages", items: ["Dart", "TypeScript", "Java", "C"] },
    { label: "Web", items: ["React", "TypeScript", "Vite", "Tailwind CSS"] },
    { label: "Real-time & media", items: ["WebSockets", "Socket.IO", "Telehealth video (100ms)", "Twilio dial-in", "Background geolocation", "Google Maps"] },
    { label: "Backend & data", items: ["REST APIs", "Firebase", "Hive", "JSON", "Stytch auth", "Datadog"] },
    { label: "Leadership", items: ["Team leadership", "Sprint planning", "System design", "Solution architecture", "Mentoring"] },
    { label: "Release & DevOps", items: ["CI/CD", "Codemagic", "Shorebird code push (OTA updates)", "App Store & Play Store releases", "PR quality checks", "Release planning"] },
    { label: "Practices", items: ["Git", "Design systems", "Localization (l10n)", "Debugging", "Code review", "Technical writing"] },
    { label: "AI engineering", items: ["LLM integration", "AI-powered features", "Prompt engineering", "Claude Code", "AI-assisted code review"] },
  ] as SkillGroup[],
};

export type Profile = typeof profile;
