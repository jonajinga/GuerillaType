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
   its numbers from there, rounded the same way. */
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
    out[ch] = {
      n,
      errors,
      sumMs,
      /* A fraction (0 to 1) and whole milliseconds; 0 when the key was
         never timed. */
      errorRate: errors / n,
      avgMs: sumMs > 0 ? Math.round(sumMs / n) : 0,
      lastError: Number(e.lastError) || null,
    };
  }
  return out;
}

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
   under the lowercase letter. A letter typed in both cases keeps each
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
    const last = Math.max(lower && lower.lastError || 0, upper && upper.lastError || 0);
    out[lo] = {
      n, errors, sumMs,
      errorRate: n > 0 ? errors / n : 0,
      avgMs: sumMs > 0 && n > 0 ? Math.round(sumMs / n) : 0,
      lastError: last || null,
      cases: upper ? { lower, upper } : null,
    };
  }
  return out;
}
