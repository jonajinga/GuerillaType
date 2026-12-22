#!/usr/bin/env node
/* check-letters-myths: Correspondence and Myths (release 262;
   plans/modes.md, items 3 and 6; scripts/import-correspondence.mjs,
   scripts/import-myths.mjs, src/assets/js/puzzles/pd-texts.js,
   pages/puzzle-run.js, src/correspondence.njk, src/myths.njk).

   Node:
     A. Every letter and every myth has its source and its credit: an
        edition with its title, printing, rights and address, and the
        place in it the text was cut from; a letter its writer, the
        person it was written to and its date.
     B. Each text is inside its bounds (a letter 30 to 1,000 words, a
        myth 100 to 600), none is empty, each word count is the text's
        own, every character is one a key types, and no editor's
        bracket or elision is left in a letter.
     C. The files: every record in the file textShard names, meta.json
        listing every id once, the link-preview cards' copy of the rule
        the same, the search's lists naming every id; and the import is
        what is committed (when its cache is here; it is not fetched).
     D. Counts are computed: More modes, the mode bar, the lists, the
        guide and the search read the files; nothing holds a number by
        hand.
   Browser (BASE_URL):
     E. /modes/ and the mode bar open each mode; the guide has a section
        for each.
     F. A letter by its id: its title, its writer and date and edition
        over and under it, typed to its end; the card credits the
        edition with its link; the run is kept as its own mode; Back to
        Correspondence; the list's row has the check.
     G. A myth likewise.
     H. The lists at 1440 and 390 px: every text a row that types it,
        its line, the filters (Writer, Tradition), the i box crediting
        each edition with the count from the data, nothing wider than
        the screen; the Library's page links both.

   Usage: node scripts/check-letters-myths.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-letters-myths.mjs */

