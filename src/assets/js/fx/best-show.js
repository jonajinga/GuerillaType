/* The show for a new best (the owner, December 23, 2026: "make it world
   class and worthy of celebration"): which show a deed gets, and what goes
   up when. Pure: figures in, a list of events out. The picture
   (fx/best-sky.js) and the sound (fx/best-sound.js) both play this one
   list, so what is heard is what is seen.

   THE STEPS, smallest first. A show is as large as what was done, so a
   large one keeps its worth.

     first   the first result of a kind of test. It beat nothing yet, so
             it gets a welcome: one small gold shell.
     best    a best by a little. The commonest, and earned: one good
             shell under the number and two small ones after it.
     leap    a best by a lot: LEAP of the old one or more. The gain is
             the news, so the shells write it.
     top     the fastest of every kind of test, by a person who types
             more than one kind. No number of theirs is higher.
     round   the first time past a round number, in the person's own
             unit. It happens once ever, so the shells write the number.
     place   first on a board. It was won from other people, and it is
             the rarest: "1st", and the longest finish.

   IN ONE SITTING. A second show within SITTING_MS that is no larger than
   one already seen is a step smaller, and from the third on it is the
   `first` show, short and soft. A larger deed than any before it in the
   sitting, a round number and a first place are always given whole. */

export const STEPS = Object.freeze(["first", "best", "leap", "top", "round", "place"]);
export const LEAP = 0.05;
export const SITTING_MS = 30 * 60 * 1000;
/* How long each lasts, in seconds, from the card's first frame to the last
   spark. The first 0.6 s are the climb, while the card's number counts. */
export const LASTS = Object.freeze({ first: 2.2, best: 2.7, leap: 3.7, top: 4.6, round: 4.8, place: 5.6 });
export const LAND = 0.6;
/* Two glows are never closer than this: under three in a second. */
export const GLOW_GAP = 0.36;

/* The round numbers of each unit, all worth a show of their own. */
const ROUND = { wpm: 10, cpm: 50, wps: 0.5, cps: 1, wph: 500 };
/* The highest round number passed between two speeds in the unit, or 0.
   The first few steps up from nothing are not marks of anything. */
export function roundPassed(before, now, unit = "wpm") {
  const by = ROUND[unit];
  if (!by || !(before > 0) || !(now > before)) return 0;
  const mark = Math.floor(now / by + 1e-9) * by;
  return mark > before && mark >= by * 3 ? mark : 0;
}

/* The step a run has earned. `now`, `prev` (the best it beat, in the
   unit) and `top` (the fastest of any kind before it); `kinds` is how many
   kinds of test the person has a best in; `place` is 1 for first. */
export function stepOf({ now = 0, prev = 0, top = 0, kinds = 1, unit = "wpm", place = 0 } = {}) {
  if (place === 1) return { step: "place", say: "1st" };
  if (!(prev > 0)) {
    const r = roundPassed(top, now, unit);
    return r ? { step: "round", say: String(r) } : { step: "first", say: "" };
  }
  const r = roundPassed(Math.max(top, prev), now, unit);
  if (r) return { step: "round", say: String(r) };
  if (kinds > 1 && now > top && top > 0) return { step: "top", say: "" };
  if ((now - prev) / prev >= LEAP) return { step: "leap", say: "gain" };
  return { step: "best", say: "" };
}

/* What is given after what this sitting has already seen: `seen` is
   [{ at, rank }], newest last. */
export function inSitting(step, seen, now) {
  if (step === "round" || step === "place") return step;
  const rank = STEPS.indexOf(step);
  const lately = seen.filter((s) => now - s.at < SITTING_MS && now >= s.at);
  if (!lately.length || rank > Math.max(...lately.map((s) => s.rank))) return step;
  return lately.length > 1 ? "first" : STEPS[Math.max(0, rank - 1)];
}

/* A steady stream of chances from a seed, so a show can be played again
   exactly, and drawn at any moment of itself. */
