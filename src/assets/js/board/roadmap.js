/* The roadmap's groups (release 49; plans/board.md, release 49, and
   plans/boards.md, "Release 49"): Planned, Building, and Live lately,
   the posts that went live in the last 60 days. Board posts only, as the
   public answer gives them (GET /board, cleaned by fields.js): nothing
   else reaches the roadmap. The build (src/roadmap.njk, through the
   roadmapGroups filter) and the page (pages/roadmap-page.js) group the
   same way, so the build's copy and the latest read alike. */

export const LIVE_DAYS = 60;
/* Live lately shows the newest of them; the board has them all (release
   613: a busy two months were hundreds of rows). */
export const LIVE_SHOWN = 12;

export const GROUPS = Object.freeze([
  Object.freeze({ id: "planned", name: "Planned", empty: "Nothing is planned yet." }),
  Object.freeze({ id: "building", name: "Building", empty: "Nothing is being built now." }),
  Object.freeze({ id: "live", name: "Live lately", empty: "Nothing went live in the last 60 days." }),
]);

const time = (iso) => {
  const t = Date.parse(iso || "");
  return Number.isNaN(t) ? 0 : t;
};

/* When a post went live: its latest status line set to Live (the service
   adds one at every change of status, and at publishing), else the day it
   last changed. */
export function liveSince(p) {
  const lines = (p.updates || []).filter((u) => u.status === "live").map((u) => time(u.at));
  return lines.length ? Math.max(...lines) : time(p.updated || p.at);
}

/* "November 12, 2026", as the board writes its dates. */
export function dayText(ms) {
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) || !ms ? "" : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/* { planned: [...], building: [...], live: [...] }. Planned and Building
   put the posts with votes first, most first, then the newest; Live lately is newest live first, at
   most LIVE_SHOWN, each with `liveAt`, the day it went live. */
export function roadmapGroups(posts, now = Date.now()) {
  const list = Array.isArray(posts) ? posts : [];
  const byVotes = (a, b) => (b.votes || 0) - (a.votes || 0) || time(b.at) - time(a.at) || b.n - a.n;
  const since = now - LIVE_DAYS * 86400000;
  return {
    planned: list.filter((p) => p.status === "planned").sort(byVotes),
    building: list.filter((p) => p.status === "building").sort(byVotes),
    live: list.filter((p) => p.status === "live")
      .map((p) => ({ ...p, liveAt: liveSince(p) }))
      .filter((p) => p.liveAt >= since && p.liveAt <= now + 86400000)
      .sort((a, b) => b.liveAt - a.liveAt || b.n - a.n)
      .slice(0, LIVE_SHOWN),
  };
}

/* Has the board more Live posts than Live lately shows? */
export const roadmapMore = (posts, now = Date.now()) =>
  (Array.isArray(posts) ? posts : []).filter((p) => p.status === "live").length > roadmapGroups(posts, now).live.length;

/* A row's line under its title: its labels, and for a Live post the day
   it went live. */
export function roadmapSub(p, labelName) {
  return [...(p.labels || []).map((id) => (labelName ? labelName(id) : id)), p.liveAt ? dayText(p.liveAt) : ""].filter(Boolean).join(", ");
}

/* A Live row whose change has an entry in What's new says the day on a
   line of its own, beside a button with the release's number
   (plans/small-details.md, number 14): "release-617" is "Release 617",
   and an entry with no number is What's new. */
export const roadmapLabels = (p, labelName) => roadmapSub({ labels: p.labels }, labelName);
export const roadmapDay = (p) => (p.liveAt ? dayText(p.liveAt) : "");
export function entryButton(id) {
  const m = /^release-(\d+[a-z]?)$/.exec(String(id || ""));
  return m ? `Release ${m[1]}` : "What's new";
}

/* "24 votes, 31 following", from 1 (release 92; board/fields.js). */
export { countsText } from "./fields.js";
