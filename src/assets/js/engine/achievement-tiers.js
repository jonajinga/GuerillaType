/* A ladder's tiers in words, in the reader's speed unit (release 353;
   engine/achievement-families.js has the ladders). Kept apart from the
   data so the build's data files can read the families without the
   speed unit's page code. */
import { ALL_ACHIEVEMENTS, ACHIEVEMENTS, shownTo } from "./achievements.js";
import { ribbonGains } from "./ribbons.js";
import { tierValue, ladderOfId, familyOfAchievement, FAMILIES, LADDERS, badgeOf } from "./achievement-families.js";
import { ruleText, inUnit } from "../util/speed-unit.js";

const fmt = (n) => Number(n).toLocaleString("en-US");
/* A figure with its unit, the unit singular for one ("1 run"). */
export const withUnit = (n, unit) => `${fmt(n)} ${Number(n) === 1 && /s$/.test(unit) ? unit.slice(0, -1) : unit}`;
/* A tier in words, in the reader's speed unit: "70 wpm", "500 runs",
   "Level 9". A tier with no figure of its own is named by its
   achievement. */
export function tierLabel(ladder, a, UNIT) {
  const v = tierValue(ladder, a.id);
  if (v == null) return inUnit(a.name, UNIT);
  if (ladder.unit === "wpm") return ruleText(v, UNIT);
  if (ladder.unit === "levels") return `Level ${v}`;
  return withUnit(v, ladder.unit);
}

/* A goal in a few words, for Next up: "70 wpm in a test", "7 days in a
   row", "Level 11". */
export const tierGoal = (ladder, a, UNIT) => `${tierLabel(ladder, a, UNIT)}${ladder.of || ""}`;

/* The results card's lines for what a run earned (release 353): one
   line for each ladder, at the highest tier reached ("Speed in a test:
   150 wpm"), and a single by its name; at most `max`, in the families'
   order, and `more`, how many of the run's achievements the lines leave
   out. Each line says how many it stands for (`count`), so the lines and
   `more` add up to the run's gain. `ids` are the achievements the run
   earned. */
const ladderText = (ladder, a, UNIT) => {
  const label = tierLabel(ladder, a, UNIT).replace(/: /g, ", ");
  /* A count says its own thing ("7 days in a row", "500 runs"); speed
     and the named tiers take the ladder's name before them. */
  if (ladder.measure && ladder.unit !== "wpm") return `${label}${ladder.of || (ladder.unit === "runs" ? " finished" : "")}`;
  const head = ladder.line ? `${ladder.line}${ladder.of || ""}` : ladder.title;
  const joined = `${head}: ${label}`;
  if (joined.length > 34) return label;
  const words = (t) => t.toLowerCase().match(/[a-z]{4,}/g) || [];
  if (tierValue(ladder, a.id) == null && words(label).some((w) => words(head).includes(w))) return label;
  return joined;
};
export function runLines(ids, UNIT, max = 3) {
  const famIndex = (a) => FAMILIES.findIndex((f) => f.id === familyOfAchievement(a));
  const rows = new Map();
  for (const id of ids) {
    const a = ALL_ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) continue;
    const hit = ladderOfId(id);
    const key = hit ? `l:${hit.ladder.key}` : `s:${id}`;
    let r = rows.get(key);
    if (!r) { r = { key, fam: famIndex(a), order: hit ? LADDERS.indexOf(hit.ladder) : 1e6, ids: [], top: -1, a }; rows.set(key, r); }
    r.ids.push(id);
    const at = hit ? hit.index : 0;
    if (at > r.top) { r.top = at; r.a = a; r.hit = hit; }
  }
  const all = [...rows.values()].sort((x, y) => x.fam - y.fam || x.order - y.order);
  const shown = all.slice(0, max);
  const left = all.slice(max).reduce((n, r) => n + r.ids.length, 0);
  return {
    /* `badge` is the family and the grade of the achievement named, for its badge (honors/badge-art.js). */
    lines: shown.map((r) => ({ text: r.hit ? ladderText(r.hit.ladder, r.a, UNIT) : inUnit(r.a.name, UNIT), desc: inUnit(r.a.desc || "", UNIT), count: r.ids.length, badge: badgeOf(r.a) })),
    more: left,
  };
}

/* The ribbons and devices a run added (engine/ribbons.js, ribbonGains),
   for the results card: `ids` the achievements the run earned, `profile`
   as it stands after the run. */
export function runRibbons(ids, profile) {
  const held = (profile && profile.achievements) || [];
  return ribbonGains(shownTo(ACHIEVEMENTS, profile), held, ids || []);
}
