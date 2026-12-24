/* The gate for the rhymes (/rhymes/) and the tongue twisters
   (/tongue-twisters/), notes/rhymes.md; scripts/check-rhymes.mjs and
   scripts/check-tongue-twisters.mjs each run it for their kind.

     A. The list (scripts/lib/rhymes.json or twisters.json): every source
        is a Project Gutenberg ebook of a printing dated PD_LAST_YEAR or earlier,
        with its book, its printing and why it may be published; every
        item has a title, a writer (or "Traditional"), a year no later
        than 1930, a source and its first and last lines; no id twice; no
        content note. A rhyme has a kind; a riddle has its answer and the
        line the printing gives it on.
     B. The words: each item's lines are saved in src/content/<kind>/,
        and its files are exactly what scripts/import-rhymes.mjs gives
        from them; every word of the source is typed, in order, or left
        out by the rule; with the ebooks in .cache/rhymes/, each item's
        lines are its ebook's, line for line. Every character can be typed
        with a plain key. No item is on the list twice. A riddle's answer
        is never in the words typed.
     C. The build: the list has every item, opening in the reader, with
        Type; the search's list has every item and no riddle's answer; no
        item has a page or a card of its own; the guide, the site map, the
        license page and THIRD-PARTY-NOTICES.md name them.
     D. In a browser (with BASE_URL): the list's filters, sort and search
        (by a word inside an item), the reader (and a riddle's answer only
        when asked), typing one to its end with the place kept to the
        character after a reload, the marks on the list, the run's own
        mode, and the way back. */

import fs from "node:fs";
import path from "node:path";
import { readSet, sourceFile, verseText, wordCheck, excerpt, buildShards, shardOf, answerWords, SETS as IMPORT_SETS } from "../import-rhymes.mjs";
import { typedOk } from "../../src/assets/js/util/typeset.js";
import { plainKey, baseLetter } from "../../src/assets/js/engine/plain-keys.js";
import { SETS as PAGE_SETS, shardOf as pageShard } from "../../src/assets/js/rhymes/data.js";
import { RHYME_SETS as CARD_SETS, rhymeShard as cardShard } from "../../lib/og/resolve.js";
import { GUIDE_ALL_FILE } from "./guide/addresses.mjs";
import { PD_LAST_YEAR } from "../../src/assets/js/engine/public-domain.js";

