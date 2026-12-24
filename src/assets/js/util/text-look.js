/* How the text looks: Settings > How the text looks (plans/options.md,
   section 1, group 3, the owner's decision of 1 November 2026).

   Every one of these is display only: a token in the stage's data-look
   attribute that CSS reads (typing-surface.css), or, for all lines, a
   class the practice page already has. None changes what a key means,
   what is recorded or what a share link carries.

   Used by the practice page (practice-boot.js, which applies them), by
   Settings (settings-boot.js, which keeps the first paint up to date),
   and read back by the inline script in typing-shell.njk, which puts
   the same tokens on the stage before any module loads. */

import { firstPaintLive } from "./number-look.js";

const EFFECTS = ["fade", "glow"];

/* Highlight (Settings > How the text looks): the current word, and
   up to three words after it (plans/options.md, section 12). The setting
   was a switch for the current word; a profile's true reads as
   "current" and false, or anything unknown, as "off". */
export const HIGHLIGHTS = ["off", "current", "next", "next2", "next3"];
export function highlightOf(v) {
  if (v === true) return "current";
  return HIGHLIGHTS.includes(v) ? v : "off";
}
/* How many words after the current one carry the band. */
const AHEAD = { next: "next-one", next2: "next-two", next3: "next-three" };

/* The data-look tokens for a profile's preferences, in a fixed order:
   "smooth word next-two flip colorful fx-fade". Empty when every one
   is off. The words after the current one are marked by the stylesheet
   alone, from the current word's mark (typing-surface.css), so a key
   costs no more with three words lit than with one. */
export function lookTokens(prefs) {
  const p = prefs || {};
  const out = [];
  if (p.smoothLines === true) out.push("smooth");
  const hl = highlightOf(p.highlightWord);
  if (hl !== "off") out.push("word");
  if (AHEAD[hl]) out.push(AHEAD[hl]);
  if (p.flipColors === true) out.push("flip");
  if (p.colorfulWords === true) out.push("colorful");
  if (EFFECTS.includes(p.typedEffect)) out.push("fx-" + p.typedEffect);
  /* sharp: the words stay clear while the text lacks the keyboard
     (Blur the text until it has focus, off; release 221). */
  if (p.focusBlur === false) out.push("sharp");
  return out.join(" ");
}

/* What the first paint needs to draw the page as the page's script
   will (the inline script in typing-shell.njk reads these from
   tt:first-test): v, the tokens; a, every line of a word test shown;
   z, the on-screen keyboard's size when it is smaller than its
   full width, so its room is right from the first paint; f, its
   finger colors and their legend over it; r, the
   readouts above the text (readoutTokens), which decide how many lines
   that row takes on a narrow screen; h and b, Hide UI and Hide the
   mode bar, which take the bar away; lc and lo, the color and strength
   of the timer and the live numbers (util/number-look.js); g, British
   spelling. `extra.speed` says whether live speed is on (profiles.js
   liveSpeedOn, which needs the whole profile). */
export function firstPaintLook(prefs, extra) {
  const p = prefs || {};
  const out = {};
  const v = lookTokens(p);
  if (v) out.v = v;
  if (p.showAllLines === true) out.a = 1;
  const z = Number(p.keyboardSize);
  if (Number.isFinite(z) && z >= 0.5 && z < 1) out.z = Math.round(z * 100) / 100;
  /* f: finger colors, whose legend strip sits above the keyboard. */
  const rest = !!(extra && extra.fingers === "rest");
  if (p.showVirtualKeyboard && p.keyboardFingerColors && !rest) out.f = 1;
  /* nf: no finger colors, for the keyboard a lesson shows with the hands
     (viz/hand-guide.js, lessonKeyboardWanted), which has them otherwise. */
  if (!p.showVirtualKeyboard && (p.keyboardFingerColors === false || rest)) out.nf = 1;
  /* fm: they rest on the build, and a lesson shows them as marks (keyboards/aids.js). */
  if (rest) out.fm = 1;
  const r = readoutTokens(p, extra);
  if (r) out.r = r;
  if (p.hideUI === true) out.h = 1;
  else if (p.hideToolbar === true) out.b = 1;
  Object.assign(out, firstPaintLive(p));
  /* g: British spelling, so the first paint draws English 1k's words
     as the page's script will (practiceShell.firstWordsGb). */
  if (p.britishSpelling === true) out.g = 1;
  /* hg: the hand guide when it is not the default (in the lessons that
     teach the keys), so the first paint keeps its room or does not. */
  if (p.handGuide === "on" || p.handGuide === "off") out.hg = p.handGuide;
  return out;
}

/* The readouts above the text, as tokens: "wpm acc burst avg-both
   style-bar timer-text". Empty for the defaults (the time alone, as
   text, with the bar under the text). */
const AVG = ["speed", "acc", "both"];
const STYLES = ["bar", "corner"];
const TIMERS = ["bar", "text", "off"];
export function readoutTokens(prefs, extra) {
  const p = prefs || {};
  const out = [];
  if (extra && extra.speed) out.push("wpm");
  if (p.showLiveAccuracy === true) out.push("acc");
  if (p.showLiveBurst === true) out.push("burst");
  if (AVG.includes(p.showAverage)) out.push("avg-" + p.showAverage);
  if (STYLES.includes(p.liveStyle)) out.push("style-" + p.liveStyle);
  if (TIMERS.includes(p.timerStyle)) out.push("timer-" + p.timerStyle);
  return out.join(" ");
}

/* Colorful words: the bright text in the theme's accent, or as near to
   it as still reads at 4.5:1 on every surface it can sit on (the page,
   and the current word's band). Mixed step by step toward the text
   color, which every theme already keeps at 4.5:1 (check-themes.mjs);
   a built theme whose own text is fainter than that gets its text
   color, the best there is. Tokens are 6-digit hex in every theme and
   in the theme builder; anything else returns null and the CSS keeps
   the text color. */
const hex = (v) => {
  const m = /^#([0-9a-f]{6})$/i.exec(String(v || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lum = (c) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function readableAccent(accent, text, papers) {
  const a = hex(accent), t = hex(text), bgs = (papers || []).map(hex).filter(Boolean);
  if (!a || !t || !bgs.length) return null;
  for (let i = 20; i >= 0; i--) {
    const k = i / 20;
    const c = a.map((v, j) => Math.round(v * k + t[j] * (1 - k)));
    if (bgs.every((bg) => contrast(c, bg) >= 4.5)) return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  return "#" + t.map((v) => v.toString(16).padStart(2, "0")).join("");
}
