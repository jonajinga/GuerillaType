#!/usr/bin/env node
/* Invariants for the poem corpus.

   Unlike the idiom file, these entries are complete literary works
   reproduced verbatim, so provenance is a first-class check here and
   not a nicety. The corpus shipped a 1931 poem labelled "Public
   domain": for a pre-1978 US publication the term runs 95 years from
   publication, expiring at the END of year+95, so the work enters the
   public domain on 1 January of year+96. In 2026 that means 1930 and
   earlier. A 1931 poem was roughly four months short.

   The cutoff is computed from the clock rather than hardcoded, so it
   advances every January instead of rotting into a stale constant.

   No browser needed. Run: node scripts/check-poetry.mjs */

import { typedOk, typesetProse } from "./lib/typeset.mjs";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

const a = JSON.parse(readFileSync(resolve("src/data/poetry.json"), "utf8"));
chk(Array.isArray(a) && a.length > 0, "corpus loads", `${a.length} poems`);

const PD_CUTOFF = new Date().getFullYear() - 96;
const yearOf = (p) => { const m = String(p.year || "").match(/\d{4}/); return m ? +m[0] : null; };

const ids = a.map((p) => p.id);
chk(new Set(ids).size === ids.length, "every id is unique",
  `${ids.length - new Set(ids).size} collision(s)`);

const tk = a.map((p) => `${(p.title || "").trim().toLowerCase()}|${(p.author || "").trim().toLowerCase()}`);
const dupT = [...new Set(tk.filter((k, i) => tk.indexOf(k) !== i))];
chk(dupT.length === 0, "no poem appears twice",
  dupT.length ? `${dupT.length}: ${dupT.slice(0, 3).map((k) => k.split("|")[0]).join(" / ")}` : "");

const texts = a.map((p) => String(p.text || "").replace(/\s+/g, " ").trim().toLowerCase().slice(0, 120));
const dupX = texts.filter((t, i) => texts.indexOf(t) !== i);
chk(dupX.length === 0, "no poem text is duplicated", dupX.length ? `${dupX.length}` : "");
/* Nor under another title, cut shorter, or with other commas: four stood
   twice that way until December 22, 2026. A poem's opening is its first
   sixty letters. */
const opening = a.map((p) => String(p.text || "").normalize("NFD").toLowerCase().replace(/[^a-z]/g, "").slice(0, 60));
const again = a.filter((p, i) => opening.indexOf(opening[i]) !== i);
chk(again.length === 0, "no poem opens as another does", again.map((p) => p.id).join(", "));
/* The id of a copy that went leads to the poem that stayed. */
const redirects = readFileSync(resolve("src/_redirects"), "utf8");
const was = a.flatMap((p) => (p.was || []).map((w) => [w, p.id]));
const lost = was.filter(([w, id]) => ids.includes(w) || !redirects.includes(`/poetry/${w}/ /poetry/${id}/ 301`));
chk(was.length >= 4 && lost.length === 0, "an id a poem was listed under before goes to that poem", lost.map(([w]) => w).join(", "));

/* This is a typing tutor. A poem keeps its real dashes, curly quotes
   and accents, and the plain key types each of them (plans/copy.md,
   Typography); anything else would be a wall a keyboard cannot clear.
   Newlines are allowed and required -- they carry the verse structure. */
const untypeable = a.filter((p) => !typedOk(p.text));
chk(untypeable.length === 0, "every poem is typed with plain keys",
  untypeable.length ? untypeable.slice(0, 3).map((p) => p.id).join(", ") : "");

/* The first letter of the text is the first key. A first line that kept
   its indent had to be typed as spaces, and every letter was wrong. */
const { poemToLines } = await import("../src/assets/js/engine/piece-target.js");
const spaced = a.filter((p) => /^\s/.test(poemToLines(p.text)[0] || " "));
chk(spaced.length === 0, "no poem begins with a space to type", spaced.slice(0, 3).map((p) => p.id).join(", "));

