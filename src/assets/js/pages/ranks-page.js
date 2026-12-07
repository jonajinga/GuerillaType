/* The ranks page (src/ranks.njk): your own rank and how far the next one
   is, worked out in this browser from the open profile, in both builds.

   The level is the one You and Stats show: that of the track used most
   lately (engine/skill-summary.js, mainTrack), with its measured speed
   (`cur.w`). With no level yet the page keeps its line that says to type
   a test first. Speeds are written in the person's own unit
   (util/speed-unit.js), the ranks' starting speeds included. Your own
   speed is never rounded up (floorText), and the way to the next rank
   is worked out from the two numbers shown (gapText, release 243). */

import { getActive } from "../profiles.js";
import { mainTrack } from "../engine/skill-summary.js";
import { nextRank, rankFloorWpm, paceLine, keptProgress, gradeOf, KEPT_RUNS } from "../engine/rank.js";
import { ownShown } from "../engine/kept-rank.js";
import { insigniaSvg } from "../og/rank-art.js";
import { speedText, speedUnit, floorText, thresholdText, gapText, ruleText } from "../util/speed-unit.js";

const fmt = (n) => Number(n).toLocaleString("en-US");
const numberWord = (n) => (n === KEPT_RUNS ? "ten" : fmt(n));

export function paintRanks(root = document, profile = getActive()) {
  const card = root.querySelector("[data-ranks-you]");
  const none = root.querySelector("[data-ranks-none]");
  if (!card || !none) return null;
  const unit = speedUnit(profile);
  for (const el of root.querySelectorAll("[data-ranks-wpm]")) el.textContent = `From ${ruleText(Number(el.dataset.ranksWpm), unit)}`;

  const tid = profile && mainTrack(profile);
  const cur = tid && profile.skill && profile.skill.tracks && profile.skill.tracks[tid] && profile.skill.tracks[tid].cur;
  const shown = cur && cur.l >= 1 ? ownShown(profile) : null;
  const rank = shown ? shown.rank : null;
  for (const row of root.querySelectorAll(".ranks-row")) {
    const mine = !!rank && row.dataset.rank === rank.id;
    if (mine) row.setAttribute("aria-current", "true"); else row.removeAttribute("aria-current");
    const y = row.querySelector("[data-ranks-yours]");
    if (y) y.hidden = !mine;
  }
  card.hidden = !rank;
  none.hidden = !!rank;
  if (!rank) return null;

  const wpm = Math.max(0, Number(cur.w) || 0);
  card.dataset.rank = rank.id;
  card.querySelector("[data-ranks-you-mark]").innerHTML = insigniaSvg(rank.n, { size: 48, pips: gradeOf(rank.n, cur.l) });
  card.querySelector("[data-ranks-you-name]").textContent = rank.name;
  card.querySelector("[data-ranks-you-level]").textContent = `Level ${fmt(cur.l)}, at ${floorText(wpm, unit)}.`;
  const next = nextRank(rank);
  const pace = paceLine(shown);
  const paceEl = card.querySelector("[data-ranks-you-pace]");
  paceEl.textContent = pace ? `${pace}.` : "";
  paceEl.hidden = !pace;
  const prog = keptProgress(shown);
  const heldEl = card.querySelector("[data-ranks-you-held]");
  heldEl.textContent = prog ? `${prog.rank.name} takes ${numberWord(prog.of)} runs at level ${fmt(prog.rank.from)} or above: ${fmt(prog.runs)} so far.` : "";
  heldEl.hidden = !prog;
  let line = "The highest rank.";
  if (next) {
    const floor = rankFloorWpm(next);
    const gap = gapText(wpm, floor, unit);
    line = `${next.name} begins at level ${fmt(next.from)}, ${thresholdText(floor, unit)}`
      + (gap ? `: ${gap} to go.` : ".");
  }
  card.querySelector("[data-ranks-you-next]").textContent = line;
  return rank;
}

paintRanks();
for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, () => paintRanks());
