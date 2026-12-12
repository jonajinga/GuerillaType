/* How XP and levels are said, everywhere they appear: the results card,
   the stats page, the menu's line and the public profile. One file, so
   they all say the same thing in the same words; the numbers all come
   from engine/skill.js, through what the recorder stored.

   XP and levels measure skill (notes/xp-model.md): a level is a band of
   5 wpm of effective speed on one keyboard layout and kind of input,
   and XP goes down as well as up.

   Every value written into HTML here is a number this module formatted
   itself or a layout name from the site's own list, escaped, so the
   markup is safe to drop into the card's template. */

import { LAYOUT_LIST } from "../engine/layouts.js";
import { parseTrackId, levelBand, masteryTarget, SCRIPTS } from "../engine/skill.js";
import { speedUnit, speedValue, speedText, ruleValue, ruleText } from "../util/speed-unit.js";

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* "QWERTY (US)", or the id when the list does not know it. */
export function layoutName(id) {
  const l = LAYOUT_LIST.find((x) => x.id === id);
  return l ? l.name : String(id || "");
}
/* "QWERTY (US)", "QWERTY (US) on a touch screen", "QWERTY (US) in
   Cyrillic": the alphabet is named when it is not the layout's own (a
   Cyrillic layout typing Latin letters is "in Latin"). */