const flat = a.filter((p) => !/\n/.test(String(p.text || "")));
chk(flat.length === 0, "verse structure is preserved",
  flat.length ? `${flat.length} poem(s) lost their line breaks` : "");

const missing = a.filter((p) => !p.id || !p.title || !p.author || !String(p.year || "").trim()
  || !String(p.text || "").trim() || !Array.isArray(p.tags) || !p.tags.length);
chk(missing.length === 0, "every poem carries full attribution",
  missing.length ? missing.slice(0, 3).map((p) => p.id).join(", ") : "");

/* The source names the collection or periodical a poem appeared in, or
   is left out; rights belong on /license/ (the owner, November 7, 2026).
   99 poems once said "Public domain" here, which the page then printed
   as their source. */
const rightsAsSource = a.filter((p) => /public domain/i.test(String(p.source || "")));
chk(rightsAsSource.length === 0, "no poem gives its rights as its source",
  rightsAsSource.length ? `${rightsAsSource.length}, e.g. ${rightsAsSource[0].id}` : "");

const undated = a.filter((p) => yearOf(p) === null);
chk(undated.length === 0, "every poem has a parseable year",
  undated.length ? undated.slice(0, 3).map((p) => p.id).join(", ") : "");

/* The one that matters most: nothing may ship whose stated publication
   year puts it outside the public domain. */
const tooRecent = a.filter((p) => { const y = yearOf(p); return y && y > PD_CUTOFF; });
chk(tooRecent.length === 0, `nothing published after ${PD_CUTOFF}`,
  tooRecent.length
    ? tooRecent.map((p) => `${yearOf(p)} ${p.author} — ${p.title}`).join("; ")
    : `cutoff advances each January`);

/* A copy taken off is counted through the poem that keeps its id. */
chk(a.length + a.reduce((n, p) => n + (p.was || []).length, 0) >= 271, "corpus has not shrunk unexpectedly", `${a.length}`);

