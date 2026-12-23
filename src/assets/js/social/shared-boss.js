/* A shared boss (release 69; plans/social.md, section 6, and
   plans/boards.md, "Release 69, a shared boss"): the rules and the
   words, shared by the account service (workers/api/src/social/
   shared-boss.ts), the Boss page (pages/boss-page.js) and Groups
   (pages/groups-page.js). No DOM here, so the Worker and the gate
   (scripts/check-shared-boss.mjs) import it as it is.

   The person who made a group starts a boss, one of Boss Battle's five
   (69.4 A). It comes each UTC week, Monday to Sunday, at full health,
   until the maker stops it. Its health is set by the group's size,
   HEALTH_PER_MEMBER for each member (69.1 A). Each character a member
   types correctly in a counted run does one point of damage, at most
   RUN_CAP a run, so one long run cannot carry the week (69.2 A). A
   counted run is one the server replays itself: a ranked run (not one
   sent to a quote's own board, which needs no ticket and so could be
   sent twice), a duel or a group race. Each member sees the group's
   total and their own part, never anyone else's (69.3 A). A win leaves
   a mark on the group; a week the boss stands costs nothing, and the
   next week starts fresh (69.5 A). */

/* Boss Battle's bosses, in the game's order, by an id of the site's own
   (games/boss-rules.js, BOSSES, holds the same names and icons; the gate keeps
   the two alike). The picture is the boss's own icon, as in the
   game. */
export const BOSS_LIST = [
  { id: "typo", name: "The Typo", icon: "bug" },
  { id: "slow-key", name: "The Slow Key", icon: "turtle" },
  { id: "stuck-shift", name: "The Stuck Shift", icon: "arrow-big-up" },
  { id: "backspace", name: "The Backspace", icon: "delete" },
  { id: "deadline", name: "The Deadline", icon: "alarm-clock" },
];

export const HEALTH_PER_MEMBER = 2000;
export const RUN_CAP = 500;
/* A boss needs two people, as a race does. */
export const MIN_MEMBERS = 2;
const DAY_MS = 86_400_000;

export const bossById = (id) => BOSS_LIST.find((b) => b.id === id) || null;
export const isBossId = (id) => typeof id === "string" && !!bossById(id);

/* The boss's health for a group of `members`. */
export const healthOf = (members) => HEALTH_PER_MEMBER * Math.max(0, Math.floor(Number(members) || 0));

/* One run's damage: its correct characters, at most RUN_CAP. */
export function damageOf(correct) {
  const n = Math.floor(Number(correct));
  return Number.isFinite(n) && n > 0 ? Math.min(RUN_CAP, n) : 0;
}

/* The Monday of the UTC week that holds `ms`, as YYYY-MM-DD, as the
   groups' weeks (workers/api/src/social/groups.ts, weekOf). */
export function weekOf(ms = Date.now()) {
  const d = new Date(ms);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)).toISOString().slice(0, 10);
}

/* The week a boss started at `ms` first comes: this one, for what is
   left of it, so nobody chooses a boss and then waits days to meet it.
   A week the boss stands costs nothing, so a short one costs nothing
   too. A camp that beat a boss this week has had its mark for it, and
   the new one comes on Monday. */
export function firstWeek(ms = Date.now(), beaten = false) {
  return weekOf(beaten ? ms + 7 * DAY_MS : ms);
}

/* What the Starts row says: "Today", or the Monday it comes. */
export const startsText = (week, ms = Date.now()) => (week <= weekOf(ms) ? "Today" : mondayText(week));

/* The moment a week of `week` (YYYY-MM-DD, a Monday) ends. */
export const weekEnd = (week) => new Date(Date.parse(week + "T00:00:00Z") + 7 * DAY_MS).toISOString();

const count = (n) => Math.max(0, Math.round(Number(n) || 0)).toLocaleString("en-US");

/* "Monday, November 23, 2026": the day a week begins. */
export function mondayText(week) {
  const t = Date.parse(week + "T00:00:00Z");
  if (!Number.isFinite(t)) return "";
  return new Date(t).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/* "2,000 per member" */
export const perMemberText = (n = HEALTH_PER_MEMBER) => `${count(n)} per member`;

/* "Health left: 4,200 of 8,000. The group has done 3,800 damage this week." */
export function healthText(boss) {
  if (!boss) return "";
  const left = Math.max(0, (Number(boss.health) || 0) - (Number(boss.damage) || 0));
  return `Health left: ${count(boss.won ? 0 : left)} of ${count(boss.health)}. The camp has done ${count(boss.damage)} damage this week.`;
}

/* "Health 2,200/6,000", what is drawn (owner, December 9, 2026). The
   words above, damage included, are for a screen reader. */
export function healthShort(boss) {
  if (!boss) return "";
  const left = Math.max(0, (Number(boss.health) || 0) - (Number(boss.damage) || 0));
  return `Health ${count(boss.won ? 0 : left)}/${count(boss.health)}`;
}

/* The share of health left, 0 to 1, for the bar. */
export function leftShare(boss) {
  const h = Number(boss && boss.health) || 0;
  if (!h || boss.won) return 0;
  return Math.max(0, Math.min(1, (h - (Number(boss.damage) || 0)) / h));
}

/* "Falls by Sunday, or it stays. 3 days left." */
export function daysText(endsAt, now = Date.now()) {
  const ms = Date.parse(endsAt) - now;
  if (!Number.isFinite(ms)) return "";
  const days = Math.floor(ms / DAY_MS);
  const left = ms <= 0 ? "The week is over." : days >= 2 ? `${days} days left.` : days === 1 ? "1 day left." : "Less than a day left.";
  return `Falls by Sunday, or it stays. ${left}`;
}

/* What the page says of the boss this week, beside its health. */
export function stateText(boss, now = Date.now()) {
  if (!boss) return "";
  const b = bossById(boss.id);
  const name = b ? b.name : "The boss";
  if (!boss.active) return `${name} comes on ${mondayText(boss.from)}.`;
  if (boss.won) return `The camp beat ${name} this week. It comes back at full health on Monday.`;
  return daysText(boss.endsAt, now);
}

/* The value of the Bosses beaten row, "3", or nothing before the first. */
export const winsText = (n) => (Number(n) > 0 ? count(n) : "");

/* What a Groups row says of the group's boss: its name, "Beaten this
   week", "From Monday", or nothing. */
export function rowText(summary) {
  if (!summary) return "";
  const b = bossById(summary.id);
  if (!b) return "";
  if (!summary.active) return "From Monday";
  return summary.won ? "Beaten this week" : b.name;
}