export function chances(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GOLD = 0, RED = 1, GREEN = 2, BLUE = 3, WHITE = 4;

/* The show itself. `sky` is { w, h, fig: {x, y}, room: {x, y, w, h} }: the
   layer's size, the middle of the card's number, and the clearest room
   on the screen, where the shells write. Every event:

     shell   { t, x, y, from, lift, r, shape, c1, c2, loud, crackle, glow }
             leaves the ground at t, opens at t + lift
     figure  { t }                 sparks leave the card's own number
     write   { t, text, x, y, w, h }
     mine    { t, x, r, c1, c2 }   a fan of sparks up from the ground

   `extra` marks what a slow phone goes without. */
export function planShow(step, { w, h, fig, room, say = "", seed = 1 }) {
  const rand = chances(seed), out = [], lasts = LASTS[step];
  const u = Math.max(280, Math.min(780, Math.min(w * 1.05, h)));
  const between = (a, b) => a + (b - a) * rand();
  const at = (v, a, b) => Math.max(a, Math.min(b, v));
  const words = say && room.h > 0 ? room : null;
  const shell = (open, x, y, r, o = {}) => {
    /* Nothing opens over what the shells are writing. */
    if (words && !o.over && open > 0.9 && open < lasts - 1.6 && x + r * u > words.x && x - r * u < words.x + words.w && y + r * u > words.y && y - r * u < words.y + words.h) {
      if (words.w < w * 0.6) { y = words.y + words.h + r * u + 24; if (y > h * 0.88) x = w - x; } else y = Math.max(h * 0.1, words.y - r * u - 16);
    }
    const lift = o.lift || between(0.42, 0.55);
    /* Nor climbs through it: on a phone the rockets go up by the edges. */
    if (words && words.w >= w * 0.6 && open > 0.9) o = { ...o, from: x < w / 2 ? w * 0.03 : w * 0.97 };
    out.push({ kind: "shell", t: Math.max(0, open - lift), lift, x: at(x, w * 0.06, w * 0.94), y: at(y, h * 0.08, h * 0.9), from: o.from ?? x + (w / 2 - x) * 0.25, r: r * u, shape: o.shape || "plain", c1: o.c1 ?? GOLD, c2: o.c2 ?? WHITE, loud: o.loud ?? 0.5, crackle: !!o.crackle, life: o.life || 1.2, extra: !!o.extra });
  };
  const mine = (t, x, r, c1, c2) => out.push({ kind: "mine", t, x: x * w, r: r * u, c1, c2 });
  const wide = w >= 900;
  /* Out from the number: how far to a side is a place of its own. */
  const side = wide ? Math.min(w * 0.34, 480) : w * 0.36;
  const low = Math.min(h * 0.84, room.y + room.h * 0.5);

  /* The one that carries the news: it climbs as the number counts, and
     opens under it as the number lands. */
  const opening = (r, o) => { shell(LAND, fig.x, fig.y, r, { lift: LAND, from: fig.x + w * 0.02, loud: 0.85, ...o }); out.push({ kind: "figure", t: LAND, big: o.big ? 1 : 0 }); };
  const write = (t, text) => out.push({ kind: "write", t, text, ...room });

  if (step === "first") {
    opening(0.22, { shape: "willow", c1: GOLD, c2: GOLD, loud: 0.4, life: 0.95 });
  } else if (step === "best") {
    opening(0.34, { crackle: true });
    shell(1.05, fig.x - side, fig.y + h * 0.1, 0.15, { shape: "ring", c1: RED, c2: GOLD, loud: 0.35, life: 0.95 });
    shell(1.28, fig.x + side, fig.y + h * 0.05, 0.15, { shape: "ring", c1: BLUE, c2: GOLD, loud: 0.35, life: 0.95 });
  } else if (step === "leap") {
    opening(0.38, { crackle: true, big: true });
    write(1.0, say);
    shell(1.2, fig.x - side, fig.y - h * 0.02, 0.17, { shape: "crown", c1: RED, c2: GOLD, loud: 0.4 });
    shell(1.42, fig.x + side * 0.6, low, 0.13, { shape: "ring", c1: GREEN, c2: WHITE, loud: 0.3, life: 0.9, extra: true });
    shell(1.6, fig.x + side, fig.y - h * 0.04, 0.18, { shape: "crown", c1: BLUE, c2: GOLD, loud: 0.45 });
    shell(2.2, fig.x, fig.y + h * 0.04, 0.44, { shape: "willow", c1: GOLD, c2: WHITE, loud: 0.8, crackle: true, life: 0.95, lift: 0.6, over: true });
  } else {
    const long = step === "place" ? 1 : 0;
    const colors = [RED, BLUE, GREEN, GOLD];
    opening(0.42, { crackle: true, big: true });
    mine(0.62, 0.08, 0.5, GOLD, WHITE); mine(0.62, 0.92, 0.5, GOLD, WHITE);
    if (say) write(1.0, say);
    /* Outward from the number, then back: the middle of a show moves. */
    const walk = long ? 8 : 6;
    for (let i = 0; i < walk; i++) {
      const out1 = i % 2 ? 1 : -1, far = 0.45 + 0.55 * ((i >> 1) / Math.max(1, (walk >> 1) - 1));
      shell(1.15 + i * 0.21, fig.x + out1 * side * far, (i % 3 === 2 ? low : fig.y + h * between(-0.05, 0.16)), between(0.14, 0.2), { shape: ["crown", "ring", "palm", "plain"][i % 4], c1: colors[i % 4], c2: i % 2 ? GOLD : WHITE, loud: 0.4, life: 1, extra: i % 3 === 2 });
    }
    /* The finish: the ground answers, then gold over everything. */
    const fin = long ? 3.0 : 2.55;
    for (const [i, x] of [0.06, 0.3, 0.7, 0.94].entries()) mine(fin - 0.24 + i * 0.07, x, 0.62, colors[i], GOLD);
    shell(fin, fig.x - side * 0.85, fig.y + h * 0.03, 0.34, { shape: "willow", c2: WHITE, loud: 0.7, lift: 0.62, over: true, life: 1 });
    shell(fin + 0.12, fig.x + side * 0.85, fig.y + h * 0.03, 0.34, { shape: "willow", c2: WHITE, loud: 0.7, lift: 0.62, over: true, life: 1, extra: true });
    shell(fin + 0.42, fig.x, fig.y, 0.62, { shape: "willow", c2: WHITE, loud: 1, crackle: true, over: true, lift: 0.8, life: 1.05 });
    if (long) shell(fin + 0.95, fig.x, fig.y + h * 0.02, 0.5, { shape: "wide", c2: RED, loud: 0.95, crackle: true, over: true, lift: 0.7, life: 1.1 });
  }

  /* A glow with the loudest, and never three in a second. */
  let last = -9;
  for (const e of out.filter((e) => e.kind === "shell").sort((a, b) => a.t + a.lift - b.t - b.lift)) {
    const t = e.t + e.lift;
    e.glow = t - last >= GLOW_GAP;
    if (e.glow) last = t;
  }
  return { step, seed, u, lasts, events: out.sort((a, b) => a.t - b.t) };
}