/* A poem is whole, or its title says it is a part. Until December 2026,
   27 poems stopped before their end and said nothing.
   scripts/lib/poem-wholes.json holds, for each, how many lines the whole
   poem has, the line it ends on, and the source both were read in; a
   part has `part: true` and no count. A new poem needs its row, read
   from the source and never counted from the text here. */
{
  const wholes = JSON.parse(readFileSync(resolve("scripts/lib/poem-wholes.json"), "utf8"));
  const SAYS = /\((?:opening|excerpt|closing|[IVX]+-[IVX]+)\)$/;
  const lines = (p) => String(p.text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const judge = (p, w) => {
    if (!w) return "no row in scripts/lib/poem-wholes.json";
    if (w.part) return SAYS.test(p.title) ? "" : "is a part, and its title does not say so";
    if (SAYS.test(p.title)) return "is called a part, and its row says it is whole";
    if (!(w.lines > 0) || !w.last || !/^https:\/\//.test(w.from || "")) return "its row lacks a count, a last line or a source";
    const l = lines(p);
    return l.length !== w.lines ? `has ${l.length} of ${w.lines} lines, and does not say so` : l[l.length - 1] !== w.last ? "ends on another line than its source" : "";
  };
  const short = a.map((p) => [p.id, judge(p, wholes[p.id])]).filter(([, why]) => why);
  chk(short.length === 0, "every poem is whole, or its title says it is a part", short.length ? `${short.length}: ${short.slice(0, 3).map((x) => x.join(" ")).join("; ")}` : `${a.filter((p) => SAYS.test(p.title)).length} parts`);
  const extra = Object.keys(wholes).filter((id) => !ids.includes(id));
  chk(extra.length === 0, "and no row is left for a poem that is not here", extra.join(", "));
  /* The check itself, on a poem cut short. */
  const one = a.find((p) => wholes[p.id] && !wholes[p.id].part && lines(p).length > 12);
  chk(/of \d+ lines/.test(judge({ ...one, text: lines(one).slice(0, 12).join("\n") }, wholes[one.id])) && judge({ ...one, title: `${one.title} (opening)` }, wholes[one.id]) !== "", "a poem cut at its twelfth line fails here");
  /* The words the mended poems had before (engine/poem-before.js). */
  const { poemBefore } = await import("../src/assets/js/engine/poem-before.js");
  const before = JSON.parse(readFileSync(resolve("src/data/poetry-before.json"), "utf8"));
  const odd = Object.entries(before.poems).filter(([id, b]) => !ids.includes(id) || !b.title || !b.text || !typedOk(b.text) || b.text === a.find((p) => p.id === id).text).map(([id]) => id);
  const first = Object.keys(before.poems)[0];
  chk(/^\d{4}-\d{2}-\d{2}$/.test(before.day) && odd.length === 0, "the old words of each mended poem are kept, for days and runs before it was mended", odd.join(", ") || `${Object.keys(before.poems).length}, before ${before.day}`);
  chk(poemBefore(before, first, "2026-11-01")?.text === before.poems[first].text && poemBefore(before, first, before.day) === null && poemBefore(before, "no-such-poem", "2026-11-01") === null && poemBefore(before, first, "") === null && poemBefore(null, first, "2026-11-01") === null, "they answer for a day before the change, and for nothing else");
  /* A shared run is read against the words of its own day. Its module
     finds lib/og beside it only in a built site. */
  const built = resolve(process.env.SITE || "_site", "assets/js/share/run-link.js");
  if (!existsSync(built)) console.log("  (skipped: no built site, so a shared run's words are not checked)");
  else {
  const { pieceOfRun, targetFromPiece } = await import(pathToFileURL(built).href);
  const { loadData } = await import("./lib/og-node.mjs");
  const typed = async (date) => targetFromPiece(await pieceOfRun({ src: { kind: "poem", prefix: "po", id: first, parts: [first] }, date }, loadData));
  const joined = (t) => t.split("\n").map((l) => l.replace(/[ \t]+$/, "")).filter((l) => l.trim()).join(" ").trimStart();
  const whole = joined(a.find((p) => p.id === first).text);
  chk(await typed("2026-11-20") === joined(before.poems[first].text) && await typed(before.day) === whole && await typed(null) === whole, "a shared run typed before the change is read against the old words, and one after it against the whole poem", first);
  }
}

/* The poems typed whole from a Standard Ebooks edition
   (scripts/import-poems.mjs, from 21 November 2026: Shakespeare's
   sonnets): each listed one is here, and, with its edition in .cache/
   after an import --fetch, is word for word what that edition gives. */
{
  const { readPoemManifest, listedPoems } = await import("./import-poems.mjs");
  const M = readPoemManifest();
  const byId = new Map(a.map((p) => [p.id, p]));
  const listed = M.flatMap((c) => c.poems.map((p) => p.id));
  const gone = listed.filter((id) => !byId.has(id));
  chk(gone.length === 0, "every poem scripts/lib/se-poems.json lists is in the corpus", gone.length ? `${gone.length}, e.g. ${gone[0]}` : `${listed.length}`);
  chk(M.every((c) => /^[0-9a-f]{40}$/.test(c.commit || "")), "every edition the list names has the commit it was read at");
  let want = null;
  try { want = listedPoems(M); } catch { console.log("  (skipped: the editions are not in .cache/standard-ebooks; run node scripts/import-poems.mjs --fetch to hold each poem to its edition)"); }
  if (want) {
    const off = want.filter((w) => JSON.stringify(byId.get(w.id)) !== JSON.stringify(w)).map((w) => w.id);
    chk(off.length === 0, "each listed poem is word for word what its edition gives", off.length ? `${off.length}, e.g. ${off[0]}` : "");
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
