/* Carrying a place across an edit (plans/your-texts.md, release 8).

   A text's place is kept by the reader as a mark on each paragraph typed
   (bookProgress["custom:<id>"].typed, keyed "<chapter>:p<n>", n the
   paragraph's number in its chapter), the chapter and page of the last run,
   and spots left part way in a page (profile.resume, "b:custom:<id>:<chapter>:p<page>",
   an offset into the page's typed text). An edit changes the paragraphs, so
   this works out where each mark and the place go.

   The rules, all of them in this file, which has no storage and no DOM, so
   node runs it (scripts/check-text-edit.mjs):

     - A paragraph whose text is unchanged keeps its mark, at its new
       number, wherever it now is (another chapter too). A paragraph that
       was changed, added or split has no mark: it is untyped again.
     - Paragraphs are matched by their text, in order, so a text that
       occurs twice maps first to first and second to second. What the
       match in order leaves over is then matched by text, first to first,
       so a paragraph or a chapter that was moved takes its mark with it.
       The match in order is written for this site: the start and end that did not change are
       taken off, then each paragraph that is the only one of its text on
       both sides (an anchor) is taken, the longest run of them that keeps
       its order is kept (patience sorting, one binary search for each), and
       what lies between two anchors is matched the same way again, to a
       depth of MAX_DEPTH. A stretch with no anchor, or past the depth, is
       matched by a single walk that takes, for each old paragraph, the
       first equal one not yet passed in the new text. Each pass is
       O(n log n) in the paragraphs it holds, and there are at most MAX_DEPTH
       passes over any paragraph, so the whole is O(MAX_DEPTH * n log n),
       and mostly unchanged input is linear (the start and end go first).
       A text of two million characters is tens of thousands of paragraphs.
     - The place is the paragraph the reader opens at. When its words are
       still there, it is that paragraph, and a spot part way in it keeps its
       offset. When they are not (changed or deleted), it is the start of
       the paragraph that now follows the nearest paragraph before it that
       survived, since a character offset into changed words means nothing.
     - The chapters' own records (text-stats `textCh`, kept by chapter
       number) stay where they are when the chapters line up by title and
       order; otherwise each follows its title where the title is the only
       one of its name, and is dropped where its chapter is gone.

   What it cannot show is told by `approx`: a place that falls at the
   start of a page with nothing typed before it has no way to be kept but a
   mark or a spot, and so opens one paragraph earlier. */

export const MAX_DEPTH = 32;
export const PARAS_PER_PAGE = 6;
/* The same as engine/resume-spot.js: a typed mark this soon after a spot
   belongs to the same run, and the spot stands. */
const SAME_RUN_MS = 5000;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/* ── matching paragraphs ────────────────────────────────────────── */

/* map[i] is the index in `b` of the paragraph that a[i] is, or -1. */
export function matchParagraphs(a, b) {
  const n = a.length, m = b.length;
  const map = new Int32Array(n).fill(-1);
  let lo = 0;
  while (lo < n && lo < m && a[lo] === b[lo]) { map[lo] = lo; lo++; }
  let ea = n, eb = m;
  while (ea > lo && eb > lo && a[ea - 1] === b[eb - 1]) { ea--; eb--; map[ea] = eb; }
  if (lo < ea && lo < eb) middle(a, b, lo, ea, lo, eb, map, 0);
  moved(a, b, map);
  return map;
}

/* What is left over on both sides, matched by text, first to first. These
   are paragraphs that were moved (cut and put elsewhere, or a chapter put
   in another order), and a mark goes with its words wherever they went.
   One pass over each side. */
