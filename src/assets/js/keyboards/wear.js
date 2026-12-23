/* Wear (plans/keyboards-free.md, release 7): the caps a person types on take a
   slight shine where their fingers go, as real ones do.

   It is counted from their own presses, by physical key, since they put these
   caps on, and kept as preferences.capWear,

     { caps: "<what is on>", n: { "KeyE": 1204, ... } }

   A new set of caps starts clean, whether it is bought or only put on again:
   the marks are of these caps, not of the person. Switching it off
   (preferences.capWearOff) hides the shine and stops the count.

   shineOf() is how worn a key looks, 0 to 1: nothing for the first few hundred
   presses, half by some six thousand, and never quite the whole.

   Pure: the practice page adds a run through pages/wear-run.js when it is over. */
export const FRESH = 300, HALF = 6000, KEYS_MAX = 80;
const CODE = /^(Key[A-Z]|Digit\d|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Intl[A-Za-z]{1,12}|Space)$/;
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export const shineOf = (n) => (n <= FRESH ? 0 : (n - FRESH) / (n - FRESH + HALF - FRESH));

export function cleanWear(raw) {
  const r = obj(raw), n = {};
  for (const [c, v] of Object.entries(obj(r.n)).slice(0, KEYS_MAX)) if (CODE.test(c) && Number.isFinite(v) && v > 0) n[c] = Math.min(1e7, Math.floor(v));
  return { caps: typeof r.caps === "string" ? r.caps.slice(0, 80) : "", n };
}
/* What is on: the keycaps and their shape, or the board's own. */
export const capsKey = (worn) => { const i = obj(worn && worn.ids); return [i.keycaps || (i.board ? `of:${i.board}` : "plain"), i.profile || "low"].join("|"); };
/* The worn keys to draw, { code: 0..1 }, or null when there is nothing to show. */
export function wearNow(prefs, worn) {
  const p = obj(prefs);
  if (p.capWearOff === true) return null;
  const w = cleanWear(p.capWear);
  if (w.caps !== capsKey(worn)) return null;
  const out = {};
  for (const [c, n] of Object.entries(w.n)) { const s = shineOf(n); if (s > 0.02) out[c] = Math.round(s * 100) / 100; }
  return Object.keys(out).length ? out : null;
}
/* A run's presses added: `codes` is { code: how many }. */
export function addWear(prefs, worn, codes) {
  const caps = capsKey(worn), was = cleanWear(obj(prefs).capWear), n = was.caps === caps ? { ...was.n } : {};
  for (const [c, k] of Object.entries(codes)) if (CODE.test(c) && k > 0) n[c] = Math.min(1e7, (n[c] || 0) + k);
  return { caps, n };
}
/* The characters of a run as the keys that typed them, in the layout it was typed on. */
export function codesOf(presses, cellFor) {
  const out = {};
  for (const p of presses || []) { const c = p.ch === " " ? "Space" : (cellFor(p.ch) || {}).code; if (c) out[c] = (out[c] || 0) + 1; }
  return out;
}
