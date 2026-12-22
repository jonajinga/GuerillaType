/* The numbers the stats page shows for each key: samples, errors and
   press time, all from profile.perCharDetail.

   perCharDetail holds lifetime sums: every press of a key adds one to
   n, one to errors when it was wrong, and its time to sumMs, and
   nothing is ever scaled down. profile.perKey is the adaptive model's
   own store, capped at 200 samples a key and weighted toward recent
   typing (engine/adaptive.js). The two answer different questions, and
   the page used to mix them: a capped n under a lifetime sumMs gave a
   press time that grew without limit, and before 1 November 2026 the
   capped store's own rates sank to a tenth of the truth past the cap.
   So every chart of keys on the page reads this one map.

   A profile from before perCharDetail existed has only perKey, and gets
   its numbers from there, rounded the same way.

   Press time (release 238; the Stats audit, A1): n counts every press,
   but sumMs only the timed ones, since a run's first key has no time
   and a press after a pause of 2 s or more is left out. sumMs / n read
   a key typed at 400 ms as about 300 ms. From release 238 the recorder
   keeps t, the timed presses, and tMs, their time (engine/adaptive.js),
   as the results card does (pages/practice-boot.js, runKeyStats). */
export const TIMED_ENOUGH = 20;
/* { n, ms }: the presses and the time a key's press time divides.
   tMs / t when it is exact (every timed ms in sumMs was counted by t,
   so the entry began with release 238) or when t has TIMED_ENOUGH
   presses. A key from before has no exact answer: how many of its
   presses were a run's first or followed a long pause was never kept,
   and no share of them can be worked out honestly from what was. So
   until t reaches TIMED_ENOUGH it keeps the old sumMs / n, a little
   fast, and then reads only its timed presses. */
export function pressTiming(e) {
  const n = Number(e && e.n) || 0, sumMs = Number(e && e.sumMs) || 0;
  const t = Number(e && e.t) || 0, tMs = Number(e && e.tMs) || 0;
  if (t > 0 && tMs > 0 && (t >= TIMED_ENOUGH || Math.abs(sumMs - tMs) < 0.5)) return { n: t, ms: tMs };
  return { n, ms: sumMs };
}

export function keyNumbers(perCharDetail, perKey) {
  const detail = perCharDetail && typeof perCharDetail === "object" ? perCharDetail : {};
  const src = Object.keys(detail).length ? detail : (perKey && typeof perKey === "object" ? perKey : {});
  const out = {};
  for (const ch of Object.keys(src)) {
    const e = src[ch];
    if (!e || typeof e !== "object") continue;
    const n = Math.round(Number(e.n) || 0);
    if (n <= 0) continue;
    const errors = Math.min(n, Math.max(0, Math.round(Number(e.errors) || 0)));
    const sumMs = Math.max(0, Number(e.sumMs) || 0);
    /* The presses and time the press time divides (pressTiming). */
    const tm = pressTiming({ n, sumMs, t: e.t, tMs: e.tMs });
    const timedN = Math.max(0, Math.round(tm.n)), timedMs = Math.max(0, tm.ms);
    out[ch] = {
      n,
      errors,
      sumMs,
      timedN,
      timedMs,
      /* A fraction (0 to 1) and whole milliseconds; 0 when the key was
         never timed. */
      errorRate: errors / n,
      avgMs: timedMs > 0 && timedN > 0 ? Math.round(timedMs / timedN) : 0,
      lastError: Number(e.lastError) || null,
      /* The timed presses in each of six bands of time, h0 to h5 (release
         256; engine/adaptive.js, HESITATION_EDGES), from then on. */
      hist: HIST.map((h) => Math.max(0, Math.round(Number(e[h]) || 0))),
    };
  }
  return out;
}
const HIST = ["h0", "h1", "h2", "h3", "h4", "h5"];

/* A letter key is one key on the keyboard (30 November 2026, release
   238): "Z" is the z key with Shift held. perCharDetail keeps each case
   apart, so a capital and its letter were two rows of Slowest keys,
   while Keys at a glance showed the lowercase alone under the same
   label. shiftOf("Z") is "z"; anything that is not a capital letter
   with a one-letter lowercase gives null. */
export function shiftOf(ch) {
  if (typeof ch !== "string" || [...ch].length !== 1) return null;
  const lo = ch.toLowerCase();
  return lo !== ch && [...lo].length === 1 && lo.toUpperCase() === ch ? lo : null;
}

