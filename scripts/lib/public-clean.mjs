/* The terms of scripts/lib/public-clean-terms.json, ready to look for.

   A group that names no one holds its terms as words. A group that holds
   names holds them as hashes, so the list of what stays out does not
   itself say it. A hash hides a name from a reader; it does not keep a
   secret, since anyone may test a guess against it.

   A term is written in lower case. A space in it stands for one optional
   space, dot, hyphen or underscore. It begins and ends on a word's edge,
   unless it begins or ends with *, which stands for any letters or digits
   there.

   A hashed term is one line: "6.4|-*|1a2b|<64 hex digits>". The lengths
   of its words; * or - for an open or a closed beginning and end; a short
   check of its first word, so that nearly every word of a text is passed
   by without a hash; and SHA-256 of the salt and the term.

   Used by check-public-clean and check-changelog. scripts/public-clean-
   term.mjs adds a term. */
import { createHash } from "node:crypto";

export const TERMS_FILE = "scripts/lib/public-clean-terms.json";

export const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function termSource(term) {
  const t = term.trim().toLowerCase();
  const lead = t.startsWith("*"), trail = t.endsWith("*");
  const core = t.replace(/^\*|\*$/g, "");
  const body = core.split(/\s+/).map(escapeRe).join("[\\s._-]?");
  const wordStart = /^\w/.test(core), wordEnd = /\w$/.test(core);
  return (lead ? "\\w*" : wordStart ? "\\b" : "") + body + (trail ? "\\w*" : wordEnd ? "\\b" : "");
}

const isWord = (c) => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;
const isGap = (c) => c === 46 || c === 45 || c === 95 || c === 32 || (c >= 9 && c <= 13) || c === 160 || c === 0x1680 || (c >= 0x2000 && c <= 0x200a) || c === 0x2028 || c === 0x2029 || c === 0x202f || c === 0x205f || c === 0x3000 || c === 0xfeff;
const low = (c) => (c >= 65 && c <= 90 ? c + 32 : c);
/* The quick check: a rolling hash, its base taken from the salt, so the
   hash of any stretch of a text is two multiplications away. */
const baseOf = (salt) => (createHash("sha256").update(`base ${salt}`).digest().readUInt32LE(0) | 1) >>> 0;
const fold = (h) => { h = Math.imul(h ^ (h >>> 15), 0x9e3779b1); return (h ^ (h >>> 16)) & 0xffff; };
const sha = (salt, term) => createHash("sha256").update(`${salt}\n${term}`).digest("hex");

export function hashTerm(term, salt) {
  const t = term.trim().toLowerCase();
  const words = t.replace(/^\*|\*$/g, "").split(/\s+/);
  if (words.some((w) => !/^\w([\x21-\x7e]*\w)?$/.test(w))) throw new Error("a hashed term's words begin and end with a letter or a digit");
  const base = baseOf(salt);
  let h = 0;
  for (let i = 0; i < words[0].length; i++) h = (Math.imul(h, base) + words[0].charCodeAt(i)) | 0;
  return `${words.map((w) => w.length).join(".")}|${t.startsWith("*") ? "*" : "-"}${t.endsWith("*") ? "*" : "-"}|${fold(h).toString(16).padStart(4, "0")}|${sha(salt, words.join(" "))}`;
}

function parse(line, order) {
  const m = /^([\d.]+)\|([*-])([*-])\|([0-9a-f]{4})\|([0-9a-f]{64})$/.exec(line);
  if (!m) throw new Error(`${TERMS_FILE}: not a hashed term: ${line.slice(0, 40)}`);
  return { order, lens: m[1].split(".").map(Number), lead: m[2] === "*", trail: m[3] === "*", first: parseInt(m[4], 16), sha: m[5] };
}

/* One pass over a text serves every group: the places where the first
   word of any hashed term may stand, few in any text. The last text is
   kept, since the groups are asked about it one after another. */
