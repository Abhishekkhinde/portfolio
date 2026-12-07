#!/usr/bin/env python3
"""
Builds src/data/activity.json from local git history.

Only aggregate numbers are written (commits per day, per repo, per weekday/hour).
No commit messages, code or file names leave the repos.

Usage:  python3 scripts/build-activity.py <repos-root> [author-pattern]
"""
import collections, datetime as dt, json, pathlib, subprocess, sys

root = pathlib.Path(sys.argv[1]).expanduser()
author = sys.argv[2] if len(sys.argv) > 2 else "khinde"
# Friendly names for repos shown on the site
LABELS = {
    "flutter-provider-app": "Clinician App", "patient-app-flutter": "Patient App", "allara-app": "Allara",
    "flutter-azo-chat": "Chat SDK", "flutter-azo-design-system": "Design System", "flutter_azo_surveys": "Surveys",
    "flutter_azo_auth": "Auth", "flutter_azo_notifications": "Notifications", "flutter_azo_health_document": "Health Documents",
    "100ms-flutter": "100ms fork", "dio_api_client": "API Client", "web-portal-monorepo": "Web Portal", "flutter_azo_chat_bot": "Chatbot",
}

seen, rows = set(), []
for git in sorted(root.glob("**/.git")):
    repo = git.parent
    if repo.name.endswith("-1") or "node_modules" in repo.parts or len(repo.relative_to(root).parts) > 2:
        continue
    out = subprocess.run(["git", "-C", str(repo), "log", "--all", "--no-merges", f"--author={author}",
                          "--format=%H %ad", "--date=format:%Y-%m-%d %H %u"], capture_output=True, text=True).stdout
    for line in out.splitlines():
        h, day, hour, wd = line.split()
        if h in seen: continue
        seen.add(h)
        rows.append((dt.date.fromisoformat(day), int(hour), int(wd), repo.name))

today = dt.date.today()
by_day = collections.Counter(r[0] for r in rows)
# 53 full weeks ending this week (weeks start Sunday, like GitHub)
end = today + dt.timedelta(days=(5 - today.weekday()) % 7)            # upcoming Saturday
start = end - dt.timedelta(days=53 * 7 - 1)
days = [(start + dt.timedelta(d)) for d in range((end - start).days + 1)]
year_rows = [r for r in rows if r[0] > today - dt.timedelta(days=365)]

def longest_streak(dates):
    best = cur = 0; prev = None
    for d in sorted(dates):
        cur = cur + 1 if prev and (d - prev).days == 1 else 1
        best = max(best, cur); prev = d
    return best

def current_streak():
    n, d = 0, today
    if d not in by_day: d -= dt.timedelta(1)  # today may not have commits yet
    while d in by_day: n += 1; d -= dt.timedelta(1)
    return n

weekday_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
wd = collections.Counter(r[2] for r in rows)
hours = collections.Counter(r[1] for r in rows)
repos = collections.Counter(r[3] for r in rows)
busiest = max(by_day.items(), key=lambda kv: kv[1])

data = {
    "generatedAt": today.isoformat(),
    "total": len(rows),
    "lastYear": len(year_rows),
    "activeDays": len(by_day),
    "longestStreak": longest_streak(by_day),
    "currentStreak": current_streak(),
    "firstCommit": min(by_day).isoformat(),
    "busiestDay": {"date": busiest[0].isoformat(), "count": busiest[1]},
    "byYear": {str(y): c for y, c in sorted(collections.Counter(r[0].year for r in rows).items())},
    "byWeekday": [{"day": weekday_names[i - 1], "count": wd[i]} for i in range(1, 8)],
    "byHour": [hours[h] for h in range(24)],
    "repos": [{"name": LABELS.get(k, k), "count": v} for k, v in repos.most_common(8)],
    "start": start.isoformat(),
    "days": [by_day.get(d, 0) for d in days],
}
out = pathlib.Path(__file__).resolve().parent.parent / "src/data/activity.json"
out.write_text(json.dumps(data, separators=(",", ":")))
print({k: v for k, v in data.items() if k not in ("days", "byHour")})
