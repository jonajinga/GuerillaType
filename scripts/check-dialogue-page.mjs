#!/usr/bin/env node
/* The dialogue page, /dialogue/ (release 267; plans/dialogue.md, DL2):
   every book and short story with dialogue, grouped and searchable by
   title and author; a work opens its exchanges in order, each with its
   chapter, its opening sentence, its length and Type.

   The node half reads the build's locations (_site/data/dialogue/), or
   works them out from src/data when there is no build, and the sources:

     A. The list (scripts/lib/dialogue.mjs, dialogueWorkList): every work
        with an exchange, once, books and then stories, each by its title;
        its count of exchanges is the count its file stores (`e`) and the
        count of exchanges its passages make (engine/dialogue.js,
        dialogueExchanges), so every number the page shows is the data's.
     B. The opening sentence (openingSentence): the start of the
        paragraph, whole words, ending where a sentence ends or at the
        paragraph's own end, never at a title such as "Mr."; checked on
        the first paragraph of every exchange of a spread of works. Text
        is never cut off: no ellipsis is added, and the page's styles cut
        nothing (no text-overflow, no line clamp).
     B2. A piece of a long paragraph (release 266): its own words, its
        opening sentence, its id with :k after the first, one paragraph
        in its row's count, and its own address back.
     C. The places that lead to it: the menu's Practice (Type a test) and
        Library (Long texts) hold Dialogue, which opens /dialogue/, one
        label for one place, found once by the search; the footer's
        Practice links it; nav-current puts it in the Library; the page
        takes the library lists' stylesheet. The typing test's Back to
        dialogue, in practice-boot.js and the early script both, returns
        to the exchange typed. The words are read from the files that
        exist: the page fetches nothing but /data/dialogue/ and
        /data/books/, and the build writes no new file for it.
     D. With a build: the page's rows are the list, each with its count,
        in a fold for each kind, and no exchange's words are in the HTML.

   The browser half, with BASE_URL, on a computer and a phone:

     E. The list: the count is the rows', the folds name Books and Short
        stories with their counts, and a search by author finds that
        author's works.
     F. A work opens in the page (#w=<slug>): its title, author and count
        as its row says, its exchanges in order under their chapters,
        PAGE at a time, each with its opening sentence (a prefix of the
        exchange's first paragraph, never cut off on screen), its length
        and Type; Show more adds the next ones.
     G. Type opens that exchange in the typing test (Dialogue mode, by
        its id), and Back to dialogue returns to it on this page.
     H. Chapters goes to a chapter's first exchange, and All works back
        to the list. No sideways scroll at 320 px, no page error.

   Run: node scripts/check-dialogue-page.mjs
        BASE_URL=http://127.0.0.1:PORT node scripts/check-dialogue-page.mjs */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DIALOGUE_SHARDS, DIALOGUE_MAX, dialogueTokens, dialogueExchanges, dialogueIdOf, dialoguePieces, openingSentence } from "../src/assets/js/engine/dialogue.js";
import { buildDialogue, dialogueFiles, dialogueWorkList } from "./lib/dialogue.mjs";
import { sectionOf } from "../src/assets/js/nav-current.js";
import { pageSource } from "./lib/page-source.mjs";

const PAGE = 25;
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => (await import(pathToFileURL(path.resolve(p)).href)).default;
const read = (p) => fs.readFileSync(path.resolve(p), "utf8");

/* ── The works ── */
const OUT = path.resolve("_site/data/dialogue");
let shards, built = false, list;
if (fs.existsSync(path.join(OUT, "index.json"))) {
  built = true;
  shards = Array.from({ length: DIALOGUE_SHARDS }, (_, n) => JSON.parse(fs.readFileSync(path.join(OUT, `${n}.json`), "utf8")));
  console.log("The build's locations (_site/data/dialogue)");
} else {
  console.log("No build (_site/data/dialogue): working the locations out from src/data");
  const drafts = await imp("src/_data/bookDrafts.js");
  const meta = await imp("src/_data/bookMeta.js");
  const { works } = buildDialogue({ drafts, meta });
  shards = dialogueFiles(works).shards;
}
const stored = shards.flatMap((s) => s.works || []);
/* The list as the build makes it, from the stored works (their `e` is
   their exchanges' count; dialogueWorkList takes the finder's shape). */
