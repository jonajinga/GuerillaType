/* The long facts' rules that need the fetched pages, shared by the gate
   (scripts/check-long-facts.mjs) and the import script
   (scripts/import-long-facts.mjs), with the record that lets the gate
   check them on a machine that has not fetched the pages.

   The record: scripts/lib/long-facts/evidence/<batch>.json, written by
   import-long-facts.mjs from the fetched pages (--fetch, or --evidence
   when they are already fetched). For each fact it keeps

     text      the sha256 of the fact's text, so an edit to the text
               needs the pages fetched and the record written again
     revision  the article's revision the record was made from
     article   the sha256 of the article's text at that revision
     source    the sha256 of the source's page
     shared8   how many of the fact's 8-word runs the article holds
               (the article rule wants 0)
     numbers   each number in the fact, as written there, with the few
               words around it as found in the source's page

   Without the pages, the gate checks the record: it belongs to this text
   and revision, shares no 8-word run, and every number is found in the
   words quoted for it by the number rules. With the pages, the gate
   makes the record again and wants it exactly as committed. */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const words = (t) => String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
export const runs = (ws, n) => { const out = new Set(); for (let i = 0; i + n <= ws.length; i++) out.add(ws.slice(i, i + n).join(" ")); return out; };

const SMALL = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const TENS = "twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety";
const ONES = "one|two|three|four|five|six|seven|eight|nine";
const WORD_NUM = new RegExp(`\\b(?:(${TENS})[- ](${ONES})|${Object.keys(SMALL).join("|")})\\b`, "gi");
const DIGIT_NUM = /(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:\s+(thousand|million|billion|trillion|ma|mya|myr|ka|kyr))?(?:\s*(km|kilomet(?:er|re)s?|miles?|mi|°\s?[CF]|degrees\s+(?:Celsius|Fahrenheit)))?(?![A-Za-z\d])/gi;
const SCALE = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12, ma: 1e6, mya: 1e6, myr: 1e6, ka: 1e3, kyr: 1e3 };
const unitOf = (u) => {
  if (!u) return "";
  const l = u.toLowerCase();
  return /^(km|kilomet)/.test(l) ? "km" : /^mi/.test(l) ? "mi" : /celsius|c$/.test(l) ? "C" : "F";
};

/* A paper on fossils writes "25 Ma" for 25 million years, and "34 ka"
   for 34,000. */
/* Every number in a text with where it stands, as { v, unit, at, len,
   text }, unit "" | "km" | "mi" | "C" | "F". For a fact, "one" is not
   counted; for a source it is. */
export function numberSpans(text, { keepOne = false } = {}) {
  const out = [];
  const t = String(text);
  for (const m of t.matchAll(DIGIT_NUM)) {
    const v = Number(m[1].replace(/,/g, "") + (m[2] || "")) * (m[3] ? SCALE[m[3].toLowerCase()] : 1);
    out.push({ v, unit: unitOf(m[4]), at: m.index, len: m[0].length, text: m[0] });
  }
  for (const m of t.matchAll(WORD_NUM)) {
    const w = m[0].toLowerCase();
    if (w === "one" && !keepOne) continue;
    out.push({ v: m[1] ? SMALL[m[1].toLowerCase()] + SMALL[m[2].toLowerCase()] : SMALL[w], unit: "", at: m.index, len: m[0].length, text: m[0] });
  }
  return out;
}

export const numbers = (text, opts) => numberSpans(text, opts).map(({ v, unit }) => ({ v, unit }));

export function numberFound(n, have) {
  const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  return have.some((s) =>
    same(s.v, n.v)
    || (n.unit === "mi" && s.unit === "km" && Math.abs(s.v * 0.621371 - n.v) <= 0.03 * n.v)
    || (n.unit === "km" && s.unit === "mi" && Math.abs(s.v * 1.609344 - n.v) <= 0.03 * n.v)
    || (n.unit === "F" && s.unit === "C" && Math.abs(s.v * 9 / 5 + 32 - n.v) <= 1)
    || (n.unit === "C" && s.unit === "F" && Math.abs((s.v - 32) * 5 / 9 - n.v) <= 1));
}

/* ── the record ────────────────────────────────────────────────────── */

export const EVIDENCE_DIR = "scripts/lib/long-facts/evidence";
export const evidenceFile = (batch) => path.join(EVIDENCE_DIR, `${batch}.json`);
export const sha256 = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const AROUND = 6;

/* The few words around a number in the source: up to six words on each
   side, the number whole, white space made single. */
function quoteAround(source, span) {
  const before = source.slice(0, span.at).split(/\s+/).filter(Boolean);
  const after = source.slice(span.at + span.len).split(/\s+/).filter(Boolean);
  const left = source.slice(0, span.at).match(/\S*$/)[0], right = source.slice(span.at + span.len).match(/^\S*/)[0];
  const lead = before.slice(-(AROUND + (left ? 1 : 0)), left ? -1 : undefined);
  const tail = after.slice(right ? 1 : 0, (right ? 1 : 0) + AROUND);
  return [...lead, left + span.text.replace(/\s+/g, " ") + right, ...tail].join(" ");
}

/* The record for one fact, made from its fetched pages. */
export function evidenceOf(f, article, source) {
  const t = String(f.text);
  const theirs = runs(words(article), 8);
  const shared8 = [...runs(words(t), 8)].filter((r) => theirs.has(r)).length;
  const spans = numberSpans(source, { keepOne: true });
  const mineWords = new Set(words(t));
  const list = [];
  for (const n of numberSpans(t)) {
    /* Of the places the source has the number, the one whose words share
       most with the fact (the first, on a tie), so the quote is the
       likeliest to be the fact's own. */
    let best = null, bestScore = -1;
    for (const s of spans) {
      if (!numberFound(n, [s])) continue;
      const q = quoteAround(source, s);
      /* The menu round a page is quoted only when the number stands nowhere else. */
      const score = /Create account Log in/.test(q) ? -0.5 : new Set(words(q).filter((w) => mineWords.has(w))).size;
      if (score > bestScore) { best = q; bestScore = score; }
    }
    list.push({ in: n.text, quote: best });
  }
  return { text: sha256(t), revision: String(f.article && f.article.revision), article: sha256(article), source: sha256(source), shared8, numbers: list };
}

/* The faults the record shows for a fact, checked without the pages. */
export function evidenceFaults(f, rec) {
  const out = [];
  const hex = (h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h);
  if (!rec || rec.text !== sha256(String(f.text)) || rec.revision !== String(f.article && f.article.revision)
    || !hex(rec.article) || !hex(rec.source) || !Number.isInteger(rec.shared8) || !Array.isArray(rec.numbers)) return ["evidence"];
  if (rec.shared8 !== 0) out.push("article");
  const quoted = rec.numbers.filter((x) => x && typeof x.quote === "string").map((x) => numbers(x.quote, { keepOne: true }));
  if (numbers(f.text).some((n) => !quoted.some((have) => numberFound(n, have)))) out.push("numbers");
  return out;
}

export const readEvidence = (batch) => {
  const p = evidenceFile(batch);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
};

/* The record for a batch, or null when a page of it is not fetched. */
export function batchEvidence(batch, facts, cacheFile) {
  const out = { batch, facts: {} };
  for (const f of facts) {
    const a = cacheFile(batch, f.id, "article"), s = cacheFile(batch, f.id, "source");
    if (!fs.existsSync(a) || !fs.existsSync(s)) return null;
    out.facts[f.id] = evidenceOf(f, fs.readFileSync(a, "utf8"), fs.readFileSync(s, "utf8"));
  }
  return out;
}