import fs from "node:fs";
import path from "node:path";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";
import { PD_TEXTS, textShard } from "../src/assets/js/puzzles/pd-texts.js";
import { KINDS, pdRound } from "../src/assets/js/puzzles/kinds.js";
import { typedOk } from "./lib/typeset.mjs";
import { wordCount } from "./lib/pd-text.mjs";
import { shardsCurrent } from "./lib/pd-shards.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";
import { PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

function load(kind) {
  const dir = path.join("src/data", PD_TEXTS[kind].dir);
  const meta = read(path.join(dir, "meta.json"));
  const files = fs.readdirSync(dir).filter((f) => /^\d+\.json$/.test(f)).sort();
  const recs = {};
  const where = {};
  for (const f of files) for (const [id, r] of Object.entries(read(path.join(dir, f)))) { recs[id] = r; where[id] = Number(f.split(".")[0]); }
  return { dir, meta, files, recs, where, items: meta.ids.map((id) => ({ id, ...recs[id] })) };
}
const L = load("correspondence");
const M = load("myth");
const GUT = /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/;

console.log("\n## A. Every text has its source and its credit");
{
  const src = new Map(L.meta.sources.map((s) => [s.id, s]));
  chk(L.meta.sources.length > 0 && L.meta.sources.every((s) => s.title && s.printed && /\b1[5-9]\d\d\b/.test(s.printed) && Number(s.printed.match(/\b1[5-9]\d\d\b/g).pop()) < PD_BEFORE && GUT.test(s.url) && s.host === "Project Gutenberg" && /public domain in the United States/.test(s.rights)),
    `each of the ${L.meta.sources.length} editions of the letters names its title, its printing before ${PD_BEFORE}, its rights and its address`, JSON.stringify(L.meta.sources.filter((s) => !(s.title && GUT.test(s.url))).map((s) => s.id)));
  const noCredit = L.items.filter((x) => !(src.has(x.source) && x.writer && x.recipient && x.title === `${x.writer} to ${x.recipient}` && /^\d{4}(-\d\d){0,2}$/.test(x.date) && x.dateText && x.year === Number(x.date.slice(0, 4)) && x.year < PD_BEFORE && /^Project Gutenberg ebook \d+, line \d+$/.test(x.ref) && x.ref.includes(String(src.get(x.source).ebook))));
  chk(L.items.length > 0 && noCredit.length === 0, `each of the ${L.items.length} letters names its writer, the person it was written to, its date and its edition, and the line it was cut from`, noCredit.slice(0, 5).map((x) => x.id).join(", "));
  const s = M.meta.source || {};
  chk(s.title === "Bulfinch’s Mythology" && s.by === "Thomas Bulfinch" && GUT.test(s.url) && s.ebook === 4928 && /public domain in the United States/.test(s.rights), "the myths credit Bulfinch, his work, its rights and its address", JSON.stringify(s).slice(0, 200));
  const trad = new Set(M.meta.traditions.map((t) => t.id));
  const noRef = M.items.filter((x) => !(x.title && x.story && trad.has(x.tradition) && /^The Age of (Fable|Chivalry)/.test(x.chapter) && /^Project Gutenberg ebook 4928, line \d+$/.test(x.ref) && x.story === x.title && x.part == null && x.parts == null && !/, part \d+ of \d+$/.test(x.title)));
  chk(M.items.length > 0 && noRef.length === 0, `each of the ${M.items.length} myths names its telling, its tradition, its chapter in Bulfinch and the line it was cut from, and is one whole myth, never a part (release 392)`, noRef.slice(0, 5).map((x) => x.id).join(", "));
  chk(new Set(M.items.map((x) => x.story)).size === M.items.length, "one myth, one entry: no telling is listed twice");
  chk(["greek", "norse", "arthurian"].every((t) => M.items.some((x) => x.tradition === t)) && trad.size === 3, "Greek and Roman, Norse and Arthurian, each with its myths");
}

console.log("\n## B. Inside their bounds, none empty");
/* A myth is whole however long (release 392): it has a least, and no most. */
for (const [name, D, min, max] of [["letter", L, 30, 1000], ["myth", M, 100, Infinity]]) {
  const most = max === Infinity ? "" : ` to ${max}`;
  chk(D.meta.minWords === min && D.meta.maxWords === (max === Infinity ? undefined : max), `the ${name}s' bounds are ${min}${most} words${most ? "" : " and up"}, as the import keeps them`);
  const empty = D.items.filter((x) => !Array.isArray(x.paras) || !x.paras.length || x.paras.some((p) => typeof p !== "string" || !p.trim()));
  chk(empty.length === 0, `no ${name} is empty, nor any of its paragraphs`, empty.slice(0, 5).map((x) => x.id).join(", "));
  const out = D.items.filter((x) => !Array.isArray(x.paras) || x.words !== wordCount(x.paras) || x.words < min || x.words > max);
  chk(out.length === 0, `every ${name} is ${min}${most} words${most ? "" : " or more"}, and its count is its text's own`, out.slice(0, 5).map((x) => `${x.id} ${x.words}`).join(", "));
  const keys = D.items.filter((x) => !(x.paras || []).every(typedOk));
  chk(keys.length === 0, `every character of every ${name} is one a key types`, keys.slice(0, 5).map((x) => x.id).join(", "));
  /* An elision ("...") at a paragraph's end marks a letter its editor
     printed only in part; a myth's are Bulfinch's own, in the verse he
     quotes. */
  const marks = D.items.filter((x) => (x.paras || []).some((p) => /[[\]_]|Footnote|\s{2}/.test(p) || (name === "letter" && /(^|\s)\.\.\.$/.test(p.trim()))));
  chk(marks.length === 0, `no ${name} keeps an editor's bracket, a footnote or a transcriber's underscore${name === "letter" ? ", nor ends a paragraph in an elision" : ""}`, marks.slice(0, 5).map((x) => x.id).join(", "));
  chk(new Set(D.meta.ids).size === D.meta.ids.length && D.meta.ids.length === Object.keys(D.recs).length, `each ${name} is listed once, and every file's record is listed`);
}

console.log("\n## C. The files");
{
  for (const [kind, D] of [["correspondence", L], ["myth", M]]) {
    const wrong = D.meta.ids.filter((id) => D.where[id] !== textShard(kind, id));
    chk(wrong.length === 0 && D.files.length === PD_TEXTS[kind].shards, `${kind}: every record is in the file the pages ask for (${D.files.length} ${D.files.length === 1 ? "file" : "files"})`, wrong.slice(0, 5).join(", "));
  }
  const { PD_FILES, pdShard } = await import("../lib/og/resolve.js");
  chk(PD_FILES.correspondence[1] === PD_TEXTS.correspondence.shards && PD_FILES.myth[1] === PD_TEXTS.myth.shards && PD_FILES.myth[0] === PD_TEXTS.myth.dir && L.meta.ids.every((id) => pdShard("correspondence", id) === textShard("correspondence", id)) && M.meta.ids.every((id) => pdShard("myth", id) === textShard("myth", id)),
    "the link-preview cards find a text in the same file");
  const { KIND_CARDS } = await import("./lib/og-cards.mjs");
  const { resolveSrcNode } = await import("./lib/og-node.mjs");
  const cards = ["og/correspondence.png", "og/myths.png"].map((o) => KIND_CARDS.find((c) => c.out === o));
  const got = await Promise.all(cards.map((c) => (c ? resolveSrcNode(c.src) : null)));
  chk(cards.every(Boolean) && got[0] && got[0].kind === "correspondence" && got[0].author && got[0].year && got[1] && got[1].kind === "myth" && got[1].author === "Thomas Bulfinch",
    "one link-preview card for each kind, each drawn from a text with its writer", JSON.stringify(got.map((g) => g && [g.kind, g.title, g.author])));
  const imports = [["correspondence", "./import-correspondence.mjs", ".cache/correspondence-src", "letters"], ["myth", "./import-myths.mjs", ".cache/myths-src", "myths"]];
  for (const [kind, file, cache, key] of imports) {
    if (!fs.existsSync(cache)) { console.log(`    (${kind}: the import's cache, ${cache}, is not here, so the import is not run again; node ${file.replace("./", "scripts/")} fetches it)`); continue; }
    const mod = await import(file);
    const built = await mod.build();
    const { [key]: recs, ...meta } = built.data;
    chk(shardsCurrent(kind, mod.OUT, meta, recs), `${kind}: the committed files are what the import writes`);
  }
  const reads = fs.readFileSync("src/assets/js/pages/puzzle-run.js", "utf8");
  chk(/correspondence: \(\{ pinned, last \}\) => pdText\("correspondence"/.test(reads) && /myth: \(\{ pinned, last \}\) => pdText\("myth"/.test(reads) && KINDS.correspondence.pd && KINDS.myth.pd && KINDS.correspondence.name === "Correspondence",
    "the practice page reads each mode's files (pages/puzzle-run.js), and the letters' mode is named Correspondence");
  const r = pdRound("correspondence", L.items[0].id, L.items[0], L.meta.sources.find((s) => s.id === L.items[0].source));
  chk(r && r.meta.title === `To ${L.items[0].recipient}` && r.meta.author === L.items[0].writer && r.meta.year === L.items[0].dateText && r.source.url && r.reveal[0].includes(L.items[0].dateText),
    "a letter's round names the person it was written to over it, its writer and date under it, and its edition on the card", JSON.stringify(r && r.meta));
}

console.log("\n## C2. A myth's old parts (release 392)");
{
  /* Until release 392 a long myth was cut into parts. Each old part is
     listed in src/data/myth-moved.json with where it lies in the whole
     myth; the parts of one myth tile it exactly, so no word was lost. */
  const { moved } = read("src/data/myth-moved.json");
  const { shape, moveParts, holdsParts, WHOLE_ON } = await import("../src/assets/js/engine/myth-moved.js");
  const { itemDoc, locate } = await import("../src/assets/js/reader/doc.js");
  const maps = shape(moved);
  const typedLen = (paras) => paras.reduce((t, x, i) => t + x.length + (i ? 1 : 0), 0);
  const ids = new Set(M.meta.ids);
  const wholes = Object.keys(maps.wholes);
  const badWhole = wholes.filter((w) => !ids.has(w));
  chk(Object.keys(moved).length > 0 && badWhole.length === 0, `each of the ${Object.keys(moved).length} old parts names one of the ${wholes.length} whole myths it came from`, badWhole.slice(0, 4).join(" "));
  const untiled = wholes.filter((w) => {
    let at = 0;
    for (const id of maps.wholes[w].parts) { if (moved[id][1] !== at) return true; at += moved[id][2] + 1; }
    return at - 1 !== typedLen(M.recs[w].paras) || maps.wholes[w].parts.length < 2;
  });
  chk(untiled.length === 0, "the parts of each myth tile the whole myth exactly, end to end", untiled.slice(0, 4).join(" "));
  const badPara = Object.entries(moved).filter(([, e]) => locate(itemDoc("myth", { id: e[0], title: "" }, M.recs[e[0]].paras).paras, e[1]).para !== e[3]);
  chk(badPara.length === 0, "each part's paragraph is where it begins in the reader", badPara.slice(0, 4).map(([id]) => id).join(" "));
  const kept = Object.keys(moved).filter((id) => ids.has(id));
  chk(kept.every((id) => moved[id][0] === id && moved[id][1] === 0 && M.recs[id].changed === WHOLE_ON) && M.items.filter((x) => x.changed).every((x) => kept.includes(x.id)),
    `no old part's id names another myth: the ${kept.length} whole myths that kept their first part's id carry changed, ${WHOLE_ON}`, kept.join(" "));

  /* What a profile kept against a part moves to the whole myth. */
  const pp = maps.wholes["prometheus-and-pandora"].parts;
  const e2 = moved[pp[1]], e3 = moved[pp[2]];
  const W = maps.wholes["prometheus-and-pandora"].len;
  const T = "2026-12-01T10:00:00.000Z", T2 = "2026-12-02T10:00:00.000Z", NOW = "2026-12-10T12:00:00.000Z";
  let q = { resume: { [`myth:${pp[2]}`]: { at: T, offset: 40, len: e3[2] } } };
  moveParts(q, maps, NOW);
  chk(q.resume["myth:prometheus-and-pandora"] && q.resume["myth:prometheus-and-pandora"].offset === e3[1] + 40 && q.resume["myth:prometheus-and-pandora"].len === W && q.resume[`myth:${pp[2]}`].offset === 0 && !holdsParts(q, maps),
    "a place saved in a part is the same place in the whole myth, and the part's is cleared", JSON.stringify(q.resume));
  q = { corpusProgress: { myth: Object.fromEntries(pp.map((id, i) => [id, { wpm: 40 + i * 2, acc: 96, at: i === 2 ? T2 : T }])) } };
  moveParts(q, maps, NOW);
  const mk = q.corpusProgress.myth["prometheus-and-pandora"];
  chk(mk && mk.at === T2 && mk.acc === 96 && Math.abs(mk.wpm - (40 + (pp.length - 1))) < 0.01 && Object.keys(q.corpusProgress.myth).length === 1 && q.resets[`corpus:myth:${pp[0]}`] === NOW,
    "every part typed marks the whole myth typed, at the parts' mean speed and the newest date; each part's mark goes with a reset note", JSON.stringify(mk));
  q = { corpusProgress: { myth: { [pp[0]]: { wpm: 50, acc: 97, at: T }, [pp[1]]: { wpm: 52, acc: 97, at: T2 } } } };
  moveParts(q, maps, NOW);
  chk(!q.corpusProgress.myth["prometheus-and-pandora"] && q.resume["myth:prometheus-and-pandora"].offset === e2[1] + e2[2] + 1 && q.resume["myth:prometheus-and-pandora"].at === T2,
    "some parts typed: the whole is not marked typed, and its place is after the part typed last", JSON.stringify(q.resume));
  q = { reading: { [`myth:${pp[1]}`]: { at: T2, para: 1 }, [`myth:${pp[0]}`]: { at: T, para: 0, done: T } } };
  moveParts(q, maps, NOW);
  chk(q.reading["myth:prometheus-and-pandora"].para === e2[3] + 1 && !q.reading["myth:prometheus-and-pandora"].done && !q.reading[`myth:${pp[1]}`],
    "the reader's place in a part is the same paragraph in the whole myth, and a part read is not the whole read", JSON.stringify(q.reading));
  q = { reading: Object.fromEntries(pp.map((id) => [`myth:${id}`, { at: T, para: 0, done: T }])) };
  moveParts(q, maps, NOW);
  chk(q.reading["myth:prometheus-and-pandora"].done === T, "every part read marks the whole myth read");
  /* A whole myth that kept its first part's id: its own place and mark stand. */
  const k = kept[0];
  const KL = maps.wholes[k].len;
  q = { resume: { [`myth:${k}`]: { at: T, offset: 9, len: KL } }, corpusProgress: { myth: { [k]: { wpm: 60, acc: 99, at: T, v: WHOLE_ON } } } };
  const before = JSON.stringify(q);
  chk(!holdsParts(q, maps) && moveParts(q, maps, NOW) === 0 && JSON.stringify(q) === before, `${k}: a place and a mark made on the whole myth stay as they are`);
  q = { resume: { [`myth:${k}`]: { at: T, offset: 9, len: moved[k][2] } }, corpusProgress: { myth: { [k]: { wpm: 60, acc: 99, at: T } } } };
  moveParts(q, maps, NOW);
  chk(q.resume[`myth:${k}`].len === KL && q.resume[`myth:${k}`].offset === 9 && !q.corpusProgress.myth[k] && !holdsParts(q, maps),
    `${k}: a place in its first part becomes the whole's, and its first part's typed mark is not the whole's`, JSON.stringify(q));
}

console.log("\n## D. Counts are computed");
{
  const imp = (f) => import(path.resolve(f)).then((m) => m.default);
  const pm = await imp("src/_data/puzzleModes.js");
  const groups = await imp("src/_data/modeGroups.js");
  const panel = await imp("src/_data/modePanel.js");
  const cd = await imp("src/_data/correspondence.js");
  const md = await imp("src/_data/myths.js");
  const rows = groups.flatMap((g) => g.rows);
  chk(pm.counts.correspondence === L.meta.ids.length && pm.counts.myth === M.meta.ids.length && rows.find((x) => x.id === "correspondence").count === L.meta.ids.length && rows.find((x) => x.id === "myth").count === M.meta.ids.length,
    `More modes counts ${L.meta.ids.length} letters and ${M.meta.ids.length} myths from the files`);
  chk(panel.groups.flatMap((g) => g.rows).filter((x) => x.id === "correspondence" || x.id === "myth").map((x) => `${x.name} ${x.href}`).join(" | ") === "Correspondence /practice/?mode=correspondence | Myths /practice/?mode=myth", "the mode bar names both, each opening its mode");
  chk(cd.items.length === L.meta.ids.length && md.items.length === M.meta.ids.length && md.traditions.reduce((a, t) => a + t.count, 0) === M.meta.ids.length && cd.writers.length === new Set(L.items.map((x) => x.writer)).size,
    "the lists read every text, and the traditions' and writers' counts add up");
  const guide = ["correspondence", "myths"].map((n) => fs.readFileSync(`src/_includes/partials/guide/${n}.md`, "utf8")).join("\n");
  const pages = ["src/correspondence.njk", "src/myths.njk"].map((f) => fs.readFileSync(f, "utf8")).join("\n") + guide;
  chk(!/\b(60|314)\b/.test(pages.replace(/\{\{[^}]*\}\}/g, "")) && /correspondence\.items\.length \| num/.test(pages) && /myths\.items\.length \| num/.test(pages) && /puzzleModes\.counts\.correspondence/.test(pages) && /puzzleModes\.counts\.myth/.test(pages),
    "the pages and the guide write no count by hand: each is the data's");
  const search = fs.readFileSync("src/pd-texts-data.njk", "utf8");
  chk(/correspondence\.items/.test(search) && /myths\.items/.test(search) && /"\/data\/correspondence-list\.json", "\/data\/myths-list\.json"/.test(fs.readFileSync("src/assets/js/search-core.js", "utf8")), "the search reads every letter and myth from the same data");
  const nav = await imp("src/_data/navigation.js");
  const lib = nav.sections.find((s) => s.id === "library");
  const items = lib.groups.flatMap((g) => g.items).map((i) => i.href);
  chk(items.includes("/correspondence/") && items.includes("/myths/"), "the Library menu links both lists");
}

if (B) {
  const { browser, errors, page } = await openBrowser();
  console.log("\n## E. More modes, the mode bar and the guide");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    chk((await p.getAttribute("#modes-correspondence", "href")) === "/practice/?mode=correspondence" && (await p.getAttribute("#modes-myth", "href")) === "/practice/?mode=myth", "More modes opens each");
    await p.goto(B + "/practice/?mode=myth", { waitUntil: "load" });
    await ready(p);
    /* Long texts, as a poem is (release 281): no Mode button, but Read and the paragraph actions; the panel of every mode still has both rows. */
    const bar = await p.evaluate(() => {
      const shown = (e) => !!e && e.getBoundingClientRect().width > 4 && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden";
      return { mode: shown(document.getElementById("tt-mode-pick")), read: shown(document.getElementById("tt-read-btn")), para: ["tt-para-restart", "tt-skip-sentence", "tt-skip-para"].filter((id) => shown(document.getElementById(id))).length, back: (document.querySelector("#tt-back-link .tt-back-link__label") || {}).textContent || "", rows: [...document.querySelectorAll('#tt-mode-panel [data-mode-row="correspondence"], #tt-mode-panel [data-mode-row="myth"]')].map((a) => a.getAttribute("href")) };
    });
    chk(!bar.mode && bar.read && bar.para === 3 && bar.back === "Back to myths" && bar.rows.join() === "/practice/?mode=correspondence,/practice/?mode=myth", "a myth has the long-text bar: no Mode button, Read, the paragraph actions, the way back; the panel of every mode has both", JSON.stringify(bar));
    const guide = await (await p.goto(B + GUIDE_ALL)).text();
    chk(/id="?correspondence-mode/.test(guide) && /id="?myths-mode/.test(guide) && guide.includes(`${L.meta.ids.length} famous letters`) && guide.includes(`${M.meta.ids.length} myths`), "the guide has a section for each, with the counts of the data");
    await ctx.close();
  }

  const typeOne = async (kind, x, list, back, title, under) => {
    const { ctx, p } = await page();
    await p.goto(B + `/practice/?mode=${kind}&pz=${x.id}&from=${kind}`, { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(300);
    const st = await p.evaluate(() => ({
      target: window.__tt.target, mode: window.__tt.mode,
      head: (document.querySelector("#tt-attribution .tt-attribution__title") || {}).textContent || "",
      caption: (document.querySelector(".tt-caption, #tt-caption") || document.body).innerText,
      back: (document.querySelector("#tt-back-link .tt-back-link__label") || {}).textContent || "",
    }));
    chk(st.target === x.paras.join(" ") && st.mode === kind, `${kind}: ?pz= opens that text, whole`, JSON.stringify({ mode: st.mode, len: (st.target || "").length }));
    chk(st.head.trim() === title && under.every((t) => st.caption.includes(t)) && st.back === back, `${kind}: its title over it, ${under.join(", ")} under it, and ${back}`, JSON.stringify({ head: st.head, back: st.back }));
    await typeRun(p, { pace: 60 });
    const c = await card(p);
    const s = await session(p);
    chk(c.kind === kind && /public domain in the United States/.test(c.credit) && /gutenberg\.org\/ebooks\/\d+/.test(c.creditLink), `${kind}: the card credits the edition, its rights and its link`, c.credit);
    chk(s.mode === kind, `${kind}: the run is kept as its own mode`, JSON.stringify(s));
    await p.goto(B + list, { waitUntil: "load" });
    await p.waitForTimeout(500);
    chk(!!(await p.$(`.lib-item[data-id="${x.id}"] .lib-item__mark--done`)), `${kind}: once typed to its end, its row has the check`);
    await ctx.close();
  };
  console.log("\n## F. A letter");
  {
    const x = L.items.reduce((a, b) => (b.words < a.words ? b : a));
    const ed = L.meta.sources.find((s) => s.id === x.source);
    await typeOne("correspondence", x, "/correspondence/", "Back to correspondence", `To ${x.recipient}`, [x.writer, x.dateText, ed.title]);
  }
  console.log("\n## G. A myth");
  {
    const x = M.items.reduce((a, b) => (b.words < a.words ? b : a));
    await typeOne("myth", x, "/myths/", "Back to myths", x.title, ["Thomas Bulfinch"]);
  }
  console.log("\n## G2. A myth's old parts land on the whole myth (release 392)");
  {
    const { moved } = read("src/data/myth-moved.json");
    const [part, e] = Object.entries(moved).find(([, v]) => v[1] > 0);
    const whole = M.recs[e[0]];
    const { ctx, p } = await page();
    await p.goto(B + `/practice/?mode=myth&pz=${part}&from=myth`, { waitUntil: "load" });
    await p.waitForURL((u) => new URL(u).searchParams.get("pz") === e[0], { timeout: 15000 }).catch(() => {});
    await ready(p);
    await p.waitForTimeout(300);
    const st = await p.evaluate(() => ({ pz: new URLSearchParams(location.search).get("pz"), target: window.__tt.target }));
    const rest = whole.paras.join(" ").slice(e[1]);
    chk(st.pz === e[0] && st.target === rest, `an old part's address (${part}) opens the whole myth, typed from where the part began`, JSON.stringify({ pz: st.pz, starts: (st.target || "").slice(0, 40) }));
    await p.goto(B + `/read/?myth=${part}`, { waitUntil: "load" });
    await p.waitForSelector(".reader__text", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(500);
    const rd = await p.evaluate(() => ({ q: location.search, h: (document.querySelector("#reader-host h1, .reader h1") || {}).textContent || "" }));
    chk(new URLSearchParams(rd.q).get("myth") === e[0] && new URLSearchParams(rd.q).get("p") === String(e[3]) && rd.h.trim() === whole.title, `in the reader, it opens the whole myth at the part's paragraph (${e[3]})`, JSON.stringify(rd));
    /* A place saved in a part, before release 392, is that place in the whole. */
    await p.evaluate(([k, len]) => {
      const ps = JSON.parse(localStorage.getItem("tt:profiles"));
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const a = ps.find((x) => x.id === id) || ps[0];
      a.resume = { ...(a.resume || {}) };
      delete a.resume[`myth:${k.whole}`];
      a.resume[`myth:${k.part}`] = { at: new Date().toISOString(), offset: 30, len };
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
    }, [{ part, whole: e[0] }, e[2]]);
    await p.goto(B + `/practice/?mode=myth&pz=${e[0]}&from=myth`, { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(400);
    const after = await p.evaluate((w) => ({ target: window.__tt.target, spot: (JSON.parse(localStorage.getItem("tt:profiles")).find((x) => x.resume && x.resume[`myth:${w}`]) || {}).resume }), e[0]);
    const want = whole.paras.join(" ").slice(e[1] + 30).replace(/^\s+/, "");
    chk(after.target === want && after.spot && after.spot[`myth:${e[0]}`] && after.spot[`myth:${part}`].offset === 0, "a place saved in an old part is kept in the whole myth, and the part's own is cleared", JSON.stringify({ starts: (after.target || "").slice(0, 40), want: want.slice(0, 40) }));
    await ctx.close();
  }

  console.log("\n## H. The lists");
  for (const [url, D, kind, filter, one] of [["/correspondence/", L, "correspondence", "Writer", "letters"], ["/myths/", M, "myth", "Tradition", "myths"]]) {
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const { ctx, p } = await page(vp);
      await p.goto(B + url, { waitUntil: "load" });
      await p.waitForTimeout(400);
      const st = await p.evaluate(() => {
        const rows = [...document.querySelectorAll("#corpus-list .lib-item")];
        /* The list shows its first 200 and keeps the rest hidden (Show more), so a row's place in the page is read from the ones shown. */
        const shown = rows.filter((x) => !x.hidden);
        const r = shown[0];
        /* What a person hears and what one sees (release 359): a row shows
           short words ("1756", "1/6", "8 min") hidden from a screen reader,
           and keeps the full words for it in a visually hidden span. So the
           heard text leaves out what is aria-hidden, and the shown text
           leaves out what is visually hidden; neither is raw textContent. */
        const heard = (n) => { const c = n.cloneNode(true); c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").replace(/ ,/g, ",").trim(); };
        const seen = (n) => { const c = n.cloneNode(true); c.querySelectorAll(".visually-hidden").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); };
        return { rows: rows.length, ids: shown.map((x) => x.dataset.id), href: r.querySelector(".lib-item__title").getAttribute("href"), text: heard(r.querySelector(".lib-item__title")), line: heard(r.querySelector(".lib-item__line")), seenLine: seen(r.querySelector(".lib-item__line")), read: rows.filter((x) => x.querySelector(".lib-item__type")).length, filters: [...document.querySelectorAll("[data-lc] [data-lc-filter], [data-lc] .lc-filter__label, [data-lc] label")].map((n) => n.textContent.trim()).join(" | "), h1: document.querySelector("h1").textContent.trim(), clipped: [...document.querySelectorAll("#corpus-list .lib-item__title, #corpus-list .lib-item__line")].filter((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).textOverflow === "ellipsis").length };
      });
      const first = D.items[0];
      chk(st.rows === D.items.length && st.ids.join() === D.meta.ids.slice(0, st.ids.length).join() && st.ids.length === Math.min(200, D.items.length) && st.href === `/practice/?mode=${kind}&pz=${first.id}&from=${kind}` && st.text === first.title && st.read === st.rows, `${url} ${vp.width}: every one of the ${one} is a row in order, each typing that one, each with Read`, JSON.stringify({ rows: st.rows, href: st.href, text: st.text }));
      chk(st.line.startsWith(kind === "myth" ? first.traditionName || M.meta.traditions.find((t) => t.id === first.tradition).name : first.dateText) && st.line.includes("·"), `${url} ${vp.width}: a row's line is its ${kind === "myth" ? "tradition" : "date"} and its typing time`, st.line);
      if (kind === "correspondence") chk(st.seenLine.startsWith(`${first.year} ·`) && !st.seenLine.includes(first.dateText) && !st.line.startsWith(`${first.year}${first.dateText}`), `${url} ${vp.width}: a letter's row shows its year and a screen reader hears its full date, never both`, JSON.stringify({ seen: st.seenLine, heard: st.line }));
      chk(st.clipped === 0, `${url} ${vp.width}: no title or line is cut off`);
      const o = await overflow(p);
      chk(!o.scroll && !o.wide.length, `${url} ${vp.width}: nothing wider than the screen`, JSON.stringify(o));
      if (vp.width === 1440) {
        chk(new RegExp(filter).test(await p.evaluate(() => document.querySelector("[data-lc]").innerText + document.querySelector("[data-lc]").innerHTML)), `${url}: a ${filter} filter`);
        await p.click(".page-title .info-btn");
        await p.waitForTimeout(250);
        const about = await p.evaluate((k) => { const d = document.getElementById(k + "-about"); return d && d.open ? d.textContent.replace(/\s+/g, " ") : ""; }, kind === "myth" ? "myths" : "correspondence");
        const eds = kind === "myth" ? [M.meta.source] : L.meta.sources;
        chk(about.includes(`${D.items.length.toLocaleString("en-US")} ${kind === "myth" ? "tellings" : "letters"}`) && eds.every((s) => about.includes(s.title)) && /public domain in the United States/.test(about), `${url}: the i box counts the ${one} from the data and credits ${eds.length === 1 ? "the edition" : `each of the ${eds.length} editions`}`, about.slice(0, 240));
      }
      await ctx.close();
    }
  }
  {
    const { ctx, p } = await page();
    await p.goto(B + "/menu/library/all/", { waitUntil: "load" });
    chk(!!(await p.$('a[href="/correspondence/"]')) && !!(await p.$('a[href="/myths/"]')), "Everything in Library links both lists");
    const lists = await Promise.all(["/data/correspondence-list.json", "/data/myths-list.json"].map((u) => p.evaluate((x) => fetch(x).then((r) => r.json()), u)));
    chk(lists[0].map((x) => x.id).join() === L.meta.ids.join() && lists[1].map((x) => x.id).join() === M.meta.ids.join(), "the search's lists name every letter and myth");
    await ctx.close();
  }
  chk(errors.length === 0, "no errors in the console", errors.slice(0, 3).join(" | "));
  await browser.close();
}
done();
