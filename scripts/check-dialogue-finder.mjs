#!/usr/bin/env node
/* The dialogue finder (release 266, plans/dialogue.md, DL1): every
   exchange in the library's books of fiction and short stories, stored
   as where it lies (scripts/lib/dialogue.mjs), and Dialogue mode's pick
   from them (src/assets/js/engine/dialogue.js). Node only.

     A. The rules against the sample marked by hand
        (scripts/lib/dialogue-sample.json): for each rule, its precision
        (of the paragraphs the finder takes for speech by it, how many
        are speech) and its recall (of the paragraphs of speech it is
        there to find, how many it takes). Narration is never taken for
        speech: a precision under 99% fails. The sample's words are
        still the books' words.
     B. Every stored location points to real paragraphs: its work is on
        the site, its chapter and paragraphs are there, every paragraph
        speaks by the finder's own rule, the parts of an exchange follow
        on from each other, each part's length is the one stored and
        between the shortest and the longest, and each work is in the
        file its slug names, with its count of exchanges, and the index
        weighs each file by its works. With a build (_site/data/
        dialogue), the build's files, and each location within the
        chapter the reader serves.
     C. The fair pick: every work with a passage of a length comes up
        exactly as often as every other, and every passage of that length
        in it as often as its others; and drawn at random from the files
        as the page draws them, the passages are of the length asked,
        the edition's own words, from many works.
     D. Old ids still resolve: every id the passages of release 82 had
        (scripts/lib/dialogue-legacy-ids.json) finds its passage, the
        one that starts where it started wherever the finder still
        starts one there, else the one that holds that paragraph, else
        the nearest.

   Run: node scripts/check-dialogue-finder.mjs
        node scripts/check-dialogue-finder.mjs --sample   (A alone) */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueTokens, dialogueIdOf, dialoguePieces,
  findInWork, pickShard, pickInShard, randomDialogue, dialogueById, parseDialogueId,
} from "../src/assets/js/engine/dialogue.js";
import { buildDialogue, dialogueFiles, workStyle, speechRules, spokenParagraphs, chapterExchanges, quoteShape, RULES, FICTION_GENRES } from "./lib/dialogue.mjs";
import { bookFacts } from "./lib/book-facts.mjs";
import { pageStarts } from "../src/assets/js/engine/book-structure.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => (await import(pathToFileURL(path.resolve(p)).href)).default;
const drafts = await imp("src/_data/bookDrafts.js");
const meta = await imp("src/_data/bookMeta.js");
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");

const workCache = new Map();
function readWork(slug) {
  if (!workCache.has(slug)) {
    let w = null, kind = null;
    for (const [dir, k] of [["stories", "story"], ["books", "book"]]) {
      const f = path.resolve("src/data", dir, `${slug}.json`);
      if (fs.existsSync(f)) { try { w = JSON.parse(fs.readFileSync(f, "utf8")); kind = k; } catch {} break; }
    }
    workCache.set(slug, w ? { w, kind } : null);
  }
  return workCache.get(slug);
}
const texts = (w, c) => ((w.chapters[c] && w.chapters[c].paragraphs) || []).map((p) => String((p && p.text) || ""));

