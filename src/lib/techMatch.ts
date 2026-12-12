import { profile, type Project } from "../data/profile";

export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "BLoC / Cubit" -> ["bloccubit", "bloc", "cubit"]; "Telehealth video (100ms)" -> [..., "100ms"] */
function keys(skill: string) {
  return [norm(skill), ...skill.split(/[/()·,]/).map(norm)].filter((k, i, a) => k.length >= 2 && a.indexOf(k) === i);
}

export function projectUsesTech(p: Project, skill: string) {
  const ks = keys(skill);
  return p.stack.some((tag) => {
    const t = norm(tag);
    return ks.some((k) => t === k || (k.length >= 3 && t.length >= 3 && (t.includes(k) || k.includes(t))));
  });
}

export function projectsUsing(skill: string) {
  return profile.projects.filter((p) => projectUsesTech(p, skill));
}
