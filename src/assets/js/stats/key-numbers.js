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
