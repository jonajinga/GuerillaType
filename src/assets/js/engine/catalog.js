/* The drills and challenges as recipes (plans/challenges-drills.md).

   A positional drill names physical keys, not letters: "the home row",
   "the left index finger's keys". At the start of a run its keys are
   read from the person's keyboard layout (engine/layout-registry.js,
   through engine/layouts.js), and its text is made from them: real
   words of the person's language that use only those keys, and, when
   too few exist, groups of the keys themselves. Every key the drill
   names is typed at least once, and nothing else is. On Dvorak, "Home
   row" drills a o e u i d h t n s.

   Pure: no DOM and no storage, so the build, the browser and the gates
   (scripts/check-catalog.mjs) read the same file. */

import { getLayout, ROW_CODES } from "./layouts.js";

/* The letter block: the first ten keys of the top, home and bottom
   rows, where the fingers rest and reach. */
const BLOCK = [1, 2, 3].flatMap((r) => ROW_CODES[r].slice(0, 10).map((code, col) => ({ code, row: r, col })));
const FINGER_IDS = ["l-pinky", "l-ring", "l-middle", "l-index", "r-index", "r-middle", "r-ring", "r-pinky"];

/* The positional drills, by id: which keys of the letter block each
   names. `shift` adds the keys' shifted characters (the finger drills
   type capitals too, as they always did). */
export const POSITIONAL = {
  "home-row": { name: "Home row", keys: (k) => k.row === 2 },
  "top-row": { name: "Top row", keys: (k) => k.row === 1 },
  "bottom-row": { name: "Bottom row", keys: (k) => k.row === 3 },
  "left-hand": { name: "Left hand", keys: (k) => k.finger >= 1 && k.finger <= 4 },
  "right-hand": { name: "Right hand", keys: (k) => k.finger >= 5 && k.finger <= 8 },
  ...Object.fromEntries(FINGER_IDS.map((f, i) => [`finger-${f}`, { finger: i + 1, shift: true, keys: (k) => k.finger === i + 1 }])),
};
export const isPositional = (id) => Object.hasOwn(POSITIONAL, String(id || ""));

/* The keys of a positional drill on a layout: each as { code, base,
   shift, row, finger }, in board order. A dead key (an accent that
   waits for the next letter) is left out: it types nothing by itself. */
export function positionalKeys(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  if (!def) return [];
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const dead = new Set(Array.from(lay.dead || ""));
  const out = [];
  for (const b of BLOCK) {
    const k = lay.codes[b.code];
    if (!k) continue;
    const key = { code: b.code, base: k.base, shift: k.shift, row: b.row, finger: k.finger };
    if (!def.keys(key)) continue;
    if (dead.has(k.base) || !k.base || !k.base.trim()) continue;
    out.push(key);
  }
  return out;
}

/* The characters a positional drill types on a layout. */
export function positionalChars(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  const keys = positionalKeys(id, layoutId);
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const dead = new Set(Array.from(lay.dead || ""));
  const chars = keys.map((k) => k.base);
  if (def && def.shift) for (const k of keys) if (k.shift && k.shift !== k.base && !dead.has(k.shift) && k.shift.trim()) chars.push(k.shift);
  return [...new Set(chars)];
}

/* A small seeded random source (mulberry32), so a gate can ask for the
   same text twice; a run passes Math.random. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (list, rng) => list[Math.floor(rng() * list.length)];
function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* Text for a set of keys: `n` items, each a real word from `words` that
   uses only these characters when at least `enough` such words exist,
   with groups of the keys themselves (two to five, never three of one
   key in a row) for the rest, and for any key the words leave out, so
   every key is typed. Capitals, when the set has them, open a group. */
export function keysText(chars, words, { n = 40, rng = Math.random, enough = 12 } = {}) {
  const set = new Set(chars);
  const lower = chars.filter((c) => c.toLowerCase() === c);
  const upper = chars.filter((c) => c.toLowerCase() !== c);
  const base = lower.length ? lower : chars;
  const pool = [...new Set((words || []).map((w) => String(w)).filter((w) => w.length >= 2 && Array.from(w).every((c) => set.has(c))))];
  const items = [];
  if (pool.length >= enough) {
    const round = [];
    while (items.length < Math.round(n * 0.75)) {
      if (!round.length) round.push(...shuffled(pool, rng));
      items.push(round.pop());
    }
  }
  const group = () => {
    const len = 2 + Math.floor(rng() * 4);
    let g = "";
    while (Array.from(g).length < len) {
      const c = pick(base, rng);
      const a = Array.from(g);
      if (a.length >= 2 && a[a.length - 1] === c && a[a.length - 2] === c) continue;
      g += c;
      if (base.length === 1 && a.length >= 1) break;
    }
    if (upper.length && rng() < 0.25) g = pick(upper, rng) + Array.from(g).slice(1).join("");
    return g;
  };
  while (items.length < n) items.push(group());
  /* Every key at least once. */
  const typed = new Set(items.join(""));
  const missing = chars.filter((c) => !typed.has(c));
  for (let i = 0; i < missing.length; i += 3) items.push(missing.slice(i, i + 3).join(""));
  const out = shuffled(items, rng);
  for (let i = 1; i < out.length; i++) if (out[i] === out[i - 1]) { const j = (i + 1) % out.length; [out[i], out[j]] = [out[j], out[i]]; }
  return out.join(" ");
}

/* The text of a positional drill on a layout, from a word list of the
   person's language. */
export function positionalText(id, layoutId, words, opts = {}) {
  return keysText(positionalChars(id, layoutId), words, opts);
}

/* Which characters of `text` a layout cannot type: not a key's
   character on either layer, nor a letter whose base letter is (an
   accented letter typed with its plain key). `cellFor` is
   engine/layouts.js keyCellFor. */
export function untypeable(text, layoutId, cellFor) {
  const out = new Set();
  for (const c of Array.from(String(text || ""))) {
    if (!c.trim()) continue;
    if (!cellFor(c, layoutId)) out.add(c);
  }
  return [...out];
}