/* ── A. The sample ── */
console.log("A. The rules against the sample marked by hand");
const sample = JSON.parse(fs.readFileSync(path.resolve("scripts/lib/dialogue-sample.json"), "utf8"));
{
  const items = sample.items;
  const works = new Set(items.map((x) => x.work));
  chk(items.length >= 290 && works.size >= 30 && items.every((x) => typeof x.speech === "boolean" && /^\d+\.\d+$/.test(x.id)), "the sample holds about 300 paragraphs from 30 works, each marked", `${items.length} paragraphs, ${works.size} works, ${items.filter((x) => x.speech).length} of them speech`);
  const drift = [];
  /* Per rule: taken (the finder's exchanges hold it, by that rule),
     right (and it is speech); found (detected by the rule at all, before
     the quality tests), and the paragraphs of speech in the rule's
     reach (its works' style; for "several", a speech of several
     paragraphs). */
  const R = Object.fromEntries(RULES.map((r) => [r, { taken: 0, right: 0, det: 0, detRight: 0, reach: 0, got: 0, wrong: [] }]));
  const all = { taken: 0, right: 0, speech: 0, got: 0 };
  const styles = {};
  for (const x of items) {
    const got = readWork(x.work);
    if (!got) { drift.push(`${x.work}: gone`); continue; }
    const [c, p] = x.id.split(".").map(Number);
    const t = texts(got.w, c);
    if (t[p] !== x.text) { drift.push(`${x.work} ${x.id}`); continue; }
    const style = workStyle(got.w);
    styles[x.work] = style;
    const rules = speechRules(t, style);
    const inEx = chapterExchanges(t, style).some((e) => p >= e.p && p < e.p + e.n);
    const rule = rules[p] && rules[p].rule;
    /* Which rule is there to find this paragraph: a speech of several
       paragraphs (it runs on, or carries on one that runs on), else the
       work's style. */
    const q = style === "single" ? "single" : "double";
    const sh = quoteShape(t[p], q), prev = p > 0 ? quoteShape(t[p - 1], q) : null;
    const O = q === "single" ? "‘" : "“";
    const reachRule = style === "dash" && /^[―—–]/.test(t[p]) ? "dash" : (sh.runsOn || (prev && prev.runsOn) ? "several" : !t[p].startsWith(O) && sh.inside < t[p].length * 0.5 ? "mixed" : q);
    if (rule) { R[rule].det++; if (x.speech) R[rule].detRight++; }
    if (inEx && rule) { R[rule].taken++; all.taken++; if (x.speech) { R[rule].right++; all.right++; } else R[rule].wrong.push(`${x.work} ${x.id}`); }
    if (x.speech) { all.speech++; R[reachRule].reach++; if (inEx) { all.got++; R[reachRule].got++; } }
  }
  chk(drift.length === 0, "the sample's words are still the books' words", drift.slice(0, 5).join(", "));
  const sty = Object.values(styles);
  chk(["double", "single", "dash"].every((s) => sty.includes(s)), "the sample reaches every style the finder reads", ["double", "single", "dash"].map((s) => `${s} ${sty.filter((x) => x === s).length} works`).join(", "));
  console.log("\n    rule      taken  precision   found by the rule  its precision   recall (of speech it is there to find)");
  for (const r of RULES) {
    const s = R[r];
    console.log(`    ${r.padEnd(9)} ${String(s.taken).padStart(5)}  ${pct(s.right, s.taken).padStart(9)}   ${String(s.det).padStart(17)}  ${pct(s.detRight, s.det).padStart(13)}   ${pct(s.got, s.reach)} (${s.got} of ${s.reach})`);
  }
  console.log(`    all       ${String(all.taken).padStart(5)}  ${pct(all.right, all.taken).padStart(9)}   recall ${pct(all.got, all.speech)} (${all.got} of ${all.speech} paragraphs of speech)\n`);
  for (const r of RULES) {
    const s = R[r];
    chk(s.taken > 0 && s.right / s.taken >= 0.99, `${r}: precision of at least 99%, narration never taken for speech`, `${s.right} of ${s.taken}${s.wrong.length ? "; taken wrongly: " + s.wrong.join(", ") : ""}`);
  }
  chk(all.taken > 0 && all.right / all.taken >= 0.99, "every rule together: precision of at least 99%", `${all.right} of ${all.taken}`);
  /* Recall floors, under what the sample measured on December 1, 2026,
     so a change that loses speech is seen. */
  const FLOOR = { double: 0.88, single: 0.9, dash: 0.6, several: 0.6, mixed: 0.45 };
  for (const r of RULES) chk(R[r].reach > 0 && R[r].got / R[r].reach >= FLOOR[r], `${r}: recall of at least ${FLOOR[r] * 100}%`, `${R[r].got} of ${R[r].reach}`);
}

