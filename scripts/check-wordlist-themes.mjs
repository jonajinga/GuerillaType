#!/usr/bin/env node
/* check-wordlist-themes: the themed word lists are what their snapshots
   and the rules say (plans/word-lists.md, phase 1; sections 7 and 9).

   Reads the repository, never the network; with BASE_URL, the built site too.

   A. Rebuilt: scripts/wordlists/build-themes.mjs, run in memory from the
      committed snapshots, gives every list, the catalog, the preview
      labels and the report byte for byte. A list that cannot be rebuilt
      from its snapshot fails.
   B. Snapshots: each names its source (Wikidata, CC0 1.0), its date and
      its queries, and its items match its SHA-256; the catalog names the
      same hash.
   C. Provenance: every themed list is registered with the Wikidata
      source (CC0 1.0, a plain array, no ShareAlike), in its theme's
      family, with its language's tag and direction, and marked as a
      theme for the Kind filter; nothing else in the registry claims a
      Wikidata source, and no theme's address is another list's.
   D. The automatic checks the owner set as the bar for shipping (the
      owner's decision of December 21, 2026): every entry NFC, in its
      language's script, with no digit and no mark the theme does not
      allow; no two entries equal but for case; nothing the word filter
      blocks; nothing the hold list holds; at least the floor (100, or a
      closed set whole in English and 70 percent of it elsewhere) and at
      most the theme's maximum.
   E. Facts: each list holds the member its theme names and not the
      non-member; a closed English set is exactly its size.
   F. One page for a theme, with every language it comes in; the browser
      names each list as the registry does and runs it in its own
      direction; the page links Report a word; the old pages redirect.
   G. Find a list, its index for each language, and your lists. With
      BASE_URL, the same in a browser at 390 and 1440 px, and a theme's
      page and /wordlists/ with a language chosen.

   Usage: npm run wordlist-themes */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const { build, withItis, itemsHash, loadSnapshot, floorOf, entries, HOLD, MEND, HURTFUL, HORSE } = await import("./wordlists/build-themes.mjs");
const { THEMES, SYMBOLS, FAMILIES, SCIENTIFIC, MIN } = await import("./wordlists/themes.mjs");
const { ALL_LISTS, LIST_PAGES } = await import("../lib/wordlist-registry.js");
const { themedList } = await import("../src/assets/js/engine/themed-lists.js");
const { dirForList } = await import("../src/assets/js/engine/text-direction.js");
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
  const snap = loadSnapshot(slug.replace(/^.*\/|\.json(\.gz)?$/g, ""));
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
  const familyName = Object.fromEntries(FAMILIES);
  for (const c of catalog) {
    const l = byId.get(c.id);
    if (!l) { bad.push(`${c.id} is not registered`); continue; }
    const s = l.source || {};
    if (s.type !== "wikidata" || s.licence !== "CC0 1.0" || s.licenceTextUrl !== "https://creativecommons.org/publicdomain/zero/1.0/") bad.push(`${c.id}: source ${s.type} ${s.licence}`);
    if (l.group !== familyName[c.family]) bad.push(`${c.id}: group ${l.group}, not its family's`);
    if (!l.theme) bad.push(`${c.id}: not marked as a theme, so the Kind filter misses it`);
    /* The symbols are tagged English, scientific names Latin. */
    if ((c.lang === "sci" ? "la" : c.lang || "en") !== (l.lang || "")) bad.push(`${c.id}: lang ${l.lang}`);
    if (["Arab", "Hebr"].includes(SCRIPT_OF[c.lang]) !== (l.dir === "rtl")) bad.push(`${c.id}: direction ${l.dir || "ltr"}`);
    if (!Array.isArray(JSON.parse(read(`src/data/words/${c.id}.json`)))) bad.push(`${c.id} is not a plain array`);
    if (!LANGS[c.id]) bad.push(`${c.id} has no link-preview label`);
    else if (LANGS[c.id].length > 22) bad.push(`${c.id}'s preview label is over 22 characters`);
  }
  /* A theme has one page (release 614), titled "<name> word list |
     GuerillaType", and page-meta holds every title to 60 characters. */
  const longTitles = [...THEMES, SYMBOLS].map((t) => `${t.name} word list | GuerillaType`).filter((t) => t.length > 60);
  chk(longTitles.length === 0, "every theme's page title is 60 characters or fewer", few(longTitles));
  /* A theme's slug is its page's address and part of its lists' ids. */
  const taken = new Set(ALL_LISTS.filter((l) => !l.theme).map((l) => l.id));
  const slugs = THEMES.map((t) => t.slug);
  const clash = [...slugs.filter((x, i) => slugs.indexOf(x) !== i), ...slugs.filter((x) => taken.has(x)), ...catalog.filter((c) => taken.has(c.id)).map((c) => c.id), ...THEMES.filter((t) => !familyName[t.family]).map((t) => `${t.slug} has no family`)];
  chk(clash.length === 0, "no theme shares its address or an id with another list, and each has a family", few(clash));
  chk(bad.length === 0, `all ${catalog.length} themed lists are registered from Wikidata under CC0 1.0, as plain arrays, in their language's group, each with a preview label`, few(bad));
  const stray = ALL_LISTS.filter((l) => l.source && l.source.type === "wikidata" && !catalog.some((c) => c.id === l.id)).map((l) => l.id);
  chk(stray.length === 0, "and nothing else claims a Wikidata source", few(stray));
  const notices = read("THIRD-PARTY-NOTICES.md");
  const missing = [...new Set(catalog.map((c) => c.theme))].filter((t) => !notices.includes("`" + t + "`"));
  chk(missing.length === 0, "THIRD-PARTY-NOTICES.md names every theme", few(missing));
}

