#!/usr/bin/env node
/* check-wordlist-themes: the themed word lists are what their snapshots
   and the rules say (plans/word-lists.md, phase 1; sections 7 and 9).

   Node only; reads the repository, never the network or the built site.

   A. Rebuilt: scripts/wordlists/build-themes.mjs, run in memory from the
      committed snapshots, gives every list, the catalog, the preview
      labels and the report byte for byte. A list that cannot be rebuilt
      from its snapshot fails.
   B. Snapshots: each names its source (Wikidata, CC0 1.0), its date and
      its queries, and its items match its SHA-256; the catalog names the
      same hash.
   C. Provenance: every themed list is registered with the Wikidata
      source (CC0 1.0, a plain array, no ShareAlike), in the Themes group,
      with its language's tag and direction, in its language's group (English or Other
      languages) and marked as a theme for the Kind filter; nothing else in the registry claims a
      Wikidata source.
   D. The automatic checks the owner set as the bar for shipping (the
      owner's decision of December 21, 2026): every entry NFC, in its
      language's script, with no digit and no mark the theme does not
      allow; no two entries equal but for case; nothing the word filter
      blocks; nothing the hold list holds; at least the floor (100, or a
      closed set whole in English and 70 percent of it elsewhere) and at
      most the theme's maximum.
   E. Facts: each list holds the member its theme names and not the
      non-member; a closed English set is exactly its size.
   F. Report a word: every themed list's page links the contact form on
      Report a problem with the list's own address.

   Usage: npm run wordlist-themes */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const { build, itemsHash, loadSnapshot, floorOf, entries } = await import("./wordlists/build-themes.mjs");
const { THEMES, SYMBOLS } = await import("./wordlists/themes.mjs");
const { ALL_LISTS } = await import("../lib/wordlist-registry.js");
const { isBlocked } = await import("../src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await import("../src/assets/js/engine/wordfilter-langs.js");
const { LANGS } = await import("../lib/og/labels.js");
const LANGUAGES = (await import("../src/_data/languages.js")).default;
const SCRIPT_OF = Object.fromEntries([["en", "Latn"], ...LANGUAGES.map((l) => [l.code, l.script])]);


let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "\n        " + detail : ""}`);
};
const few = (a, n = 6) => a.slice(0, n).join(", ") + (a.length > n ? ` (+${a.length - n})` : "");
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : null);

console.log("## A. Every list rebuilds from its snapshot, byte for byte");
const files = build();
const differ = Object.entries(files).filter(([p, text]) => read(p) !== text).map(([p]) => p);
chk(differ.length === 0, `the ${Object.keys(files).length} files build-themes writes match the repository`, few(differ));
const catalog = JSON.parse(files["lib/wordlist-themes.json"]);

console.log("\n## B. Each snapshot is dated, sourced and intact");
for (const slug of [...new Set(catalog.map((c) => c.snapshot))]) {
  const snap = JSON.parse(read(slug));
  const bad = [];
  if (!/Wikidata .*CC0 1\.0/.test(snap.source || "")) bad.push("no source and license");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(snap.retrieved || "")) bad.push("no date");
  if (!/SELECT/.test(snap.itemsQuery || "") || !/rdfs:label/.test(snap.labelsQuery || "")) bad.push("no queries");
  if (snap.sha256 !== itemsHash(snap.items)) bad.push("items do not match the sha256");
  if (catalog.some((c) => c.snapshot === slug && c.snapshotSha256 !== snap.sha256)) bad.push("the catalog names another hash");
  chk(bad.length === 0, `${slug}: ${snap.items.length} items, read ${snap.retrieved}`, bad.join("; "));
}

console.log("\n## C. Provenance: CC0 from Wikidata, registered as such");
const byId = new Map(ALL_LISTS.map((l) => [l.id, l]));
{
  const bad = [];
  for (const c of catalog) {
    const l = byId.get(c.id);
    if (!l) { bad.push(`${c.id} is not registered`); continue; }
    const s = l.source || {};
    if (s.type !== "wikidata" || s.licence !== "CC0 1.0" || s.licenceTextUrl !== "https://creativecommons.org/publicdomain/zero/1.0/") bad.push(`${c.id}: source ${s.type} ${s.licence}`);
    if (l.group !== (c.lang && c.lang !== "en" ? "Other languages" : "English")) bad.push(`${c.id}: group ${l.group}`);
    if (!l.theme) bad.push(`${c.id}: not marked as a theme, so the Kind filter misses it`);
    /* A list in the English group is tagged English by the registry, the
       symbols included. */
    if ((c.lang || "en") !== (l.lang || "")) bad.push(`${c.id}: lang ${l.lang}`);
    if (["Arab", "Hebr"].includes(SCRIPT_OF[c.lang]) !== (l.dir === "rtl")) bad.push(`${c.id}: direction ${l.dir || "ltr"}`);
    if (!Array.isArray(JSON.parse(read(`src/data/words/${c.id}.json`)))) bad.push(`${c.id} is not a plain array`);
    if (!LANGS[c.id]) bad.push(`${c.id} has no link-preview label`);
    else if (LANGS[c.id].length > 22) bad.push(`${c.id}'s preview label is over 22 characters`);
  }
  chk(bad.length === 0, `all ${catalog.length} themed lists are registered from Wikidata under CC0 1.0, as plain arrays, in their language's group, each with a preview label`, few(bad));
  const stray = ALL_LISTS.filter((l) => l.source && l.source.type === "wikidata" && !catalog.some((c) => c.id === l.id)).map((l) => l.id);
  chk(stray.length === 0, "and nothing else claims a Wikidata source", few(stray));
  const notices = read("THIRD-PARTY-NOTICES.md");
  const missing = catalog.filter((c) => !notices.includes("`" + c.id + "`")).map((c) => c.id);
  chk(missing.length === 0, "THIRD-PARTY-NOTICES.md names every themed list", few(missing));
}

