/* How levels and the measured speed are said, everywhere they appear:
   the results card, the stats page, the menu's line and the public
   profile. One file, so they all say the same thing in the same words;
   the numbers all come from engine/skill.js, through what the recorder
   stored.

   Levels measure skill (notes/xp-model.md): a level is a band of 5 wpm
   of effective speed on one keyboard layout and kind of input, and the
   measured speed goes down as well as up. The sum engine/skill.js calls
   XP is not shown to readers (plans/rating-and-competition.md, P4: a
   reader takes XP for a count that only grows); the site says the speed
   it is worked out from, "62.40 wpm measured speed". The names xp,
   data-xp and results__xp stay in the code, since stored profiles and
   the page's markup use them.

   Every value written into HTML here is a number this module formatted
   itself or a layout name from the site's own list, escaped, so the
   markup is safe to drop into the card's template. */

import { LAYOUT_LIST, getLayout } from "../engine/layouts.js";
import { parseTrackId, levelBand, masteryTarget, SCRIPTS } from "../engine/skill.js";
import { speedUnit, speedValue, speedText, ruleValue, ruleText } from "../util/speed-unit.js";

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* "QWERTY (US)", or the id when the list does not know it. */
export function layoutName(id) {
  const l = (LAYOUT_LIST.find((x) => x.id === id) || getLayout(id));
  return l ? l.name : String(id || "");
}
/* "QWERTY (US)", "QWERTY (US) on a touch screen", "QWERTY (US) in
   Cyrillic": the alphabet is named when it is not the layout's own (a
   Cyrillic layout typing Latin letters is "in Latin"). */
export function trackLabel(tid) {
  const t = parseTrackId(tid);
  if (!t) return "";
  const l = (LAYOUT_LIST.find((x) => x.id === t.layout) || getLayout(t.layout));
  const family = l ? l.family : "";
  const own = Object.hasOwn(SCRIPTS, t.script) ? SCRIPTS[t.script].name : "Latin";
  const ownFamily = Object.values(SCRIPTS).some((x) => x.name === family) ? family : "Latin";
  const alphabet = own === ownFamily ? "" : ` in ${own}`;
  return `${layoutName(t.layout)}${alphabet}${t.input === "touch" ? " on a touch screen" : ""}`;
}
/* "55 up to 60 wpm" (release 243: 60 begins the next level), in the person's speed unit (util/speed-unit.js):
   a level is defined in wpm, and shown in the unit like every speed. */
export function bandWords(level, unit = speedUnit()) {
  const [lo, hi] = levelBand(level);
  return `${ruleValue(lo, unit)} up to ${ruleText(hi, unit)}`;
}
/* An effective speed, rounded once as every speed is: "57.31 wpm". */
export const effSpeed = (wpm, unit = speedUnit()) => `${speedValue(wpm, unit)} ${unit}`;
/* "English", "Spanish": a language code from a list id, in words. */
export function languageName(code) {
  try {
    const n = new Intl.DisplayNames(["en"], { type: "language" }).of(code);
    if (n && n !== code) return n;
  } catch {}
  return code === "en" ? "English" : String(code || "English");
}
/* "Level 12 on QWERTY (US)". */
export const levelOn = (level, tid) => `Level ${fmt(level)} on ${trackLabel(tid)}`;
/* "3.2 wpm to level 13". */
export function toNext(level, wpm, unit = speedUnit()) {
  const gap = Math.max(0.1, masteryTarget(level) - (Number(wpm) || 0));
  return `${effSpeed(gap, unit)} to level ${fmt(level + 1)}`;
}

/* How far the measured speed moved in a run: the speed after it less the
   speed before it (the recorder keeps both, as `wpm` and `wpmBefore`), or
   null when there is no speed before (a first reading). The sign is a
   plain minus sign when the speed fell, never a dash. `none` is true when
   the move shows as nothing at the places a speed is shown. */
export function speedChange(xp, unit = speedUnit()) {
  if (!xp || xp.wpm == null || xp.wpmBefore == null) return null;
  const now = Number(xp.wpm), before = Number(xp.wpmBefore);
  if (!Number.isFinite(now) || !Number.isFinite(before)) return null;
  const d = now - before;
  const shown = speedValue(Math.abs(d), unit);
  const none = !(Number(String(shown).replace(/,/g, "")) > 0);
  return { d, none, up: !none && d > 0, down: !none && d < 0, text: none ? "No change" : `${d > 0 ? "+" : "\u2212"}${shown} ${unit}`, words: none ? "no change" : `${d > 0 ? "up" : "down"} ${shown} ${unit}` };
}
/* The measured speed with its name: "61.80 wpm measured speed". */
export const measuredText = (wpm, unit = speedUnit()) => `${effSpeed(wpm, unit)} measured speed`;
/* The run's reason for a move, kept only when it agrees with the way the
   speed moved: the reason was worked out for the sum, which can rise
   while the speed dips a little. */
