/* How XP is drawn, in the three places it appears: the results card
   ("+37 XP"), the stats page and the menu's profile card. One file, so
   the three say the same thing in the same words; the numbers all come
   from engine/xp.js.

   Every value written into HTML here is a number this module formatted
   itself, so nothing needs escaping, and the markup is plain enough
   that the results card can drop it straight into its template. */

import { levelFor } from "../engine/xp.js";

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString();
const pct = (into, needed) => Math.max(0, Math.min(100, needed > 0 ? (into / needed) * 100 : 0));

/* A thin bar: how far into the current level. Decorative (aria-hidden):
   the sentence beside it always says the same thing in words. */
export function xpMeterHtml(totalXp) {
  const { into, needed } = levelFor(totalXp);
  return `<span class="xp-meter" aria-hidden="true"><span class="xp-meter__fill" style="width:${pct(into, needed).toFixed(1)}%"></span></span>`;
}

/* "120 of 247 XP to level 5". */
export function progressLine(totalXp) {
  const { level, into, needed } = levelFor(totalXp);
  return `${fmt(into)} of ${fmt(needed)} XP to level ${fmt(level + 1)}`;
}

/* "Level 4 · 120 of 247 XP to level 5". */
export function levelLine(totalXp) {
  return `Level ${fmt(levelFor(totalXp).level)} · ${progressLine(totalXp)}`;
}

/* The results card's line, from the `xp` the recorder put in its meta
   (engine/session-recorder.js). Nothing at all for a run that was not
   saved (the recorder hands back no xp then), and a plain reason for a
   flagged run, which is recorded but earns nothing. The breakdown is in
   the tooltip, so a number that looks high or low can be checked. */
export function xpResultHtml(xp, { suspect = false } = {}) {
  if (!xp) return "";
  if (suspect) {
    return `<p class="results__xp" id="tt-xp" data-xp="0"><span class="results__xp-gain">No XP</span> <span class="results__xp-level">This run was flagged as unusual, so it earns nothing.</span></p>`;
  }
  const parts = [`${fmt(xp.base)} for correct words at this accuracy`];
  if (xp.multiplier > 1) parts.push(`×${xp.multiplier.toFixed(2)} for a ${fmt(xp.streakDays)}-day streak`);
  if (xp.bonus) parts.push(`+${fmt(xp.bonus)} for the first run today`);
  const up = xp.level && xp.levelBefore && xp.level.level > xp.levelBefore.level;
  return `<p class="results__xp" id="tt-xp" data-xp="${Math.max(0, Math.round(Number(xp.xp) || 0))}" data-tip="${parts.join(", ")}.">`
    + `<span class="results__xp-gain">+${fmt(xp.xp)} XP</span> `
    + `<span class="results__xp-level">${up ? `New level. ` : ""}${levelLine(xp.total)}</span>`
    + xpMeterHtml(xp.total)
    + `</p>`;
}
