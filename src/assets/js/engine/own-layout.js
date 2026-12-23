/* A layout of a person's own (plans/keyboards-free.md, release 6): a layout the
   site knows with some of its keys changed about.

   Like a step of the bridge (engine/bridge.js) it has an address that says
   everything about it, "qwerty~own~adfj": on QWERTY, the A and D keys trade
   places, then F and J. Each key is one sign, its place in KEYS, so a layout
   changed on every key is a short address still. engine/layouts.js makes the
   layout from the address, on any page and any device, and a run typed on it
   is marked with it, so no page needs to be told of it first.

   One press types one letter: keys trade places and nothing else.

   Pure: no DOM, no storage. */
export const KEYS = ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash", "IntlBackslash"];
const SIGNS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const signOf = new Map(KEYS.map((c, i) => [c, SIGNS[i]])), codeOf = new Map(KEYS.map((c, i) => [SIGNS[i], c]));
const FORM = /^([a-z0-9-]+)~own~((?:[a-zA-Z]{2}){1,47})$/;

export const isOwn = (id) => typeof id === "string" && FORM.test(id);
/* { base, swaps: [[code, code], ...] }, or null. */
export function readOwn(id) {
  const m = FORM.exec(String(id || ""));
  if (!m) return null;
  const swaps = m[2].match(/../g).map((p) => [codeOf.get(p[0]), codeOf.get(p[1])]);
  return swaps.some(([a, b]) => !a || !b || a === b) ? null : { base: m[1], swaps };
}
/* Where each key's letter comes from, { code: code of the base }, after swaps. */
export function mapOf(swaps) {
  const at = Object.fromEntries(KEYS.map((c) => [c, c]));
  for (const [a, b] of swaps) [at[a], at[b]] = [at[b], at[a]];
  return at;
}
/* The one shortest address for a map: each ring of keys as its swaps, in the
   keys' own order, so the same layout always has the same address. The base's
   own id when nothing moved. */
export function ownId(base, at) {
  const seen = new Set(), now = Object.fromEntries(KEYS.map((c) => [c, c])); let out = "";
  for (const c of KEYS) {
    if (seen.has(c)) continue;
    seen.add(c);
    while (now[c] !== at[c]) {
      const from = KEYS.find((k) => now[k] === at[c]);
      [now[c], now[from]] = [now[from], now[c]];
      out += signOf.get(c) + signOf.get(from);
    }
  }
  return out ? `${base}~own~${out}` : base;
}
/* The layout `id` with two keys trading places. */
export function withSwap(id, a, b) {
  const o = readOwn(id), base = o ? o.base : id;
  if (!signOf.has(a) || !signOf.has(b) || a === b) return id;
  return ownId(base, mapOf([...(o ? o.swaps : []), [a, b]]));
}
export const baseOf = (id) => { const o = readOwn(id); return o ? o.base : id; };
