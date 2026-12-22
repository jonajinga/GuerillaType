/* A mix of word lists (release 616; the owner, December 22, 2026: "allow
   people to choose multiple word lists at a time", "Yes, up to 10
   lists"): two to ten lists of any kind or language, and a test that
   draws from all of them in equal shares.

   A mix is an id like any list's: "mix." and its lists' ids, in
   alphabetical order, a full stop between them:

     mix.en-bones.en-muscles.es-1k

   So the address, the run's record, its personal best, its repeat and
   its replay each say what was typed, and the same lists chosen in
   another order are the same mix. An id's name is not in it: a mix a
   person names is kept in their profile (word-mixes.js), and a link
   carries the lists alone.

   Pure: no DOM, no storage. */

export const MIX_MAX = 10;
const HEAD = "mix.";
/* A list's own id: the site's ("en-1k", "sci-birds", "code-js") or a
   person's ("own-" and eight letters). */
const LIST = /^[\p{Ll}\p{Lo}\p{M}0-9-]{1,80}$/u;

/* The lists of an id: a mix's, or the one list it is. Never empty for a
   list's id; at most ten, each once. */
export function mixLists(id) {
  const s = String(id || "");
  if (!s.startsWith(HEAD)) return s ? [s] : [];
  return [...new Set(s.slice(HEAD.length).split(".").filter((x) => LIST.test(x)))].slice(0, MIX_MAX);
}
export const isMix = (id) => typeof id === "string" && id.startsWith(HEAD) && mixLists(id).length > 1 && mixId(mixLists(id)) === id;

/* The id of some lists: a mix of two or more, the list itself for one,
   and "" for none. */
export function mixId(ids) {
  const list = [...new Set((Array.isArray(ids) ? ids : []).flatMap(mixLists))].slice(0, MIX_MAX).sort();
  return list.length > 1 ? HEAD + list.join(".") : list[0] || "";
}

/* What stands for a mix where one list is asked for: letter practice
   reads one language's list. The first list `fits` says yes to, or the
   first of all. */
export const oneOfMix = (id, fits = () => true) => { const l = mixLists(id); return l.find(fits) || l[0] || ""; };

/* A mix in words. Short, for a control: "Bones and Muscles", "Bones and
   9 more". Whole, for a record: "Mix of Bones, Muscles, and Spanish 1k".
   `nameOf` names one list. */
const joined = (names) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`);
export function mixShort(id, nameOf) {
  const l = mixLists(id);
  return l.length > 2 ? `${nameOf(l[0])} and ${l.length - 1} more` : joined(l.map(nameOf));
}
export const mixWhole = (id, nameOf) => `Mix of ${joined(mixLists(id).map(nameOf))}`;

/* The pools a mix draws from, [{ id, words }], each word in one of them:
   a word in two lists would come up twice as often, so it stays with the
   shorter list, which has fewer to spare. A list whose every word is in
   shorter ones has nothing of its own left, and steps aside. */
export function sharedOut(pools) {
  const all = (pools || []).filter((p) => p && Array.isArray(p.words) && p.words.length);
  if (all.length < 2) return all;
  const seen = new Set();
  const own = new Map();
  for (const p of [...all].sort((a, b) => a.words.length - b.words.length)) {
    const words = p.words.filter((w) => !seen.has(w));
    for (const w of words) seen.add(w);
    if (words.length) own.set(p, words);
  }
  return all.filter((p) => own.has(p)).map((p) => ({ id: p.id, words: own.get(p) }));
}

const shuffle = (list, rng) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* Words drawn from several pools in equal shares: one from each, in an
   order shuffled anew each round, and each pool's words all once before
   any comes again. next(n) carries on from the last call, so a timed
   test that asks for more never starts over or doubles a word where two
   draws meet. */
export function mixer(pools, rng = Math.random) {
  const ps = (pools || []).filter((p) => p && Array.isArray(p.words) && p.words.length);
  const bags = ps.map(() => []);
  let order = [];
  let last = null;
  return {
    next(n) {
      const words = [], from = [];
      if (!ps.length) return { words, from };
      while (words.length < n) {
        if (!order.length) order = shuffle(ps.map((_, i) => i), rng);
        const k = order.pop();
        if (!bags[k].length) bags[k] = shuffle(ps[k].words, rng);
        let w = bags[k].pop();
        if (w === last && bags[k].length) {
          const other = bags[k].pop();
          bags[k].unshift(w);
          w = other;
        }
        words.push(w);
        from.push(ps[k].id);
        last = w;
      }
      return { words, from };
    },
  };
}