console.log("\n## D. The checks a list must pass to ship");
const HOLD = JSON.parse(read("scripts/wordlists/hold.json"));
const SCRIPT_RE = { Latn: /^[\p{Script=Latin} '+#-]+$/u, Cyrl: /^[\p{Script=Cyrillic} '-]+$/u, Grek: /^[\p{Script=Greek} '-]+$/u, Arab: /^[\p{Script=Arabic}\u200c '+#-]+$/u, Hebr: /^[\p{Script=Hebrew} '-]+$/u };
for (const c of catalog) {
  const words = JSON.parse(read(`src/data/words/${c.id}.json`));
  const t = THEMES.find((x) => x.slug === c.theme);
  const bad = [];
  if (words.some((w) => w !== w.normalize("NFC"))) bad.push("not NFC");
  if (c.id !== SYMBOLS.id) {
    const marks = (t && t.marks) || "";
    const odd = words.filter((w) => /\p{N}/u.test(w) || [...w].some((ch) => !/[\p{L}\p{M} '-]/u.test(ch) && !marks.includes(ch)) || !SCRIPT_RE[SCRIPT_OF[c.lang]].test(w)
      || (SCRIPT_OF[c.lang] === "Arab" && /[\u064b-\u065f\u0670\u0640]/.test(w)));
    if (odd.length) bad.push(`a digit, a mark or another script: ${few(odd, 3)}`);
  } else if (words.some((w) => !/^[A-Z][a-z]{0,2}$/.test(w))) bad.push("a symbol that is not a capital and up to two small letters");
  const keys = words.map((w) => w.toLocaleLowerCase(c.lang || "en"));
  if (new Set(keys).size !== keys.length) bad.push("two entries equal but for case");
  const blocked = words.filter((w) => (c.lang === "en" || !c.lang) ? isBlocked(w) : isBlocked(w, BLOCKED_BY_LANG[c.lang] || new Set()));
  if (blocked.length) bad.push(`the word filter: ${few(blocked, 3)}`);
  if (t) {
    const snap = loadSnapshot(t.slug);
    /* By item, not by name: French "alto" is the viola, which stays,
       though the voice of that name is held. */
    const heldIds = new Set((HOLD[t.slug] || []).filter((h) => !h.lang || h.lang === c.lang).map((h) => h.id));
    const held = entries(t, snap, c.lang).kept.filter((k) => heldIds.has(k.id)).map((k) => k.word);
    if (held.length) bad.push(`held entries: ${few(held, 3)}`);
    const floor = floorOf(t, c.lang);
    if (words.length < floor) bad.push(`${words.length} entries, under the floor of ${floor}`);
    if (words.length > t.max) bad.push(`${words.length} entries, over the maximum of ${t.max}`);
  }
  chk(bad.length === 0, `${c.id}: ${words.length} entries`, bad.join("; "));
}

console.log("\n## E. Facts");
{
  const bad = [];
  for (const c of catalog) {
    const words = JSON.parse(read(`src/data/words/${c.id}.json`));
    if (c.facts && c.facts.has && !words.includes(c.facts.has)) bad.push(`${c.id} lacks ${c.facts.has}`);
    if (c.facts && c.facts.not && words.includes(c.facts.not)) bad.push(`${c.id} holds ${c.facts.not}`);
    if (c.closed && c.lang === "en" && words.length !== c.closed) bad.push(`${c.id} has ${words.length}, not ${c.closed}`);
  }
  const el = JSON.parse(read("src/data/words/en-elements.json"));
  if (el[0] !== "hydrogen" || el[7] !== "oxygen" || el[117] !== "oganesson") bad.push("the elements are not in the order of their atomic numbers");
  const sy = JSON.parse(read(`src/data/words/${SYMBOLS.id}.json`));
  if (sy[0] !== "H" || sy[7] !== "O" || sy[117] !== "Og") bad.push("the symbols are not in the order of their atomic numbers");
  chk(bad.length === 0, "each list holds its named member and not its non-member; closed English sets are whole and in order", few(bad));
}

console.log("\n## F. Report a word");
{
  const tpl = read("src/wordlist-detail.njk");
  chk(/list\.report/.test(tpl) && /href="\/contact\/\?about=problem&amp;page=\/wordlists\/\{\{ list\.id \}\}\/">Report a word<\/a>/.test(tpl),
    "the list page links Report a word to the contact form, on Report a problem, with the list's address");
  const missing = catalog.filter((c) => !(byId.get(c.id) || {}).report).map((c) => c.id);
  chk(missing.length === 0, "every themed list asks for that link", few(missing));
  const contact = read("src/contact.njk");
  chk(/\["problem", "Report a problem"\]/.test(contact) && /data-fill="page"/.test(contact), "and the contact form still has that topic and a page field to fill");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