const reasonFor = (xp, ch) => (xp.reason && ch && (xp.change > 0) === ch.up && (xp.change < 0) === ch.down ? String(xp.reason) : "");
const ONE_RUN = "One run moves your measured speed only a little; a few runs in a row show a real change.";

/* A thin bar: how far the effective speed is into its level's band.
   Decorative (aria-hidden): the sentence beside it says the same. */
export function levelMeterHtml(level, wpm) {
  const [lo, hi] = levelBand(level);
  const pct = Math.max(0, Math.min(100, ((Number(wpm) - lo) / (hi - lo)) * 100));
  return `<span class="xp-meter" aria-hidden="true"><span class="xp-meter__fill" style="width:${pct.toFixed(1)}%"></span></span>`;
}

/* The Earned section's measured speed tally (release 346; fx/tallies.js),
   in words, for its tooltip and a screen reader: "Measured speed on
   QWERTY (US): 61.80 wpm before this run, 62.20 wpm now. Level 12 on
   QWERTY (US): 55 up to 60 wpm." Plain text; the tally escapes it. For a
   run whose measured speed went up. */
export function xpTallyTip(xp, unit = speedUnit()) {
  const level = xp.level >= 1 ? ` ${xp.levelBefore >= 1 && xp.level > xp.levelBefore ? "New level. " : ""}${levelOn(xp.level, xp.track)}: ${bandWords(xp.level, unit)}.` : "";
  const ch = speedChange(xp, unit);
  const why = reasonFor(xp, ch);
  const lead = `Measured speed on ${trackLabel(xp.track)}: `;
  const body = ch ? `${effSpeed(xp.wpmBefore, unit)} before this run, ${effSpeed(xp.wpm, unit)} now.` : `${effSpeed(xp.wpm, unit)} now.`;
  return `${lead}${body}${level}${why ? ` ${why.replace(/\.?$/, ".")}` : ""}`;
}
/* How far a speed is into a level's band, in percent, for the tally's
   bar: the speed before the run is read in the band of the level after
   it, so the bar slides from where it was (from 0 after a new level). */
export function levelPercent(level, wpm) {
  const [lo, hi] = levelBand(level);
  return Math.max(0, Math.min(100, ((Number(wpm) - lo) / (hi - lo)) * 100));
}

/* Why a run did not count toward the level and measured speed, in a sentence. */
const SKIPPED = {
  flagged: "This run was flagged as unusual, so it counts toward nothing.",
  assisted: "Runs with assists count toward your stats but not your level.",
  modified: "Runs with modifiers count toward your stats but not your level.",
  script: "Runs in this alphabet count toward your stats but not a level. Levels are kept for the Latin, Cyrillic, and Greek alphabets.",
  short: "A run needs 10 seconds of typing to count toward your level.",
  failed: "A failed run counts toward nothing.",
};

/* The measured speed's row in the Earned section of Details
   (the owner, December 12, 2026: it belongs in the earned section), for a
   run whose measured speed did not rise; a rise is the tally's
   (fx/tallies.js). A short figure on one line and, beside it, the move
   ("\u22120.40 wpm" or "No change"); every word of the old line in its
   tooltip: { value, gain, tip }, with `why`, a line in sight, when there is
   no speed yet; or null for a run with nothing to say. */
