/* Drills from your own mistakes (release 260; the learning audit, B9,
   accepted by the owner on December 1, 2026): the pairs of keys a person
   mixes up, read from what they type instead of each key
   (profile.typedInstead, engine/typed-instead.js), and a short drill
   that works them.

   PAIRS. typedInstead holds, under each key, the keys typed in its
   place and how often. A pair is two letters, either way round: t typed
   for r and r typed for t are the one pair "rt", its count the sum. The
   two letters are folded to lower case first, so a capital T typed as r
   counts for r and t, and a slip of case alone (r for R) is not a pair
   at all; nor is a key typed on the wrong layer of the same key (a
   Shift slip), nor a pair with anything but a letter, since the drill
   is made of words.

   FADING (release 272). A pair's count fades with the time since it
   last slipped (profile.typedInsteadDay, engine/typed-instead.js): it
   halves every HALF_LIFE_DAYS days, so 12 slips last made today weigh
   12, a month ago 6, two months ago 3. A pair is worth drilling while
   its faded count is CONFUSION_FLOOR or more, and pairs rank by it,
   the most first, then the raw count and the pair's letters as the
   tiebreaks. So a pair you have mended drops out on its own, while one
   you still mix up stays, since each new slip makes the whole count
   recent again (the map keeps one day per pair, not one per slip).
   Thirty days, because a pair is a habit of the fingers, slower to
   mend than a word (missed words fade over two weeks), and a month
   without the slip is a fair sign it has gone: a pair at twice the
   floor leaves in a month, one at four times it in two. The floor is
   on the faded count because it asks whether the slip is still a
   habit, which the raw count cannot answer; `n`, the raw count, is
   still what a person is told ("mixed up 12 times"), since that is
   true. A pair counted before release 272 has no day and is taken as
   last slipped on SHIP_DAY, the day the release shipped, so nothing
   vanishes at once. A day after today (a clock that runs fast) counts
   as today. "Reset adaptive model" clears the counts and the days.

   CAUSE. Each pair is tagged by where its keys sit on the person's
   layout (engine/layouts.js): "mirror", the same finger of the other
   hand (d and k); "finger", the same finger on another row (e and d);
   "neighbor", keys beside each other (r and t); "other" for none of
   these. A pair can be more than one; `tags` lists every one and
   `cause` is the first of them in that order.

   THE DRILL. For each pair, up to DRILL_PAIRS: the two letters in
   contrast ("rt tr rtr trt"), short words that hold both ("rat tar"),
   words that hold both set side by side ("ruts true turn"), and for a
   mirror pair, words that alternate the hands and hold one of the two.
   Words come from the person's word list, through the word filter, and
   only of letters they have learned when they are in Training. The
   choice is made by a generator seeded from the pairs and the list, so
   the same address gives the same text, and a restart the same run.

   Pure: no storage, no DOM. */

import { keyCellFor } from "./layouts.js";
import { besideOnLayout } from "./error-kinds.js";
import { isBlocked } from "./wordfilter.js";
import { mulberry32 } from "../util/rng.js";
import { dayNumber } from "./typed-instead.js";

export const CONFUSION_FLOOR = 5;
export const HALF_LIFE_DAYS = 30;
/* December 1, 2026, the day release 272 shipped. */
export const SHIP_DAY = dayNumber(Date.UTC(2026, 11, 1));

/* A count `n` last added to on `last`, faded to `today` (day numbers). */
export function fadedCount(n, last, today) {
  const age = Math.max(0, (Number(today) || 0) - (Number(last) || 0));
  return (Number(n) || 0) * Math.pow(0.5, age / HALF_LIFE_DAYS);
}
export const DRILL_PAIRS = 3;
export const CAUSES = ["mirror", "finger", "neighbor"];
/* The words of a drill, about: enough for a short run. */
export const DRILL_WORDS = 36;

const isLetter = (c) => typeof c === "string" && Array.from(c).length === 1 && /^\p{L}$/u.test(c);
/* One character in lower case, or itself when lower case would be two. */
export function fold(c) {
  const s = String(c == null ? "" : c);
  const l = s.toLowerCase();
  return Array.from(l).length === 1 ? l : s;
}
const whole = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const pairId = (a, b) => (a < b ? a + b : b + a);

/* The fingers 1 to 4 are the left hand, 5 to 8 the right
   (engine/layouts.js, fingerName); thumbs and unknown keys have none. */
const handOf = (f) => (f >= 1 && f <= 4 ? "L" : f >= 5 && f <= 8 ? "R" : null);

