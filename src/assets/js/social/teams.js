/* Teams by bandana color (release 65; plans/social.md, section 6, and
   plans/boards.md, "Release 65, teams by bandana color").

   Each person with an account may join one of four teams, each a
   bandana color of release 38 (lib/og/picture.js, BANDANAS): Red, Gold,
   Green and Blue (65.2 A). They pick one, or press Choose for me (65.1
   A). Each team shows its color and its name, so color is never the
   only sign (65.4 A).

   A team's score for a week is the characters its members typed
   correctly in runs the server replayed (ranked runs, duels and group
   races), divided by the number of its members who typed that week, so
   a bigger team has no edge (65.3 A). A score shows only once at least
   MIN_TYPISTS of a team's members typed that week, so it never stands
   for one person. Only scores are shown: no member list, no count of
   members, no count of typists.

   A person may change team once a season (a calendar quarter, as the
   rating's seasons). Leaving and joining again counts as that change.

   Shared, unchanged, by the account service (workers/api/src/social/
   teams.ts, which keeps and counts) and the site (pages/teams-page.js
   and lb/compete-values.js, which say it). Pure: no DOM. */

/* The teams, in the order the page lists them when scores tie. Each id
   is a bandana's id in lib/og/picture.js, and each name its name. */
export const TEAMS = Object.freeze([
  Object.freeze({ id: "red", name: "Red" }),
  Object.freeze({ id: "gold", name: "Gold" }),
  Object.freeze({ id: "green", name: "Green" }),
  Object.freeze({ id: "blue", name: "Blue" }),
]);
export const TEAM_IDS = Object.freeze(TEAMS.map((t) => t.id));
export const MIN_TYPISTS = 3;

export const isTeam = (id) => typeof id === "string" && TEAM_IDS.includes(id);
export const teamName = (id) => (TEAMS.find((t) => t.id === id) || { name: "" }).name;

/* A week's score: characters typed correctly, divided by the members
   who typed, to the whole character; null while fewer than MIN_TYPISTS
   typed. */
export function scoreOf(chars, typists) {
  const c = Number(chars), n = Number(typists);
  if (!Number.isFinite(c) || !Number.isFinite(n) || n < MIN_TYPISTS || c < 0) return null;
  return Math.round(c / n);
}

/* The week's table: every team, with its score (or null) and its place
   among the teams that have a score, highest first; teams with the same
   score share a place. `rows` is [{ team, chars, typists }]; a team
   with no row typed nothing. -> [{ id, score, place }] */
export function rankTeams(rows) {
  const by = new Map((Array.isArray(rows) ? rows : []).map((r) => [r.team, r]));
  const list = TEAMS.map((t, i) => {
    const r = by.get(t.id);
    return { id: t.id, score: r ? scoreOf(r.chars, r.typists) : null, order: i };
  });
  list.sort((a, b) => (a.score == null) - (b.score == null) || (b.score ?? 0) - (a.score ?? 0) || a.order - b.order);
  let place = 0, last = null;
  return list.map((t, i) => {
    if (t.score == null) return { id: t.id, score: null, place: null };
    if (t.score !== last) { place = i + 1; last = t.score; }
    return { id: t.id, score: t.score, place };
  });
}

/* The teams that led a week's table: those in first place. */
export const leadersOf = (table) => (Array.isArray(table) ? table.filter((t) => t.place === 1).map((t) => t.id) : []);

/* Choose for me: at random among the teams with the fewest members,
   so no color crowds. `counts` maps a team's id to its members;
   `random` returns a number in [0, 1). */
export function pickForMe(counts, random = Math.random) {
  const n = (id) => Number((counts && counts[id]) || 0);
  const fewest = Math.min(...TEAM_IDS.map(n));
  const open = TEAM_IDS.filter((id) => n(id) === fewest);
  return open[Math.min(open.length - 1, Math.floor(random() * open.length))];
}

/* A place in words: "1st", "2nd", "3rd", "4th". */
export const placeText = (n) => {
  const p = Number(n);
  const s = p % 10 === 1 && p % 100 !== 11 ? "st" : p % 10 === 2 && p % 100 !== 12 ? "nd" : p % 10 === 3 && p % 100 !== 13 ? "rd" : "th";
  return `${p}${s}`;
};

/* A team's score in words: "4,210 characters each", or "Too few typed
   yet". `fmt` writes a whole number. */
export function scoreText(score, fmt = (n) => Math.round(n).toLocaleString("en-US")) {
  return score == null ? "Too few typed yet" : `${fmt(score)} characters each`;
}

/* The day a season begins, from the service's moment for it:
   "January 1, 2027". Read in UTC, so it is the same day everywhere. */
export function seasonDateText(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "the next season";
  return d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
}

/* The line about last week: "Last week, Gold won.", "Last week, Red and
   Blue tied for first.", or "" when no team had a score. */
export function lastWeekText(leaders) {
  const names = (Array.isArray(leaders) ? leaders : []).filter(isTeam).map(teamName);
  if (!names.length) return "";
  if (names.length === 1) return `Last week, ${names[0]} won.`;
  const list = names.length === 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
  return `Last week, ${list} tied for first.`;
}

/* The Change team row's value, from GET /teams's `mine` and
   `nextSeason`: "Open this season", or "From January 1, 2027" once the
   season's change is used. */
export function changeText(mine, nextSeason) {
  return mine && mine.changeOpen ? "Open this season" : `From ${seasonDateText(nextSeason)}`;
}

/* Where your team stands, for Compete's row: "1st this week", or "Too
   few typed yet". `table` is GET /teams's `teams`. */
export function standingText(table, id) {
  const t = (Array.isArray(table) ? table : []).find((x) => x.id === id);
  return t && t.place ? `${placeText(t.place)} this week` : "Too few typed yet";
}

/* The value of Compete's Teams row (release 76, M.3), from GET /teams:
   "Gold, 1st this week", "Gold, too few typed yet", "Choose a team"
   while you are on none, or "" when the answer has no `mine`. */
export function teamRowText(box) {
  if (!box || !box.mine) return "";
  const team = box.mine.team;
  if (!isTeam(team)) return "Choose a team";
  const standing = standingText(box.teams, team);
  return `${teamName(team)}, ${standing.charAt(0).toLowerCase()}${standing.slice(1)}`;
}

export default {
  TEAMS, TEAM_IDS, MIN_TYPISTS, isTeam, teamName, scoreOf, rankTeams, leadersOf, pickForMe, placeText, scoreText,
  seasonDateText, lastWeekText, changeText, standingText, teamRowText,
};