function scannerOf(salt) {
  const base = baseOf(salt);
  const closed = new Map(), open = new Map();   // length -> marks, one for each short check
  let last = null, places = [], roll = new Uint32Array(1 << 16);
  const mark = (t) => {
    const by = t.lead ? open : closed, k = t.lens[0];
    if (!by.has(k)) by.set(k, { power: 0, marks: new Uint8Array(65536) });
    let power = 1;
    for (let i = 0; i < k; i++) power = Math.imul(power, base);
    by.get(k).power = power;
    by.get(k).marks[t.first] = 1;
    last = null;
  };
  /* [start of the word run, end of the run, place, first word's length, its short check] */
  function scan(text) {
    if (text === last) return places;
    const n = text.length;
    if (roll.length <= n) roll = new Uint32Array(n * 2);
    let h = 0;
    for (let i = 0; i < n; i++) { h = (Math.imul(h, base) + low(text.charCodeAt(i))) | 0; roll[i + 1] = h; }
    const shut = [...closed], free = [...open];
    places = [];
    const test = (a, b, at, k, x) => {
      if (at + k > n) return;
      const f = fold((roll[at + k] - Math.imul(roll[at], x.power)) | 0);
      if (x.marks[f]) places.push([a, b, at, k, f]);
    };
    for (let a = 0; a < n;) {
      if (!isWord(text.charCodeAt(a))) { a++; continue; }
      let b = a + 1;
      while (b < n && isWord(text.charCodeAt(b))) b++;
      for (const [k, x] of shut) test(a, b, a, k, x);
      for (const [k, x] of free) for (let at = a; at < b; at++) test(a, b, at, k, x);
      a = b;
    }
    last = text;
    return places;
  }
  return { mark, scan };
}
const scanners = new Map();

/* Where a hashed term ends if it stands at i of a text, or -1. */
const endings = new Map();
function endsAt(salt) {
  if (endings.has(salt)) return endings.get(salt);
  const known = new Map();
  function endAt(text, i, t) {
    let at = i;
    const words = [];
    for (let k = 0; k < t.lens.length; k++) {
      if (k && isGap(text.charCodeAt(at))) at++;
      if (at + t.lens[k] > text.length) return -1;
      words.push(text.slice(at, at + t.lens[k]));
      at += t.lens[k];
    }
    if (!t.trail && at < text.length && isWord(text.charCodeAt(at))) return -1;
    const said = words.join(" ").replace(/[A-Z]/g, (c) => c.toLowerCase());
    let h = known.get(said);
    if (!h) { h = sha(salt, said); if (known.size < 200000) known.set(said, h); }
    if (h !== t.sha) return -1;
    if (t.trail) while (at < text.length && isWord(text.charCodeAt(at))) at++;
    return at;
  }
  endings.set(salt, endAt);
  return endAt;
}

function hashedMatcher(lines, salt) {
  if (!scanners.has(salt)) scanners.set(salt, scannerOf(salt));
  const scanner = scanners.get(salt);
  const terms = lines.map(parse);
  terms.forEach(scanner.mark);
  const endAt = endsAt(salt);
  /* As a search reads: from the left, the first term of the list that
     stands at a word, and on from its end. */
  return (text) => {
    const out = [];
    let from = 0, run = -1, best = null;
    const keep = () => { if (best) { out.push({ index: run, text: text.slice(run, best.end) }); from = best.end; } best = null; };
    for (const [a, , at, k, f] of scanner.scan(text)) {
      if (a !== run) { keep(); run = a; }
      if (a < from) continue;
      for (const t of terms) {
        if (t.lens[0] !== k || t.first !== f || (at !== a && !t.lead) || (best && best.order < t.order)) continue;
        const end = endAt(text, at, t);
        /* A * takes all it can: the last place in the word where it fits. */
        if (end >= 0) best = { order: t.order, end };
      }
    }
    keep();
    return out;
  };
}

function readableMatcher(terms) {
  if (!terms.length) return () => [];
  const re = new RegExp(terms.map(termSource).join("|"), "gi");
  return (text) => Array.from(text.matchAll(re), (m) => ({ index: m.index, text: m[0] }));
}

/* Finds a list's terms in a text: { index, text } for each, in order. */
export const matcherOf = (list, salt) => (list.hashed ? hashedMatcher(list.hashed, salt) : readableMatcher(list.terms || []));
/* Do these bytes hold any of these lists' hashed terms? One pass over a
   file's bytes, with no text made of them, and a no is certain: a term's
   words are letters and signs of one byte each, so they stand in the bytes
   as they do in the text. Where a first word's short check answers, the few
   bytes there are made text and held against the terms themselves. A list
   written in words is not asked about here. */