export function xpEarnedFigure(xp, unit = speedUnit()) {
  if (!xp || xp.skipped === "none") return null;
  const said = [];
  let value, gain = "", why = "";
  if (xp.skipped) {
    value = "No change";
    said.push("No change to your measured speed.", SKIPPED[xp.skipped] || "");
  } else if (xp.pending) {
    value = "Not worked out";
    said.push("Measured speed not worked out.", "The word list it is measured against did not load. Your next run will show it.");
  } else if (xp.provisional) {
    value = "Measured speed";
    /* When, worked out from how fast this run was typed (the recorder's
       runsLeft); in sight, since "Soon" alone said nothing. */
    const n = Number(xp.runsLeft) || 0;
    why = `Shows after ${n ? `about ${fmt(n)}` : "a few"} more ${n === 1 ? "run" : "runs"} of 30 seconds.`;
    said.push(`Your level and measured speed on ${trackLabel(xp.track)} show once the site has seen enough of your typing.`);
  } else {
    const ch = speedChange(xp, unit);
    value = effSpeed(xp.wpm, unit);
    gain = ch ? ch.text : "";
    said.push(`Measured speed ${effSpeed(xp.wpm, unit)}${ch ? `, ${ch.words}` : ""}.`);
    const why = reasonFor(xp, ch);
    if (why) said.push(why.replace(/\.?$/, "."));
    if (xp.langChanged && xp.lang) said.push(`Your level on ${trackLabel(xp.track)} is now measured on everyday ${languageName(xp.lang)}, the language you type most on it.`);
    if (ch && ch.down && !why) said.push(ONE_RUN);
  }
  if (xp.level >= 1 && !xp.provisional) {
    const up = xp.levelBefore >= 1 && xp.level > xp.levelBefore;
    const first = !(xp.levelBefore >= 1) && !xp.skipped;
    const down = xp.levelBefore >= 1 && xp.level < xp.levelBefore;
    const what = `${levelOn(xp.level, xp.track)}: ${bandWords(xp.level, unit)}`;
    said.push(up ? `New level. ${what}.` : first ? `Your first level. ${what}.` : down ? `${what}, down from level ${fmt(xp.levelBefore)}.` : `${what}.`);
  }
  return { value, gain, why, tip: said.filter(Boolean).join(" ") };
}

/* The results card's line, from the `xp` the recorder put in its meta
   (engine/session-recorder.js, skillStep). The change is always shown,
   gain or loss, with its reason when one is clear (the owner's decision
   of 7 November). Nothing for a run that was not saved. */
export function xpResultHtml(xp, unit = speedUnit()) {
  if (!xp || xp.skipped === "none") return "";
  const parts = [];
  let head;
  let data = "";
  if (xp.skipped) {
    head = "No change to your measured speed";
    parts.push(SKIPPED[xp.skipped] || "");
  } else if (xp.pending) {
    head = "Measured speed not worked out";
    parts.push("The word list it is measured against did not load. Your next run will show it.");
  } else if (xp.provisional) {
    head = "Level and measured speed soon";
    parts.push(`Your level on ${esc(trackLabel(xp.track))} shows after a few more runs of 30 seconds or more.`);
  } else {
    const ch = speedChange(xp, unit);
    data = ` data-xp="${Math.max(0, Math.round(Number(xp.xp) || 0))}" data-change="${xp.change == null ? "" : Math.round(xp.change)}"`;
    /* A gain is its own span: the earned row under the numbers says it
      too, so the card hides it here while that row shows the speed
      (results-card.css, data-earned-xp). */
    const lead = `Measured speed ${effSpeed(xp.wpm, unit)}`;
    head = !ch ? lead : ch.up ? `${lead}<span class="results__xp-change">, up ${speedValue(Math.abs(ch.d), unit)} ${unit}</span>` : ch.down ? `${lead}, down ${speedValue(Math.abs(ch.d), unit)} ${unit}` : `${lead}, no change`;
    const why = reasonFor(xp, ch);
    if (why) parts.push(esc(why));
    if (xp.langChanged && xp.lang) parts.push(`Your level on ${esc(trackLabel(xp.track))} is now measured on everyday ${esc(languageName(xp.lang))}, the language you type most on it.`);
    if (ch && ch.down && !why) parts.push(ONE_RUN);
  }
  let level = "";
  if (xp.level >= 1 && !xp.provisional) {
    const up = xp.levelBefore >= 1 && xp.level > xp.levelBefore;
    const first = !(xp.levelBefore >= 1) && !xp.skipped;
    const down = xp.levelBefore >= 1 && xp.level < xp.levelBefore;
    const what = `${esc(levelOn(xp.level, xp.track))}: ${bandWords(xp.level, unit)}`;
    level = up ? `New level. ${what}.` : first ? `Your first level. ${what}.` : down ? `${what}, down from level ${fmt(xp.levelBefore)}.` : `${what}.`;
  }
  return `<p class="results__xp" id="tt-xp"${data}>`
    + `<span class="results__xp-gain">${head}.</span>`
    + (parts.filter(Boolean).length ? ` <span class="results__xp-why">${parts.filter(Boolean).join(" ")}</span>` : "")
    + (level ? ` <span class="results__xp-level">${level}</span>` : "")
    + (xp.level >= 1 && !xp.provisional && Number.isFinite(Number(xp.wpm)) ? levelMeterHtml(xp.level, xp.wpm) : "")
    + `</p>`;
}
