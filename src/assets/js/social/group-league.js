/* Group against group (release 67; plans/social.md, section 6, 67, and
   plans/boards.md, "Release 67, group against group"): groups compete
   on weekly totals in one league. The maker of a group turns it on;
   only groups that are on, with at least MIN_MEMBERS members, are
   placed (67.1 A). A group's score is the characters its members typed
   correctly that week in ranked runs the server replayed, divided by
   all its members, whether they typed or not (67.2 A), so a bigger
   group has no edge and dropping the quiet ones raises nothing. One
   league for every group (67.3 A). Group names are generated; the
   maker may draw a new one until the group first enters (67.4 A).

   A group's size is never shown. A score is a whole number of
   characters, so it does not give the size away.

   Shared, unchanged, by the account service (workers/api/src/social/
   group-league.ts, which counts and ranks) and the site
   (pages/group-league-page.js, which says it). Pure: no DOM. */

export const MIN_MEMBERS = 5;
/* The league page lists the top MAX_LISTED, and your own groups below
   them. */
export const MAX_LISTED = 50;
/* A ranked run of more than this many characters is not one a person
   typed; it counts nothing. */
export const MAX_RUN_CHARS = 20000;

/* A group's score: its characters over its members, as a whole number,
   or null for a group too small to be placed. */
export function scoreOf(chars, size) {
  const c = Number(chars), n = Number(size);
  if (!Number.isInteger(n) || n < MIN_MEMBERS || !Number.isFinite(c) || c < 0) return null;
  return Math.round(c / n);
}

/* The league: `rows` are [{ id, name, chars, size }], one per group that
   is on. Out: the placed groups, highest score first, each { id, name,
   score, place }; equal scores share a place, and a group too small is
   left out. Nothing of a row's size or characters goes on. */
export function rankGroups(rows) {
  const placed = [];
  for (const r of rows || []) {
    const score = scoreOf(r && r.chars, r && r.size);
    if (score == null) continue;
    placed.push({ id: String(r.id), name: String(r.name), score });
  }
  placed.sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.id < b.id ? -1 : 1));
  let place = 0;
  return placed.map((g, i) => {
    if (i === 0 || g.score !== placed[i - 1].score) place = i + 1;
    return { ...g, place };
  });
}

/* "4,210 characters each", or "None yet" for a group with no ranked run
   this week. */
export function scoreText(score) {
  const n = Number(score);
  if (!Number.isFinite(n) || n <= 0) return "None yet";
  return `${Math.round(n).toLocaleString("en-US")} ${Math.round(n) === 1 ? "character" : "characters"} each`;
}

/* 1 -> "1st", 2 -> "2nd", 11 -> "11th", 23 -> "23rd". */
export function placeText(n) {
  const k = Math.round(Number(n));
  if (!Number.isFinite(k) || k < 1) return "";
  const t = k % 100, u = k % 10;
  const suffix = t >= 11 && t <= 13 ? "th" : u === 1 ? "st" : u === 2 ? "nd" : u === 3 ? "rd" : "th";
  return `${k}${suffix}`;
}

/* The league's week, from its Monday (YYYY-MM-DD, UTC):
   "Week of November 16, 2026". */
export function weekText(monday) {
  if (typeof monday !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(monday)) return "This week";
  const d = new Date(monday + "T00:00:00Z");
  if (!Number.isFinite(d.getTime())) return "This week";
  return `Week of ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}`;
}

/* What the maker's group says under its switch: whether it is placed
   this week, and if not, why. */
export function madeText(g) {
  if (!g || !g.on) return "";
  if (!g.enough) return `Not placed this week: a group needs at least ${MIN_MEMBERS} members.`;
  if (g.place) return `${placeText(g.place)} this week.`;
  return "";
}
