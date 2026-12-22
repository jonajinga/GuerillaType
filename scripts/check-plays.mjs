#!/usr/bin/env node
/* The plays at /plays/ and the collections page (notes/plays.md;
   TODO.md, section 00, release 41).

   Every play is a scene of a longer play or a short play whole, typed
   from a named Standard Ebooks edition read at one commit. The edition
   and its date are the only evidence it may be on the site, so this
   holds each one to them.

     A. The list (scripts/lib/plays.json): every play names the play, its
        author, its kind and its source (a repository, a file, the
        sections and the commit); the work was published in PD_LAST_YEAR or
        earlier, and so was its translation; no slug twice, none a book's,
        a story's or a speech's (all are served at /data/books/).
     B. The text: each source is saved in src/content/plays/, and each
        JSON in src/data/plays/ is exactly what the import script gives
        from it, every word of the picked sections typed in order (the
        word check, 0 missing and 0 added). With the repositories in
        .cache/standard-ebooks/ (after an import --fetch), each saved
        source is also held to its repository's file, section for
        section. Every character can be typed.
     C. The build (after npm run build): the list has every play and
        counts them; each page names and links its edition with its date;
        the practice page's files are where it looks and say where the
        page is; no link-preview card per play; /collections/ goes to /plays/
        with its count; the human site map has every page.

   Run: node scripts/check-plays.mjs */

import fs from "node:fs";
import path from "node:path";
import { readManifest, playJson, sourceFile, jsonFile, excerpt } from "./import-plays.mjs";
import { wordHash } from "./import-standard-ebooks.mjs";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");
const KINDS = (await import(path.resolve("src/_data/playKinds.js"))).default;

console.log("\n## A. The list");
const M = readManifest();
chk(M.length > 0, "the list loads", `${M.length} plays`);
const slugs = M.map((p) => p.slug);
chk(new Set(slugs).size === slugs.length, "every slug is unique");
chk(slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)), "every slug is lower case, digits and hyphens");
const taken = slugs.filter((s) => ["books", "stories", "speeches"].some((k) => fs.existsSync(path.join("src/data", k, `${s}.json`))));
chk(taken.length === 0, "no play takes a book's, a story's or a speech's slug", some(taken));
const thin = M.filter((p) => !p.play || !p.author || !KINDS[p.kind] || !p.se || !p.se.repo || !p.se.file || !(p.se.parts || []).length || !/^[0-9a-f]{40}$/.test(p.se.commit || "") || !/^\d{4}-\d\d-\d\d$/.test(p.se.released || "")).map((p) => p.slug);
chk(thin.length === 0, "every play names the play, its author, a kind, and its edition: repository, file, sections, commit and first release", some(thin));
const yearOf = (p) => (p.yearNum != null ? p.yearNum : p.year || p.se.year);
const late = M.filter((p) => !(Number.isInteger(yearOf(p)) && yearOf(p) <= PD_LAST_YEAR)).map((p) => `${p.slug} (${yearOf(p)})`);
chk(late.length === 0, `every work was published in ${PD_LAST_YEAR} or earlier`, some(late));
const trans = M.filter((p) => (p.translator || (p.se.translators || []).length) && !(Number.isInteger(p.translated) && p.translated <= PD_LAST_YEAR)).map((p) => p.slug);
chk(trans.length === 0, `every translation names its year, ${PD_LAST_YEAR} or earlier`, some(trans));
const kinds = new Set(M.map((p) => p.kind));
chk(kinds.has("comedy") && kinds.has("tragedy"), "comedies and tragedies both", [...kinds].join(", "));

