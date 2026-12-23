/* What a layout asks of a person's hands, judged on what they typed
   (plans/keyboards-free.md, release 6): how far the fingers go, how often one
   finger types twice running, how much is typed on the home row, and how many
   of the pairs that slow them fall to one finger.

   The pairs are the person's own, from the record every run adds to
   (perBigram: { pair: { n, sumMs } }, engine/adaptive.js), or English's common
   pairs for someone with too few. It counts; it never says what speed anyone
   would reach, since that cannot be known.

   Pure: no DOM, no storage. */
import { getLayout } from "./layouts.js";
import { withSwap, KEYS } from "./own-layout.js";

/* Where each key stands, in key widths, and which finger has it. */
const ROWS = [KEYS.slice(0, 13), KEYS.slice(13, 26), KEYS.slice(26, 37), KEYS.slice(37, 47)], LEFT = [0, 1.5, 1.75, 2.25];
const AT = new Map(); ROWS.forEach((r, y) => r.forEach((c, i) => AT.set(c, { x: LEFT[y] + i, y }))); AT.set("IntlBackslash", { x: 1.25, y: 3 });
const HOME = { 1: "KeyA", 2: "KeyS", 3: "KeyD", 4: "KeyF", 5: "KeyJ", 6: "KeyK", 7: "KeyL", 8: "Semicolon" };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const ENOUGH = 1500;

/* English's common pairs, in ten thousand, for a person with too few of their own. */
const COMMON = "th330 he302 in228 er203 an181 re172 nd164 at151 on148 nt140 ha138 es136 st131 en128 ed125 to117 it116 ou115 ea112 hi109 is108 or106 ti102 as100 te98 et95 ng91 of90 al85 de84 se82 le80 sa67 si65 ar64 ve64 ra62 ld60 ur59 me58 ne55 wa52 ro51 ll50 ho49 ri48 li47 io46 no45 ee43 ut42 be40 ma40 wh38 co37 ce36 ic36 ch35 so34 us33 om32 we32 ot31 wi30 la30 fo30 ow28 un28 il27 ge27 lo26 ta26 ac26 el25 ss24 ca24 di24 em23 pe23 ec22 ad22 oo21 rs21 ke20 id20 rt19 ol19 ai19 ly18 ir18 bu17 po17 pr17 yo17 tr17 wo16 ay16 mo16 ck15 ul15 ho15 fi14 ns14 ga13 gh13 do12 mi12 na12 vi11 ei11 ev11 fe11 ye10 ts10 pl10 ry9 av9 ex8 ff7 ab7 ie7 qu5 ju4 ze2 xp2".split(" ").map((s) => [s.slice(0, 2), Number(s.slice(2))]);

/* The pairs to judge by: [[pair, how often, slow 0 or 1]], and whether they are the person's. */
export function pairsOf(perBigram) {
  const mine = Object.entries(perBigram || {}).map(([p, e]) => [p.toLowerCase(), Number(e && e.n) || 0, e && e.n > 4 && e.sumMs > 0 ? e.sumMs / e.n : 0]).filter(([p, n]) => n > 0 && [...p].length === 2 && !/\s/.test(p)), total = mine.reduce((s, x) => s + x[1], 0);
  if (total < ENOUGH) return { pairs: COMMON.map(([p, n]) => [p, n, 0]), own: false };
  const ms = mine.map((x) => x[2]).filter(Boolean).sort((a, b) => a - b), slow = ms[Math.floor(ms.length * 0.85)] || Infinity;
  return { pairs: mine.map(([p, n, m]) => [p, n, m >= slow ? 1 : 0]), own: true };
}

/* { home, same, travel, slow }: shares of a hundred, and the way the fingers go
   for a thousand letters, in key widths. Null when the layout types too few of
   the pairs. */
export function judge(id, pairs, map = null) {
  const lay = getLayout(id); if (!lay) return null;
  const by = new Map();
  for (const [code, k] of Object.entries(lay.codes)) { const src = map ? map[code] || code : code, v = lay.codes[src]; if (v && v.base && !by.has(v.base)) by.set(v.base, { code, finger: k.finger, at: AT.get(code), row: k.row }); }
  let n = 0, home = 0, same = 0, travel = 0, slowN = 0, slowSame = 0, seen = 0;
  for (const [p, c, slow] of pairs) {
    const [a, b] = [...p], A = by.get(a), B = by.get(b); seen += c;
    if (!A || !B || !A.at || !B.at) continue;
    n += c;
    if (B.row === 2) home += c;
    /* A finger goes from where it was last: from the first key of the pair when
       it typed that too, else from its own key on the home row. */
    const from = A.finger === B.finger ? A.at : AT.get(HOME[B.finger]) || B.at;
    travel += c * dist(from, B.at);
    if (A.finger === B.finger && a !== b) { same += c; if (slow) slowSame += c; }
    if (slow) slowN += c;
  }
  if (!n || n < seen * 0.6) return null;
  return { home: (100 * home) / n, same: (100 * same) / n, travel: (1000 * travel) / n, slow: slowN ? (100 * slowSame) / slowN : 0 };
}
/* One number to put layouts in order by: less is easier. The way the fingers
   go, with a pair on one finger costing as much as going 2 keys, and one that
   is slow for this person twice that. */
export const effort = (j) => j.travel + j.same * 20 + j.slow * 4;

/* The one swap that would ease the hands most, among the letter keys, or null
   when none is worth the learning (a hundredth less). `keep` are letters not to
   move. { a, b, id, before, after }. */
export function bestSwap(id, pairs, keep = new Set()) {
  const before = judge(id, pairs), lay = getLayout(id);
  if (!before || !lay) return null;
  const keys = KEYS.slice(13, 47).filter((c) => lay.codes[c] && lay.codes[c].base && !keep.has(lay.codes[c].base)), was = effort(before); let best = null;
  for (let i = 0; i < keys.length; i++) for (let j = 0; j < i; j++) {
    const a = keys[j], b = keys[i];
    if (!/\p{L}/u.test(lay.codes[a].base) && !/\p{L}/u.test(lay.codes[b].base)) continue;
    const after = judge(id, pairs, { [a]: b, [b]: a }), e = effort(after);
    if (!best || e < best.e) best = { a, b, e, after };
  }
  if (!best || best.e > was * 0.99) return null;
  return { a: best.a, b: best.b, letters: [lay.codes[best.a].base, lay.codes[best.b].base], id: withSwap(id, best.a, best.b), before, after: best.after };
}
