/* What a key does in Star by Star (plans/constellations.md). A story is a
   line for each star, typed as a line of a test is (running-line.js), by the
   person's own settings. The star of a line with a wrong key in it will hang
   in haze, whether or not the key was put right. A line that is done is done:
   Backspace never goes back into it.

   HOW CLEAR A STAR IS. 1 with no slip in its line, then 0.6, 0.35 and 0.12.
   A slip is a word with a wrong key in it, however many it has.

   WHAT IS KEPT, in a profile's gameStats.starbystar.figures, by the
   figure's short name: `w` the best speed, `c` the most stars clear, and `n`
   how often it was finished. A figure there is found. Nothing is taken away.

   Pure: no page, no canvas. */
import { typesLetter } from "./letters.js";
import { runningLine, HELD } from "./running-line.js";

export const CLEAR = Object.freeze([1, 0.6, 0.35, 0.12]);
/* An accented letter is typed by its plain key, and a curly mark by the
   straight one, as in the library. */
export const fold = (c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'");
export const tells = (typed, want) => fold(typed) === fold(want) || typesLetter(typed, want);

/* A figure's story, as its file writes it (figures/): a line for each star, in
   the order the stars go up, the star's letter first. `after` is what the end
   card says. The words are the site's own. */
export const tale = (con, lines, after) => Object.freeze({ con, lines: lines.trim().split("\n").map((v) => { const t = v.trim(), i = t.indexOf(" "); return [t.slice(0, i), t.slice(i + 1)]; }), after });

/* `how` is a line's settings (running-line.js). With none, the cursor waits
   at a wrong key and never goes back, as the account service judges a day's
   round. */
export function telling(story, how = HELD) {
  const lines = story.lines.map((l) => l[1]);
  const s = { line: 0, at: 0, slips: 0, bad: false, clears: [], done: false, lines, slipped: null, re: 0 };
  let row = runningLine(lines[0] || "", how, tells), words = new Set(), won = 0, spill = "";
  return {
    state: s,
    get row() { return row; },
    get text() { return lines[s.line] || ""; },
    get next() { return lines[s.line + 1] || ""; },
    want() { return s.done ? null : lines[s.line][s.at] ?? null; },
    /* Whether a key is the one wanted, with nothing changed. */
    takes(ch) { const w = s.done ? null : lines[s.line][s.at]; return w != null && tells(ch, w); },
    /* ignore | bad | right | word (the space after a word) | star | whole.
       A line's last key may be a wrong one: `s.bad` says so. `s.slipped` is
       the word a wrong key fell in, and `s.re` how many keys judged wrong
       before were right after all. */
    key(ch) {
      s.slipped = null; s.re = 0;
      if (s.done) return "ignore";
      const text = lines[s.line], over = spill; spill = "";
      /* A letter too many in a line's last word, or no space before it, leaves
         that word's own last letter over: it is no mistake in the next line. */
      if (over && tells(ch, over) && !tells(ch, text[0])) return "ignore";
      const r = row.key(ch);
      if (r.res === "ignore") return "ignore";
      s.at = row.cursor; s.re = r.re; s.bad = r.res === "bad";
      if (s.bad) { s.slipped = row.wordAt(r.at); words.add(s.slipped); s.slips = words.size; }
      if (!row.done) return s.bad ? "bad" : text[s.at] === " " ? "word" : "right";
      won += row.credit(); spill = tells(ch, text.at(-1)) ? "" : text.at(-1);
      s.clears.push(CLEAR[Math.min(CLEAR.length - 1, s.slips)]);
      s.line++; s.at = 0; s.slips = 0; words = new Set();
      if (s.line === lines.length) { s.done = true; return "whole"; }
      row = runningLine(lines[s.line], how, tells);
      return "star";
    },
    /* The letters of whole right words, and the right start of the one in
       hand: what the speed is taken from, as a test's is. */
    credit: () => won + (s.done ? 0 : row.credit()),
    /* Backspace, or a word of it: did anything change? */
    back(wide) {
      if (s.done || !(row.back(wide) || s.bad)) return false;
      s.at = row.cursor; s.bad = false;
      return true;
    },
  };
}

/* A telling played again from its keys, for the account service: what the
   story's own rules make of them. `ms` is the time of the last star. */
export function replayTelling(story, events, how = HELD) {
  const g = telling(story, how), out = { rights: 0, wrongs: 0, clear: 0, done: false, ms: 0 };
  for (const [t, k] of events) {
    if (!g.state.done && (k === "\b" || k === "\u007f")) { g.back(k === "\u007f"); continue; }
    if (g.state.done || k.length !== 1 || k < " ") continue;
    const r = g.key(k); if (r === "bad") out.wrongs++; else if (r !== "ignore") { out.rights++; out.ms = t; }
    out.rights += g.state.re; out.wrongs -= g.state.re;
  }
  out.clear = g.state.clears.filter((c) => c === 1).length; out.done = g.state.done;
  return out;
}

const whole = (v, most) => Math.max(0, Math.min(most, Math.round(Number(v) || 0)));
/* What a profile holds, cleaned: only figures there are, only numbers. */
export function cleanFound(raw, stars) {
  const out = {}, f = raw && typeof raw === "object" && raw.figures && typeof raw.figures === "object" ? raw.figures : {};
  for (const con of Object.keys(stars)) { const v = f[con]; if (v && typeof v === "object" && Number(v.n) > 0) out[con] = { w: whole(v.w, 400), c: whole(v.c, stars[con]), n: whole(v.n, 1e6) }; }
  return out;
}
export function withRound(found, con, { wpm, clear }) {
  const was = found[con] || { w: 0, c: 0, n: 0 };
  return { ...found, [con]: { w: Math.max(was.w, whole(wpm, 400)), c: Math.max(was.c, clear), n: was.n + 1 } };
}
/* The next figure to offer: the first not found yet, from `after` on round;
   when all are found, the one that follows. */
export function nextFigure(order, found, after = null) {
  const i = order.indexOf(after), from = Array.from({ length: order.length }, (_, k) => order[(i + 1 + k) % order.length]);
  return from.find((c) => !found[c]) || from[0];
}