export function trackLabel(tid) {
  const t = parseTrackId(tid);
  if (!t) return "";
  const l = LAYOUT_LIST.find((x) => x.id === t.layout);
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

/* A thin bar: how far the effective speed is into its level's band.
   Decorative (aria-hidden): the sentence beside it says the same. */
export function levelMeterHtml(level, wpm) {
  const [lo, hi] = levelBand(level);
  const pct = Math.max(0, Math.min(100, ((Number(wpm) - lo) / (hi - lo)) * 100));
  return `<span class="xp-meter" aria-hidden="true"><span class="xp-meter__fill" style="width:${pct.toFixed(1)}%"></span></span>`;
}

/* The Earned section's XP tally (release 346; fx/tallies.js), in words,
   for its tooltip and a screen reader: "XP on QWERTY (US): 9,900 before
   this run, 10,007 now. Level 12 on QWERTY (US): 55 up to 60 wpm." Plain
   text; the tally escapes it. For a run whose XP went up. */
export function xpTallyTip(xp) {
  const now = Number(xp.xp) || 0, before = now - (Number(xp.change) || 0);
  const up = xp.levelBefore >= 1 && xp.level > xp.levelBefore;
  const level = xp.level >= 1 ? ` ${up ? "New level. " : ""}${levelOn(xp.level, xp.track)}: ${bandWords(xp.level)}.` : "";
  const why = xp.reason ? ` ${String(xp.reason).replace(/\.?$/, ".")}` : "";
  return `XP on ${trackLabel(xp.track)}: ${fmt(before)} before this run, ${fmt(now)} now.${level}${why}`;
}
/* How far a speed is into a level's band, in percent, for the tally's
   bar: the speed before the run is read in the band of the level after
   it, so the bar slides from where it was (from 0 after a new level). */
export function levelPercent(level, wpm) {
  const [lo, hi] = levelBand(level);
  return Math.max(0, Math.min(100, ((Number(wpm) - lo) / (hi - lo)) * 100));
}

/* Why a run did not count toward XP, in a sentence. */
const SKIPPED = {
  flagged: "This run was flagged as unusual, so it counts toward nothing.",
  assisted: "Runs with assists count toward your stats but not your level.",
  modified: "Runs with modifiers count toward your stats but not your level.",
  script: "Runs in this alphabet count toward your stats but not a level. Levels are kept for the Latin, Cyrillic and Greek alphabets.",
  short: "A run needs 10 seconds of typing to count toward your level.",
  failed: "A failed run counts toward nothing.",
};

/* XP's row in the Earned section of More about this run (the owner,
   December 12, 2026: "XP belongs in the earned section"), for a run
   whose XP did not rise; a rise is the XP tally's (fx/tallies.js). A
   short figure on one line, and every word of the old XP line in its
   tooltip: { value, tip }, or null for a run with nothing to say. */
export function xpEarnedFigure(xp) {
  if (!xp || xp.skipped === "none") return null;
  const said = [];
  let value;
  if (xp.skipped) {
    value = "No change";
    said.push("No change to XP.", SKIPPED[xp.skipped] || "");
  } else if (xp.pending) {
    value = "Not worked out";
    said.push("XP not worked out.", "The word list it is measured against did not load. Your next run will show it.");
  } else if (xp.provisional) {
    value = "Soon";
    said.push("XP and level soon.", `Your level on ${trackLabel(xp.track)} shows after a few more runs of 30 seconds or more.`);
  } else {
    const ch = xp.change == null ? null : Math.round(xp.change);
    value = ch == null ? fmt(xp.xp) : ch > 0 ? `${fmt(xp.xp)}, up ${fmt(ch)}` : ch < 0 ? `${fmt(xp.xp)}, down ${fmt(-ch)}` : `${fmt(xp.xp)}, no change`;
    said.push(`XP ${value}.`);
    if (xp.reason) said.push(String(xp.reason).replace(/\.?$/, "."));
    if (xp.langChanged && xp.lang) said.push(`Your level on ${trackLabel(xp.track)} is now measured on everyday ${languageName(xp.lang)}, the language you type most on it.`);
    if (ch != null && ch < 0 && !xp.reason) said.push("One run moves XP only a little; a few runs in a row show a real change.");
  }
  if (xp.level >= 1 && !xp.provisional) {
    const up = xp.levelBefore >= 1 && xp.level > xp.levelBefore;
    const first = !(xp.levelBefore >= 1) && !xp.skipped;
    const down = xp.levelBefore >= 1 && xp.level < xp.levelBefore;
    const what = `${levelOn(xp.level, xp.track)}: ${bandWords(xp.level)}`;
    said.push(up ? `New level. ${what}.` : first ? `Your first level. ${what}.` : down ? `${what}, down from level ${fmt(xp.levelBefore)}.` : `${what}.`);
  }
  if (Array.isArray(xp.parts) && xp.parts.length === 4 && !xp.skipped) said.push(`${fmt(xp.parts[0])} for speed, ${fmt(xp.parts[1])} for keys, ${fmt(xp.parts[2])} for words, ${fmt(xp.parts[3])} for consistency.`);
  return { value, tip: said.filter(Boolean).join(" ") };
}

/* The results card's line, from the `xp` the recorder put in its meta
   (engine/session-recorder.js, skillStep). The change is always shown,
   gain or loss, with its reason when one is clear (the owner's decision
   of 7 November). Nothing for a run that was not saved. */
export function xpResultHtml(xp) {
  if (!xp || xp.skipped === "none") return "";
  const parts = [];
  let head;
  let data = "";
  if (xp.skipped) {
    head = "No change to XP";
    parts.push(SKIPPED[xp.skipped] || "");
  } else if (xp.pending) {
    head = "XP not worked out";
    parts.push("The word list it is measured against did not load. Your next run will show it.");
  } else if (xp.provisional) {
    head = "XP and level soon";
    parts.push(`Your level on ${esc(trackLabel(xp.track))} shows after a few more runs of 30 seconds or more.`);
  } else {
    const ch = xp.change;
    data = ` data-xp="${Math.max(0, Math.round(Number(xp.xp) || 0))}" data-change="${ch == null ? "" : Math.round(ch)}"`;
    /* A gain is its own span: the earned row under the numbers says it
      too, so the card hides it here while that row shows the XP
      (results-card.css, data-earned-xp). */
    head = ch == null ? `XP ${fmt(xp.xp)}` : ch > 0 ? `XP ${fmt(xp.xp)}<span class="results__xp-change">, up ${fmt(ch)}</span>` : ch < 0 ? `XP ${fmt(xp.xp)}, down ${fmt(-ch)}` : `XP ${fmt(xp.xp)}, no change`;
    if (xp.reason) parts.push(esc(xp.reason));
    if (xp.langChanged && xp.lang) parts.push(`Your level on ${esc(trackLabel(xp.track))} is now measured on everyday ${esc(languageName(xp.lang))}, the language you type most on it.`);
    if (ch != null && ch < 0 && !xp.reason) parts.push("One run moves XP only a little; a few runs in a row show a real change.");
  }
  let level = "";
  if (xp.level >= 1 && !xp.provisional) {
    const up = xp.levelBefore >= 1 && xp.level > xp.levelBefore;
    const first = !(xp.levelBefore >= 1) && !xp.skipped;
    const down = xp.levelBefore >= 1 && xp.level < xp.levelBefore;
    const what = `${esc(levelOn(xp.level, xp.track))}: ${bandWords(xp.level)}`;
    level = up ? `New level. ${what}.` : first ? `Your first level. ${what}.` : down ? `${what}, down from level ${fmt(xp.levelBefore)}.` : `${what}.`;
  }
  const tip = Array.isArray(xp.parts) && xp.parts.length === 4 && !xp.skipped
    ? ` data-tip="${fmt(xp.parts[0])} for speed, ${fmt(xp.parts[1])} for keys, ${fmt(xp.parts[2])} for words, ${fmt(xp.parts[3])} for consistency."` : "";
  return `<p class="results__xp" id="tt-xp"${data}${tip}>`
    + `<span class="results__xp-gain">${head}.</span>`
    + (parts.filter(Boolean).length ? ` <span class="results__xp-why">${parts.filter(Boolean).join(" ")}</span>` : "")
    + (level ? ` <span class="results__xp-level">${level}</span>` : "")
    + (xp.level >= 1 && !xp.provisional && Number.isFinite(Number(xp.wpm)) ? levelMeterHtml(xp.level, xp.wpm) : "")
    + `</p>`;
}
