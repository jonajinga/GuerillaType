/* Camps (plans/guerrilla-theme.md, item 7: "Groups and teams become
   camps, each with a banner (the bandana in the camp's color) and quiet
   weekly camp totals"; plans/boards.md, "Camps").

   A camp is what the site called a friend group until this release:
   the same small circle of friends, kept by the account service under
   its old names (friend_groups, /groups), with two things more.

   - A banner: the bandana drawn in the camp's color (lib/og/picture.js,
     bannerSvg). The color is one of the free bandana colors of release
     38 (BANDANAS there; the same list as util/default-picture.js,
     DEFAULT_PICTURE_BANDS, which check-pictures holds to it). The
     camp's maker chooses it; until then the site picks one from the
     camp's id, so it stays put. Ink and paper follow the viewer's theme;
     only the bandana keeps its color (CLAUDE.md).
   - Quiet weekly totals: for the week (Monday to Sunday, the week the
     account service keeps time typed in, social/groups.ts weekOf), the
     camp's time typed, its runs, and its best run, added up from what
     each member's browser sends. No member is ranked against another.
     A member who turns off "Count me in camp totals" sends nothing and
     is left out of every total.

   Shared, unchanged, by the account service (workers/api/src/social/
   groups.ts, which keeps and counts) and the site (pages/groups-page.js,
   which says it). Pure: no DOM. scripts/check-camps.mjs tests it. */
import { isLine } from "../engine/run-counts.js";
import { wpmText } from "../util/speed-figure.js";

/* The colors a camp may have: every free bandana with a color, in the
   picture page's order. Each id is a bandana's id in lib/og/picture.js,
   and each name its name. */
export const CAMP_COLORS = Object.freeze([
  Object.freeze({ id: "red", name: "Red" }),
  Object.freeze({ id: "orange", name: "Orange" }),
  Object.freeze({ id: "gold", name: "Gold" }),
  Object.freeze({ id: "green", name: "Green" }),
  Object.freeze({ id: "teal", name: "Teal" }),
  Object.freeze({ id: "blue", name: "Blue" }),
  Object.freeze({ id: "purple", name: "Purple" }),
  Object.freeze({ id: "pink", name: "Pink" }),
]);
export const CAMP_COLOR_IDS = Object.freeze(CAMP_COLORS.map((c) => c.id));

export const isCampColor = (id) => typeof id === "string" && CAMP_COLOR_IDS.includes(id);
export const campColorName = (id) => (CAMP_COLORS.find((c) => c.id === id) || { name: "" }).name;

/* The color the site picks for a camp whose maker has not chosen one:
   from its id, so the same camp always has the same banner. */
export function defaultCampColor(campId) {
  const s = String(campId || "");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return CAMP_COLOR_IDS[h % CAMP_COLOR_IDS.length];
}

/* A camp's color: the one chosen, or the site's pick. */
export const campColor = (campId, chosen) => (isCampColor(chosen) ? chosen : defaultCampColor(campId));

/* The most a week can hold, as the account service caps what it keeps:
   seconds in a week, runs a person could type in one, and a speed no
   person types. */
export const WEEK_SECS = 7 * 24 * 3600;
export const MAX_WEEK_RUNS = 20000;
export const MAX_WPM = 400;

/* A member's week as their browser counts it, from the profile: time
   typed and runs, as the daily goal and the field report count them
   (profile.daily, Monday to today on this device's calendar), and the
   fastest counted run (profile.sessions, as the field report's best
   run). -> { week, secs, runs, best } with week its Monday as
   YYYY-MM-DD and best a wpm or null. */
export function memberWeek(profile, now = new Date()) {
  const p = profile && typeof profile === "object" ? profile : {};
  const back = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const from = iso(monday), to = iso(now);
  const daily = p.daily && typeof p.daily === "object" ? p.daily : {};
  let ms = 0, runs = 0;
  for (const [day, d] of Object.entries(daily)) {
    if (day < from || day > to || !d || typeof d !== "object") continue;
    if (Number.isFinite(d.timeMs)) ms += Math.max(0, d.timeMs);
    if (Number.isFinite(d.sessions)) runs += Math.max(0, Math.floor(d.sessions));
  }
  const start = monday.getTime();
  let best = null;
  for (const s of Array.isArray(p.sessions) ? p.sessions : []) {
    if (!s || s.suspect || isLine(s) || !(Number(s.chars) > 0)) continue;
    const t = Date.parse(s.at);
    if (!(t >= start && t <= now.getTime())) continue;
    const w = Number(s.wpm);
    if (Number.isFinite(w) && w > 0 && (best == null || w > best)) best = w;
  }
  return {
    /* Which week this is, so that the service files it there, whatever
       the day by its own clock. */
    week: from,
    secs: Math.min(Math.round(ms / 1000), WEEK_SECS),
    runs: Math.min(runs, MAX_WEEK_RUNS),
    best: best == null ? null : Math.round(Math.min(best, MAX_WPM) * 10) / 10,
  };
}

/* A camp's totals from its members' weeks: [{ secs, runs, best }], each
   member who counts. Time and runs add up; the best run is the fastest.
   Nothing says whose it was. -> { secs, runs, best } */
export function campTotals(weeks) {
  let secs = 0, runs = 0, best = null;
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w) continue;
    const s = Number(w.secs), r = Number(w.runs), b = Number(w.best);
    if (Number.isFinite(s) && s > 0) secs += Math.round(s);
    if (Number.isFinite(r) && r > 0) runs += Math.floor(r);
    if (w.best != null && Number.isFinite(b) && b > 0 && (best == null || b > best)) best = b;
  }
  return { secs, runs, best };
}

/* "1 hr 5 min", "12 min", "Under a minute", or "None yet", as each
   member's time is written on Camps. */
export function timeText(secs) {
  const s = Math.max(0, Math.round(Number(secs) || 0));
  if (!s) return "None yet";
  if (s < 60) return "Under a minute";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? (m ? `${h} hr ${m} min` : `${h} hr`) : `${m} min`;
}

/* The rows of a camp's This week, each [label, value], from its totals:
   Time typed always; Runs and Best run once there is a run to count.
   `speed` writes a speed in the person's unit. */
export function totalsRows(t, speed = (w) => wpmText(w)) {
  if (!t) return [];
  const rows = [["Time typed", timeText(t.secs)]];
  const runs = Math.max(0, Math.floor(Number(t.runs) || 0));
  if (runs > 0) rows.push(["Runs", runs.toLocaleString("en-US")]);
  if (runs > 0 && t.best != null && Number(t.best) > 0) rows.push(["Best run", speed(Number(t.best))]);
  return rows;
}