function moved(a, b, map) {
  const n = a.length, m = b.length;
  const taken = new Uint8Array(m);
  let any = false;
  for (let i = 0; i < n; i++) if (map[i] >= 0) taken[map[i]] = 1; else any = true;
  if (!any) return;
  const free = new Map();     // text -> { list: new indexes not matched, k: next to use }
  for (let j = 0; j < m; j++) {
    if (taken[j]) continue;
    const f = free.get(b[j]);
    if (f) f.list.push(j); else free.set(b[j], { list: [j], k: 0 });
  }
  if (!free.size) return;
  for (let i = 0; i < n; i++) {
    if (map[i] >= 0) continue;
    const f = free.get(a[i]);
    if (f && f.k < f.list.length) map[i] = f.list[f.k++];
  }
}

/* One stretch, a[al..ah) against b[bl..bh). */
function middle(a, b, al, ah, bl, bh, map, depth) {
  if (al >= ah || bl >= bh) return;
  if (depth >= MAX_DEPTH) { walk(a, b, al, ah, bl, bh, map); return; }
  /* Texts that occur once on each side: where in b, or -2 for twice or more. */
  const inB = new Map();
  for (let j = bl; j < bh; j++) inB.set(b[j], inB.has(b[j]) ? -2 : j);
  const seenA = new Map();
  for (let i = al; i < ah; i++) seenA.set(a[i], seenA.has(a[i]) ? -2 : i);
  const pairs = [];   // [i, j] in the order of i
  for (let i = al; i < ah; i++) {
    if (seenA.get(a[i]) !== i) continue;
    const j = inB.get(a[i]);
    if (j !== undefined && j >= 0) pairs.push(i, j);
  }
  const k = pairs.length / 2;
  if (!k) { walk(a, b, al, ah, bl, bh, map); return; }
  /* The longest run of pairs whose j rises with i: patience sorting. */
  const tails = [];          // tails[t] = index of the pair that ends the best run of length t+1
  const prev = new Int32Array(k).fill(-1);
  for (let p = 0; p < k; p++) {
    const j = pairs[2 * p + 1];
    let lo = 0, hi = tails.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (pairs[2 * tails[mid] + 1] < j) lo = mid + 1; else hi = mid; }
    if (lo > 0) prev[p] = tails[lo - 1];
    tails[lo] = p;
  }
  const run = [];
  for (let p = tails[tails.length - 1]; p >= 0; p = prev[p]) run.push(p);
  run.reverse();
  let ci = al, cj = bl;
  for (const p of run) {
    const i = pairs[2 * p], j = pairs[2 * p + 1];
    /* The start and end of each gap that did not change go first. */
    let x = ci, y = cj;
    while (x < i && y < j && a[x] === b[y]) { map[x] = y; x++; y++; }
    let xe = i, ye = j;
    while (xe > x && ye > y && a[xe - 1] === b[ye - 1]) { xe--; ye--; map[xe] = ye; }
    middle(a, b, x, xe, y, ye, map, depth + 1);
    map[i] = j;
    ci = i + 1; cj = j + 1;
  }
  let x = ci, y = cj;
  while (x < ah && y < bh && a[x] === b[y]) { map[x] = y; x++; y++; }
  let xe = ah, ye = bh;
  while (xe > x && ye > y && a[xe - 1] === b[ye - 1]) { xe--; ye--; map[xe] = ye; }
  middle(a, b, x, xe, y, ye, map, depth + 1);
}

/* For each old paragraph in order, the first equal paragraph of b not yet
   passed. O(n log m). */
function walk(a, b, al, ah, bl, bh, map) {
  const at = new Map();
  for (let j = bl; j < bh; j++) { const l = at.get(b[j]); if (l) l.push(j); else at.set(b[j], [j]); }
  const from = new Map();      // text -> how far its list has been used
  let last = bl - 1;
  for (let i = al; i < ah; i++) {
    const l = at.get(a[i]);
    if (!l) continue;
    let k = from.get(a[i]) || 0;
    /* Binary search: the first position after `last`. */
    let lo = k, hi = l.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (l[mid] <= last) lo = mid + 1; else hi = mid; }
    k = lo;
    if (k < l.length) { map[i] = l[k]; last = l[k]; from.set(a[i], k + 1); }
    else from.set(a[i], l.length);
  }
}

