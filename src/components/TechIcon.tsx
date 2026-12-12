import type { ComponentType } from "react";
import {
  siAndroid,
  siAnthropic,
  siApple,
  siAuth0,
  siC,
  siClaude,
  siCodemagic,
  siDart,
  siDatadog,
  siFirebase,
  siFlutter,
  siGit,
  siGooglemaps,
  siJavascript,
  siJson,
  siKeycloak,
  siLivekit,
  siMysql,
  siPnpm,
  siRazorpay,
  siReact,
  siSocketdotio,
  siSqlite,
  siTailwindcss,
  siTypescript,
  siVite,
  type SimpleIcon,
} from "simple-icons";
import {
  Brain,
  Code2,
  Coffee,
  Database,
  GitPullRequest,
  Languages,
  Layers,
  LayoutGrid,
  Link2,
  MapPin,
  Package,
  Palette,
  Plug,
  Radio,
  Rocket,
  Smartphone,
  Users,
  Video,
  Workflow,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";
import { norm } from "../lib/techMatch";

/** Real brand logos, matched by the normalised skill/stack name. */
const BRANDS: Record<string, SimpleIcon> = {
  flutter: siFlutter,
  dart: siDart,
  firebase: siFirebase,
  firebaseauth: siFirebase,
  react: siReact,
  typescript: siTypescript,
  javascript: siJavascript,
  auth0: siAuth0,
  keycloak: siKeycloak,
  socketio: siSocketdotio,
  datadog: siDatadog,
  codemagic: siCodemagic,
  git: siGit,
  tailwind: siTailwindcss,
  tailwindcss: siTailwindcss,
  vite: siVite,
  googlemaps: siGooglemaps,
  livekit: siLivekit,
  c: siC,
  mysql: siMysql,
  sqlite: siSqlite,
  razorpay: siRazorpay,
  pnpm: siPnpm,
  json: siJson,
  claudecode: siClaude,
  promptengineering: siAnthropic,
  iosandroidrelease: siAndroid,
  appstoreplaystorereleases: siApple,
};

/** Concepts without a brand get a matching line icon instead. */
const CONCEPTS: [RegExp, ComponentType<LucideProps>][] = [
  [/shorebird|ota|codepush/, Zap],
  [/cicd|pipeline|release/, Rocket],
  [/100ms|telehealth|video|webrtc/, Video],
  [/websocket|realtime/, Radio],
  [/bloc|cubit|provider|state/, Workflow],
  [/clean|architecture|systemdesign/, Layers],
  [/^ai|llm|scribe/, Brain],
  [/java/, Coffee],
  [/rest|api|dio/, Plug],
  [/hive|database|storage/, Database],
  [/geolocation|location|map/, MapPin],
  [/l10n|locali|language/, Languages],
  [/design|token|ui|responsive/, Palette],
  [/package|sdk/, Package],
  [/link|router/, Link2],
  [/review|prquality/, GitPullRequest],
  [/lead|mentor|team|sprint/, Users],
  [/grid|staggered/, LayoutGrid],
  [/debug|logging|monitor/, Wrench],
  [/mobile|app|ios|android/, Smartphone],
];

/** Brand colours that vanish on a dark or a white background get the text colour instead. */
const isFaint = (hex: string) => {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const l = 0.299 * r + 0.587 * g + 0.114 * b;
  return l < 40 || l > 225;
};

export function brandFor(name: string): SimpleIcon | undefined {
  const k = norm(name);
  if (BRANDS[k]) return BRANDS[k];
  // "Telehealth video (100ms)" style names: try each part
  for (const part of name.split(/[/()·,]/)) {
    const p = norm(part);
    if (BRANDS[p]) return BRANDS[p];
  }
  return undefined;
}

export function hasBrand(name: string) {
  return !!brandFor(name);
}

type Props = { name: string; size?: number };

/** A logo for a technology: its real brand mark if there is one, otherwise a fitting line icon. */
export function TechIcon({ name, size = 16 }: Props) {
  const brand = brandFor(name);
  if (brand) {
    const color = isFaint(brand.hex) ? "currentColor" : `#${brand.hex}`;
    return (
      <svg role="img" aria-hidden viewBox="0 0 24 24" width={size} height={size} fill={color}>
        <path d={brand.path} />
      </svg>
    );
  }
  const k = norm(name);
  const Icon = CONCEPTS.find(([re]) => re.test(k))?.[1] ?? Code2;
  return <Icon size={size} aria-hidden strokeWidth={1.75} />;
}
