#!/usr/bin/env node
/* build-ranked-songs: write the frozen pool of the rated songs board
   (rating plan, P7), src/assets/js/engine/ranked-songs.js: 1,200
   stanzas, 400 of each length, as one list (short, then medium, then
   long) that the board's seed picks from, the seed modulo 1,200.

   What a stanza is. A verse of a song as the Songs page types it
   (src/data/songs/, notes/songs.md): its lines joined by one space. A
   chorus that a song prints more than once is one stanza, the first
   time it comes; the same words in another song are not drawn twice
   either. The plan keeps stanzas of 120 to 600 characters.

   The bands. The owner's decision of December 21, 2026 was short under
   250 characters, medium 250 to under 400, long 400 up to 600. The
   songs hold only 97 distinct stanzas of 400 to 600, so a long band of
   400 cannot be drawn on those cuts. CUTS below moves the long band's
   floor down to where 400 are there with room for the read; set it
   back if the owner wants the band as decided and fewer in it.

   How a stanza is drawn, fairly. A song with eighty verses must not
   crowd out one with four, so each song counts once: the draw picks one
   of the songs that have a stanza of the band, evenly, then one of that
   song's stanzas of the band, evenly. A stanza is skipped, and the next
   draw taken, when:
   - a character in it cannot be typed (util/typeset.js, typedOk: the
     same test the rated quotes and dialogue use);
   - it holds a line break or a space at either end or twice running,
     which a board's text is split on;
   - its words are already in the pool;
   - its id is in notes/rated-songs-left-out.md (the owner's read: a
     stanza unfit to set before every racer is left out by id, with its
     reason; the songs are never edited and the stanza stays on the
     Songs page).
   Each band has a stream of its own (the seed plus the band's place), so
   a change to one never moves another.

   An entry keeps the stanza's stable id (the song's id, the chapter's
   place and the verse's place in it, "the-unquiet-grave.0.2"), the
   song's id, title, writers and year, and the text.

   FROZEN once the read is done: a board's proofs replay against these
   texts, so the file is never written again after that. Until then it is
   written afresh each run. Set FROZEN to true in the commit that freezes
   it, and pin the new checksum in scripts/check-rating.mjs.

   Usage: node scripts/build-ranked-songs.mjs
          node scripts/build-ranked-songs.mjs --print=<from>-<to>
   The second prints entries of the written file by index (0 to 1199,
   short, then medium, then long), each with its index, id, length and
   text, for the read. */

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { readLeftOut } from "./lib/rated-songs-left-out.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/js/engine/ranked-songs.js");

/* Set when the read is done and the pool is frozen. */
const FROZEN = true;
const PER_BAND = 400;
const SEED = 0x736f6e67;
/* [from, below), in characters. The long band runs to 600 inclusive. */
export const CUTS = { short: [120, 250], medium: [250, 290], long: [290, 601] };
const BANDS = Object.keys(CUTS);

const printArg = process.argv.find((a) => a.startsWith("--print="));
if (printArg) {
  const m = /^--print=(\d+)-(\d+)$/.exec(printArg);
  if (!m) { console.error("Use --print=<from>-<to>, for example --print=0-49."); process.exit(2); }
  const pool = (await import(pathToFileURL(OUT).href)).default;
  const from = Number(m[1]), to = Math.min(Number(m[2]), pool.length - 1);
  for (let i = from; i <= to; i++) {
    const e = pool[i];
    console.log(`#${i} ${e.id} [${bandOf(e.text.length)}, ${e.text.length}]\n${e.text}\n`);
  }
  process.exit(0);
}

function bandOf(n) {
  return BANDS.find((b) => n >= CUTS[b][0] && n < CUTS[b][1]) || null;
}

if (FROZEN && fs.existsSync(OUT)) {
  console.error("ranked-songs.js is frozen: a board's proofs replay against it, so it is never written again.");
  process.exit(1);
}

const leftOut = readLeftOut();
const skipped = { untypeable: 0, spacing: 0, repeat: 0, leftOut: 0 };

/* Every distinct stanza of every song, by band, in the data's order. */
const songs = [];
for (let n = 0; n < 16; n++) {
  const file = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/songs", `${n}.json`), "utf8"));
  for (const s of Object.values(file)) songs.push(s);
}
songs.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
const candidates = Object.fromEntries(BANDS.map((b) => [b, []]));
for (const s of songs) {
  const seen = new Set();
  const mine = Object.fromEntries(BANDS.map((b) => [b, []]));
  s.chapters.forEach((c, ci) => c.paragraphs.forEach((p, pi) => {
    const text = String(p.text || "").split("\n").join(" ");
    if (seen.has(text)) return;
    seen.add(text);
    const band = bandOf(text.length);
    if (band) mine[band].push({ id: `${s.id}.${ci}.${pi}`, song: s.id, title: String(s.title || ""), writers: String(s.writer || ""), year: s.year, text });
  }));
  for (const b of BANDS) if (mine[b].length) candidates[b].push(mine[b]);
}

const pool = {};
const words = new Set();
BANDS.forEach((band, bi) => {
  const rand = mulberry32((SEED + bi) >>> 0);
  const bySong = candidates[band];
  const list = [], ids = new Set();
  let draws = 0;
  while (list.length < PER_BAND) {
    if (++draws > 200000) throw new Error(`the ${band} stanzas ran short at ${list.length}`);
    const mine = bySong[Math.floor(rand() * bySong.length)];
    const e = mine[Math.floor(rand() * mine.length)];
    if (ids.has(e.id)) { skipped.repeat++; continue; }
    if (leftOut.has(e.id)) { ids.add(e.id); skipped.leftOut++; continue; }
    if (!typedOk(e.text)) { ids.add(e.id); skipped.untypeable++; continue; }
    if (/\n/.test(e.text) || /^ | $|  /.test(e.text)) { ids.add(e.id); skipped.spacing++; continue; }
    const key = e.text.toLowerCase().replace(/[^a-z0-9]+/g, "");
    if (words.has(key)) { ids.add(e.id); skipped.repeat++; continue; }
    ids.add(e.id);
    words.add(key);
    list.push(e);
  }
  pool[band] = list;
});

const all = BANDS.flatMap((b) => pool[b]);
const body = all.map((e) => `  ${JSON.stringify(e)},`).join("\n");
fs.writeFileSync(OUT, `/* GENERATED by scripts/build-ranked-songs.mjs from the Songs page's
   stanzas (rating plan, P7). Do not edit by hand. FROZEN once the read
   is done: the song board replays stored proofs against these texts.
   400 short, then 400 medium, then 400 long. */
export default Object.freeze([
${body}
]);
`);
const chars = all.reduce((n, e) => n + e.text.length, 0);
const sha = createHash("sha256").update(JSON.stringify(all)).digest("hex");
console.log(`wrote ranked-songs.js (${BANDS.map((b) => `${pool[b].length} ${b}`).join(", ")}; ${chars} characters of text)`);
console.log(`candidates: ${BANDS.map((b) => `${b} ${candidates[b].reduce((n, l) => n + l.length, 0)} in ${candidates[b].length} songs`).join(", ")}`);
console.log(`skipped: ${JSON.stringify(skipped)}; left out by the read: ${leftOut.size}`);
console.log(`first ${all[0].id}, last ${all[all.length - 1].id}`);
console.log(`sha256 of JSON.stringify(pool): ${sha}`);