export async function run(kind, spec) {
  let pass = 0, fail = 0;
  const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
  const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");
  const { set, sources, items: M } = readSet(kind);
  const noun = spec.noun, nouns = spec.nouns;

  console.log("\n## A. The list");
  chk(M.length >= spec.min, `at least ${spec.min} ${nouns}`, `${M.length}`);
  const printYear = (p) => Number((/\b(1[5-9]\d\d)\b/.exec(p) || [])[1]);
  const badSrc = Object.entries(sources).filter(([, s]) => !((Number.isInteger(s.ebook) || /^[A-Za-z0-9._-]+$/.test(s.ia || "")) && s.book && s.by && s.printed && Number.isInteger(s.year) && s.year <= PD_LAST_YEAR && printYear(s.printed) <= PD_LAST_YEAR && s.rights)).map(([k]) => k);
  chk(badSrc.length === 0, `every source is an ebook or a scan of a printing dated ${PD_LAST_YEAR} or earlier, with its book, its maker, its printing and its reason`, some(badSrc));
  const ids = M.map((s) => s.id);
  chk(new Set(ids).size === ids.length, "every id is unique");
  chk(ids.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80), "every id is lower case, digits and hyphens, at most 80 long");
  const thin = M.filter((s) => !s.title || !s.writer || !Number.isInteger(s.year) || !(s.year <= PD_LAST_YEAR) || !sources[s.src] || (sources[s.src].ia ? !(s.page && Number.isInteger(s.leaf) && s.text) : !Number.isInteger(s.line) || !s.start || !Number.isInteger(s.lastLine) || !s.last) || (kind === "rhyme" && !spec.kinds.includes(s.kind))).map((s) => s.id);
  chk(thin.length === 0, `every ${noun} has a title, a writer, a year no later than 1930, a source and its first and last lines (or, from a scan, its page and the words read there)${kind === "rhyme" ? ", and a kind" : ""}`, some(thin));
  chk(M.every((s) => !("note" in s) && !("contentNote" in s)), "no item carries a content note (the owner's rule)");
  if (kind === "rhyme") {
    const riddles = M.filter((s) => s.kind === "riddle");
    const noAnswer = riddles.filter((s) => !(s.answer && s.answer.text && Number.isInteger(s.answer.line) && (s.answer.line < s.line || s.answer.line > s.lastLine))).map((s) => s.id);
    chk(noAnswer.length === 0, "every riddle has the answer its printing gives, on a line outside the riddle's own", some(noAnswer));
    chk(M.every((s) => !s.answer || s.kind === "riddle"), "only a riddle has an answer");
    const byKind = {};
    for (const s of M) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
    console.log(`  (${Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(", ")})`);
  }
  const bySrc = {};
  for (const s of M) bySrc[s.src] = (bySrc[s.src] || 0) + 1;
  console.log(`  (${Object.entries(bySrc).map(([k, n]) => `${k} ${n}`).join(", ")})`);

  console.log("\n## B. The words");
  const missing = M.filter((s) => !fs.existsSync(sourceFile(kind, s))).map((s) => s.id);
  chk(missing.length === 0, `every ${noun}'s lines are saved in ${set.texts}/`, some(missing));
  const extraSrc = fs.existsSync(set.texts) ? fs.readdirSync(set.texts).filter((f) => !ids.includes(f.replace(/\.txt$/, ""))) : [];
  chk(extraSrc.length === 0, `${set.texts}/ holds nothing the list does not name`, some(extraSrc));
  const read = (s) => fs.readFileSync(sourceFile(kind, s), "utf8");
  const LEFT_OUT = new Set(["a verse number", "a gap mark", "a note mark", "a page number", "a footnote", "a picture", "editor's brackets"]);
  const words = [], oddWhy = [];
  for (const s of M) {
    if (!fs.existsSync(sourceFile(kind, s))) continue;
    const w = wordCheck(read(s));
    if (w) words.push(`${s.id}: ${w}`);
    for (const d of verseText(read(s)).dropped) if (!LEFT_OUT.has(d.why)) oddWhy.push(`${s.id}: ${d.why}`);
  }
  chk(words.length === 0, "every word of every source is typed, in order, or left out by the rule, word for word", some(words));
  chk(oddWhy.length === 0, "what is left out is only the printing's apparatus (verse numbers, pictures, note marks, an editor's brackets)", some(oddWhy));
  let recs = [];
  if (missing.length === 0) {
    const shards = buildShards(kind, read);
    const stale = shards.map((o, n) => [n, JSON.stringify(o) + "\n"]).filter(([n, t]) => !fs.existsSync(path.join(set.out, `${n}.json`)) || fs.readFileSync(path.join(set.out, `${n}.json`), "utf8") !== t).map(([n]) => n);
    chk(stale.length === 0, `the ${set.shards} files in ${set.out}/ are exactly what the import script gives`, some(stale.map(String)));
    const extra = fs.readdirSync(set.out).filter((f) => !/^\d+\.json$/.test(f) || Number(f.slice(0, -5)) >= set.shards);
    chk(extra.length === 0, `${set.out}/ holds its files and nothing else`, some(extra));
    recs = shards.flatMap((o) => Object.values(o));
    const odd = [];
    for (const r of recs) for (const c of r.chapters) for (const p of c.paragraphs) {
      if (!typedOk(p.text)) odd.push(`${r.id} ${p.id}`);
      for (const ch of p.text) if (ch !== "\n" && !/^[\x20-\x7E]$/.test(baseLetter(plainKey(ch)))) { odd.push(`${r.id} U+${ch.codePointAt(0).toString(16)}`); break; }
    }
    chk(odd.length === 0, `every character in every ${noun} can be typed with a plain key`, some(odd));
    const empty = recs.filter((r) => !r.chapters.length || r.chapters.some((c) => !c.paragraphs.length) || r.words < 3).map((r) => r.id);
    chk(empty.length === 0, `every ${noun} has words`, some(empty));
    const APPARATUS = /\[|\]|Illustration|\bFootnote\b/;
    const left = recs.filter((r) => r.chapters.some((c) => c.paragraphs.some((p) => APPARATUS.test(p.text)))).map((r) => r.id);
    chk(left.length === 0, "nothing of the printing is left in the words: no bracket, picture or footnote", some(left));
    /* No item twice: not the same first line and words (a limerick's
       opening line alone may repeat: Lear began several the same way). */
    const wordSet = (r) => new Set(r.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join(" ").toLowerCase().match(/[a-z]+/g) || []);
    const dupe = [];
    for (let i = 0; i < recs.length; i++) for (let j = i + 1; j < recs.length; j++) {
      const a = wordSet(recs[i]), b = wordSet(recs[j]);
      let n = 0; for (const w of a) if (b.has(w)) n++;
      if (n / (a.size + b.size - n) > 0.6) dupe.push(`${recs[i].id} = ${recs[j].id}`);
    }
    chk(dupe.length === 0, `no ${noun} is on the list twice, nor a close variant of one`, some(dupe));
    if (kind === "rhyme") {
      const told = recs.filter((r) => r.answer && new RegExp(`\\b${answerWords(r.answer).replace(/[-']/g, ".")}\\b`, "i").test(r.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join(" ").replace(/[’]/g, "'"))).map((r) => r.id);
      chk(told.length === 0, "no riddle's answer is in the words typed", some(told));
    }
    const wrongShard = recs.filter((r) => shardOf(r.id, set.shards) !== pageShard(r.id, PAGE_SETS[kind].shards) || shardOf(r.id, set.shards) !== cardShard(r.id, CARD_SETS[kind].shards)).map((r) => r.id);
    chk(wrongShard.length === 0 && set.shards === PAGE_SETS[kind].shards && set.shards === CARD_SETS[kind].shards && PAGE_SETS[kind].dir === CARD_SETS[kind].dir && IMPORT_SETS[kind].out.endsWith(PAGE_SETS[kind].dir), "the import, the pages and the cards find an item in the same file");
  }
  let checkedPg = 0;
  const drift = [];
  /* From a scan: every word read on the page is in the scan's own text
     (its OCR, .cache/rhymes/ia-<id>.txt), but for a few the OCR misread. */
  let checkedIa = 0;
  const misread = [];
  for (const s of M) {
    const src = sources[s.src];
    if (!src || !src.ia) continue;
    const cached = path.join(".cache/rhymes", `ia-${src.ia}.txt`);
    if (!fs.existsSync(cached)) continue;
    checkedIa++;
    if (fs.existsSync(sourceFile(kind, s)) && read(s) !== `${s.text}\n`) { misread.push(`${s.id}: its saved lines are not its text`); continue; }
    const ocr = new Set((fs.readFileSync(cached, "utf8").toLowerCase().replace(/[’]/g, "'").match(/[a-z']+/g) || []));
    const ws = s.text.toLowerCase().replace(/[’]/g, "'").match(/[a-z']+/g) || [];
    const found = ws.filter((w) => ocr.has(w)).length;
    if (found / ws.length < 0.9) misread.push(`${s.id}: ${found} of ${ws.length} words in the scan's text`);
  }
  if (checkedIa) chk(misread.length === 0, `each ${noun} from a scan has the words of the scan's own text (${checkedIa} with the scan's text in .cache/rhymes/)`, some(misread));
  for (const s of M) {
    if (sources[s.src] && sources[s.src].ia) continue;
    const eb = sources[s.src] && sources[s.src].ebook;
    const cached = path.join(".cache/rhymes", `pg${eb}.txt`);
    if (!fs.existsSync(cached) || !fs.existsSync(sourceFile(kind, s))) continue;
    checkedPg++;
    try { if (excerpt(fs.readFileSync(cached, "utf8"), s, eb) !== read(s)) drift.push(s.id); }
    catch (e) { drift.push(`${s.id}: ${e.message}`); }
  }
  if (checkedPg) chk(drift.length === 0, `each ${noun}'s lines are its ebook's, line for line, and each riddle's answer is on its line (${checkedPg} with the ebook in .cache/rhymes/)`, some(drift));
  else console.log("  (skipped: no ebooks in .cache/rhymes; run node scripts/import-rhymes.mjs --fetch to hold each item to its ebook)");

  console.log("\n## C. The build");
  const SITE = "_site";
  const listDir = spec.page.replace(/^\/|\/$/g, "");
  if (!fs.existsSync(path.join(SITE, listDir, "index.html"))) {
    console.log(`  (skipped: no _site${spec.page}; run npm run build first)`);
  } else {
    const list = fs.readFileSync(path.join(SITE, listDir, "index.html"), "utf8").replace(/&amp;/g, "&");
    const notListed = ids.filter((id) => !new RegExp(`/read/\\?${kind}=${id}["> ]`).test(list));
    chk(notListed.length === 0, `${spec.page} lists every ${noun}, each opening in the reader`, some(notListed));
    const noType = ids.filter((id) => !list.includes(`/practice/?book=${kind}:${id}`));
    chk(noType.length === 0, "every row offers Type on the practice page", some(noType));
    const searchList = JSON.parse(fs.readFileSync(path.join(SITE, "data", `${set.key}.json`), "utf8"));
    chk(searchList.length === M.length && searchList.every((x) => ids.includes(x.id) && x.title && x.writer && x.year && x.first), `the search's list has every ${noun}, by title, writer, year and first line`, `${searchList.length}`);
    if (kind === "rhyme") {
      const answers = M.filter((s) => s.answer).map((s) => s.answer.text);
      const raw = fs.readFileSync(path.join(SITE, "data", "rhymes.json"), "utf8") + list;
      chk(!answers.some((a) => a.length > 4 && raw.includes(`"${a}"`)) && !/"answer"/.test(fs.readFileSync(path.join(SITE, "data", "rhymes.json"), "utf8")), "the list and the search's list carry no riddle's answer");
    }
    const pages = fs.readdirSync(path.join(SITE, listDir)).filter((f) => f !== "index.html");
    chk(pages.length === 0, `no ${noun} has a page of its own`, some(pages));
    const shipped = fs.readdirSync(path.join(SITE, "data", PAGE_SETS[kind].dir));
    chk(shipped.length === set.shards && shipped.every((f) => /^\d+\.json$/.test(f)), `the ${nouns} ship in ${set.shards} file${set.shards === 1 ? "" : "s"}`, `${shipped.length}`);
    const human = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
    chk(new RegExp(`href="?${spec.page}"?`).test(human), `the site map links the ${nouns}`);
    const guide = fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8");
    chk(/>Rhymes and tongue twisters<\/h2>/.test(guide) && guide.includes(spec.page), `the guide has a section on the ${nouns}`);
    const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
    const used = [...new Set(M.map((s) => s.src))].map((k) => sources[k]);
    chk(new RegExp(`id="?${listDir}`).test(license) && used.every((s) => license.includes(s.ia ? `archive.org/details/${s.ia}` : `ebooks/${s.ebook}`)), `the license page credits every book the ${nouns} come from`, `${used.length} books`);
    const notices = fs.readFileSync("THIRD-PARTY-NOTICES.md", "utf8");
    chk(notices.includes(`(\`${spec.page}\`)`) && used.every((s) => notices.includes(s.ia ? s.ia : `ebook ${s.ebook}`)), `THIRD-PARTY-NOTICES.md records the sources of the ${nouns}`);
    if (spec.check) spec.check({ chk, SITE });
  }

  const B = process.env.BASE_URL;
  if (B && recs.length) {
    console.log("\n## D. In a browser");
    const { chromium } = await import("./gate-browser.mjs");
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const byId = new Map(recs.map((r) => [r.id, r]));
    const rowsFor = async (query) => {
      await page.goto(`${B}${spec.page}${query}`, { waitUntil: "load" });
      await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(300);
      return page.evaluate(() => { const el = document.querySelector("[data-lc-count]"); return el ? Number((el.textContent.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")) : -1; });
    };
    const all = await rowsFor("");
    chk(all === M.length, `${spec.page} counts every ${noun}`, `${all}`);
    for (const [q, want, label] of spec.filters(M, recs)) {
      const got = await rowsFor(q);
      chk(got === want && want > 0, label, `${got} (want ${want})`);
    }
    await page.goto(`${B}${spec.page}?sort=length`, { waitUntil: "load" });
    await page.waitForTimeout(600);
    const firstId = await page.evaluate((key) => (document.querySelector(`#${key}-list .lc-row:not([hidden])`) || {}).dataset.id, PAGE_SETS[kind].dir);
    const shortest = Math.min(...recs.map((r) => r.words));
    chk(byId.get(firstId) && byId.get(firstId).words === shortest, "Shortest first puts the shortest first", firstId);
    /* A word from inside an item, not its title. */
    const pick = recs.find((r) => r.id === spec.searchId) || recs[0];
    const inner = (pick.chapters[0].paragraphs.map((p) => p.text).join(" ").match(/[A-Za-z]{7,}/g) || []).find((w) => !pick.title.toLowerCase().includes(w.toLowerCase())) || "";
    await page.goto(`${B}${spec.page}`, { waitUntil: "load" });
    await page.click(`#${PAGE_SETS[kind].dir}-search`);
    await page.waitForTimeout(2000);
    await page.fill(`#${PAGE_SETS[kind].dir}-search`, inner);
    await page.waitForTimeout(800);
    const found = await page.evaluate((key) => [...document.querySelectorAll(`#${key}-list .lc-row:not([hidden])`)].map((r) => r.dataset.id), PAGE_SETS[kind].dir);
    chk(found.includes(pick.id), `the search finds a ${noun} by a word in its words`, `${inner}: ${JSON.stringify(found.slice(0, 4))}`);

    /* The site search finds one by its title, and opens it in the reader. */
    await page.goto(`${B}/search/?q=${encodeURIComponent(pick.title)}`, { waitUntil: "load" });
    /* The answer is drawn once the search's own data has come. */
    await page.waitForFunction((h) => [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === h), `/read/?${kind}=${pick.id}`, { timeout: 8000 }).catch(() => {});
    const hit = await page.evaluate((h) => [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === h), `/read/?${kind}=${pick.id}`);
    chk(hit, `the site search finds a ${noun} by its title and opens it in the reader`);

    /* The reader. */
    const item = byId.get(spec.typeId) || recs.find((r) => r.words < 60 && r.chapters[0].paragraphs.length >= 2) || recs[0];
    await page.goto(`${B}/read/?${kind}=${item.id}`, { waitUntil: "load" });
    await page.waitForSelector(".reader__para", { timeout: 15000 });
    const reader = await page.evaluate(() => ({ h1: (document.querySelector(".reader__title") || {}).textContent, by: (document.querySelector(".reader__byline") || {}).textContent, back: document.getElementById("reader-back").getAttribute("href"), text: document.querySelector(".reader__body").innerText }));
    chk(reader.h1 === item.title && reader.by.includes(item.writer) && reader.back === spec.page, `the reader opens a ${noun} by its address, with its title, its writer and the way back to the list`, JSON.stringify({ h1: reader.h1, by: reader.by, back: reader.back }));
    await page.waitForTimeout(1200);
    const others = await page.evaluate(() => [...document.querySelectorAll(".reader__other-link")].map((a) => a.getAttribute("href")));
    chk(others.some((h) => h && h.startsWith(`/read/?${kind}=`)), `the reader offers the ${nouns} either side, in the list's order`, JSON.stringify(others));
    const nope = await page.goto(`${B}/read/?${kind}=no-such-item`, { waitUntil: "load" }).then(() => page.waitForTimeout(1200)).then(() => page.evaluate(() => document.getElementById("reader-host").innerText));
    chk(new RegExp(`no ${noun} at this address`, "i").test(nope), `an id the list does not have says so, and leads to the list`, nope.slice(0, 80));
    if (kind === "rhyme") {
      const riddle = recs.find((r) => r.answer);
      await page.goto(`${B}/read/?rhyme=${riddle.id}`, { waitUntil: "load" });
      await page.waitForSelector(".reader__para", { timeout: 15000 });
      const before = await page.evaluate(() => document.body.innerText);
      const btn = await page.$(".reader__answer button");
      chk(!!btn && !before.includes(`The answer: ${riddle.answer}`), "a riddle in the reader keeps its answer back until asked", riddle.id);
      if (btn) await btn.click();
      await page.waitForTimeout(300);
      const after = await page.evaluate(() => (document.querySelector(".reader__answer-text") || {}).textContent || "");
      chk(after.includes(riddle.answer), "Show the answer shows it", after);
    }

    /* Typing one: half, a reload, the place kept to the character; then
       to its end. */
    const plain = (t) => t.replace(/[—–‒‐‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").normalize("NFD").replace(/[̀-ͯ]/g, "");
    const typeItem = spec.typeRiddle ? recs.find((r) => r.answer && r.words < 40) : item;
    const slug = `${kind}:${typeItem.id}`;
    await page.goto(`${B}/practice/?book=${slug}`, { waitUntil: "load" });
    await page.waitForSelector(".tt-text", { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector(".tt-text .tt-char:not(.tt-char--before)"), null, { timeout: 30000 });
    await page.waitForTimeout(1200);
    const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
    const half = plain(shown).slice(0, Math.floor(shown.length / 2)).replace(/\S*$/, "");
    await page.keyboard.type(half, { delay: 2 });
    await page.waitForTimeout(400);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1500);
    await page.goto(`${B}/practice/?book=${slug}`, { waitUntil: "load" });
    await page.waitForSelector(".tt-text", { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector(".tt-text .tt-char:not(.tt-char--before)"), null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const resumed = await page.evaluate(() => { const c = document.querySelector(".tt-text").cloneNode(true); c.querySelectorAll(".tt-char--before").forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, " ").trim(); });
    chk(resumed.length < shown.length && shown.endsWith(resumed), "after a reload, typing goes on from the character where it stopped", `${shown.length} then ${resumed.length} characters`);
    await page.keyboard.type(plain(resumed), { delay: 2 });
    await page.waitForTimeout(1500);
    const rec = await page.evaluate((s) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const p = ps.find((x) => x.id === id) || ps[0] || {};
      return { typed: p.bookProgress && p.bookProgress[s] ? Object.keys(p.bookProgress[s].typed || {}).length : 0, modes: [...new Set((p.sessions || []).map((x) => x.mode))] };
    }, slug);
    const paras = typeItem.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
    chk(rec.typed === paras, `typed to its end, every verse is marked typed`, `${rec.typed} of ${paras}`);
    chk(rec.modes.includes(kind) && !rec.modes.includes("book"), `its runs are in history as their own mode, ${spec.Mode}`, JSON.stringify(rec.modes));
    if (typeItem.answer) {
      const ans = await page.evaluate(() => (document.getElementById("tt-riddle-answer") || {}).textContent || "");
      chk(ans.includes(typeItem.answer), "the results show a riddle's answer once it is typed", ans);
    }
    const backs = await page.evaluate(() => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter(Boolean));
    chk(backs.some((h) => h.startsWith(`/read/?${kind}=${typeItem.id}`)), `the practice page's way back goes to the ${noun} in the reader`);
    const credit = await page.evaluate(() => [...document.querySelectorAll(".results__credit")].map((p) => p.textContent).join(" "));
    chk(credit.includes(typeItem.source), "the results card's Details names the source and its reason", credit.slice(0, 120));
    await page.goto(`${B}${spec.page}`, { waitUntil: "load" });
    await page.waitForTimeout(800);
    const row = await page.evaluate((s) => (document.querySelector(`.library-row__progress[data-slug="${s}"]`) || {}).textContent || "", slug);
    chk(/Typed/.test(row), "the list marks it typed", row);
    const typedOnly = await rowsFor("?status=done");
    chk(typedOnly === 1, `Your marks keeps the ${nouns} typed`, `${typedOnly}`);
    /* The list of runs is in Stats' Runs and bests report since the quiet
       redesign (plans/quiet.md, phase 6); its address opens that report. */
    const statsMode = await page.goto(`${B}/stats/#recent-runs`, { waitUntil: "load" }).then(() => page.waitForTimeout(1500)).then(() => page.evaluate((m) => document.body.innerText.includes(m), spec.Mode));
    chk(statsMode, `the stats page names the runs' mode, ${spec.Mode}`);
    chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
    await browser.close();
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  return fail;
}