console.log("\n## D. The checks a list must pass to ship");
const SCRIPT_RE = { Latn: /^[\p{Script=Latin} '+#-]+$/u, Cyrl: /^[\p{Script=Cyrillic} '-]+$/u, Grek: /^[\p{Script=Greek} '-]+$/u, Arab: /^[\p{Script=Arabic}\u200c '+#-]+$/u, Hebr: /^[\p{Script=Hebrew} '-]+$/u };
for (const c of catalog) {
  const words = JSON.parse(read(`src/data/words/${c.id}.json`));
  const t = THEMES.find((x) => x.slug === c.theme);
  const bad = [];
  if (words.some((w) => w !== w.normalize("NFC"))) bad.push("not NFC");
  if (c.id !== SYMBOLS.id) {
    const marks = (t && t.marks) || "";
    const odd = words.filter((w) => /\p{N}/u.test(w) || [...w].some((ch) => !/[\p{L}\p{M} '-]/u.test(ch) && !marks.includes(ch)) || !SCRIPT_RE[SCRIPT_OF[c.lang] || "Latn"].test(w)
      || (SCRIPT_OF[c.lang] === "Arab" && /[\u064b-\u065f\u0670\u0640]/.test(w)));
    if (odd.length) bad.push(`a digit, a mark or another script: ${few(odd, 3)}`);
  } else if (words.some((w) => !/^[A-Z][a-z]{0,2}$/.test(w))) bad.push("a symbol that is not a capital and up to two small letters");
  const keys = words.map((w) => w.toLocaleLowerCase(c.lang || "en"));
  if (new Set(keys).size !== keys.length) bad.push("two entries equal but for case");
  const blocked = words.filter((w) => (c.lang === "en" || c.lang === SCIENTIFIC.code || !c.lang) ? isBlocked(w) : isBlocked(w, BLOCKED_BY_LANG[c.lang] || new Set()));
  if (blocked.length) bad.push(`the word filter: ${few(blocked, 3)}`);
  if (c.lang === SCIENTIFIC.code) {
    if (words.some((w) => !/^\p{Lu}\p{Ll}+ \p{Ll}[\p{Ll}-]+$/u.test(w))) bad.push("an entry that is not a genus and a species");
    if (words.length < MIN || words.length > SCIENTIFIC.max) bad.push(`${words.length} entries`);
  } else if (t) {
    const snap = withItis(t, loadSnapshot(t.slug));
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

console.log("\n## D2. The classes that made an entry wrong (two hundred of each medical list were read, December 22, 2026)");
{
  const bad = [];
  for (const c of catalog.filter((x) => x.lang === "en" && x.family === "medicine")) {
    const words = JSON.parse(read(`src/data/words/${c.id}.json`));
    for (const w of words) if (/^[\p{Lu}-]{2,}$/u.test(w) || /\p{Lu}\p{Ll}{2,}\p{Lu}\p{Ll}/u.test(w) || /^.$/u.test(w) || w.split(" ").length > 4 || /tumour|anaesth|haem(?!iss|ophilus)|oedema|(?<![a-np-z])oesoph|leukaem/i.test(w)) bad.push(`${c.id}: ${w}`);
  }
  chk(bad.length === 0, "no medical entry is an acronym alone, a brand's run-together name, a single letter, more than four words or a British spelling", `${bad.length}: ${few(bad, 12)}`);
}

{
  /* No medical list names self-harm, or reads as an instruction to it
     (December 22, 2026: two procedures did). In all twelve languages. */
  const HARM = /suicid|suïcid|selbstmord|selbsttöt|selbstverletz|selbstverstümm|zelfmoord|zelfdoding|zelfverminking|zelfbeschadig|bunuh diri|melukai diri|menyakiti diri|intihar|kendine zarar|kendini yarala|samobój|samookalecz|samouszkodz|самоуб|самоповрежд|самокалеч|суицид|انتحار|إيذاء النفس|إيذاء الذات|تشويه الذات|\bself-?(?:harm|injur|mutilat|enucleat|surger|cut|castrat|amputat|immolat|poison|strangl|asphyx|starv)|\bauto-?(?:mutila|automutil|les[ãioó]|lésion|agres|enucle|castra|amputa|cannibal|canibal|cirug|chirurg|asfi|asphyx)|enucleat|énucléat|enucleaci|enucleaz|enukleat|harakiri|seppuku|euthan|eutan|эвтан|القتل الرحيم|\bhanging\b|strangulation|drowning|overdose|sobredosis|surdose|überdosis|overdosis|alcohol enema|ferjol|ferżol|factitious|facti[ct]i[aeo]|m[uü]n[ck]h+ausen|^masochi[sz]\w*$/iu;
  const found = catalog.filter((c) => c.family === "medicine").flatMap((c) => JSON.parse(files[`src/data/words/${c.id}.json`]).filter((w) => HARM.test(w)).map((w) => `${c.id}: ${w}`));
  chk(found.length === 0, "no medical list names self-harm or an instruction to it", few(found, 40));
  const unkind = catalog.filter((c) => c.lang !== SCIENTIFIC.code).flatMap((c) => JSON.parse(files[`src/data/words/${c.id}.json`]).filter((w) => HURTFUL.test(w)).map((w) => `${c.id}: ${w}`));
  chk(unkind.length === 0, "no themed list holds a hurtful word for a people or a body", few(unkind, 20));
  const tall = catalog.filter((c) => c.id.endsWith("-horse-breeds") && HORSE[c.lang]).flatMap((c) => JSON.parse(files[`src/data/words/${c.id}.json`]).filter((w) => HORSE[c.lang].test(w)).map((w) => `${c.id}: ${w}`));
  chk(tall.length === 0, "the word for a horse is small before its breed", few(tall, 20));
  /* The wrong form must be gone. The right one may be gone too, when its
     entry was held or its list grew too short to keep. */
  const idle = [];
  for (const [lang, themes] of Object.entries(MEND)) for (const [slug, list] of Object.entries(themes)) {
    if (slug[0] === "_") continue;
    if (slug === "*") {
      /* A theme's own mend wins over this one, as in the builder: the craft
         Clementine keeps the capital the fruit loses. */
      const all = new Set(catalog.filter((c) => c.lang === lang).flatMap((c) => {
        const kept = new Set(Object.values(themes[c.id.slice(lang.length + 1)] || {}));
        return JSON.parse(files[`src/data/words/${c.id}.json`]).filter((w) => !kept.has(w));
      }));
      for (const was of Object.keys(list)) if (all.has(was)) idle.push(`${lang}: ${was}`);
      continue;
    }
    const words = new Set((catalog.some((c) => c.id === `${lang}-${slug}`) ? JSON.parse(files[`src/data/words/${lang}-${slug}.json`]) : []));
    for (const was of Object.keys(list)) if (words.has(was)) idle.push(`${lang}-${slug}: ${was}`);
  }
  chk(idle.length === 0, "no slip a reader mended stands in its list", few(idle, 20));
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

console.log("\n## F. One page for a theme, with its languages, and Report a word");
{
  const pages = LIST_PAGES.filter((l) => l.theme);
  const themes = [...new Set(catalog.map((c) => c.theme))];
  const off = themes.filter((t) => { const p = pages.filter((l) => l.theme === t); return p.length !== 1 || p[0].permalink !== `/wordlists/${t}/` || p[0].versions[0].code !== "en" || p[0].versions.map((v) => v.id).sort().join() !== catalog.filter((c) => c.theme === t).map((c) => c.id).sort().join(); });
  chk(off.length === 0, `each of the ${themes.length} themes has one page, holding every language it comes in, English first`, few(off));
  /* The table the browser names them by, and the direction each runs in. */
  const wrong = catalog.filter((c) => { const t = themedList(c.id); return !t || t.name !== c.name || dirForList(c.id) !== (byId.get(c.id).dir || "ltr"); }).map((c) => c.id);
  chk(wrong.length === 0, "the browser names each themed list as the registry does, and runs it in its own direction", few(wrong));
  const tpl = read("src/wordlist-detail.njk");
  chk(/list\.report/.test(tpl) && (tpl.match(/data-report href="\/contact\/\?about=problem&amp;page=\{\{ page\.url \}\}"[^>]*>Report a (?:missing )?word<\/a>/g) || []).length === 3,
    "the page links Report a word to the contact form in three places (under the words, beside a search that finds nothing, and in its About), on Report a problem, with the page's address");
  const missing = catalog.filter((c) => !(byId.get(c.id) || {}).report).map((c) => c.id);
  chk(missing.length === 0, "every themed list asks for that link", few(missing));
  const contact = read("src/contact.njk");
  chk(/\["problem", "Report a problem"\]/.test(contact) && /data-fill="page"/.test(contact), "and the contact form still has that topic and a page field to fill");
  /* The pages of 602 and 603, one for each language, lead to the theme's. */
  const red = read("src/_redirects");
  const lost = ["es", "de", "fr", "ar"].flatMap((l) => ["elements", "constellations"].map((t) => `${l}-${t}`)).filter((id) => !red.includes(`/wordlists/${id}/ /wordlists/${id.slice(3)}/?in=${id.slice(0, 2)} 301`));
  chk(lost.length === 0 && red.includes("/wordlists/en-elements/ /wordlists/elements/ 301"), "the pages of releases 602 and 603 redirect to the theme's page, in their language", few(lost));
}

console.log("\n## G. Find a list, in the typing test and in Settings");
{
  for (const [p, id] of [["src/_includes/partials/practice/shell/test-bar.njk", "in the test"], ["src/_includes/partials/settings/typing-test.njk", "in Settings"]]) {
    const tpl = read(p);
    chk(/<option value="" data-find>Find a list<\/option>\s*\{% for g in wordlistPlainGroups %\}/.test(tpl) && /\{% for w in wordlistsPlain %\}/.test(tpl),
      `the word list menu ${id} opens with Find a list, whose empty value is never a list, and does not carry the themed lists`);
  }
  const idx = (await import("../src/_data/wordlistIndexes.js")).default;
  const all = idx.flatMap((x) => x.lists);
  const shownIds = ALL_LISTS.filter((l) => !l.hidden && !l.runtime).map((l) => l.id);
  const missing = shownIds.filter((id) => !all.some((r) => r.id === id));
  chk(missing.length === 0 && all.length === shownIds.length, `the search indexes, one for each of ${idx.length} languages, hold every list the site offers (${all.length})`, few(missing));
  chk(all.filter((r) => r.theme).every((r) => r.words.length === Math.min(300, r.count)), "and the first 300 words of each themed list, so a word finds its theme");
  const { search, readied } = await import("../src/assets/js/pages/wordlist-find.js");
  const rows = Object.fromEntries(idx.map((x) => [x.code, readied(x.lists)]));
  const first = (lang, q) => (search(rows[lang], q)[0] || {}).id;
  const got = [first("en", "eagle"), first("en", "orion"), first("en", "english 1k"), first("es", "oxigeno"), first("ru", "\u043e\u0440\u0435\u043b")];
  chk(got[0] === "en-birds-of-prey" && got[1] === "en-constellations" && got[2] === "en-1k" && got[3] === "es-elements" && !!got[4],
    "it finds a list by a word it holds, by its name, and without accents (eagle, orion, english 1k, oxigeno, \u043e\u0440\u0435\u043b)", got.join(", "));
  /* Your lists. */
  const { yourLists } = await import("../src/assets/js/engine/your-lists.js");
  const run = (lang, at, more = {}) => ({ mode: "words", lang, at, ...more });
  const mine = yourLists({ itemFavorites: [{ id: "wordlist:es-gods", at: "2026-12-20T00:00:00Z" }, { id: "poem:p-x", at: "2026-12-20T00:00:00Z" }],
    sessions: [run("en-1k", "2026-12-01T00:00:00Z"), run("es-gods", "2026-12-02T00:00:00Z"), run("fr-1k", "2026-12-03T00:00:00Z"), run("de-1k", "2026-12-04T00:00:00Z", { link: { lessonId: 3 } })] });
  chk(mine.map((x) => `${x.id}${x.favorite ? "*" : ""}`).join() === "es-gods*,fr-1k,en-1k", "your lists are the favorites, then the lists typed last, each once, and never a lesson's", JSON.stringify(mine));
}
if (process.env.BASE_URL) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(new URL("/practice/?mode=words&words=10", process.env.BASE_URL).href);
    await page.waitForSelector("#tt-wordlist", { state: "attached" });
    await page.waitForTimeout(800);
    const opener = (await page.$("#tt-options").then((b) => b && b.isVisible())) ? "#tt-options" : "#tt-mode-summary";
    await page.click(opener).catch(() => {});
    await page.waitForTimeout(300);
    await page.selectOption("#tt-wordlist", "");
    await page.waitForSelector("#tt-find-dialog[open]", { timeout: 5000 }).catch(() => {});
    const opened = await page.$eval("#tt-find-dialog", (d) => d.open).catch(() => false);
    const back = await page.$eval("#tt-wordlist", (s) => s.value);
    const panelShut = await page.evaluate(() => {
      const p = document.getElementById("tt-options-panel");
      const sheets = [...document.querySelectorAll("dialog[open]")].filter((d) => d.id !== "tt-find-dialog");
      return (!p || p.hidden || !p.offsetParent) && sheets.length === 0;
    });
    chk(opened && back === "en-1k" && panelShut, `at ${width}: Find a list opens the search alone, with no other sheet open, and the menu stays on the list in use`, JSON.stringify({ opened, back, panelShut }));
    await page.fill("#tt-find-input", "eagle");
    await page.waitForFunction(() => /^(\d+|The first 40) lists?$/.test(document.getElementById("tt-find-note").textContent), null, { timeout: 5000 }).catch(() => {});
    const top = await page.$eval("#tt-find-rows button", (b) => ({ id: b.dataset.id, h: b.getBoundingClientRect().height, text: b.textContent })).catch(() => ({}));
    chk(top.id === "en-birds-of-prey" && top.h >= 44, `at ${width}: "eagle" puts Birds of prey first, on a row at least 44 px tall`, JSON.stringify(top));
    await page.click("#tt-find-rows button");
    await page.waitForTimeout(800);
    const chosen = await page.$eval("#tt-wordlist", (s) => s.value);
    const shut = await page.$eval("#tt-find-dialog", (d) => !d.open);
    chk(chosen === "en-birds-of-prey" && shut, `at ${width}: choosing it closes the search and sets the word list`, `${chosen} ${shut}`);
    /* An Arabic list, chosen in the sheet by its language, runs right to
       left; the choice of language stays for the theme's page. */
    await page.click(opener).catch(() => {});
    await page.waitForTimeout(300);
    await page.selectOption("#tt-wordlist", "");
    await page.waitForSelector("#tt-find-rows button", { timeout: 5000 }).catch(() => {});
    const yours = await page.$eval("#tt-find-rows", (d) => d.innerText.slice(0, 60)).catch(() => "");
    await page.selectOption("#tt-find-lang", "ar").catch(() => {});
    await page.waitForSelector('#tt-find-rows [data-id="ar-gods"]', { timeout: 5000 }).catch(() => {});
    await page.click('#tt-find-rows [data-id="ar-gods"]').catch(() => {});
    await page.waitForFunction(() => document.getElementById("tt-wordlist").value === "ar-gods", null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(600);
    const ar = await page.evaluate(() => ({ list: document.getElementById("tt-wordlist").value, name: document.getElementById("tt-wordlist").selectedOptions[0].textContent, dir: (document.querySelector(".tt-progress") || {}).dir }));
    chk(ar.list === "ar-gods" && ar.name === "Gods of Greece and Rome in Arabic" && ar.dir === "rtl", `at ${width}: Arabic, chosen above the lists, gives the gods in Arabic, right to left`, JSON.stringify({ ...ar, yours }));
    await page.goto(new URL("/wordlists/birds-of-prey/", process.env.BASE_URL).href);
    await page.waitForFunction(() => document.getElementById("wordlist-words").lang === "ar", null, { timeout: 5000 }).catch(() => {});
    const theme = await page.evaluate(() => ({ lang: document.getElementById("wordlist-words").lang, dir: document.getElementById("wordlist-words").dir, sel: document.getElementById("wordlist-lang").value, at: location.search, n: document.getElementById("wordlist-words").children.length, said: document.getElementById("wordlist-size").textContent, go: document.getElementById("wordlist-practice").getAttribute("href") }));
    chk(theme.lang === "ar" && theme.dir === "rtl" && theme.sel === "ar" && theme.at === "?in=ar" && String(theme.n) === theme.said && /lang=ar-birds-of-prey$/.test(theme.go), `at ${width}: a theme's page opens in the language chosen last, right to left, with its count and its Practice`, JSON.stringify(theme));
    await page.selectOption("#wordlist-lang", "en");
    await page.waitForFunction(() => document.getElementById("wordlist-words").lang === "en", null, { timeout: 5000 }).catch(() => {});
    await page.click("[data-opens='wordlist-about']");
    await page.click("#wordlist-fav");
    await page.goto(new URL("/wordlists/?lang=es", process.env.BASE_URL).href);
    await page.waitForSelector("#wordlists-yours:not([hidden])", { timeout: 5000 }).catch(() => {});
    const index = await page.evaluate(() => {
      const row = document.querySelector('.wordlist-row[data-list-id="en-birds-of-prey"]');
      return { yours: [...document.querySelectorAll("#wordlists-yours-rows .lib-item__title")].map((a) => a.textContent), href: row.querySelector("a").getAttribute("href"), type: row.querySelector(".lib-item__type").getAttribute("href"), bare: [...document.querySelectorAll("[data-list-part]:not([hidden])")].filter((x) => !x.querySelector(".lc-row:not([hidden])")).length };
    });
    chk(index.yours[0] === "Birds of prey" && index.href === "/wordlists/birds-of-prey/?in=es" && /lang=es-birds-of-prey$/.test(index.type) && index.bare === 0, `at ${width}: a favorite leads Your lists on /wordlists/, and with Spanish chosen a theme's row opens in Spanish`, JSON.stringify(index));
    chk(errors.length === 0, `at ${width}: no page errors`, errors.join(" | "));
    await page.close();
  }
  await browser.close();
} else console.log("  (no BASE_URL: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
