/* The flash guard (release 304; plans/keyboards.md, Lights, Flashing).

   Nothing on the keyboard may flash more than three times in any one
   second, and nothing saturated red may flash at all. That is the
   general flash threshold of the accessibility guidelines (WCAG 2.3.1,
   Three Flashes or Below Threshold), kept for every light the keyboard
   draws now and every one that comes after: a mark or a light asks this
   guard before it starts, and the guard answers "start", "extend" or
   "refuse".

     start    the key was dark and may light now;
     extend   the key is already lit, so it stays lit longer and nothing
              flickers (a second mistake on the same key);
     refuse   a fourth flash would fall in the same second, or the color
              is a saturated red: the key is held as it is.

   A flash is one rise and one fall. The guard counts a key's flashes
   that have begun, or ended, in the last second, and refuses a new one
   when that count is already three, so at the busiest a key lights
   about two and a half times a second. A mark with a set length asks
   with light(); a mark that stays until something else takes its place
   (the next key) asks with start() and says so with stop().

   No DOM here, so the page, the gate (scripts/check-flash.mjs) and a
   later light loop ask the same questions of one module:

     createFlashGuard(opts)        the guard, with a clock passed in;
     isSaturatedRed(color)         WCAG's saturated red;
     relativeLuminance(r, g, b)    WCAG's, 0 to 1;
     worstFlashesPerSecond(samples) the most flashes in any second of a
                                   brightness recording ([{ t, L }], t in
                                   ms), the way the gate measures a key. */

export const MAX_FLASHES_PER_SECOND = 3;
export const WINDOW_MS = 1000;
/* A change of a tenth of the brightest white, between a darker state
   below 0.8 and a lighter one, is a flash (WCAG 2.3.1's definition). */
export const FLASH_DELTA = 0.1;
export const FLASH_DARKER_BELOW = 0.8;

const channel = (v) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
export function relativeLuminance(r, g, b) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/* "#rrggbb", "#rgb", "rgb(r, g, b)", "rgba(...)" or [r, g, b] (0 to 255)
   to [r, g, b], or null. */
export function parseColor(c) {
  if (Array.isArray(c) && c.length >= 3) return [Number(c[0]), Number(c[1]), Number(c[2])];
  const s = String(c || "").trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return m[1].split("").map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{6})/i.exec(s);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(s);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

/* WCAG 2.3.1: a color is a saturated red when R/(R+G+B) is 0.8 or more
   and (R - G - B) x 320 is over 20, the channels as 0 to 1. A color the
   guard cannot read is refused, so a mistake in a color cannot let a red
   through. */
export function isSaturatedRed(color) {
  const rgb = parseColor(color);
  if (!rgb || rgb.some((v) => !Number.isFinite(v))) return true;
  const [r, g, b] = rgb.map((v) => v / 255);
  const sum = r + g + b;
  if (sum === 0) return false;
  return r / sum >= 0.8 && (r - g - b) * 320 > 20;
}

export function createFlashGuard({ max = MAX_FLASHES_PER_SECOND, windowMs = WINDOW_MS } = {}) {
  const flashes = new Map();   // id -> [{ start, end }], newest last; end is Infinity while lit
  /* A new flash may begin unless `max` have begun or ended in the last second. */
  const begin = (id, now, end) => {
    const list = (flashes.get(id) || []).filter((f) => f.end > now - windowMs);
    if (list.length >= max) { flashes.set(id, list); return false; }
    list.push({ start: now, end });
    flashes.set(id, list);
    return true;
  };
  const litNow = (id, now) => {
    const list = flashes.get(id);
    const last = list && list[list.length - 1];
    return last && now < last.end ? last : null;
  };
  return {
    /* `id` goes from dark to lit now and stays lit until stop(). */
    start(id, now, color) {
      if (color != null && isSaturatedRed(color)) return "refuse";
      if (litNow(id, now)) return "extend";
      return begin(id, now, Infinity) ? "start" : "refuse";
    },
    stop(id, now) {
      const last = litNow(id, now);
      if (last && last.end === Infinity) last.end = now;
    },
    /* `id` is lit now for `holdMs`; lit again before then, it stays lit. */
    light(id, now, holdMs, color) {
      if (color != null && isSaturatedRed(color)) return "refuse";
      const last = litNow(id, now);
      if (last) { if (last.end !== Infinity) last.end = Math.max(last.end, now + holdMs); return "extend"; }
      return begin(id, now, now + holdMs) ? "start" : "refuse";
    },
    reset() { flashes.clear(); },
  };
}

/* The most flashes in any one second of a recording of one key's
   brightness. Swings of FLASH_DELTA or more are found as the recording
   rises and falls (a swing starts again from the last extreme, so a slow
   fade that adds up to a tenth counts, and noise below a tenth does not);
   a flash is a rise and the fall that follows, and a second's count is
   the larger of its rises and its falls, so a half flash at the edge of
   the second still counts. A pair is not a flash when the darker state is
   at 0.8 or above. */
export function worstFlashesPerSecond(samples, { delta = FLASH_DELTA, darkerBelow = FLASH_DARKER_BELOW, windowMs = WINDOW_MS } = {}) {
  if (!samples || samples.length < 2) return 0;
  const rises = [], falls = [];
  let dir = 0, lo = samples[0], hi = samples[0];
  for (let i = 1; i < samples.length; i++) {
    const s = samples[i];
    if (dir === 0) {
      if (s.L < lo.L) lo = s;
      if (s.L > hi.L) hi = s;
      if (s.L - lo.L >= delta && lo.L < darkerBelow) { dir = 1; rises.push(s.t); hi = s; }
      else if (hi.L - s.L >= delta && s.L < darkerBelow) { dir = -1; falls.push(s.t); lo = s; }
    } else if (dir === 1) {
      if (s.L > hi.L) hi = s;
      if (hi.L - s.L >= delta && s.L < darkerBelow) { dir = -1; falls.push(s.t); lo = s; }
    } else {
      if (s.L < lo.L) lo = s;
      if (s.L - lo.L >= delta && lo.L < darkerBelow) { dir = 1; rises.push(s.t); hi = s; }
    }
  }
  const worst = (times) => {
    let w = 0;
    for (let i = 0, j = 0; i < times.length; i++) {
      while (times[i] - times[j] >= windowMs) j++;
      w = Math.max(w, i - j + 1);
    }
    return w;
  };
  return Math.max(worst(rises), worst(falls));
}
