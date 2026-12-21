#!/usr/bin/env node
/* build-ranked-dialogue: write the frozen pool of the rated dialogue
   boards (rating plan, P6), src/assets/js/engine/ranked-dialogue.js:
   1,200 passages, 400 of each length (short under 250 characters,
   medium 250 to under 500, long 500 up to 900), as { short, medium, long }
   lists the way ranked-quotes.js keeps its quotes.

   How a passage is drawn. The Dialogue page's own fair pick
   (engine/dialogue.js: a file weighed by its works with the length, one
   of those works evenly, one of its passages of that length evenly), run
   over the finder's locations (scripts/lib/dialogue.mjs) with a fixed
   seed, so the same books give the same pool on any machine. A passage
   is skipped, and the next fair pick taken, when:
   - a character in it cannot be typed (util/typeset.js, typedOk: the
     same test the rated quotes use; an ellipsis glyph is one, so a
     passage that holds one is out);
   - it holds a line break or a space at either end or twice running,
     which a board's text is split on;
   - it, or its words, are already in the pool;
   - its id is in notes/rated-dialogue-left-out.md (the owner's read:
     a passage unfit to set before every racer is left out by id, with
     its reason; the books are never edited and the passage stays on the
     Dialogue page).
   Each entry keeps the passage's stable id, its work's slug, title and
   author, and its text, the paragraphs joined by a space as they are
   typed.

   FROZEN once the read is done: a board's proofs replay against these
   texts, so the file is never written again after that. Until then it is
   written afresh each run. Set FROZEN to true in the commit that freezes
   it, and pin the new checksum in scripts/check-rating.mjs.

   Usage: node scripts/build-ranked-dialogue.mjs
          node scripts/build-ranked-dialogue.mjs --print=<from>-<to>
   The second prints entries of the written file by index (0 to 1199,
   short, then medium, then long), each with its index, id, length and
   text, for the read. */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DIALOGUE_LENGTHS, dialogueChars, dialogueIdOf, dialoguePieces, dialogueTokens, pickInShard, pickShard } from "../src/assets/js/engine/dialogue.js";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { buildDialogue, dialogueFiles } from "./lib/dialogue.mjs";
import { readLeftOut } from "./lib/rated-dialogue-left-out.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/js/engine/ranked-dialogue.js");

/* Set when the read is done and the pool is frozen. */
const FROZEN = true;
const PER_BAND = 400;
/* The seed of the pick, with the band's place added, so each length has a
   stream of its own and a change to one never moves another. */
const SEED = 0x6469616c;
const BANDS = DIALOGUE_LENGTHS;

const printArg = process.argv.find((a) => a.startsWith("--print="));
if (printArg) {
  const m = /^--print=(\d+)-(\d+)$/.exec(printArg);
  if (!m) { console.error("Use --print=<from>-<to>, for example --print=0-49."); process.exit(2); }
  const pool = (await import(pathToFileURL(OUT).href)).default;
  const all = BANDS.flatMap((b) => pool[b].map((e) => ({ ...e, band: b })));
  const from = Number(m[1]), to = Math.min(Number(m[2]), all.length - 1);
  for (let i = from; i <= to; i++) {
    const e = all[i];
    console.log(`#${i} ${e.id} [${e.band}, ${e.text.length}]\n${e.text}\n`);
  }
  process.exit(0);
}

if (FROZEN && fs.existsSync(OUT)) {
  console.error("ranked-dialogue.js is frozen: a board's proofs replay against it, so it is never written again.");
  process.exit(1);
}

const imp = async (p) => (await import(pathToFileURL(path.join(ROOT, p)).href)).default;
const drafts = await imp("src/_data/bookDrafts.js");
const meta = await imp("src/_data/bookMeta.js");
const { shards, index } = dialogueFiles(buildDialogue({
  booksDir: path.join(ROOT, "src/data/books"), storiesDir: path.join(ROOT, "src/data/stories"), drafts, meta,
}).works);