console.log("\n## B. The text");
const missing = M.filter((p) => !fs.existsSync(sourceFile(p))).map((p) => p.slug);
chk(missing.length === 0, "every play's source is saved in src/content/plays/", some(missing));
const differ = [], refused = [], unchecked = [], untypeable = [];
for (const p of M) {
  if (!fs.existsSync(sourceFile(p))) continue;
  let json;
  try { json = playJson(p, fs.readFileSync(sourceFile(p), "utf8")); }
  catch (e) { refused.push(`${p.slug}: ${e.message}`); continue; }
  const have = fs.existsSync(jsonFile(p)) ? fs.readFileSync(jsonFile(p), "utf8") : "";
  if (have !== JSON.stringify(json, null, 2) + "\n") differ.push(p.slug);
  const c = json.check || {};
  if (c.missingWords !== 0 || c.extraWords !== 0 || c.sourceWords !== c.bookWords || c.hash !== wordHash({ chapters: json.chapters, source: { speakers: json.speakers } })) unchecked.push(p.slug);
  for (const ch of json.chapters) for (const x of ch.paragraphs) if (!typedOk(x.text)) untypeable.push(`${p.slug} ${x.id}`);
}
chk(refused.length === 0, "every play's words are its source's, every one in order (the word check)", some(refused));
chk(differ.length === 0, "every JSON in src/data/plays/ is what its saved source gives (node scripts/import-plays.mjs)", some(differ));
chk(unchecked.length === 0, "every JSON carries its word check: 0 missing, 0 added, and the fingerprint of its words", some(unchecked));
chk(untypeable.length === 0, "every character can be typed with the plain keys", some(untypeable));
const extra = fs.existsSync("src/data/plays") ? fs.readdirSync("src/data/plays").filter((f) => f.endsWith(".json") && !slugs.includes(f.slice(0, -5))) : [];
chk(extra.length === 0, "no JSON in src/data/plays/ is off the list", some(extra));
const cached = M.filter((p) => fs.existsSync(path.join(".cache/standard-ebooks", p.se.repo, "src/epub/text", p.se.file)));
if (cached.length) {
  const off = cached.filter((p) => {
    const src = fs.readFileSync(path.join(".cache/standard-ebooks", p.se.repo, "src/epub/text", p.se.file), "utf8");
    try { return excerpt(src, p.se.parts) !== fs.readFileSync(sourceFile(p), "utf8"); } catch { return true; }
  }).map((p) => p.slug);
  chk(off.length === 0, `each saved source is its repository's sections exactly (${cached.length} repositories in .cache/standard-ebooks/)`, some(off));
} else {
  console.log("  SKIP  the saved sources against their repositories: none in .cache/standard-ebooks/ (node scripts/import-plays.mjs --fetch)");
}

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "plays/index.html"))) {
  console.log("  SKIP  no build in _site/ (npm run build)");
} else {
  const list = fs.readFileSync(path.join(SITE, "plays/index.html"), "utf8");
  const rows = [...list.matchAll(/<li class="?[^>]*?\blc-row\b[^>]*?\bdata-id="?([a-z0-9-]+)/g)].map((m) => m[1]);
  chk(rows.length === M.length && slugs.every((s) => rows.includes(s)), "the list has a row for every play", `${rows.length} rows, ${M.length} plays`);
  chk(new RegExp(`>${M.length.toLocaleString("en-US")} plays<`).test(list), "the list's count is the number of plays");
  const noPage = [], noCredit = [], noFiles = [];
  for (const p of M) {
    const file = path.join(SITE, "plays", p.slug, "index.html");
    if (!fs.existsSync(file)) { noPage.push(p.slug); continue; }
    const html = fs.readFileSync(file, "utf8");
    const json = JSON.parse(fs.readFileSync(jsonFile(p), "utf8"));
    const year = json.released.slice(0, 4);
    if (!new RegExp(`href="?${json.sourceUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[" >]`).test(html) || !html.includes("Standard Ebooks edition") || !new RegExp(`first released on [A-Z][a-z]+ \\d{1,2}, ${year}`).test(html)) noCredit.push(p.slug);
    const idx = path.join(SITE, "data/books", p.slug, "index.json");
    if (!fs.existsSync(idx)) { noFiles.push(p.slug); continue; }
    const o = JSON.parse(fs.readFileSync(idx, "utf8"));
    if (o.kind !== "play" || o.home !== `/plays/${p.slug}/`) noFiles.push(p.slug);
  }
  chk(noPage.length === 0, "every play has its page", some(noPage));
  chk(noCredit.length === 0, "every page links its edition and gives the date it was first released", some(noCredit));
  chk(noFiles.length === 0, "the practice page's files are at /data/books/<slug>/, a play, its page named", some(noFiles));
  const cards = M.filter((p) => fs.existsSync(path.join(SITE, "og/play", `${p.slug}.png`))).map((p) => p.slug);
  chk(cards.length === 0 && !fs.existsSync(path.join(SITE, "data/plays")), "no link-preview card per play, and no whole files under /data/plays/", some(cards));
  /* Plays are a row of the Library's (owner, 17 November 2026; in Long
     texts since the menu review of 22 November 2026), and /collections/, which held them alone, goes to /plays/. */
  const redirects = fs.readFileSync("src/_redirects", "utf8");
  chk(!fs.existsSync(path.join(SITE, "collections/index.html")) && /^\/collections\/ \/plays\/ 301\r?$/m.test(redirects), "no Collections page: /collections/ goes to /plays/");
  const hum = fs.existsSync(path.join(SITE, "sitemap/index.html")) ? fs.readFileSync(path.join(SITE, "sitemap/index.html"), "utf8") : "";
  const offMap = slugs.filter((s) => !new RegExp(`href="?/plays/${s}/[" >]`).test(hum));
  chk(offMap.length === 0 && /href="?\/plays\/[" >]/.test(hum) && !/href="?\/collections\/[" >]/.test(hum), "the human site map has Plays and every play, and no Collections", some(offMap));
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
