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
import { nextRank, rankFloorWpm, keptProgress, gradeOf } from "../engine/rank.js";
import { ownShown } from "../engine/kept-rank.js";
import { ownStanding, waitLine } from "../social/own-standing.js";
import { insigniaSvg } from "../og/rank-art.js";
import { barHtml } from "../util/figures.js";
import { speedUnit, floorText, gapText, ruleText } from "../util/speed-unit.js";

const fmt = (n) => Number(n).toLocaleString("en-US");

export function paintRanks(root = document, profile = getActive()) {
  const card = root.querySelector("[data-ranks-you]");
  const none = root.querySelector("[data-ranks-none]");
  if (!card || !none) return null;
  const unit = speedUnit(profile);
  for (const el of root.querySelectorAll("[data-ranks-wpm]")) {
    /* The speed in bold, so the column reads as a scale (December 12,
       2026); ruleText gives a number and a unit, nothing to escape. */
    const b = document.createElement("b");
    b.className = "ranks-fig";
    b.textContent = ruleText(Number(el.dataset.ranksWpm), unit);
    el.replaceChildren("From ", b);
  }

  const tid = profile && mainTrack(profile);
  const cur = tid && profile.skill && profile.skill.tracks && profile.skill.tracks[tid] && profile.skill.tracks[tid].cur;
  const shown = cur && cur.l >= 1 ? ownShown(profile) : null;
  const rank = shown ? shown.rank : null;
  let past = true;
  for (const row of root.querySelectorAll(".ranks-row")) {
    const mine = !!rank && row.dataset.rank === rank.id;
    /* The rail: solid up to your rank, dashed past it (ranks.css). */
    if (rank) row.closest("li").dataset.way = mine ? "here" : past ? "past" : "next"; else delete row.closest("li").dataset.way;
    if (mine) past = false;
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
  card.querySelector("[data-ranks-you-level]").textContent = `Level ${fmt(cur.l)} \u00b7 ${floorText(wpm, unit)}`;
  const next = nextRank(rank);
  /* The way to the next rank, one line: "7.00 wpm to Commander". Once the
     pace has reached its first level the line is the runs counted toward
     it ("4 of 10 runs toward Commander"); until then the card's
     information window says what the runs are. */
  const prog = keptProgress(shown);
  const reached = !!next && cur.l >= next.from;
  const gap = next ? gapText(wpm, rankFloorWpm(next), unit) : "";
  card.querySelector("[data-ranks-you-next]").textContent = !next ? "The highest rank" : gap ? `${gap} to ${next.name}` : "";
  const heldEl = card.querySelector("[data-ranks-you-held]");
  heldEl.textContent = prog && reached ? `${fmt(prog.runs)} of ${fmt(prog.of)} runs toward ${prog.rank.name}` : "";
  heldEl.hidden = !heldEl.textContent;
  /* The same way, as a bar in your row: your speed between the two ranks'
     first speeds, or the runs once the speed is reached. */
  const way = root.querySelector('[aria-current="true"] [data-ranks-way]');
  for (const el of root.querySelectorAll("[data-ranks-way]")) el.hidden = el !== way || !next;
  if (way && next) {
    const from = rankFloorWpm(rank), to = rankFloorWpm(next);
    way.innerHTML = prog && reached ? barHtml(prog.runs, prog.of) : barHtml(Math.max(0, Math.min(wpm, to) - from), to - from);
  }
  /* A rank others do not see yet says when they will. */
  const wait = card.querySelector("[data-ranks-you-wait]");
  if (wait) { wait.textContent = waitLine(ownStanding(), rank.n); wait.hidden = !wait.textContent; }
  return rank;
}

paintRanks();
for (const ev of ["gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, () => paintRanks());
