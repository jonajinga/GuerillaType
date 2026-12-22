/* Punctuation Storm's rules (games/storm.js draws them): when a fragment
   comes, how long it falls, and when the storm is over. No page here, so
   the balance gate (scripts/check-balance.mjs) plays the same rules.

   THE PACE. One fragment costs a typist at the round's pace a time that
   can be worked out: its keys, a key that takes Shift counting two, and a moment to
   read it. The storm asks for a share of that time, a little over a
   quarter at the start and more than all of it at the end, so it is as
   hard for one person as for another. It builds with time alone, and
   nothing in it changes with how well the round is going.

   THE FIRST 20 SECONDS bring one short fragment at a time. Clear it and
   the next comes; nothing piles up while the keys are being found.

   THE END. The storm blows out after 90 seconds: whoever still has a
   shield has outlasted it, and won.

   ENDLESS (makeEndless) is the storm as it was until December 22, 2026,
   kept as it was for whoever plays it, and so that its bests go on
   meaning what they meant: no pace, no gentle opening and no end. */
import { FRAGMENTS, pickFragment } from "../engine/punct-fragments.js";
import { PACE, clampPace, keyMs } from "./pace.js";

export const STORM = Object.freeze({
  LENGTH_MS: 90000,
  OPENING_MS: 20000,
  SHIELDS: 3,
  MAX_ON_SCREEN: 8,
  /* What a fragment may cost, in keys, in the opening, and at a slow pace
     all through. */
  SHORT: 12,
  SLOW_PACE: 30,
  SLOW: 15,
  /* The share of the typist's time it asks for: [seconds, share]. */
  LOAD: [[0, 0.27], [30, 0.65], [60, 1.08], [90, 1.55]],
  /* The spare time in a fall, beyond typing the fragment once and a
     fifth: from first to last. */
  SPARE_MS: [8000, 3500],
  /* The next one after a clear in the opening, and after an empty sky. */
  NEXT_MS: 500,
  EMPTY_MS: 400,
});

/* A fragment's keys: one that takes Shift is two. */
export const SHIFTED = /[A-Z~!@#$%^&*()_+{}|:"<>?]/;
export const costOf = (text) => [...String(text)].reduce((n, c) => n + (SHIFTED.test(c) ? 2 : 1), 0);
export const readMs = (pace) => 200 + 16000 / pace;
const paceOr = (pace) => (pace == null ? PACE.start : clampPace(pace));
export const typeMs = (text, pace) => costOf(text) * keyMs(paceOr(pace)) + readMs(paceOr(pace));

/* The share asked for at a moment. A slow pace has few fragments, so a
   pile takes longer to grow, and the share is a little larger. */
export function loadAt(ms, pace) {
  const s = Math.max(0, ms / 1000), P = STORM.LOAD;
  let v = P[P.length - 1][1];
  for (let i = 1; i < P.length; i++) if (s <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; v = a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]); break; }
  return v * (0.9 + 11 / paceOr(pace));
}
export const gapMs = (text, ms, pace) => typeMs(text, pace) / loadAt(ms, pace);
export function fallMs(text, ms, pace) {
  const [a, b] = STORM.SPARE_MS, k = Math.min(1, Math.max(0, ms / STORM.LENGTH_MS));
  return typeMs(text, pace) * 1.2 + a + (b - a) * k;
}
/* The fragments a moment may draw from. */
export function poolAt(pool, ms, pace) {
  const most = ms < STORM.OPENING_MS ? STORM.SHORT : paceOr(pace) <= STORM.SLOW_PACE ? STORM.SLOW : Infinity;
  const fit = pool.filter((f) => costOf(f) <= most);
  return fit.length >= 6 ? fit : pool;
}

/* The round. step(dt, now, most) moves time on; `on` is told of "spawn",
   "leak" and "won". The caller clears a fragment when its text is typed. */
export function makeStorm({ pace = null, pool = FRAGMENTS, on = () => {}, pick = pickFragment } = {}) {
  let live = [], next = 300, shields = STORM.SHIELDS, over = false, opened = false;
  const spawn = (now) => {
    const text = pick(live.map((f) => f.text), poolAt(pool, now, pace));
    if (!text) return;
    const f = { text, p: 0, fallMs: fallMs(text, now, pace) };
    live.push(f);
    next = now < STORM.OPENING_MS ? STORM.NEXT_MS : gapMs(text, now, pace);
    on("spawn", f);
  };
  return {
    get live() { return live; },
    get shields() { return shields; },
    get over() { return over; },
    step(dt, now, most = STORM.MAX_ON_SCREEN) {
      if (over) return;
      if (now >= STORM.LENGTH_MS) { over = true; on("won"); return; }
      for (const f of live.slice()) {
        f.p += dt / f.fallMs;
        if (f.p < 1) continue;
        live = live.filter((o) => o !== f);
        shields--;
        over = shields <= 0;
        on("leak", f);
        if (over) return;
      }
      const opening = now < STORM.OPENING_MS;
      if (opening && live.length) return;
      /* The opening's last fragment holds back nothing after it. */
      if (!opening && !opened) { opened = true; next = Math.min(next, STORM.NEXT_MS); }
      if (!live.length) next = Math.min(next, STORM.EMPTY_MS);
      next -= dt;
      if (next <= 0 && live.length < most) spawn(now);
    },
    clear(f) { live = live.filter((o) => o !== f); },
  };
}

/* The endless storm: a fragment on the clock, whatever is on screen,
   closer together and falling faster for a minute and a half, and then
   held there until the third shield goes. */
export const ENDLESS = Object.freeze({
  SPAWN_START_MS: 2000, SPAWN_RAMP_MS_PER_SEC: 14, SPAWN_FLOOR_MS: 700,
  FALL_START_MS: 10000, FALL_RAMP_MS_PER_SEC: 55, FALL_FLOOR_MS: 5000,
});
const secsOf = (ms) => Math.max(0, Number(ms) || 0) / 1000;
export const endlessGapMs = (ms) => Math.max(ENDLESS.SPAWN_FLOOR_MS, ENDLESS.SPAWN_START_MS - secsOf(ms) * ENDLESS.SPAWN_RAMP_MS_PER_SEC);
export const endlessFallMs = (ms) => Math.max(ENDLESS.FALL_FLOOR_MS, ENDLESS.FALL_START_MS - secsOf(ms) * ENDLESS.FALL_RAMP_MS_PER_SEC);

/* `room()` says whether a lane is free; with none, the fragment is
   passed over, as it always was. */
export function makeEndless({ pool = FRAGMENTS, on = () => {}, pick = pickFragment, room = () => true } = {}) {
  let live = [], next = 0, shields = STORM.SHIELDS, over = false;
  return {
    get live() { return live; },
    get shields() { return shields; },
    get over() { return over; },
    step(dt, now, most = STORM.MAX_ON_SCREEN) {
      if (over) return;
      for (const f of live.slice()) {
        f.p += dt / f.fallMs;
        if (f.p < 1) continue;
        live = live.filter((o) => o !== f);
        shields--;
        over = shields <= 0;
        on("leak", f);
        if (over) return;
      }
      next -= dt;
      if (next > 0) return;
      next = endlessGapMs(now);
      if (live.length >= most || !room()) return;
      const text = pick(live.map((f) => f.text), pool);
      if (!text) return;
      const f = { text, p: 0, fallMs: endlessFallMs(now) };
      live.push(f);
      on("spawn", f);
    },
    clear(f) { live = live.filter((o) => o !== f); },
  };
}