list = dialogueWorkList(stored.filter((w) => w.e > 0).map((w) => ({ slug: w.s, kind: w.k, title: w.t, author: w.a, exchanges: { length: w.e } })));

console.log("\nA. The list");
const withEx = stored.filter((w) => dialogueTokens(w).length);
chk(list.list.length === withEx.length && new Set(list.list.map((w) => w.s)).size === list.list.length && list.list.length > 1000,
  "every work with an exchange is listed once", `${list.list.length} listed, ${withEx.length} with exchanges`);
const badE = stored.filter((w) => w.e !== dialogueExchanges(w).length);
chk(badE.length === 0, "each work's count of exchanges is the one its file stores, and the one its passages make", badE.slice(0, 3).map((w) => `${w.s} ${w.e}/${dialogueExchanges(w).length}`).join(", "));
const firstStory = list.list.findIndex((w) => w.k === "story");
chk(firstStory === list.books.length && list.list.slice(firstStory).every((w) => w.k === "story") && list.books.length + list.stories.length === list.list.length,
  "books first, then stories", `${list.books.length} books, ${list.stories.length} stories`);
const sortedOk = (rows) => rows.every((w, i) => !i || rows[i - 1].sortTitle.localeCompare(w.sortTitle, "en") <= 0);
chk(sortedOk(list.books) && sortedOk(list.stories) && list.list.every((w) => !/^(The|A|An) /.test(w.sortTitle)), "each kind by its title, leaving out The, A and An");
chk(list.exchanges === withEx.reduce((n, w) => n + w.e, 0) && list.exchanges > 100000, "the total is the sum of the works' counts", list.exchanges);
chk(list.list.every((w) => w.t && w.a && /^[a-z0-9-]+$/.test(w.s) && Number.isInteger(w.e) && w.e > 0), "each row has a title, an author, a slug and a count");