/* Where two letters sit, as tags in CAUSES order. */
export function pairTags(a, b, layout = "qwerty") {
  const x = keyCellFor(a, layout), y = keyCellFor(b, layout);
  if (!x || !y || x.code === y.code) return [];
  const fa = Number(x.finger) || 0, fb = Number(y.finger) || 0;
  const tags = [];
  if (handOf(fa) && handOf(fb) && handOf(fa) !== handOf(fb) && fa + fb === 9) tags.push("mirror");
  if (fa && fa === fb && x.row !== y.row) tags.push("finger");
  if (besideOnLayout(a, b, layout)) tags.push("neighbor");
  return tags;
}
export function pairCause(a, b, layout = "qwerty") {
  return pairTags(a, b, layout)[0] || "other";
}

/* The pairs worth drilling, most first:
   [{ id: "rt", a: "r", b: "t", n, w, last, tags, cause }], where `n` is
   the raw count, `last` the day the pair last slipped and `w` the count
   faded to `today`. `last` is the map of days (profile.typedInsteadDay);
   `today` a day number, now by default. `allowed`, when given, is the
   letters a pair's two letters must both be among. */
export function confusionPairs(map, { layout = "qwerty", floor = CONFUSION_FLOOR, allowed = null, max = Infinity, last = null, today = dayNumber() } = {}) {
  const src = map && typeof map === "object" && !Array.isArray(map) ? map : {};
  const days = last && typeof last === "object" && !Array.isArray(last) ? last : {};
  const ok = allowed ? new Set(Array.from(allowed).map(fold)) : null;
  const sum = new Map();
  const lastOf = new Map();
  for (const want of Object.keys(src)) {
    const inner = src[want] && typeof src[want] === "object" && !Array.isArray(src[want]) ? src[want] : {};
    const dayRow = days[want] && typeof days[want] === "object" ? days[want] : {};
    for (const typed of Object.keys(inner)) {
      const n = whole(inner[typed]);
      if (!n) continue;
      const a = fold(want), b = fold(typed);
      /* A case slip, or anything not a letter. */
      if (a === b || !isLetter(a) || !isLetter(b)) continue;
      if (ok && (!ok.has(a) || !ok.has(b))) continue;
      const id = pairId(a, b);
      sum.set(id, (sum.get(id) || 0) + n);
      const d = whole(dayRow[typed]) || SHIP_DAY;
      lastOf.set(id, Math.max(lastOf.get(id) || 0, d));
    }
  }
  const rows = [];
  for (const [id, n] of sum) {
    const day = lastOf.get(id);
    const w = fadedCount(n, day, today);
    if (w < floor) continue;
    const [a, b] = Array.from(id);
    const x = keyCellFor(a, layout), y = keyCellFor(b, layout);
    /* Two characters of one key: a Shift slip, not two keys. */
    if (x && y && x.code && x.code === y.code) continue;
    const tags = pairTags(a, b, layout);
    rows.push({ id, a, b, n, w, last: day, tags, cause: tags[0] || "other" });
  }
  rows.sort((p, q) => (q.w - p.w) || (q.n - p.n) || (p.id < q.id ? -1 : 1));
  return rows.slice(0, max);
}

/* The way round a pair is mixed up most: { want, typed, n }, `n` the
   times `typed` was pressed where the text had `want`, in either case. */
export function mixedWay(map, { a, b }) {
  const times = (want, typed) => {
    let n = 0;
    for (const [x, inner] of Object.entries(map && typeof map === "object" ? map : {})) {
      if (fold(x) !== want || !inner || typeof inner !== "object") continue;
      for (const [y, c] of Object.entries(inner)) if (fold(y) === typed) n += whole(Number(c));
    }
    return n;
  };
  const ab = times(a, b), ba = times(b, a);
  return ab >= ba ? { want: a, typed: b, n: ab } : { want: b, typed: a, n: ba };
}

/* The pairs of one key, most first: those that hold `ch` in either
   case. */
export function pairsForKey(map, ch, { max = Infinity, ...opts } = {}) {
  const c = fold(ch);
  return confusionPairs(map, opts).filter((p) => p.a === c || p.b === c).slice(0, max);
}

/* The pairs of one run that are worth drilling: its slips
   (errorKinds' `tx`, [[want, typed, n]]) read against the whole map,
   in the map's order. */
export function runPairs(tx, map, { max = Infinity, ...opts } = {}) {
  const ids = new Set();
  for (const x of Array.isArray(tx) ? tx : []) {
    if (!Array.isArray(x) || x.length !== 3) continue;
    const a = fold(x[0]), b = fold(x[1]);
    if (a !== b && isLetter(a) && isLetter(b)) ids.add(pairId(a, b));
  }
  return confusionPairs(map, opts).filter((p) => ids.has(p.id)).slice(0, max);
}