/* ── the shape of a text ────────────────────────────────────────── */

const textsOf = (chapters) => {
  const out = [];
  for (const c of chapters || []) for (const p of (c && c.paragraphs) || []) out.push(String((p && p.text) || ""));
  return out;
};
/* Where a chapter starts, among all the paragraphs: [0, n0, n0+n1, ...]. */
const startsOf = (chapters) => {
  const out = [];
  let acc = 0;
  for (const c of chapters || []) { out.push(acc); acc += ((c && c.paragraphs) || []).length; }
  return out;
};
const locateIn = (starts, flat) => {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= flat) lo = mid; else hi = mid - 1; }
  return lo;
};
/* The offset, in a page's typed text (its paragraphs joined by one
   character), at which paragraph `idx` of a chapter starts, and the
   page's length. */
function pageGeometry(texts, idx) {
  const page = Math.floor(idx / PARAS_PER_PAGE);
  const from = page * PARAS_PER_PAGE, to = Math.min(texts.length, from + PARAS_PER_PAGE);
  let start = 0, len = 0;
  for (let k = from; k < to; k++) {
    if (k > from) len += 1;
    if (k === idx) start = len;
    len += texts[k].length;
  }
  return { page, start, len, first: idx === from };
}

/* ── chapters: which record follows which ───────────────────────── */

/* For each old chapter, the new chapter its per-chapter record follows,
   or null when that chapter is gone. */
export function chapterMap(oldChapters, newChapters) {
  const ot = (oldChapters || []).map((c) => String((c && c.title) || ""));
  const nt = (newChapters || []).map((c) => String((c && c.title) || ""));
  const count = (list) => { const m = new Map(); for (const t of list) m.set(t, (m.get(t) || 0) + 1); return m; };
  const oc = count(ot), nc = count(nt);
  const out = [];
  const taken = new Set();
  ot.forEach((t, i) => { if (i < nt.length && nt[i] === t) { out[i] = i; taken.add(i); } });
  ot.forEach((t, i) => {
    if (out[i] !== undefined) return;
    if (oc.get(t) === 1 && nc.get(t) === 1) {
      const j = nt.indexOf(t);
      if (!taken.has(j)) { out[i] = j; taken.add(j); return; }
    }
    out[i] = null;
  });
  return out;
}

/* ── the place ─────────────────────────────────────────────────── */

const MARK = /^(\d+):p(\d+)$/;

/* What the reader would open at, from the marks and the spots, as
   engine/resume-spot.js, bookPlace, works it out: the newest spot unless a
   mark is newer, else the paragraph after the newest mark. Returns
   { kind: "spot", ch, para, char, ... } | { kind: "after", ch, para } | null,
   `para` the number in the chapter. */
function oldPlace(typed, spots) {
  let spot = null;
  for (const s of spots) if (!spot || s.at > spot.at) spot = s;
  let mark = null;
  for (const [k, r] of Object.entries(typed || {})) {
    const m = MARK.exec(k);
    if (!m || !r || typeof r.at !== "string") continue;
    const ch = Number(m[1]), para = Number(m[2]);
    if (!mark || r.at > mark.at || (r.at === mark.at && (ch > mark.ch || (ch === mark.ch && para > mark.para)))) mark = { ch, para, at: r.at };
  }
  if (spot && (!mark || Date.parse(mark.at) - Date.parse(spot.at) <= SAME_RUN_MS)) return { kind: "spot", ...spot };
  return mark ? { kind: "after", ...mark } : null;
}

/* The spots of a text, read against the old chapters: { ch, para, char,
   page, form, offset, len, at, key }. A spot that no longer fits the old
   text is left out, as the reader ignores it. `spots` is the profile's
   resume map, narrowed to this text: { "<ch>:<key>": { at, offset, len } }. */