if (process.argv.includes("--sample")) {
  console.log(`\n${pass} passed, ${fail} failed (the sample only)`);
  process.exit(fail ? 1 : 0);
}

/* A book and a short story are one another's neighbors in the finder,
   in links, and in what is kept of a reader's place, each by its slug
   alone. Two works with one slug would be taken for each other. */
{
  const slugs = (d) => fs.readdirSync(path.resolve("src/data", d)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  const stories = new Set(slugs("stories")), books = slugs("books");
  const same = books.filter((s) => stories.has(s));
  chk(books.length > 0 && stories.size > 0 && !same.length, "no book has the address of a short story", same.join(", "));
}

/* ── The locations: the build's, or worked out here ── */
const OUT = path.resolve("_site/data/dialogue");
let shards, index, built = false;
const t0 = Date.now();
if (fs.existsSync(path.join(OUT, "index.json"))) {
  built = true;
  index = JSON.parse(fs.readFileSync(path.join(OUT, "index.json"), "utf8"));
  shards = Array.from({ length: DIALOGUE_SHARDS }, (_, n) => JSON.parse(fs.readFileSync(path.join(OUT, `${n}.json`), "utf8")));
  console.log(`\nThe build's locations (_site/data/dialogue)`);
} else {
  const r = buildDialogue({ drafts, meta });
  ({ shards, index } = dialogueFiles(r.works));
  console.log(`\nNo build (_site/data/dialogue): the locations worked out from src/data in ${((Date.now() - t0) / 1000).toFixed(0)} seconds`);
}
const works = shards.flatMap((s, n) => (s.works || []).map((w) => ({ ...w, _file: n })));
const bySlug = new Map(works.map((w) => [w.s, w]));

/* ── B. Every location is real ── */
console.log("\nB. Every location points to real paragraphs");
{
  const counts = { works: works.length, stories: 0, books: 0, exchanges: 0, passages: 0, inParts: 0, short: 0, medium: 0, long: 0 };
  const bad = { work: [], place: [], silent: [], parts: [], length: [], file: [], count: [], outline: [] };
  const w4 = Array.from({ length: DIALOGUE_SHARDS }, () => [0, 0, 0, 0]);
  const elsewhere = ["speeches", "plays", "songs"].map((d) => path.resolve("src/data", d));
  let stubs = 0;
  for (const w of works) {
    const got = readWork(w.s);
    if (!got || got.kind !== w.k) { bad.work.push(`${w.s}: no ${w.k}`); continue; }
    /* A work whose every exchange another work holds: only where each
       went, and each of those is a passage's start. */
    if (!w.x) {
      stubs++;
      const went = String(w.y || "").split(" ").map((x) => x.split(">"));
      if (!went.length || w.e !== 0 || went.some(([from, to]) => {
        const a = parseDialogueId(to), t = a && bySlug.get(a.slug);
        return !/^\d+\.\d+$/.test(from || "") || !t || !dialogueTokens(t).some((k) => k.c === a.ch && k.p === a.p);
      })) bad.place.push(`${w.s}: where its exchanges went`);
      continue;
    }
    counts[w.k === "story" ? "stories" : "books"]++;
    if (w.k === "book") {
      if (Object.hasOwn(drafts, w.s)) bad.work.push(`${w.s}: a book held back`);
      const g = bookFacts(got.w, meta[w.s]).genre;
      if (!FICTION_GENRES.has(g)) bad.work.push(`${w.s}: a book of ${g}`);
    }
    if (elsewhere.some((d) => fs.existsSync(path.join(d, `${w.s}.json`)))) bad.work.push(`${w.s}: a speech, play or song has this slug`);
    if (got.w.title !== w.t || got.w.author !== w.a) bad.work.push(`${w.s}: title or author`);
    if (w._file !== dialogueShardOf(w.s)) bad.file.push(w.s);
    const style = workStyle(got.w);
    const toks = dialogueTokens(w);
    if (toks.length !== String(w.x).split(" ").length) bad.place.push(`${w.s}: a passage that does not read`);
    const exs = new Set(toks.map((t) => t.ex));
    if (exs.size !== w.e) bad.count.push(`${w.s}: ${w.e} stored, ${exs.size} found`);
    counts.exchanges += exs.size;
    const spokenBy = new Map();
    let outline = null;
    if (built) { try { outline = JSON.parse(fs.readFileSync(path.resolve("_site/data/books", w.s, "index.json"), "utf8")); } catch {} }
    const has = new Set();
    toks.forEach((t, i) => {
      counts.passages++; counts[t.b]++; has.add(t.b);
      if (t.part === 2) counts.inParts++;
      const tx = texts(got.w, t.c);
      if (!got.w.chapters[t.c] || t.n < 1 || t.p + t.n > tx.length) { bad.place.push(`${w.s}.${t.c}.${t.p}`); return; }
      if (outline && !(outline.chapters[t.c] && outline.chapters[t.c].n >= t.p + t.n)) bad.outline.push(`${w.s}.${t.c}.${t.p}`);
      if (!spokenBy.has(t.c)) spokenBy.set(t.c, spokenParagraphs(tx, style));
      const sp = spokenBy.get(t.c);
      for (let k = t.p; k < t.p + t.n; k++) if (!sp[k]) { bad.silent.push(`${w.s}.${t.c}.${k}`); break; }
      /* A piece of a long paragraph: its pieces joined are the
         paragraph, and only a sentence longer than a passage makes one
         over DIALOGUE_MAX (a sentence is never cut). */
      let text = tx.slice(t.p, t.p + t.n);
      if (t.k != null) {
        const pieces = dialoguePieces(text[0]);
        if (pieces.join(" ") !== text[0] || !pieces[t.k] || t.n !== 1) bad.parts.push(`${w.s}.${t.c}.${t.p}:${t.k} (pieces)`);
        text = [pieces[t.k] || ""];
        counts.pieces = (counts.pieces || 0) + 1;
      }
      const len = text.join(" ").length;
      /* One sentence the pieces' own rule cannot cut. */
      const oneSentence = t.k != null && dialoguePieces(text[0]).length === 1;
      /* A part may be short where a long paragraph's pieces stand beside
         it; a whole exchange never is. */
      if (dialogueBucket(text) !== t.b || (t.parts === 1 && len < DIALOGUE_MIN) || (len > DIALOGUE_MAX && !oneSentence)) bad.length.push(`${w.s}.${t.c}.${t.p}${t.k != null ? ":" + t.k : ""} ${len} ${t.b}`);
      if (len > DIALOGUE_MAX) counts.overlong = (counts.overlong || 0) + 1;
      if (t.part > 1) {
        const prev = toks[i - 1];
        const follows = prev && prev.ex === t.ex && prev.c === t.c && (t.k > 0 ? prev.p === t.p && prev.k === t.k - 1 : prev.p + prev.n === t.p);
        if (!follows) bad.parts.push(`${w.s}.${t.c}.${t.p}`);
      }
    });
    DIALOGUE_LENGTHS.forEach((b, i) => { if (has.has(b)) w4[w._file][i]++; });
    w4[w._file][3]++;
  }
  counts.works -= stubs;
  chk(bad.work.length === 0 && counts.books > 500 && counts.stories > 300, "every work is a book of fiction on the site or a short story, with its title and author", bad.work.length ? bad.work.slice(0, 4).join("; ") : `${counts.works} works: ${counts.books} books and ${counts.stories} stories; ${stubs} more whose every exchange another work holds`);
  chk(bad.place.length === 0, "every passage's chapter and paragraphs are in its work", bad.place.slice(0, 4).join(", "));
  if (built) chk(bad.outline.length === 0, "and in the chapter the reader serves (/data/books/<slug>/index.json)", bad.outline.slice(0, 4).join(", "));
  chk(bad.silent.length === 0, "every paragraph of every passage speaks, by the finder's own rule and quality tests", bad.silent.slice(0, 4).join(", "));
  chk(bad.parts.length === 0, "the parts of a long exchange follow on from each other in one chapter, and a long paragraph's pieces are the paragraph", bad.parts.slice(0, 4).join(", "));
  chk(bad.length.length === 0, `every passage is ${DIALOGUE_MIN} to ${DIALOGUE_MAX} characters, of the length stored (a piece of a long paragraph may be shorter, and one sentence longer than a passage stays whole)`, bad.length.slice(0, 4).join(", "));
  chk(bad.file.length === 0, "each work is in the file its slug names (engine/dialogue.js, dialogueShardOf)", bad.file.slice(0, 4).join(", "));
  chk(bad.count.length === 0, "each work's count of exchanges is the one its passages make", bad.count.slice(0, 4).join(", "));
  chk(JSON.stringify(w4) === JSON.stringify(index.w) && index.shards === DIALOGUE_SHARDS, "the index weighs each file by its works with each length", JSON.stringify(index.w.slice(0, 2)));
  chk(DIALOGUE_LENGTHS.every((b) => counts[b] > 10000) && counts.exchanges > 100000, "short, medium and long each have thousands of passages", JSON.stringify(counts));
  /* A phone fetches the index and one file, so the largest file is what
     matters, in bytes as it is sent. The whole may be 6.3 MB, from 6
     (December 26, 2026): it is what the library's books come to, and
     nobody fetches it. */
  const sizes = shards.map((s) => Buffer.byteLength(JSON.stringify(s)));
  const total = sizes.reduce((a, b) => a + b, 0);
  chk(total < 6.3e6 && Math.max(...sizes) < 160 * 1024, `${DIALOGUE_SHARDS} files and an index, about ${(total / counts.works / 1024).toFixed(1)} KB a work, no file over 160 KB`, `${(total / 1e6).toFixed(2)} MB in all, largest ${(Math.max(...sizes) / 1024).toFixed(0)} KB`);
  if (built) {
    const names = fs.readdirSync(OUT).sort();
    const want = ["index.json", ...Array.from({ length: DIALOGUE_SHARDS }, (_, n) => `${n}.json`)].sort();
    chk(JSON.stringify(names) === JSON.stringify(want), `the build wrote ${DIALOGUE_SHARDS} files and the index, and nothing else`, names.length);
  }
}

/* A fetch for the engine's pick, from the build's files or, without a
   build, from src/data: a work's outline with its text in it. */
const outlineOf = (slug) => {
  const got = readWork(slug);
  if (!got) return null;
  const chs = got.w.chapters.map((c) => (c.paragraphs || []).map((p) => String((p && p.text) || "")));
  return { slug, title: got.w.title, author: got.w.author, chapters: got.w.chapters.map((c, i) => ({ title: c.title || "", n: chs[i].length, part: 0, pages: pageStarts(chs[i]) })), text: { first: 0, chapters: chs } };
};
globalThis.fetch = async (url) => {
  const u = String(url);
  let body = null;
  if (built) { try { body = JSON.parse(fs.readFileSync(path.resolve("_site", u.replace(/^\//, "")), "utf8")); } catch {} }
  else if (u === "/data/dialogue/index.json") body = index;
  else if (/^\/data\/dialogue\/\d+\.json$/.test(u)) body = shards[Number(u.match(/(\d+)\.json$/)[1])];
  else { const m = /^\/data\/books\/([a-z0-9-]+)\/index\.json$/.exec(u); if (m) body = outlineOf(decodeURIComponent(m[1])); }
  return { ok: body != null, status: body != null ? 200 : 404, json: async () => body };
};

/* ── C. The fair pick ── */
console.log("\nC. The fair pick: a work first, then a passage in it");
{
  for (const choice of ["short", "medium", "long", "any"]) {
    const col = { short: 0, medium: 1, long: 2 }[choice] ?? 3;
    const total = index.w.reduce((a, r) => a + r[col], 0);
    const ok = (t) => choice === "any" || t.b === choice;
    /* Every slot of the draw, once: the file each slot gives, then every
       slot of the work's draw in that file. */
    const perFile = new Array(DIALOGUE_SHARDS).fill(0);
    for (let k = 0; k < total; k++) perFile[pickShard(index, choice, (k + 0.5) / total)]++;
    const reached = new Map();
    let passagesRight = true;
    perFile.forEach((slots, n) => {
      if (!slots) return;
      const inFile = shards[n].works.filter((w) => dialogueTokens(w).some(ok));
      for (let i = 0; i < inFile.length; i++) {
        const g = pickInShard(shards[n], choice, (i + 0.5) / inFile.length, 0);
        /* Each work's share: the file's, split evenly among its works. */
        reached.set(g.work.s, (reached.get(g.work.s) || 0) + slots / inFile.length);
        /* Every passage of the first two works in each file: enough to
           show the second step even, and quick. */
        if (i > 1) continue;
        const toks = dialogueTokens(g.work).filter(ok);
        const seen = new Set();
        for (let j = 0; j < toks.length; j++) {
          const h = pickInShard(shards[n], choice, (i + 0.5) / inFile.length, (j + 0.5) / toks.length);
          if (h.work.s !== g.work.s || !ok(h.tok)) passagesRight = false;
          seen.add(dialogueIdOf(h.work.s, h.tok));
        }
        if (seen.size !== toks.length) passagesRight = false;
      }
    });
    const want = works.filter((w) => dialogueTokens(w).some(ok)).map((w) => w.s);
    const shares = [...reached.values()];
    const even = shares.every((s) => Math.abs(s - 1) < 1e-9);
    chk(reached.size === want.length && want.every((s) => reached.has(s)) && even, `${choice}: every work with such a passage comes up exactly as often as any other`, `${want.length} works, each 1 in ${total}`);
    chk(passagesRight, `${choice}: and in a work, every passage of that length as often as its others`);
  }
  /* As the page draws: at random, through the files. */
  let seed = 266;
  const rand = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const draws = [];
  for (let i = 0; i < 300; i++) draws.push(await randomDialogue(DIALOGUE_LENGTHS[i % 3], "", rand));
  const wrong = draws.filter((d, i) => !d || dialogueBucket(d.text) !== DIALOGUE_LENGTHS[i % 3]);
  const notSame = draws.filter((d) => {
    if (!d) return true;
    const got = readWork(d.slug);
    if (!got) return true;
    const want = texts(got.w, d.ch).slice(d.p, d.p + d.n);
    return (d.k != null ? [dialoguePieces(want[0])[d.k]] : want).join("\n") !== d.text.join("\n");
  });
  chk(wrong.length === 0, "300 drawn at random as the page draws them: each of the length asked", wrong.length);
  chk(notSame.length === 0, "each the edition's own paragraphs at its chapter and paragraph", notSame.slice(0, 3).map((d) => d && d.id).join(", "));
  const distinct = new Set(draws.map((d) => d && d.slug)).size;
  const storyShare = draws.filter((d) => d && d.kind === "story").length / draws.length;
  const storyWorks = works.filter((w) => w.k === "story").length / works.length;
  chk(distinct > 250 && Math.abs(storyShare - storyWorks) < 0.12, "from many works, stories as often as their share of the works (a talkative novel does not crowd them out)", `${distinct} works in 300; stories ${pct(storyShare * 300, 300)} of the draws, ${pct(storyWorks * 100, 100)} of the works`);
  const d0 = draws[0];
  const again = await randomDialogue(d0 ? DIALOGUE_LENGTHS[0] : "short", d0 ? d0.id : "", rand);
  chk(!!again && again.id !== (d0 && d0.id), "never the passage just typed");
  const parted = works.find((w) => dialogueTokens(w).some((t) => t.parts > 2));
  if (parted) {
    const t = dialogueTokens(parted).find((x) => x.parts > 2 && x.part === 1);
    const one = await dialogueById(dialogueIdOf(parted.s, t));
    const two = one && one.nextId ? await dialogueById(one.nextId) : null;
    chk(!!one && one.part === 1 && one.parts === t.parts && !!two && two.part === 2 && (two.p === one.p + one.n || (two.p === one.p && two.k === (one.k || 0) + 1)), "a long exchange in parts: each part names the next, which carries on from it", one ? `${one.id}, part 1 of ${one.parts}, then ${one.nextId}` : "");
  }
}

/* ── D. Old ids ── */
console.log("\nD. The ids of release 82 still resolve");
{
  const legacy = JSON.parse(fs.readFileSync(path.resolve("scripts/lib/dialogue-legacy-ids.json"), "utf8"));
  let all = 0, exact = 0, holds = 0, near = 0, sent = 0;
  const lost = [], gone = [];
  for (const [slug, places] of Object.entries(legacy)) {
    const w = bySlug.get(slug);
    for (const pl of places) {
      all++;
      const [ch, p] = pl.split(".").map(Number);
      if (!w) {
        /* A work no longer on the site (held back since): nothing to find. */
        if (!readWork(slug) || Object.hasOwn(drafts, slug)) { gone.push(`${slug}.${pl}`); continue; }
        lost.push(`${slug}.${pl}`); continue;
      }
      /* A work whose every exchange another work holds sends the id on. */
      if (!w.x && w.y) {
        const went = String(w.y).split(" ").map((x) => x.split(">")).map(([from, to]) => ({ c: Number(from.split(".")[0]), p: Number(from.split(".")[1]), to }));
        const hit = went.reduce((a, x) => (Math.abs(x.c - ch) * 1e6 + Math.abs(x.p - p) < Math.abs(a.c - ch) * 1e6 + Math.abs(a.p - p) ? x : a), went[0]);
        const a = hit && parseDialogueId(hit.to), tw = a && bySlug.get(a.slug);
        if (tw && findInWork(tw, a.ch, a.p)) { if (hit.c === ch && hit.p === p) sent++; else near++; } else lost.push(`${slug}.${pl}`);
        continue;
      }
      const t = findInWork(w, ch, p);
      if (!t) { lost.push(`${slug}.${pl}`); continue; }
      if (t.c === ch && t.p === p) exact++;
      else if (t.c === ch && t.p < p && p < t.p + t.n) holds++;
      else near++;
    }
  }
  chk(all > 9000, "the list of old ids is the passages of release 82", `${all} ids in ${Object.keys(legacy).length} works`);
  /* A work the finder now finds no speech in at all (its one old passage
     a thought: "I said to myself") has nothing to resolve to; the page
     then says so and draws another passage. */
  chk(lost.length <= all / 1000, "every old id finds a passage in its work, but for a work with no speech left in it", `${lost.length} lost${lost.length ? ": " + lost.slice(0, 5).join(", ") : ""}; ${gone.length} in works no longer on the site`);
  chk((exact + sent + holds) / all >= 0.95, "nearly every one the passage that starts where it started, or the one that now holds it (a conversation now read from an earlier turn)", `${exact} start there (${pct(exact, all)}), ${sent} the same words in the story they were collected from, ${holds} inside a passage, ${near} the nearest passage (the finder no longer takes the old one: a thought, a text read out, a run broken by one)`);
  /* End to end, as an old link opens one. */
  const some = Object.entries(legacy).filter(([s]) => bySlug.has(s)).slice(0, 40).map(([s, l]) => `${s}.${l[0]}`);
  const stub = Object.entries(legacy).find(([s]) => bySlug.has(s) && !bySlug.get(s).x);
  if (stub) some.push(`${stub[0]}.${stub[1][0]}`);
  let opened = 0;
  for (const id of some) { const d = await dialogueById(id); if (d && d.text.length && (parseDialogueId(id).slug === d.slug || !bySlug.get(parseDialogueId(id).slug).x)) opened++; }
  chk(opened === some.length, "an old link opens its passage", `${opened} of ${some.length}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