/* The address of a drill: /practice/?practice=confusions&pairs=rt,ei */
export function drillHref(pairs) {
  const ids = (pairs || []).map((p) => (typeof p === "string" ? p : p.id)).filter(Boolean).slice(0, DRILL_PAIRS);
  return `/practice/?practice=confusions&pairs=${ids.map(encodeURIComponent).join(",")}`;
}

/* The pairs an address asks for, checked: two different letters each,
   folded, put in order, at most DRILL_PAIRS, none twice. */
export function parsePairs(text) {
  const out = [];
  for (const raw of String(text || "").split(",")) {
    const cs = Array.from(raw.trim()).map(fold);
    if (cs.length !== 2 || cs[0] === cs[1] || !cs.every(isLetter)) continue;
    const id = pairId(cs[0], cs[1]);
    if (!out.includes(id)) out.push(id);
    if (out.length >= DRILL_PAIRS) break;
  }
  return out;
}

/* A seed from a string (FNV-1a), for the drill's generator. */
export function seedOf(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/* Does a word alternate hands from letter to letter? */
function alternates(w, layout) {
  let last = null;
  for (const c of w) {
    const cell = keyCellFor(c, layout);
    const h = cell ? handOf(Number(cell.finger) || 0) : null;
    if (!h || h === last) return false;
    last = h;
  }
  return true;
}

/* `k` words from `pool`, chosen by `rng`, none twice in a row and each
   as seldom twice as the pool allows. */
function take(pool, k, rng) {
  const out = [];
  if (!pool.length) return out;
  let bag = [];
  for (let i = 0; i < k; i++) {
    if (!bag.length) bag = pool.slice();
    let j = Math.floor(rng() * bag.length);
    if (bag.length > 1 && bag[j] === out[out.length - 1]) j = (j + 1) % bag.length;
    out.push(bag.splice(j, 1)[0]);
  }
  return out;
}

/* The text of a drill for `ids` (["rt", "ei"]), from `wordlist`.
   Options: `layout`; `allowed`, the letters a word may hold (Training);
   `blocked`, the word filter as a test of one word (English's by
   default); `seed`, a number (from seedOf); `n`, about how many words.
   Empty when no pair can be drilled. */
export function confusionDrill(ids, wordlist, { layout = "qwerty", allowed = null, blocked = null, seed = 1, n = DRILL_WORDS } = {}) {
  const pairs = parsePairs((ids || []).join(","));
  const ok = allowed ? new Set(Array.from(allowed).map(fold)) : null;
  const live = pairs.filter((id) => !ok || Array.from(id).every((c) => ok.has(c)));
  if (!live.length) return "";
  const rng = mulberry32(seed >>> 0);
  const banned = typeof blocked === "function" ? blocked : (w) => isBlocked(w);
  const words = [];
  const seen = new Set();
  for (const w of wordlist || []) {
    const s = String(w).toLowerCase();
    const cs = Array.from(s);
    if (cs.length < 2 || cs.length > 9 || !cs.every(isLetter) || seen.has(s)) continue;
    if (ok && !cs.every((c) => ok.has(c))) continue;
    if (banned(s)) continue;
    seen.add(s);
    words.push(s);
  }
  const blocks = live.map((id) => {
    const [a, b] = Array.from(id);
    const both = words.filter((w) => w.includes(a) && w.includes(b));
    const short = both.filter((w) => Array.from(w).length <= 4);
    const mirror = pairTags(a, b, layout).includes("mirror");
    const sides = mirror ? words.filter((w) => (w.includes(a) || w.includes(b)) && Array.from(w).length >= 3 && alternates(w, layout)) : [];
    /* Too few words with both letters: a word with each, in turn. */
    const eachA = words.filter((w) => w.includes(a) && !w.includes(b));
    const eachB = words.filter((w) => w.includes(b) && !w.includes(a));
    return { a, b, both, short, sides, eachA, eachB };
  });
  const out = [];
  const push = (list) => { for (const w of list) if (w && w !== out[out.length - 1]) out.push(w); };
  for (let round = 0; round < 4 && out.length < n; round++) {
    for (const k of blocks) {
      const { a, b } = k;
      push([a + b, b + a, a + b + a, b + a + b]);
      push(take(k.short, 2, rng));
      if (k.both.length >= 3) push(take(k.both, 4, rng));
      else {
        push(k.both);
        const xs = take(k.eachA, 2, rng), ys = take(k.eachB, 2, rng);
        for (let i = 0; i < Math.max(xs.length, ys.length); i++) push([xs[i], ys[i]]);
      }
      push(take(k.sides, 3, rng));
    }
  }
  return out.slice(0, Math.max(n, 8)).join(" ");
}