const leftOut = readLeftOut();
const bookCache = new Map();
const readWork = (kind, slug) => {
  const key = `${kind}/${slug}`;
  if (!bookCache.has(key)) {
    if (bookCache.size > 40) bookCache.clear();
    bookCache.set(key, JSON.parse(fs.readFileSync(path.join(ROOT, "src/data", kind === "story" ? "stories" : "books", `${slug}.json`), "utf8")));
  }
  return bookCache.get(key);
};

/* A passage's words, as engine/dialogue.js passageOf reads them, but from
   the source files the build reads. */
function textOf(work, tok) {
  const book = readWork(work.k === "story" ? "story" : "book", work.s);
  const chapter = book.chapters[tok.c];
  if (!chapter) return null;
  let text = chapter.paragraphs.slice(tok.p, tok.p + tok.n).map((p) => String(p.text || ""));
  if (text.length !== tok.n || text.some((t) => !t)) return null;
  if (tok.k != null) {
    const piece = dialoguePieces(text[0])[tok.k];
    if (!piece) return null;
    text = [piece];
  }
  return text;
}

const pool = {};
const skipped = { untypeable: 0, spacing: 0, repeat: 0, leftOut: 0 };
const ids = new Set(), words = new Set();
BANDS.forEach((band, bi) => {
  const rand = mulberry32((SEED + bi) >>> 0);
  const list = [];
  let draws = 0;
  while (list.length < PER_BAND) {
    if (++draws > 200000) throw new Error(`the ${band} passages ran short at ${list.length}`);
    const n = pickShard(index, band, rand());
    if (n < 0) throw new Error(`no ${band} passages`);
    const got = pickInShard(shards[n], band, rand(), rand());
    if (!got) continue;
    const id = dialogueIdOf(got.work.s, got.tok);
    if (leftOut.has(id)) { skipped.leftOut++; continue; }
    if (ids.has(id)) { skipped.repeat++; continue; }
    const paras = textOf(got.work, got.tok);
    if (!paras) continue;
    const text = paras.join(" ");
    if (dialogueChars(paras) !== text.length) continue;
    if (!typedOk(text)) { skipped.untypeable++; continue; }
    if (/\n/.test(text) || /^ | $|  /.test(text)) { skipped.spacing++; continue; }
    const key = text.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 400);
    if (words.has(key)) { skipped.repeat++; continue; }
    ids.add(id);
    words.add(key);
    list.push({ id, slug: got.work.s, title: String(got.work.t || ""), author: String(got.work.a || ""), text });
  }
  pool[band] = list;
});

/* Each band's passages are in the length the band names; checked here so
   a change to the cuts shows at once. */
const CUTS = { short: [0, 250], medium: [250, 500], long: [500, 901] };
for (const b of BANDS) for (const e of pool[b]) {
  if (e.text.length < CUTS[b][0] || e.text.length >= CUTS[b][1]) throw new Error(`${e.id} is ${e.text.length} characters, not ${b}`);
}

const body = BANDS.map((b) => `  ${b}: Object.freeze([\n${pool[b].map((e) => `    ${JSON.stringify(e)},`).join("\n")}\n  ]),`).join("\n");
fs.writeFileSync(OUT, `/* GENERATED by scripts/build-ranked-dialogue.mjs from the Dialogue
   page's passages (rating plan, P6). Do not edit by hand. FROZEN once
   the read is done: the dialogue boards replay stored proofs against
   these texts. */
export default Object.freeze({
${body}
});
`);
const all = BANDS.flatMap((b) => pool[b]);
const chars = all.reduce((n, e) => n + e.text.length, 0);
const sha = createHash("sha256").update(JSON.stringify(pool)).digest("hex");
console.log(`wrote ranked-dialogue.js (${BANDS.map((b) => `${pool[b].length} ${b}`).join(", ")}; ${chars} characters of text)`);
console.log(`skipped: ${JSON.stringify(skipped)}; left out by the read: ${leftOut.size}`);
console.log(`sha256 of JSON.stringify(pool): ${sha}`);