const WORD = new Uint8Array(256), LOW = new Uint8Array(256);
for (let c = 0; c < 256; c++) { WORD[c] = isWord(c) ? 1 : 0; LOW[c] = low(c); }
export function quickCheckOf(lists, salt) {
  const terms = lists.flatMap((l) => (l.hashed || []).map(parse));
  const base = baseOf(salt);
  /* A kind for each length of a first word, open at its beginning or not. */
  const kinds = [...new Set(terms.map((t) => `${t.lead ? "*" : "-"}${t.lens[0]}`))].sort();
  const lens = Int32Array.from(kinds, (k) => +k.slice(1)), L = kinds.length;
  const powers = Int32Array.from(lens, (k) => { let p = 1; for (let i = 0; i < k; i++) p = Math.imul(p, base); return p; });
  const marks = new Uint8Array(65536 * L);
  for (const t of terms) marks[65536 * kinds.indexOf(`${t.lead ? "*" : "-"}${t.lens[0]}`) + t.first] = 1;
  const open = kinds.filter((k) => k[0] === "*").length;   // "*" sorts before "-"
  const endAt = endsAt(salt), longest = 4 * Math.max(0, ...terms.map((t) => t.lens.reduce((a, b) => a + b + 1, 1)));
  const stands = (buf, at, j, f) => {
    const piece = buf.toString("utf8", at, at + longest);
    return terms.some((t) => t.first === f && t.lens[0] === lens[j] && t.lead === j < open && endAt(piece, 0, t) >= 0);
  };
  /* Two rooms kept from file to file: every sum to a place, and the places
     where a word begins. Both are filled with no branch on what a letter
     is, which is most of what this costs. */
  let room = new Int32Array(1 << 16), starts = new Int32Array(1 << 16);
  const fill = (buf, n, roll, at, by, low, word) => {
    let h = 0, count = 0, before = 0;
    for (let i = 0; i < n; i++) {
      const c = buf[i], w = word[c];
      h = (Math.imul(h, by) + low[c]) | 0;
      roll[i + 1] = h;
      at[count] = i;
      count += w & (before ^ 1);
      before = w;
    }
    return count;
  };
  const anywhere = (buf, n, roll, word, seen, j, k, power, from) => {
    for (let at = 0, end = k; end <= n; at++, end++) {
      let f = (roll[end] - Math.imul(roll[at], power)) | 0;
      f = Math.imul(f ^ (f >>> 15), 0x9e3779b1); f = (f ^ (f >>> 16)) & 0xffff;
      if (seen[from + f] === 1 && word[buf[at]] === 1 && stands(buf, at, j, f)) return true;
    }
    return false;
  };
  const atStarts = (buf, n, roll, at, count, seen, j, k, power, from) => {
    for (let i = 0; i < count; i++) {
      const a = at[i], end = a + k;
      if (end > n) break;
      let f = (roll[end] - Math.imul(roll[a], power)) | 0;
      f = Math.imul(f ^ (f >>> 15), 0x9e3779b1); f = (f ^ (f >>> 16)) & 0xffff;
      if (seen[from + f] === 1 && stands(buf, a, j, f)) return true;
    }
    return false;
  };
  return (buf) => {
    const n = buf.length;
    if (room.length <= n) { room = new Int32Array(n * 2); starts = new Int32Array(n * 2); }
    const count = fill(buf, n, room, starts, base, LOW, WORD);
    for (let j = 0; j < L; j++) {
      if (j < open ? anywhere(buf, n, room, WORD, marks, j, lens[j], powers[j], 65536 * j) : atStarts(buf, n, room, starts, count, marks, j, lens[j], powers[j], 65536 * j)) return true;
    }
    return false;
  };
}
/* Is this text one of the list's terms, whole? */
export function wholeOf(list, salt) {
  const find = matcherOf(list, salt);
  return (text) => { const m = find(text)[0]; return !!m && m.index === 0 && m.text.length === text.length; };
}
