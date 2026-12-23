/* The bridge: from one keyboard layout to another, a few letters at a time
   (plans/keyboards-free.md, release 5).

   A new layout learned at once costs a person their speed. Here each STEP
   moves two or three letters and leaves the rest where the hands know them,
   and every step is a whole layout: each letter has one key, and each key one
   letter. The last step is the new layout itself.

   HOW THE STEPS ARE FOUND. Put side by side, two layouts are a set of rings:
   A goes where B is, B where C is, and C where A was. To move a few letters of
   a ring, one letter has to wait outside its place while the others go home,
   one after another. The one that waits is the rarest of its ring, so what is
   displaced for longest is what is typed least. The others go home in the
   order the ring allows, begun with the ring that holds the most common
   letters. Marks move with the letters whose keys they are on, and whatever
   is left (marks, the digits' row, an extra key) moves in the last step.

   A step has an address of its own, "<from>~<to>~<n>", which says everything
   about it: engine/layouts.js makes the layout from the address alone, on any
   page and any device, and a run typed on it is marked with it.

   Pure: no DOM, no storage. */

/* How often each letter is typed in English, in a thousand. Close enough for
   the order of the steps in any language that shares the letters; a letter
   not listed counts as rare. */
const OFTEN = { e: 127, t: 91, a: 82, o: 75, i: 70, n: 67, s: 63, h: 61, r: 60, d: 43, l: 40, c: 28, u: 28, m: 24, w: 24, f: 22, g: 20, y: 20, p: 19, b: 15, v: 10, k: 8, j: 1.5, x: 1.5, q: 1, z: 0.7 };
export const often = (ch) => OFTEN[ch] || (/\p{L}/u.test(ch) ? 0.5 : 0.1);
const LETTER = /^\p{L}$/u;
export const MARK = "~";
export const isStep = (id) => typeof id === "string" && id.includes(MARK);
export function readStep(id) {
  /* The way may also lead to a layout of the person's own (engine/own-layout.js). */
  const m = /^([a-z0-9-]+)~([a-z0-9-]+(?:~own~[a-zA-Z]+)?)~(\d{1,2})$/.exec(String(id || ""));
  return m && m[1] !== m[2] ? { from: m[1], to: m[2], n: Number(m[3]) } : null;
}
export const stepId = (from, to, n) => [from, to, n].join(MARK);

const legends = (lay) => { const o = {}; for (const [code, k] of Object.entries(lay.codes)) o[code] = [k.base, k.shift]; return o; };
const placeOf = (keys, letters) => { const at = {}; for (const [code, [b]] of Object.entries(keys)) if (letters.has(b) && !(b in at)) at[b] = code; return at; };

/* The letters both layouts have on a key of their own. A letter only one of
   them has (é, ü) comes or goes with the marks, in the last step. */
function shared(a, b) {
  const of = (l) => { const all = Object.values(l.codes).map((k) => k.base); return new Set(all.filter((c, i) => LETTER.test(c) && all.indexOf(c) === i && all.lastIndexOf(c) === i)); }, lb = of(b);
  return new Set([...of(a)].filter((c) => lb.has(c)));
}
/* Can a person cross from one to the other? They must share an alphabet, and
   some of its letters must move. */
export function canCross(a, b) {
  if (!a || !b || a.id === b.id) return false;
  const la = shared(a, b);
  if (la.size < 20) return false;
  const pa = placeOf(legends(a), la), pb = placeOf(legends(b), la);
  return [...la].some((c) => pa[c] !== pb[c]);
}

/* The steps: [{ keys: { code: [base, shift] }, moved: [letters in their last
   place], waiting: [letters moved and not home yet] }], the last of them b. */
export const PER_STEP = 2;
export function stepsBetween(a, b) {
  if (!canCross(a, b)) return [];
  const now = legends(a), want = legends(b), letters = shared(a, b);
  const goal = placeOf(want, letters), steps = [];
  /* A key only the new layout has (an ISO board's extra one) starts empty. */
  for (const c of Object.values(goal)) now[c] ||= ["", ""];
  /* The rings, each as its letters in the order they push one another. */
  const at = () => placeOf(now, letters);
  const rings = [], seen = new Set(), start = at();
  for (const c of [...letters].sort((x, y) => often(y) - often(x))) {
    if (seen.has(c) || start[c] === goal[c]) continue;
    const ring = [];
    let ch = c;
    /* Follow each key's letter to its goal, through marks as through letters. */
    while (ch && !seen.has(ch)) {
      seen.add(ch); ring.push(ch);
      const t = goal[ch], there = t && now[t] ? now[t][0] : "";
      ch = there && there !== ch ? there : "";
    }
    rings.push(ring.filter((x) => letters.has(x)));
  }
  let batch = [], swapped = new Set();
  const flush = () => {
    if (!batch.length) return;
    const p = at();
    steps.push({ keys: Object.fromEntries(Object.entries(now).map(([k, v]) => [k, [...v]])), moved: batch, waiting: [...swapped].filter((c) => letters.has(c) && p[c] !== goal[c]) });
    batch = []; swapped = new Set();
  };
  for (const ring of rings) {
    /* The rarest waits: each other letter is sent home from the place the
       waiting letter's key is wanted, so only that one is ever displaced twice. */
    const rare = [...ring].sort((x, y) => often(x) - often(y))[0];
    let guard = 0;
    while (guard++ < 60) {
      const p = at();
      if (p[rare] === goal[rare]) break;
      /* Who belongs on the key the waiting letter holds now? It goes there,
         and the waiting letter takes the key it left. */
      const key = p[rare];
      let who = ring.find((c) => c !== rare && goal[c] === key && p[c] !== key);
      if (!who) {
        /* A mark's key is next: the waiting letter goes straight home, and the
           mark there takes its place until the last step. */
        const t = goal[rare], x = now[t];
        now[t] = now[key]; now[key] = x; batch.push(rare); swapped.add(rare); if (letters.has(x[0])) swapped.add(x[0]);
      } else {
        const t = p[who], x = now[key];
        now[key] = now[t]; now[t] = x; batch.push(who); swapped.add(who); swapped.add(rare);
        if (at()[rare] === goal[rare]) batch.push(rare);
      }
      if (batch.length >= PER_STEP) flush();
    }
    /* Any of the ring not home yet, because a mark stood in the way. */
    for (const c of ring) {
      const p = at();
      if (p[c] === goal[c]) continue;
      const t = goal[c], x = now[t];
      now[t] = now[p[c]]; now[p[c]] = x; batch.push(c); swapped.add(c); if (letters.has(x[0])) swapped.add(x[0]);
      if (batch.length >= PER_STEP) flush();
    }
  }
  flush();
  /* The letters are home. The marks and the capitals' row follow, whole. */
  const left = Object.keys(want).some((c) => !now[c] || now[c][0] !== want[c][0] || now[c][1] !== want[c][1]) || Object.keys(now).some((c) => !want[c]);
  if (left) steps.push({ keys: want, moved: [], waiting: [], marks: true });
  /* A letter named as moved in one step and again in a later one is home only in the later. */
  return steps;
}