function readSpots(spots, oldChapters) {
  const out = [];
  for (const [k, r] of Object.entries(spots || {})) {
    const m = /^(\d+):([A-Za-z0-9_-]+)$/.exec(k);
    if (!m || !r || typeof r !== "object" || !(num(r.offset) > 0) || typeof r.at !== "string") continue;
    const ch = Number(m[1]);
    const chap = oldChapters[ch];
    if (!chap) continue;
    const texts = ((chap.paragraphs) || []).map((p) => String((p && p.text) || ""));
    const pm = /^p(\d+)$/.exec(m[2]);
    if (!pm) continue;
    const n = Number(pm[1]), offset = num(r.offset), len = num(r.len);
    /* A page, when its length is the length saved with the spot. */
    const from = n * PARAS_PER_PAGE;
    if (from < texts.length) {
      const g = pageGeometry(texts, from);
      if (g.len === len) {
        /* The spot is kept exactly where it is, a space or the end of a
           paragraph included: the reader moves on past white space when it
           opens, and a carried spot that did the same would move by a
           character each time the text was edited (hard test, December
           12, 2026). */
        let acc = 0;
        let hit = null;
        if (offset < g.len) {
          for (let i = from; i < Math.min(texts.length, from + PARAS_PER_PAGE); i++) {
            const t = texts[i];
            if (offset < acc) break;
            if (offset <= acc + t.length) { hit = { para: i, char: offset - acc }; break; }
            acc += t.length + 1;
          }
        }
        if (hit) { out.push({ ch, para: hit.para, char: hit.char, form: "page", offset, len, at: r.at, key: k }); continue; }
      }
    }
    /* A paragraph typed alone, by its number. */
    if (n < texts.length && texts[n].length === len && offset < len) {
      out.push({ ch, para: n, char: offset, form: "para", offset, len, at: r.at, key: k });
    }
  }
  return out;
}

/* Where a place that is `rc` characters into old paragraph `a` is in
   paragraph `b`, which is `a` with something changed: the text both share
   at the start and at the end is found, and a place before the change stays
   where it is, a place after it moves by exactly the change in length, and
   a place inside it goes to where the change starts. */