console.log("\nB. The opening sentence, whole");
const CASES = [
  ["“Come here. Now,” he said. And then he left.", "“Come here. Now,” he said."],
  ["“Mr. Holmes, I presume?” said he. “Yes.”", "“Mr. Holmes, I presume?” said he."],
  ["He went to St. Paul’s. It was late.", "He went to St. Paul’s."],
  ["“Well…and then?” “Nothing.” He laughed.", "“Well…and then?”"],
  ["“I wonder—” she began. Then she stopped.", "“I wonder—” she began."],
  ["—Come along, he said. I will not wait.", "—Come along, he said."],
  ["One speech that never ends", "One speech that never ends"],
  ["“It is true, J. B. Smith said so. Go.”", "“It is true, J. B. Smith said so. Go.”"],
];
const caseBad = CASES.filter(([a, b]) => openingSentence(a) !== b);
chk(caseBad.length === 0, "the cases: a speech kept whole, a title and an initial passed over, a speech that runs on", caseBad.map(([a]) => `${a} -> ${openingSentence(a)}`).join(" | "));
const readWork = (k, slug) => { try { return JSON.parse(read(`src/data/${k === "story" ? "stories" : "books"}/${slug}.json`)); } catch { return null; } };
const sample = withEx.filter((_, i) => i % 7 === 0);
const bad = { prefix: [], word: [], end: [], empty: [] };
let seen = 0, whole = 0;
for (const w of sample) {
  const book = readWork(w.k, w.s);
  if (!book) continue;
  for (const e of dialogueExchanges(w)) {
    const c = book.chapters[e.c];
    const para = c && c.paragraphs[e.p] ? String(c.paragraphs[e.p].text || "") : "";
    if (!para) continue;
    seen++;
    const o = openingSentence(para);
    const id = `${w.s}.${e.c}.${e.p}`;
    if (!o.trim()) bad.empty.push(id);
    if (!para.startsWith(o)) bad.prefix.push(id);
    else if (o.length < para.length && !/^\s/.test(para.slice(o.length))) bad.word.push(id);
    if (o.length === para.length) whole++;
    else if (!/[.!?…][”’)\]]*$/.test(o) || /(?:^|\s)(Mr|Mrs|Dr|St)\.$/.test(o)) bad.end.push(id);
  }
}
chk(seen > 5000 && bad.empty.length === 0 && bad.prefix.length === 0, "it is the start of the paragraph, as the edition prints it, never empty", `${seen} exchanges in ${sample.length} works; ${bad.prefix.slice(0, 3).join(", ")}`);
chk(bad.word.length === 0, "it ends between words, never inside one", bad.word.slice(0, 3).join(", "));
chk(bad.end.length === 0, "it ends where a sentence ends (never at Mr., Dr. or St.), or is the whole paragraph", bad.end.slice(0, 3).join(", "));
chk(whole < seen, "most are a sentence of a longer paragraph", `${seen - whole} of ${seen}`);
const pageJs = read("src/assets/js/pages/dialogue-page.js");
const css = read("src/assets/css/partials/pages/quotes.css");
const dlgCss = css.slice(css.indexOf("/* The dialogue page"));
const tpl = read("src/dialogue.njk");
chk(!/…|\.\.\.|\\u2026/.test(pageJs.replace(/\/\*[\s\S]*?\*\//g, "").replaceAll('"Loading…"', "")) && !/text-overflow|line-clamp|white-space:\s*nowrap/.test(dlgCss) && dlgCss.length > 100,
  "the page adds no ellipsis but in Loading, and its styles cut no text (text-overflow, line clamp, nowrap)");

console.log("\nB2. A piece of a long paragraph (release 266)");
/* A paragraph too long for one test is typed in pieces ("c.p.1B:k"):
   the page shows the piece's own opening sentence and length, and Type
   opens it by its id, "slug.c.p:k" after the first. */
const pieceWorks = withEx.filter((w) => dialogueTokens(w).some((t) => t.k));
const pbad = [];
let pieces = 0;
for (const w of pieceWorks.slice(0, 60)) {
  const book = readWork(w.k, w.s);
  if (!book) continue;
  for (const e of dialogueExchanges(w)) {
    for (const t of e.parts) {
      if (t.k == null) continue;
      pieces++;
      const para = String(book.chapters[t.c].paragraphs[t.p].text || "");
      const all = dialoguePieces(para);
      const piece = all[t.k];
      const id = dialogueIdOf(w.s, t);
      const o = piece ? openingSentence(piece) : "";
      if (!piece || all.join(" ") !== para || !piece.startsWith(o) || !o.trim()) pbad.push(`${id} piece`);
      if (t.k ? id !== `${w.s}.${t.c}.${t.p}:${t.k}` : id !== `${w.s}.${t.c}.${t.p}`) pbad.push(`${id} id`);
      if (e.parts.indexOf(t) === 0 && t.k) pbad.push(`${id} opens an exchange`);
    }
    /* Its pieces are one paragraph in the row's count. */
  }
}
chk(pieces > 0 && pbad.length === 0, "each piece is its paragraph's own words, cut at a sentence, its opening sentence a prefix of it, and its id carries :k after the first", `${pieces} pieces in ${Math.min(60, pieceWorks.length)} works; ${pbad.slice(0, 3).join(", ")}`);
chk(/new Set\(e\.parts\.flatMap\(\(t\) => Array\.from\(\{ length: t\.n \}/.test(pageJs) && /const xOf = \(t\) => `\$\{t\.c\}\.\$\{t\.p\}\$\{t\.k \? `:\$\{t\.k\}` : ""\}`;/.test(pageJs),
  "the page counts a paragraph's pieces as one paragraph, and names a piece in the address as c.p:k");
chk(/\(\\d\+\(\?::\\d\+\)\?\)\$\/\.exec\(params\.get\("did"\)/.test(read("src/assets/js/pages/practice-boot.js")) && /\(\\d\+\(\?::\\d\+\)\?\)\$\/\.exec\(q\.get\("did"\)/.test(pageSource("src/_includes/partials/practice/typing-shell.njk")),
  "Back to dialogue from a piece returns to that piece (&x=c.p:k), in practice-boot.js and the early script");

console.log("\nC. The places that lead to it");
const nav = await imp("src/_data/navigation.js");
const items = nav.sections.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => ({ ...i, sec: s.id, grp: g.label }))));
const dl = items.filter((i) => i.label === "Dialogue");
chk(dl.length === 2 && dl.every((i) => i.href === "/dialogue/") && dl.some((i) => i.sec === "practice" && i.grp === "Type a test") && dl.some((i) => i.sec === "library" && i.grp === "Letters, myths, and dialogue" && !i.panel),
  "Practice's Type a test and the Library's Letters, myths, and dialogue (Long texts holds six since release 264) hold Dialogue, which opens /dialogue/ (the Library's on its page, not its panel)", dl.map((i) => `${i.sec}/${i.grp} ${i.href}`).join(", "));
chk(!items.some((i) => i.href.startsWith("/practice/?mode=dialogue")), "no menu link opens the mode itself: it stays on the mode bar");
chk(nav.searchIndex.filter((i) => i.url === "/dialogue/").length === 1, "the search finds the page once");
chk(nav.directory.some((g) => g.items.some((i) => i.href === "/dialogue/")), "the footer's Practice links the page");
chk(sectionOf("/dialogue/", "") === "library", "nav-current puts the page in the Library");
const cfg = read("eleventy.config.js");
chk(/\(library\|[^)]*\bdialogue\b[^)]*\)\\\/\$\/, "corpus"\]/.test(cfg) && /addGlobalData\("dialogueWorks"/.test(cfg) && /DIALOGUE_WORKS\.set\(dialogueWorkList\(works\)\)/.test(cfg),
  "the page takes the library lists' stylesheet, and its list comes from the finder's own works");
const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
const boot = read("src/assets/js/pages/practice-boot.js");
chk(/from === "dialogue"\) \{ var dm = [^\n]*?L = "dialogue"; H = "\/dialogue\/" \+ \(dm \? "#w=" \+ dm\[1\] \+ "&x=" \+ dm\[2\] \+ "\." \+ dm\[3\]/.test(shell)
  && /from === "dialogue"\) \{ const dm = [^\n]*?place = "dialogue"; href = "\/dialogue\/" \+ \(dm \? `#w=\$\{dm\[1\]\}&x=\$\{dm\[2\]\}\.\$\{dm\[3\]\}`/.test(boot),
  "Back to dialogue returns to the exchange typed, in practice-boot.js and the early script alike");
const fetched = [...pageJs.matchAll(/["'`](\/data\/[^"'`$]*)/g)].map((m) => m[1]);
const engine = read("src/assets/js/engine/dialogue.js");
chk(fetched.length === 0 && /\/data\/books\/\$\{encodeURIComponent\(slug\)\}\/index\.json/.test(engine) && !/fetch\(/.test(pageJs),
  "the page reads only the engine's files (/data/dialogue/, /data/books/), and fetches nothing of its own");
chk(/Type<|"Type"/.test(pageJs) && /mode=dialogue&did=\$\{encodeURIComponent\(id\)\}&from=dialogue/.test(pageJs), "Type opens the exchange as Dialogue mode does, by its id");
chk(new RegExp(`const PAGE = ${PAGE};`).test(pageJs), `a work's exchanges are drawn ${PAGE} at a time`);

console.log("\nD. The built page");
const HTML = path.resolve("_site/dialogue/index.html");
if (fs.existsSync(HTML)) {
  const html = fs.readFileSync(HTML, "utf8");
  /* The build minifies the page: attributes may lose their quotes,
     classes come sorted and closing tags are left out, so each row's attributes are read one by one. */
  const attr = (tag, name) => { const m = new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s>]+))`).exec(tag); return m ? (m[1] ?? m[2]) : null; };
  const rows = [...html.matchAll(/(<li\b[^>]*\bclass="?[^">]*\blib-item\b[^>]*>)[\s\S]*?<p class="?lib-item__line"?>([^<]*)/g)]
    .map((m) => ({ s: attr(m[1], "data-id"), k: attr(m[1], "data-f-kind"), e: Number(attr(m[1], "data-s-count")), line: m[2] }))
    .filter((r) => r.s && (r.k === "book" || r.k === "story"));
  const by = new Map(list.list.map((w) => [w.s, w]));
  const fmt = (n) => n.toLocaleString("en-US");
  const off = rows.filter((r) => !by.has(r.s) || by.get(r.s).e !== r.e || !r.line.endsWith(` · ${fmt(r.e)} ${r.e === 1 ? "conversation" : "conversations"}`));
  chk(rows.length === list.list.length && off.length === 0, "a row for every work, with its count", `${rows.length} rows; ${off.slice(0, 2).map((r) => r.s).join(", ")}`);
  chk(/data-dlg-kind="?book"?[\s\S]*Books[\s\S]*data-dlg-kind="?story"?[\s\S]*Short stories/.test(html), "a fold for the books, then one for the stories");
  chk(!/dlg-row__words|“[^”]{40,}”/.test(html.slice(html.indexOf('id="dlg-all"'), html.indexOf('id="dlg-work"'))), "no exchange's words are in the HTML: they are read when a work opens");
  chk(fs.statSync(HTML).size < 900 * 1024, "the page is under 900 KB", `${Math.round(fs.statSync(HTML).size / 1024)} KB`);
  const files = fs.readdirSync(OUT);
  chk(files.length === DIALOGUE_SHARDS + 1, `no new data file: the ${DIALOGUE_SHARDS} files and the index only`, files.length);
} else console.log("    (no _site/dialogue/index.html: D needs a build)");

if (process.env.BASE_URL) await browserHalf(process.env.BASE_URL.replace(/\/$/, ""));
else console.log("\n(BASE_URL not set: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

async function browserHalf(B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const DESK = { viewport: { width: 1440, height: 900 } };
  const PHONE = {
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  };
  const fmt = (n) => n.toLocaleString("en-US");
  for (const [vpName, vp] of [["computer", DESK], ["phone", PHONE]]) {
    console.log(`\nE to H. On a ${vpName}`);
    const ctx = await browser.newContext(vp);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.goto(B + "/dialogue/", { waitUntil: "load" });
    await p.waitForFunction(() => document.querySelector('[data-lc="dialogue"]')?.hasAttribute("data-lc-ready"), null, { timeout: 15000 });

    // E. The list.
    const e = await p.evaluate(() => ({
      rows: document.querySelectorAll("#dlg-all .lc-row").length,
      count: document.getElementById("dialogue-count").textContent.trim(),
      folds: [...document.querySelectorAll("#dlg-all details[data-lc-group]")].map((d) => `${d.querySelector(".lc-group__title").textContent.trim()} ${d.querySelector(".lc-fold__count").textContent.trim()}`),
    }));
    chk(e.rows === list.list.length && e.count === `${fmt(e.rows)} works`, `E. ${vpName}: the count is the rows'`, `${e.rows} rows, "${e.count}"`);
    chk(e.folds.length === 2 && e.folds[0] === `Books ${fmt(list.books.length)} works` && e.folds[1] === `Short stories ${fmt(list.stories.length)} works`, `E. ${vpName}: a fold for the books and one for the stories, each with its count`, e.folds.join(" | "));
    const who = list.list.find((w) => /Doyle$/.test(w.a)) || list.list[0];
    const surname = who.a.split(" ").pop();
    await p.fill("#dialogue-search", surname);
    await p.waitForTimeout(400);
    const found = await p.evaluate((sn) => [...document.querySelectorAll("#dlg-all .lc-row")].filter((r) => !r.hidden && r.offsetParent).map((r) => r.querySelector(".lib-item__line").textContent.includes(sn) || r.querySelector(".lib-item__title").textContent.includes(sn)), surname);
    chk(found.length >= list.list.filter((w) => w.a.includes(surname)).length && found.every(Boolean), `E. ${vpName}: a search by author finds that author's works, and only what matches`, `${surname}: ${found.length}`);
    await p.fill("#dialogue-search", "");
    await p.waitForTimeout(300);

    // F. A work opens in the page: the one with the most exchanges, so
    // Show more is there to press.
    const big = list.list.reduce((a, w) => (w.e > a.e ? w : a), list.list[0]);
    await p.evaluate((slug) => { location.hash = `w=${slug}`; }, big.s);
    await p.waitForFunction(() => document.querySelectorAll("#dlg-list .dlg-row").length > 0 && !document.getElementById("dlg-work").hidden, null, { timeout: 30000 });
    const f = await p.evaluate(() => {
      const rows = [...document.querySelectorAll("#dlg-list .dlg-row")];
      const cut = rows.filter((r) => { const w = r.querySelector(".dlg-row__words"); const cs = getComputedStyle(w); return w.scrollWidth > w.clientWidth + 1 || w.scrollHeight > w.clientHeight + 1 || cs.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none" && cs.webkitLineClamp !== ""; }).length;
      return {
        listHidden: document.getElementById("dlg-all").hidden,
        title: document.getElementById("dlg-work-title").textContent,
        line: document.getElementById("dlg-work-line").textContent,
        n: rows.length,
        chapters: [...document.querySelectorAll("#dlg-list .dlg-chapter__title")].map((h) => h.textContent),
        words: rows.map((r) => r.querySelector(".dlg-row__words").textContent),
        lines: rows.map((r) => (r.querySelector(".dlg-row__line") || {}).textContent || ""),
        types: rows.map((r) => r.querySelector(".lib-item__type").getAttribute("href")),
        xs: rows.map((r) => r.dataset.x),
        cut,
        more: document.getElementById("dlg-after").hidden ? "" : document.getElementById("dlg-next").textContent,
      };
    });
    chk(f.listHidden && f.title === big.t && f.line.startsWith(`${big.a} · ${fmt(big.e)} conversations · Read the`), `F. ${vpName}: the work opens in the page with its title, author and count`, `${f.title} / ${f.line}`);
    chk(f.n === Math.min(PAGE, big.e) && f.chapters.length >= 1 && f.chapters.every((t) => t.trim()), `F. ${vpName}: its first ${PAGE} exchanges, under their chapters' titles`, `${f.n} rows, ${f.chapters.length} chapters`);
    const at = (x) => x.split(/[.:]/).map(Number).concat([0]).slice(0, 3);
    const ordered = f.xs.every((x, i) => { if (!i) return true; const [a, b, k0] = at(f.xs[i - 1]); const [c, d, k1] = at(x); return c > a || (c === a && (d > b || (d === b && k1 > k0))); });
    chk(ordered, `F. ${vpName}: in the work's order`);
    chk(f.words.every((w) => w.length > 0 && !/…$/.test(w)) && f.cut === 0, `F. ${vpName}: each shows its opening sentence, nothing cut off on screen`, `${f.cut} cut; ${f.words[0]}`);
    chk(f.lines.every((l) => /^\d[\d,]* characters · \d[\d,]* paragraphs?( · in \d+ parts)?$/.test(l)), `F. ${vpName}: and its length`, f.lines[0]);
    chk(f.types.every((h, i) => h === `/practice/?mode=dialogue&did=${encodeURIComponent(`${big.s}.${f.xs[i]}`)}&from=dialogue`), `F. ${vpName}: and Type, by the exchange's id`, f.types[0]);
    if (big.e > PAGE) {
      chk(f.more === `Show ${fmt(Math.min(PAGE, big.e - PAGE))} more`, `F. ${vpName}: Show more says how many it adds`, f.more);
      await p.click("#dlg-next");
      await p.waitForFunction((n) => document.querySelectorAll("#dlg-list .dlg-row").length > n, f.n, { timeout: 30000 }).catch(() => {});
      const n2 = await p.evaluate(() => document.querySelectorAll("#dlg-list .dlg-row").length);
      chk(n2 === Math.min(2 * PAGE, big.e), `F. ${vpName}: Show more adds the next ones`, n2);
    }

    /* A piece of a long paragraph, by its address (release 266). */
    const inPieces = (st) => dialogueExchanges(st).find((e) => e.parts[0].k === 0 && e.parts.some((t) => t.k));
    const pw = list.list.find((w) => { const st = stored.find((x) => x.s === w.s); return st && inPieces(st); });
    if (pw) {
      const st = stored.find((x) => x.s === pw.s);
      const ex = inPieces(st);
      const second = ex && ex.parts.find((t) => t.k);
      const x = ex ? `${ex.c}.${ex.p}` : "";
      await p.evaluate(([slug, xx]) => { location.hash = `w=${slug}&x=${xx}`; }, [pw.s, x]);
      await p.waitForFunction((id) => !!document.getElementById(id), `x-${x.replace(/[.:]/g, "-")}`, { timeout: 30000 }).catch(() => {});
      const pr = await p.evaluate((id) => { const r = document.getElementById(id); return r ? { type: r.querySelector(".lib-item__type").getAttribute("href"), line: (r.querySelector(".dlg-row__line") || {}).textContent || "", words: r.querySelector(".dlg-row__words").textContent } : null; }, `x-${x.replace(/[.:]/g, "-")}`);
      chk(!!pr && pr.type === `/practice/?mode=dialogue&did=${encodeURIComponent(`${pw.s}.${x}`)}&from=dialogue` && / in \d+ parts$/.test(pr.line) && pr.words.length > 0 && second && dialogueIdOf(pw.s, second).endsWith(`:${second.k}`),
        `F. ${vpName}: a long paragraph in pieces is one conversation, typed in parts, its Type by its first piece's id`, JSON.stringify(pr));
    } else chk(true, `F. ${vpName}: (no work has a piece)`);

    // G. Type, and back.
    const pick = 1 % f.n;
    const href = f.types[pick];
    const opening = f.words[pick];
    await p.goto(B + href, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
    const g = await p.evaluate(() => {
      const t = window.__tt.target;
      const back = document.getElementById("tt-back-link");
      return { mode: window.__tt.mode, text: Array.isArray(t) ? t.join(" ") : String(t), back: back && !back.hidden ? back.getAttribute("href") : "", label: back ? back.textContent.trim() : "" };
    });
    chk(g.mode === "dialogue" && g.text.startsWith(opening), `G. ${vpName}: Type opens that exchange in the typing test`, `${g.mode}: ${g.text.slice(0, 60)}`);
    chk(g.back === `/dialogue/#w=${big.s}&x=${f.xs[pick]}` && g.label === "Back to dialogue", `G. ${vpName}: Back to dialogue returns to it`, `${g.label} ${g.back}`);
    await p.goto(B + g.back, { waitUntil: "load" });
    await p.waitForFunction((id) => !!document.getElementById(id), `x-${f.xs[pick].replace(/[.:]/g, "-")}`, { timeout: 30000 }).catch(() => {});
    const back = await p.evaluate((id) => {
      const r = document.getElementById(id);
      const a = document.activeElement;
      return { there: !!r, focus: !!(r && a && r.contains(a)), listShown: !document.getElementById("dlg-all").hidden };
    }, `x-${f.xs[pick].replace(/[.:]/g, "-")}`);
    chk(back.there && back.focus && !back.listShown, `G. ${vpName}: the page opens at that exchange, with the focus on it`, JSON.stringify(back));

    // H. Chapters, and All works.
    const ch = await p.evaluate(() => {
      const d = document.getElementById("dlg-chapters");
      const links = [...document.querySelectorAll("#dlg-chapter-list a")];
      return { shown: !d.hidden, n: links.length, last: links.length ? links[links.length - 1].getAttribute("href") : "", name: links.length ? links[links.length - 1].textContent : "" };
    });
    if (ch.shown && ch.n > 1) {
      await p.evaluate(() => { document.getElementById("dlg-chapters").open = true; });
      await p.click(`#dlg-chapter-list a[href="${ch.last}"]`);
      await p.waitForFunction((c) => !!document.querySelector(`#dlg-list .dlg-chapter[data-c="${c}"]`), ch.last.split("ch=")[1], { timeout: 30000 }).catch(() => {});
      const h = await p.evaluate((c) => { const box = document.querySelector(`#dlg-list .dlg-chapter[data-c="${c}"]`); return { title: box ? box.querySelector("h3").textContent : "", top: box ? Math.round(box.getBoundingClientRect().top) : -1, before: !document.getElementById("dlg-before").hidden }; }, ch.last.split("ch=")[1]);
      chk(h.title === ch.name && h.top >= 0 && h.top < 400, `H. ${vpName}: Chapters goes to a chapter's first exchange`, JSON.stringify(h));
    } else chk(true, `H. ${vpName}: (a work of one chapter: no Chapters)`);
    await p.click("#dlg-back");
    await p.waitForFunction(() => !document.getElementById("dlg-all").hidden, null, { timeout: 10000 }).catch(() => {});
    const out = await p.evaluate(() => ({ list: !document.getElementById("dlg-all").hidden, work: !document.getElementById("dlg-work").hidden, hash: location.hash }));
    chk(out.list && !out.work && !/w=/.test(out.hash), `H. ${vpName}: All works goes back to the list`, JSON.stringify(out));
    if (vpName === "phone") {
      await p.setViewportSize({ width: 320, height: 700 });
      await p.evaluate((slug) => { location.hash = `w=${slug}`; }, big.s);
      await p.waitForFunction(() => document.querySelectorAll("#dlg-list .dlg-row").length > 0, null, { timeout: 30000 }).catch(() => {});
      const side = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      chk(side <= 0, "H. phone: no sideways scroll at 320 px", side);
    }
    chk(errs.length === 0, `${vpName}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  await browser.close();
}
