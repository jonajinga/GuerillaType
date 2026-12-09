/* A ladder's tiers in words, in the reader's speed unit (release 353;
   engine/achievement-families.js has the ladders). Kept apart from the
   data so the build's data files can read the families without the
   speed unit's page code. */
import { ALL_ACHIEVEMENTS } from "./achievements.js";
import { tierValue, ladderOfId } from "./achievement-families.js";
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

/* The results card's line for an achievement that is a ladder's tier
   ("Speed, 70 wpm: a new tier"), or null for a single. */
export function tierLine(id, UNIT) {
  const hit = ladderOfId(id);
  if (!hit) return null;
  const a = ALL_ACHIEVEMENTS.find((x) => x.id === id);
  return `${hit.ladder.line || hit.ladder.title}, ${tierLabel(hit.ladder, a, UNIT)}: a new tier`;
}

/* A goal in a few words, for Next up: "70 wpm in a test", "7 days in a
   row", "Level 11". */
export const tierGoal = (ladder, a, UNIT) => `${tierLabel(ladder, a, UNIT)}${ladder.of || ""}`;
