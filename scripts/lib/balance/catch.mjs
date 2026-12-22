/* Catch the Word, played by the scripted typist (scripts/check-balance.mjs).
   It takes the word nearest the ground, or a bonus word, types it
   through, and looks up for the next. */
import { readFileSync } from "node:fs";
import { makeRound, points } from "../../../src/assets/js/games/catch-rules.js";
import { cleanWords, firstKey } from "../../../src/assets/js/games/words.js";
import { mulberry, typist } from "./typist.mjs";

const raw = JSON.parse(readFileSync(new URL("../../../src/data/words/en-1k.json", import.meta.url), "utf8"));
const WORDS = cleanWords(Array.isArray(raw) ? raw : raw.words);

export function play({ wpm, pace = null, seed, mode, most = 8, lapse, forMs = 360000 }) {
  const rand = mulberry(seed * 7919 + 23);
  const me = typist({ wpm, rand, lapse });
  let target = null, at = 0, nextKey = 0, t = 0, end = "", combo = 0, score = 0;
  const round = makeRound({
    mode, pace, rand, keyOf: firstKey,
    pick: ({ min, max, avoid }) => {
      const fit = WORDS.filter((w) => w.length >= min && w.length <= max && !avoid(w));
      return fit[Math.floor(rand() * fit.length)] || null;
    },
    on: (what, w) => {
      if (what === "over") end = w;
      if (what === "miss" || what === "pass") {
        if (what === "miss") combo = 0;
        if (w === target) { target = null; nextKey = t + me.see() + me.freezes(); }
      }
    },
  });
  round.start(most);
  const DT = 20;
  const near = (w) => (round.single ? w.left : (1 - w.p) * w.fallMs);
  while (!round.over && t < forMs) {
    t += DT;
    round.step(DT, t, most);
    if (round.over) break;
    if (!target) {
      if (!round.live.length) { nextKey = 0; continue; }
      target = round.live.slice().sort((a, b) => near(a) - near(b))[0];
      at = 0;
      nextKey = Math.max(nextKey, t + (round.live.length > 1 ? me.on() : me.see()));
    }
    if (t < nextKey) continue;
    if (me.slips()) combo = 0; else at++;
    if (at >= target.text.length) {
      combo++;
      score += points(target.text, combo);
      round.caught(target);
      target = null;
      nextKey = 0;
      continue;
    }
    nextKey = t + me.gap();
  }
  return { won: end === "won", lost: end === "lost", seconds: t / 1000, score, ...round.counts };
}

const N = 200;
export const table = (o) => {
  let won = 0, secs = 0, caught = 0, score = 0;
  for (let i = 1; i <= N; i++) { const r = play({ ...o, seed: i }); won += r.won ? 1 : 0; secs += r.seconds; caught += r.caught; score += r.score; }
  return { win: Math.round((won / N) * 100), secs: Math.round(secs / N), caught: Math.round(caught / N), score: Math.round(score / N) };
};

export function check(chk, say) {
  /* Classic on a phone has room for five words at once, on a wide screen
     for eight. */
  for (const [mode, most] of [["classic", 8], ["classic", 5], ["defuse", 8]]) for (const pace of [20, 40, 70, 110]) {
    const [slow, at, fast] = [0.85, 1, 1.15].map((m) => table({ wpm: pace * m, pace, mode, most }));
    say(`${mode}${most === 5 ? ", phone" : ""}, pace ${pace}: ${[slow, at, fast].map((x) => `${x.win}% (${x.secs} s, ${x.caught})`).join(", ")}`);
    chk(slow.win <= 40 && at.win >= 30 && at.win <= 90 && fast.win >= 70, `${mode} with room for ${most} at pace ${pace}: a slower typist mostly loses, one at the pace has a fair chance, a faster one mostly wins`, [slow.win, at.win, fast.win].join(", "));
    chk(slow.win < at.win && at.win <= fast.win, `${mode} with room for ${most} at pace ${pace}: speed pays`);
  }
  /* Sprint: the next word comes when one is caught, so the score follows
     speed. It scored the same at 40, 70 and 110 wpm until then. */
  const speeds = [20, 40, 70, 110].map((wpm) => ({ wpm, ...table({ wpm, mode: "sprint" }) }));
  say(`sprint: ${speeds.map((x) => `${x.wpm} wpm ${x.score} (${x.caught})`).join(", ")}`);
  chk(speeds.every((x, i) => !i || x.score >= speeds[i - 1].score * 1.25), "Sprint's score follows speed, a quarter more at each step at least", speeds.map((x) => x.score).join(", "));
}
