/* Which keys are weak: the one ranking the site uses (release 247). It
   chooses the words of adaptive practice (engine/wordpicker.js, through
   AdaptiveModel.weakChars and weak()), "Work on next" and "Practice
   these keys" on Stats, the review lessons of the course, and each
   lesson's weighting inside its own keys.

   Read from the adaptive model's recent windows (profile.perKey: about
   the last 200 presses of each key, engine/adaptive.js), never from the
   lifetime sums, so a key you fixed last month is not still "weak".

   ERRORS FIRST. A key's error rate is shrunk toward your own error rate
   before it is compared:

       rate = (errors + K * pooled) / (presses + K),   K = 20

   which is the mean of a Beta prior worth K presses at your own rate,
   updated with the key's presses. A key with 6 presses and one slip
   reads near your usual rate, not at 17%, and a key with 200 presses
   reads near its own rate; there is no jump at any count of presses.
   Keys are ranked on that rate, in whole points, and only then on speed.

   SPEED WITHIN ITS FINGER. A key is called slow only against the other
   keys of the same finger (engine/layouts.js, fingerForKey), since a
   pinky's reach to q is slower than an index finger's f for everyone.
   A finger with fewer than three keys measured is compared with the
   whole class instead.

   CLASSES. Lowercase letters, capitals, digits and the other symbols
   are pooled and ranked apart: a capital costs a Shift and a symbol is
   rare, and neither should push the letters' numbers around.

   ALLOWED. A caller that can only give certain keys (a word list, a
   lesson's key set, the keys taught so far) passes them, and nothing
   else is ranked: what is shown is what the practice can give.

   NOT DONE: the time of a press is the gap since the key before it, so
   a key typed after a hard one looks slow. Taking that out needs each
   key's time after each key before it against that key's own baseline;
   perBigram keeps the time of each pair, but not the baseline of the
   second key apart from the pair, so the residual cannot be worked out
   honestly from what is stored. Ranking on errors first keeps the
   effect small.

   Pure: no storage, no DOM. */
import { fingerForKey } from "./layouts.js";

export const PRIOR_K = 20;
/* Presses before a key is shown in a list of weak keys. */
export const MIN_SHOWN = 5;

export function keyClass(ch) {
  if (/^[a-z]$/.test(ch) || (/^\p{Ll}$/u.test(ch))) return "letter";
  if (/^\p{Lu}$/u.test(ch)) return "capital";
  if (/^[0-9]$/.test(ch)) return "digit";
  return "symbol";
}

/* A key's presses, errors and timed presses from a perKey entry. The
   timed count is `t` where the model keeps one; without it every press
   counts as timed. */
function stat(e) {
  const n = Number(e && e.n) || 0;
  const errors = Math.max(0, Math.min(n, Number(e && e.errors) || 0));
  const sumMs = Math.max(0, Number(e && e.sumMs) || 0);
  const timed = Number.isFinite(Number(e && e.t)) && Number(e.t) > 0 ? Number(e.t) : n;
  return { n, errors, sumMs, ms: timed > 0 && sumMs > 0 ? sumMs / timed : null };
}

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const sd = (xs) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) || 0; };

/* Every key of perKey (or of `allowed`), with its numbers and its rank
   order: [{ ch, n, errors, rate, raw, ms, z, cls }], weakest first. */
export function rankWeakKeys(perKey, opts = {}) {
  const store = perKey && typeof perKey === "object" ? perKey : {};
  const layout = opts.layout || "qwerty";
  const allowed = opts.allowed ? new Set(Array.from(opts.allowed)) : null;
  const k = Number.isFinite(opts.k) ? opts.k : PRIOR_K;
  const rows = [];
  for (const ch of Object.keys(store)) {
    if (!ch || /\s/.test(ch)) continue;
    const s = stat(store[ch]);
    if (s.n <= 0) continue;
    rows.push({ ch, cls: keyClass(ch), ...s });
  }
  /* The pooled rate and the speeds of each class come from every key of
     the class, allowed or not: they describe the person. */
  const byClass = new Map();
  for (const r of rows) {
    const c = byClass.get(r.cls) || { n: 0, errors: 0 };
    c.n += r.n; c.errors += r.errors;
    byClass.set(r.cls, c);
  }
  const groups = new Map();
  for (const r of rows) {
    if (r.ms == null || r.n < MIN_SHOWN) continue;
    const g = `${r.cls}:${fingerForKey(r.ch, layout) || "?"}`;
    (groups.get(g) || groups.set(g, []).get(g)).push(r.ms);
    (groups.get(r.cls) || groups.set(r.cls, []).get(r.cls)).push(r.ms);
  }
  const out = [];
  for (const r of rows) {
    if (allowed && !allowed.has(r.ch)) continue;
    const c = byClass.get(r.cls);
    const pooled = c.n > 0 ? c.errors / c.n : 0;
    const rate = (r.errors + k * pooled) / (r.n + k);
    let z = 0;
    if (r.ms != null) {
      const own = groups.get(`${r.cls}:${fingerForKey(r.ch, layout) || "?"}`);
      const ref = own && own.length >= 3 ? own : groups.get(r.cls) || [];
      const spread = sd(ref);
      z = ref.length >= 2 && spread > 0 ? (r.ms - mean(ref)) / spread : 0;
    }
    out.push({ ch: r.ch, cls: r.cls, n: r.n, errors: r.errors, raw: r.n ? r.errors / r.n : 0, rate, pooled, ms: r.ms, z });
  }
  out.sort((a, b) => Math.round(b.rate * 100) - Math.round(a.rate * 100) || b.z - a.z || (a.ch < b.ch ? -1 : 1));
  return out;
}

/* The weakest keys to show or to practise: at least MIN_SHOWN presses,
   and weaker than the person's usual (a higher rate than the class's
   pooled rate, or slower than the finger's other keys). */
export function weakestKeys(perKey, opts = {}) {
  const max = Number.isFinite(opts.max) ? opts.max : 3;
  return rankWeakKeys(perKey, opts)
    .filter((r) => r.n >= MIN_SHOWN && (r.rate > r.pooled + 1e-9 || r.z > 0.5))
    .slice(0, max);
}

/* One key's weakness on [0, 1], for weighting words: its shrunk error
   rate first (doubled, so a key missed one press in two is at the top
   and the usual range, 2 to 15%, stays apart), and a little for being
   slow against its finger. */
export function keyWeakness(perKey, ch, opts = {}) {
  const row = rankWeakKeys(perKey, { ...opts, allowed: [ch] })[0];
  if (!row || row.n < MIN_SHOWN) return 0;
  const w = 2 * row.rate + 0.1 * Math.max(0, Math.min(3, row.z)) / 3;
  return Math.max(0, Math.min(1, w));
}

/* The keys a word list can put on the screen. */
export function listKeys(words) {
  const out = new Set();
  for (const w of words || []) for (const c of String(w)) if (!/\s/.test(c)) out.add(c);
  return out;
}
