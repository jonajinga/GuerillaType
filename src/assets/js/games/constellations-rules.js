/* What a key does in Star by Star (plans/constellations.md). A story is a
   line for each star. A right key moves on; a wrong key moves nothing and is
   counted, and the star of that line will hang in haze. A space typed before
   a line's first letter costs nothing, since a hand that has typed a full
   stop goes on to the space.

   HOW CLEAR A STAR IS. 1 with no slip in its line, then 0.6, 0.35 and 0.12.
   Two wrong keys at one letter are one slip: it is one mistake, made twice.

   WHAT IS KEPT, in a profile's gameStats.starbystar.figures, by the
   figure's short name: `w` the best speed, `c` the most stars clear, and `n`
   how often it was finished. A figure there is found. Nothing is taken away.

   Pure: no page, no canvas. */
import { typesLetter } from "./letters.js";

export const CLEAR = Object.freeze([1, 0.6, 0.35, 0.12]);
/* An accented letter is typed by its plain key, and a curly mark by the
   straight one, as in the library. */
export const fold = (c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'");
export const tells = (typed, want) => fold(typed) === fold(want) || typesLetter(typed, want);

/* A figure's story, as its file writes it (figures/): a line for each star, in
   the order the stars go up, the star's letter first. `after` is what the end
   card says. The words are the site's own. */
export const tale = (con, lines, after) => Object.freeze({ con, lines: lines.trim().split("\n").map((v) => { const t = v.trim(), i = t.indexOf(" "); return [t.slice(0, i), t.slice(i + 1)]; }), after });

export function telling(story) {
  const lines = story.lines.map((l) => l[1]);
  const s = { line: 0, at: 0, slips: 0, bad: false, clears: [], done: false, lines };
  let missed = -1;
  return {
    state: s,
    get text() { return lines[s.line] || ""; },
    get next() { return lines[s.line + 1] || ""; },
    want() { return s.done ? null : lines[s.line][s.at]; },
    /* ignore | bad | right | word (the space after a word) | star | whole */
    key(ch) {
      if (s.done) return "ignore";
      const text = lines[s.line];
      if (s.at === 0 && ch === " ") return "ignore";
      if (!tells(ch, text[s.at])) { s.bad = true; if (missed !== s.at) { missed = s.at; s.slips++; } return "bad"; }
      s.bad = false; s.at++;
      if (s.at < text.length) return text[s.at] === " " ? "word" : "right";
      s.clears.push(CLEAR[Math.min(CLEAR.length - 1, s.slips)]);
      s.line++; s.at = 0; s.slips = 0; missed = -1;
      if (s.line === lines.length) { s.done = true; return "whole"; }
      return "star";
    },
  };
}

/* A telling played again from its keys, for the account service: what the
   story's own rules make of them. `ms` is the time of the last star. */
export function replayTelling(story, events) {
  const g = telling(story), out = { rights: 0, wrongs: 0, clear: 0, done: false, ms: 0 };
  for (const [t, k] of events) {
    if (g.state.done || k.length !== 1 || k < " " || k === "\u007f") continue;
    const r = g.key(k); if (r === "bad") out.wrongs++; else if (r !== "ignore") { out.rights++; out.ms = t; }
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