/* The words for a key: "Shift Z" for a capital, the character itself
   otherwise ("z", ";"), and "space" for the space bar. */
export function keyName(ch) {
  if (ch === " ") return "space";
  return shiftOf(ch) ? `Shift ${ch}` : ch;
}

/* A key drawn as a cap: a capital gets a small "Shift" before it, so it
   is never mistaken for the letter key itself. `esc` escapes HTML. */
export function keyCapHtml(ch, esc, cls = "key-cap") {
  const cap = `<kbd class="${cls}">${esc(ch === " " ? "space" : ch)}</kbd>`;
  return shiftOf(ch) ? `<span class="key-shift"><span class="key-shift__mod">Shift</span> ${cap}</span>` : cap;
}

/* The map with each letter's two cases added together: n, errors and
   sumMs summed, the rate and press time worked out again from the sums,
   under the lowercase letter (each case's timed presses and time too,
   pressTiming). A letter typed in both cases keeps each
   case's own numbers as `cases` ({ lower, upper }, each from the map
   above, or null), for a tooltip that gives the split. Every other key
   is as it was. */
export function letterKeys(keys) {
  const src = keys && typeof keys === "object" ? keys : {};
  const out = {};
  for (const ch of Object.keys(src)) {
    const base = shiftOf(ch);
    /* A letter with a capital of its own; "ı" (whose capital is "I",
       the capital of "i") stays as it is. */
    if (!base && shiftOf(ch.toUpperCase()) !== ch) { out[ch] = src[ch]; continue; }
    const lo = base || ch;
    if (out[lo]) continue;
    const lower = src[lo] || null, upper = src[lo.toUpperCase()] || null;
    const n = (lower ? lower.n : 0) + (upper ? upper.n : 0);
    const errors = (lower ? lower.errors : 0) + (upper ? upper.errors : 0);
    const sumMs = (lower ? lower.sumMs : 0) + (upper ? upper.sumMs : 0);
    const timedN = (lower ? lower.timedN : 0) + (upper ? upper.timedN : 0);
    const timedMs = (lower ? lower.timedMs : 0) + (upper ? upper.timedMs : 0);
    const last = Math.max(lower && lower.lastError || 0, upper && upper.lastError || 0);
    const hist = HIST.map((_, i) => (lower && lower.hist ? lower.hist[i] : 0) + (upper && upper.hist ? upper.hist[i] : 0));
    out[lo] = {
      n, errors, sumMs, timedN, timedMs, hist,
      errorRate: n > 0 ? errors / n : 0,
      avgMs: timedMs > 0 && timedN > 0 ? Math.round(timedMs / timedN) : 0,
      lastError: last || null,
      cases: upper ? { lower, upper } : null,
    };
  }
  return out;
}

/* Mastery (release 255, C2): what Keys at a glance showed as a tile for
   each letter, and the keyboard now shows as its third coloring. A
   letter key, both cases together (letterKeys), is untyped under 10
   presses; mastered at 60 presses or more, under 5% errors, and at or
   above the middle speed of the letters typed 10 times or more; and
   learning otherwise. `letters` are the letter keys of the layout drawn;
   any other key has no mastery. */
export const MASTERY_LEARNING = 10;
export const MASTERY_MASTERED = 60;
export const MASTERY_ERRORS = 0.05;
export function keyMastery(board, letters) {
  const src = board && typeof board === "object" ? board : {};
  const speed = (e) => (e && e.timedN > 0 && e.timedMs > 0 ? 12000 / (e.timedMs / e.timedN) : 0);
  const typed = letters.filter((ch) => ((src[ch] && src[ch].n) || 0) >= MASTERY_LEARNING).map((ch) => speed(src[ch])).sort((a, b) => a - b);
  const m = typed.length ? (typed.length % 2 ? typed[(typed.length - 1) / 2] : (typed[typed.length / 2 - 1] + typed[typed.length / 2]) / 2) : 0;
  const out = {};
  for (const ch of letters) {
    const e = src[ch];
    const n = (e && e.n) || 0;
    if (n < MASTERY_LEARNING) out[ch] = "untyped";
    else if (n >= MASTERY_MASTERED && e.errors / n < MASTERY_ERRORS && speed(e) >= m) out[ch] = "mastered";
    else out[ch] = "learning";
  }
  return out;
}
