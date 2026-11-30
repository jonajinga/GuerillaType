export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => a.length ? sum(a) / a.length : 0;
export function stdev(a) {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
}
export function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
/* Consistency: 100 less the coefficient of variation of the per-word
   speeds. It needs two finished words to mean anything; with fewer
   (a run of one word, a run with no space, an all-errors run) there is
   nothing to compare, and it is null, shown as a dash, never 100%.
   Before release 241 such a run read as 100%. */
export function consistency(perWordWpm) {
  const a = Array.isArray(perWordWpm) ? perWordWpm.filter((x) => Number.isFinite(x) && x > 0) : [];
  if (a.length < 2) return null;
  perWordWpm = a;
  const m = mean(perWordWpm);
  if (!m) return 0;
  const cv = (stdev(perWordWpm) / m) * 100;
  return clamp(100 - cv, 0, 100);
}
export function laplaceRate(errors, n) {
  if (n < 10) return (errors + 1) / (n + 2);
  return errors / n;
}
