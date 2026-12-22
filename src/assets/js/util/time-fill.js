/* The reading and typing times, made the person's own (the owner's
   request of 9 November 2026). The page's HTML says how long a text
   takes at 40 wpm (util/time-text.js, written at build time, true for a
   visitor with no runs); this writes the same line over it at the
   person's recent speed, in their unit, and with the time left from
   their place where a page gives one. Nothing is stored and nothing
   leaves the browser: the speed is worked out from the runs this
   profile already keeps, each time a page opens, so it follows the
   person as they get faster.

   The markup it reads:
     [data-time-est]     a whole line: data-time-chars, data-time-words,
                         and data-time-left (characters still to type)
                         when a page knows the place
     [data-time-scoped]  "This page: ...", data-time-label naming the part
     [data-time-type]    a list row's "about 49 hours to type", with
                         data-time-left for a text in progress; inside a
                         [data-time-wrap], its short form ("49 hr") and
                         the wrap's tooltip are written too
     [data-time-basis]   a list's "Typing times at 40 wpm."
     [data-time-row]     a row of a time table (the book details): its
                         data-time-chars and data-time-words, and
                         data-time-left, fill the [data-time-cell="read"]
                         and [data-time-cell="type"] cells inside it
     [data-time-note]    the line under such a table: "Times at your
                         recent speed, 432.50 cpm." */

import { getActive } from "../profiles.js";
import { speedUnit, speedText, ruleText } from "./speed-unit.js";
import { DEFAULT_WPM, timeLine, scopedLine, typeTime, typeShort, typeTip, readCell, typeCell } from "./time-text.js";

/* How many runs the recent speed is taken from, and how few will do. */
export const RECENT_RUNS = 20;
export const MIN_RUNS = 3;

/* The person's recent speed: the middle (median) of the speeds of their
   last RECENT_RUNS saved runs of any kind, a flagged run left out. The
   middle rather than the average, so one stumble or one sprint does not
   swing it. Null with fewer than MIN_RUNS. */
export function recentSpeed(profile) {
  const p = profile || getActive() || {};
  const runs = Array.isArray(p.sessions) ? p.sessions : [];
  const got = [];
  for (const s of runs) {
    if (!s || s.suspect) continue;
    const w = Number(s.wpm);
    if (!(w > 0) || w > 300) continue;
    got.push(w);
    if (got.length >= RECENT_RUNS) break;
  }
  if (got.length < MIN_RUNS) return null;
  got.sort((a, b) => a - b);
  const mid = got.length >> 1;
  const m = got.length % 2 ? got[mid] : (got[mid - 1] + got[mid]) / 2;
  return Math.max(1, m);
}

/* The speed the times use now: { wpm, own, speed } where speed is the
   text: the person's own speed as any speed shows ("48.35 wpm"), or
   the default as a rule's speed ("40 wpm"). */
export function speedNow(profile) {
  const own = recentSpeed(profile);
  const wpm = own || DEFAULT_WPM;
  return { wpm, own: !!own, speed: own ? speedText(wpm, speedUnit()) : ruleText(wpm, speedUnit()) };
}

const numAttr = (el, name) => {
  const v = el.getAttribute(name);
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* Write every time under `root` (the document by default). */
export function fillTimes(root, profile) {
  const r = root || document;
  if (!r || !r.querySelectorAll) return;
  const s = speedNow(profile);
  const put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  /* A whole line, each half in its own .time-est__part, as the HTML has
     it (eleventy.config.js, timeLine). */
  const putParts = (el, t) => {
    if (el.textContent === t && el.querySelector(".time-est__part")) return;
    el.replaceChildren(...t.split(" · ").flatMap((x, i) => {
      const s = document.createElement("span");
      s.className = "time-est__part";
      s.textContent = x;
      return i ? [" · ", s] : [s];
    }));
  };
  r.querySelectorAll("[data-time-est]").forEach((el) => {
    putParts(el, timeLine({ chars: numAttr(el, "data-time-chars") || 0, words: numAttr(el, "data-time-words") || 0, left: numAttr(el, "data-time-left"), wpm: s.wpm, speed: s.speed, own: s.own }));
  });
  r.querySelectorAll("[data-time-scoped]").forEach((el) => {
    put(el, scopedLine({ label: el.getAttribute("data-time-label") || "This part", chars: numAttr(el, "data-time-chars") || 0, words: numAttr(el, "data-time-words") || 0, wpm: s.wpm }));
  });
  r.querySelectorAll("[data-time-type]").forEach((el) => {
    const chars = numAttr(el, "data-time-chars") || 0, left = numAttr(el, "data-time-left");
    put(el, typeTime(chars, s.wpm, left));
    /* A list row's short form and its tooltip, beside the words (time.njk). */
    const wrap = el.closest("[data-time-wrap]");
    if (!wrap) return;
    const short = wrap.querySelector(".time-est__short");
    if (short) put(short, typeShort(chars, s.wpm, left));
    const tip = typeTip(chars, s.wpm, left, s.speed);
    if (wrap.getAttribute("data-tip") !== tip) {
      wrap.setAttribute("data-tip", tip);
      if (wrap._tippy) wrap._tippy.setContent(tip);
    }
  });
  r.querySelectorAll("[data-time-row]").forEach((row) => {
    const chars = numAttr(row, "data-time-chars") || 0, words = numAttr(row, "data-time-words") || 0;
    const read = row.querySelector('[data-time-cell="read"]'), type = row.querySelector('[data-time-cell="type"]');
    if (read) put(read, readCell(words));
    if (type) put(type, typeCell(chars, s.wpm, numAttr(row, "data-time-left")));
  });
  r.querySelectorAll("[data-time-note]").forEach((el) => {
    put(el, s.own ? `Times at your recent speed, ${s.speed}.` : `Times at ${s.speed}.`);
  });
  r.querySelectorAll("[data-time-basis]").forEach((el) => {
    put(el, `Typing times at ${s.speed}${s.own ? ", your recent speed" : ""}.`);
  });
}
