/* The words a group race is told in (release 41e), shared by the Group
   race page (pages/group-race-page.js), Groups (pages/groups-page.js),
   the inbox (pages/inbox-page.js) and the race itself on the practice
   page (pages/duel-run.js). A time is the reader's own. */

const time = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

/* "3:40 PM", or "3:40 PM tomorrow": when an open race ends. */
export function untilText(iso, now = new Date()) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (d.toDateString() === now.toDateString()) return time(d);
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (d.toDateString() === next.toDateString()) return `${time(d)} tomorrow`;
  return `${d.toLocaleDateString("en-US", { month: "long", day: "numeric" })} at ${time(d)}`;
}

/* "The race is on. Each of you has until 3:40 PM tomorrow." */
export const startedText = (race) => `The race is on. Each of you has until ${untilText(race && race.endsAt)}.`;

/* "Ended November 15, 2026" */
export function endedText(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "Ended" : `Ended ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

/* 1 -> "1st", 2 -> "2nd", 13 -> "13th". */
export const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

/* "2nd of 3" */
export const placeText = (place, of) => `${ordinal(Number(place) || 1)} of ${Number(of) || 1}`;