export function shiftInParagraph(a, b, rc) {
  a = String(a); b = String(b);
  let p = 0;
  const max = Math.min(a.length, b.length);
  while (p < max && a[p] === b[p]) p++;
  let s = 0;
  while (s < max - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  if (rc <= p) return rc;
  if (rc >= a.length - s) return rc + (b.length - a.length);
  return p;
}

/* For an old paragraph that was changed (no equal paragraph in the new
   text), the new paragraph it became: where the paragraphs between the same
   two surviving neighbours are as many on both sides, the first of one is the
   first of the other, and so on. -1 for any other. */
function pairChanged(map, newCount) {
  const pair = new Array(map.length).fill(-1);
  const used = new Uint8Array(newCount);
  for (const g of map) if (g >= 0) used[g] = 1;
  let i = 0;
  while (i < map.length) {
    if (map[i] >= 0) { i++; continue; }
    let j = i;
    while (j < map.length && map[j] < 0) j++;
    const lo = i > 0 ? map[i - 1] : -1;
    let hi = newCount;
    if (j < map.length) hi = map[j];
    if (lo < hi) {
      const fresh = [];
      for (let k = lo + 1; k < hi; k++) if (!used[k]) fresh.push(k);
      if (fresh.length === j - i) for (let k = 0; k < fresh.length; k++) pair[i + k] = fresh[k];
    }
    i = j;
  }
  return pair;
}

/* carryPlace({ oldChapters, newChapters, typed, last, spots, now })

   oldChapters, newChapters  [{ title, paragraphs: [{ text }] }]
   typed   bookProgress[slug].typed: { "<ch>:p<n>": { wpm, acc, at, ... } }
   last    { chapter, page, paragraphId } as the reader kept them (any may be absent)
   spots   the text's resume spots: { "<ch>:p<k>": { at, offset, len } }
   now     an ISO time for a spot made here

   Returns
     typed        the marks, at their new keys, only for paragraphs whose words are unchanged
     spots        the spots, at their new keys, only for paragraphs unchanged
     last         { chapter, page, paragraphId }: where the place now is
     place        { ch, para, flat, char } where the reader will open, or null at the start
     kept, lost   how many marks were kept and not
     same         true when no paragraph changed and none moved
     approx       true when the place had to open a paragraph before its own
     chapterMap   chapterMap(old, new)
     map          the paragraph match, old number to new, over all the paragraphs */
export function carryPlace({ oldChapters, newChapters, typed = {}, last = {}, spots = {}, now = new Date().toISOString() }) {
  const oldTexts = textsOf(oldChapters), newTexts = textsOf(newChapters);
  const oStarts = startsOf(oldChapters), nStarts = startsOf(newChapters);
  const map = matchParagraphs(oldTexts, newTexts);
  const pair = pairChanged(map, newTexts.length);
  /* Where a place `rc` characters into old paragraph `f` is in the new
     text: the same paragraph, or the one it became, or nowhere. */
  const follow = (f, rc) => {
    if (f < 0 || f >= map.length) return null;
    if (map[f] >= 0) return { flat: map[f], char: rc };
    if (pair[f] >= 0) return { flat: pair[f], char: shiftInParagraph(oldTexts[f], newTexts[pair[f]], rc) };
    return null;
  };
  const flatOld = (ch, para) => (oStarts[ch] === undefined ? -1 : oStarts[ch] + para);
  const nPos = (flat) => { const ch = locateIn(nStarts, flat); return { ch, para: flat - nStarts[ch] }; };

  let identical = oldTexts.length === newTexts.length && (oldChapters || []).length === (newChapters || []).length;
  if (identical) for (let i = 0; i < map.length; i++) if (map[i] !== i) { identical = false; break; }
  if (identical) for (let c = 0; c < (oldChapters || []).length; c++) if ((oldChapters[c].paragraphs || []).length !== (newChapters[c].paragraphs || []).length) { identical = false; break; }

  /* The marks. */
  const outTyped = {};
  let kept = 0, lost = 0;
  for (const [k, r] of Object.entries(typed || {})) {
    const m = MARK.exec(k);
    const f = m ? flatOld(Number(m[1]), Number(m[2])) : -1;
    if (f < 0 || f >= map.length || (oldChapters[Number(m[1])].paragraphs || []).length <= Number(m[2])) { lost++; continue; }
    const g = map[f];
    if (g < 0) { lost++; continue; }
    const p = nPos(g);
    outTyped[`${p.ch}:p${p.para}`] = r;
    kept++;
  }

  /* The spots, and the place the reader opens at. */
  const oldSpots = readSpots(spots, oldChapters);
  const place0 = oldPlace(typed, oldSpots);
  const outSpots = {};
  const spotAt = {};            // key -> { flat, char }: where each carried spot is
  const putSpot = (flat, char, at) => {
    const p = nPos(flat);
    const texts = (newChapters[p.ch].paragraphs || []).map((x) => String((x && x.text) || ""));
    const g = pageGeometry(texts, p.para);
    const offset = g.start + char;
    if (!(offset > 0)) return false;
    const key = `${p.ch}:p${g.page}`;
    outSpots[key] = { at, offset, len: g.len };
    spotAt[key] = { flat, char };
    return true;
  };
  for (const s of oldSpots) {
    const t = follow(flatOld(s.ch, s.para), s.char);
    if (!t) continue;
    if (s.form === "para") {
      const p = nPos(t.flat);
      const key = `${p.ch}:p${p.para}`;
      outSpots[key] = { at: s.at, offset: t.char, len: newTexts[t.flat].length };
      spotAt[key] = { flat: t.flat, char: t.char };
    } else {
      putSpot(t.flat, t.char, s.at);
    }
  }

  /* Where the reader opens: a paragraph of the new text and a character in it. */
  const total = newTexts.length;
  let want = null;     // { flat, char }
  if (place0) {
    const f = flatOld(place0.ch, place0.para) + (place0.kind === "spot" ? 0 : 1);
    const char = place0.kind === "spot" ? place0.char : 0;
    if (f >= 0) {
      const fol = place0.kind === "spot" && f < oldTexts.length ? follow(f, char) : null;
      if (f < oldTexts.length && map[f] >= 0) want = { flat: map[f], char };
      else if (fol) want = fol;
      else {
        /* The nearest paragraph before it that survived; the place is the one after it. */
        let q = Math.min(f, oldTexts.length) - 1;
        while (q >= 0 && map[q] < 0) q--;
        want = { flat: Math.min(total, q >= 0 ? map[q] + 1 : 0), char: 0 };
      }
    }
  }

  /* What the marks and spots say, read as the reader reads them. */
  const derive = () => {
    let spot = null;
    for (const [k, v] of Object.entries(outSpots)) if (v.offset > 0 && (!spot || v.at > spot.at)) spot = { k, at: v.at };
    let mark = null;
    for (const [k, r] of Object.entries(outTyped)) {
      const m = MARK.exec(k);
      if (!m || !r || typeof r.at !== "string") continue;
      const ch = Number(m[1]), para = Number(m[2]);
      if (!mark || r.at > mark.at || (r.at === mark.at && (ch > mark.ch || (ch === mark.ch && para > mark.para)))) mark = { ch, para, at: r.at };
    }
    if (spot && (!mark || Date.parse(mark.at) - Date.parse(spot.at) <= SAME_RUN_MS)) return spotAt[spot.k] || null;
    if (mark) return { flat: Math.min(total, nStarts[mark.ch] + mark.para + 1), char: 0 };
    return null;
  };
  const sameAs = (d, w) => !!d && d.flat === w.flat && d.char === w.char;
  let d = derive();
  let approx = false;
  let place = null;
  if (want) {
    const start = want.flat === 0 && want.char === 0;
    if (start) {
      approx = !!d;
      place = d;
    } else {
      if (!sameAs(d, want) && want.flat < total && putSpot(want.flat, want.char, now)) d = derive();
      approx = !sameAs(d, want);
      place = approx ? d : want;
    }
  }
  const placeOut = place && (place.flat >= total ? { done: true, flat: total, ch: Math.max(0, (newChapters || []).length - 1), para: 0, char: 0 }
    : { ...nPos(place.flat), flat: place.flat, char: place.char });

  /* Where the reader's own notes say the last run was. */
  const lastOut = { chapter: 0, page: 0, paragraphId: null };
  if (placeOut && placeOut.done) {
    const c = Math.max(0, (newChapters || []).length - 1);
    const n = ((newChapters[c] || {}).paragraphs || []).length;
    lastOut.chapter = c;
    lastOut.page = Math.max(0, Math.floor((n - 1) / PARAS_PER_PAGE));
  } else if (placeOut) {
    lastOut.chapter = placeOut.ch;
    lastOut.page = Math.floor(placeOut.para / PARAS_PER_PAGE);
  }
  /* The id of the newest mark's paragraph. */
  let newest = null;
  for (const [k, r] of Object.entries(outTyped)) if (r && typeof r.at === "string" && (!newest || r.at > newest.at)) newest = { k, at: r.at };
  if (newest) lastOut.paragraphId = newest.k.slice(newest.k.indexOf(":") + 1);

  return {
    typed: outTyped, spots: outSpots, last: lastOut, place: placeOut, kept, lost, approx, same: identical,
    chapterMap: chapterMap(oldChapters, newChapters), map,
  };
}
