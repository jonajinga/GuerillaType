#!/usr/bin/env node
/* Invariants for the parable corpus.

   These are complete short works reproduced verbatim, so provenance
   matters as it does for the poems. Every entry here is Aesop, and all
   but eleven come from the V. S. Vernon Jones translation of 1912 -- a
   translation carries its own copyright separate from the ancient
   original, so the edition being named and dated is the thing that
   makes reproducing it safe. An entry that loses its source line loses
   the only evidence it may be published.

   And each is the WHOLE fable (the owner, 2 November 2026: "The whole
   idea is to have the complete parable not just a portion of it").
   Section C holds every moral shown to one an edition prints, and says
   whose it is; a fable no edition gives a moral has none. Section B
   holds every text to its edition, word for word: the Vernon
   Jones fables to the copy of Project Gutenberg ebook 11339 in the repo,
   the other eleven to the texts copied from their editions in
   scripts/lib/aesop-editions.mjs. The old corpus had both kinds of
   fault this catches: famous fables cut off before their ending (the
   Hare and the Tortoise stopped before the race), and nineteen fables
   run on inside the one before them, heading and all.

   Run: node scripts/check-parables.mjs
   With BASE_URL set, section D also opens the pages: a fable with no
   moral, and the typed marks of the fables whose text changed. */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseVernonJones, VERNON_JONES, EDITIONS as EDITION_INFO, GUTENBERG, SCAN_REFS, vernonJonesRef,
  OTHER_EDITIONS, HELD_BACK, BORROWED_MORALS, TEXT_CHANGED, CHANGED_ON,
} from "./lib/aesop-editions.mjs";
import { moralCredit } from "../src/assets/js/engine/moral-credit.js";
import { moralLabel } from "../lib/og/card.js";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { pageSource } from "./lib/page-source.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).map((p) => p.id || p).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

console.log("\n## A. The corpus");
const a = JSON.parse(readFileSync(resolve("src/data/parables.json"), "utf8"));
chk(Array.isArray(a) && a.length > 0, "corpus loads", `${a.length} parables`);

const ids = a.map((p) => p.id);
chk(new Set(ids).size === ids.length, "every id is unique", `${ids.length - new Set(ids).size} collision(s)`);

const titles = a.map((p) => String(p.title || "").trim().toLowerCase());
const dupT = [...new Set(titles.filter((t, i) => titles.indexOf(t) !== i))];
chk(dupT.length === 0, "no parable appears twice", dupT.length ? `${dupT.length}: ${dupT.slice(0, 3).join(" / ")}` : "");

const texts = a.map((p) => String(p.text || "").replace(/\s+/g, " ").trim().toLowerCase().slice(0, 120));
const dupX = texts.filter((t, i) => texts.indexOf(t) !== i);
chk(dupX.length === 0, "no parable text is duplicated", dupX.length ? `${dupX.length}` : "");

/* Typed with the plain keys: what a keyboard sends, letters, and the
   dashes and curly quotes the plain keys type (scripts/lib/typeset.mjs). */
const untypeable = a.filter((p) => !typedOk(String(p.text || "") + String(p.moral || "")));
chk(untypeable.length === 0, "every parable and moral is typed with plain keys", some(untypeable));

const missing = a.filter((p) => !p.id || !String(p.title || "").trim()
  || !String(p.source || "").trim() || !String(p.text || "").trim()
  || !Array.isArray(p.tags) || !p.tags.length);
chk(missing.length === 0, "every parable carries a title, a source and tags", some(missing));

/* The edition is the provenance evidence, so it has to say something:
   its title, who made the English, the year, and its public-domain
   standing. The standing stays in the data, as evidence, and is stated
   on /license/; the source line a reader sees carries the title, the
   credit and the year only (the owner, November 7, 2026). */
const weakSource = a.filter((p) => !String(p.source || "").trim() || !String(p.credit || "").trim()
  || !/^1[89]\d\d$/.test(String(p.year || "")) || p.rights !== "public domain");
chk(weakSource.length === 0, "every parable names its edition, its translator, its year and its public-domain standing",
  weakSource.length ? `${weakSource.length}, e.g. ${weakSource[0].id}: "${weakSource[0].source}"` : "");
const rightsShown = a.filter((p) => /public domain|\(/i.test(`${p.source} ${p.credit}`));
chk(rightsShown.length === 0, "no source line carries rights or a parenthesis", some(rightsShown));

const noRef = a.filter((p) => !String(p.sourceRef || "").trim());
chk(noRef.length === 0, "every parable says where in its edition to check it (sourceRef)", some(noRef));

/* A truncated fable is worse than an absent one -- the reader types
   toward a moral that never arrives. A story may end on a colon only
   when its moral follows: Jacobs runs "Then the Grasshopper knew:"
   into the moral he sets on its own line. */
const truncated = a.filter((p) => {
  const t = String(p.text || "").trim();
  return !(/[.!?"'\u201D\u2019]$/.test(t) || (/:$/.test(t) && String(p.moral || "").trim()));
});
chk(truncated.length === 0, "no parable stops mid-sentence", some(truncated));

/* A heading in capitals inside a text ("... as you had to be just now.
   THE LAMP A Lamp, well filled with oil ...") is a second fable that
   ran on into this one. */
const runOn = a.filter((p) => /\b(THE|A|AN)\s+[A-Z][A-Z'-]+\b/.test(String(p.text || "")));
chk(runOn.length === 0, "no parable carries another fable's heading", some(runOn));

console.log("\n## B. Each text is the whole fable, as its edition prints it");
const book = parseVernonJones(readFileSync(resolve("src/content/books/aesops-fables.txt"), "utf8"));
chk(book.length === 284, "ebook 11339 reads as its 284 fables", `${book.length}`);
const key = (s) => String(s).toLowerCase().replace(/[^a-z]/g, "");
const inBook = new Map(book.map((f) => [key(f.title), f]));

const vj = a.filter((p) => p.source === VERNON_JONES);
const other = a.filter((p) => p.source !== VERNON_JONES);
const notInBook = vj.filter((p) => !inBook.has(key(p.title)));
chk(notInBook.length === 0, "every Vernon Jones parable is a fable of ebook 11339", some(notInBook));

/* The edition's own moral, where it sets one, is the moral, and is not
   credited to anyone else; where it sets none, section C says where
   the moral comes from. */
const ownMoral = (p) => {
  if (p.source === VERNON_JONES) { const f = inBook.get(key(p.title)); return f ? f.moral : undefined; }
  const e = OTHER_EDITIONS[p.id];
  return e ? e.moral || null : undefined;
};
const vjOff = vj.filter((p) => {
  const f = inBook.get(key(p.title));
  return f && (p.text !== typesetProse(f.body) || (f.moral && (p.moral !== typesetProse(f.moral) || p.moralSource)));
});
chk(vjOff.length === 0, "every Vernon Jones parable is its whole fable and its moral, word for word", some(vjOff));

const vjRef = vj.filter((p) => { const f = inBook.get(key(p.title)); return f && p.sourceRef !== vernonJonesRef(f.title); });
chk(vjRef.length === 0, "every Vernon Jones parable names its fable in ebook 11339", some(vjRef));

const unvetted = other.filter((p) => !OTHER_EDITIONS[p.id]);
chk(unvetted.length === 0, "every other parable is one of the eleven copied from their editions", some(unvetted));
const otherOff = other.filter((p) => {
  const e = OTHER_EDITIONS[p.id];
  return e && (p.text !== typesetProse(e.text) || (e.moral && (p.moral !== typesetProse(e.moral) || p.moralSource)) || p.source !== e.source || p.sourceRef !== e.sourceRef);
});
chk(otherOff.length === 0, "each of the eleven is word for word the text copied from its edition", some(otherOff));
chk(Object.keys(OTHER_EDITIONS).every((id) => ids.includes(id)), "all eleven are published");

/* Every fable of the 1912 book is here, under its own title -- or under
   the title one of the eleven already has, in its other edition -- but
   the ones held back on purpose, each with its reason. */
const have = new Set(a.map((p) => key(p.title)));
const absent = book.filter((f) => !have.has(key(f.title)) && !HELD_BACK[f.heading]);
chk(absent.length === 0, "no fable of ebook 11339 is missing but those held back on purpose", absent.slice(0, 3).map((f) => f.title).join(", "));
const heldIn = book.filter((f) => HELD_BACK[f.heading] && have.has(key(f.title)));
chk(heldIn.length === 0, "no fable held back is published", heldIn.map((f) => f.title).join(", "));
chk(Object.keys(HELD_BACK).every((h) => book.some((f) => f.heading === h)), "every fable held back is a heading of ebook 11339");

chk(a.length >= 287, "corpus has not shrunk unexpectedly", `${a.length}`);

console.log("\n## C. A moral only where an edition prints one, and whose it is");
/* The owner, 8 November 2026: "Only when an edition prints one, but try
   to find the ones missing somewhere." A moral the text's edition does
   not print is another public-domain edition's, named as `moralSource`
   with `moralRef` saying where to check it, and copied from it word for
   word (BORROWED_MORALS). A fable no edition gives a moral has none.
   Nothing on the site is a moral written for it: the 77 that were went
   that day. */
const own = a.filter((p) => ownMoral(p));
const notOwn = a.filter((p) => !ownMoral(p));
const none = notOwn.filter((p) => !String(p.moral || "").trim());
const lent = notOwn.filter((p) => String(p.moral || "").trim());
chk(own.every((p) => !p.moralSource && !p.moralRef), "a moral from the text's own edition carries no other credit", some(own.filter((p) => p.moralSource || p.moralRef)));
chk(none.every((p) => !p.moralSource && !p.moralRef && !("moral" in p)), "a fable with no moral has no moral field and credits no one", some(none.filter((p) => p.moralSource || p.moralRef || "moral" in p)));
const uncredited = lent.filter((p) => !p.moralSource || !p.moralRef);
chk(uncredited.length === 0, "every moral not from the text's own edition names the edition it is from and where (moralSource, moralRef)", some(uncredited));
const writtenLeft = a.filter((p) => p.moralSource === "GuerillaType" || /written for (this|the) site/i.test(String(p.moralSource || "")));
chk(writtenLeft.length === 0, "no moral is one written for the site", some(writtenLeft));

const EDITIONS = Object.keys(EDITION_INFO);
const badEdition = lent.filter((p) => !EDITIONS.includes(p.moralSource) || p.moralSource === p.source);
chk(badEdition.length === 0, "a borrowed moral names another of the editions, never the text's own", some(badEdition));
const lentOff = lent.filter((p) => {
  const b = BORROWED_MORALS[p.id];
  return !b || p.moral !== typesetProse(b.moral) || p.moralSource !== b.moralSource || p.moralRef !== b.moralRef;
});
chk(lentOff.length === 0, "every borrowed moral is word for word the one copied from its edition, with its reference", some(lentOff));
const spare = Object.keys(BORROWED_MORALS).filter((id) => {
  const p = a.find((x) => x.id === id);
  return !p || ownMoral(p);
});
chk(spare.length === 0, "no moral is borrowed for a fable that has its own, or for one that is not here", spare.slice(0, 3).join(", "));
const missed = none.filter((p) => BORROWED_MORALS[p.id]);
chk(missed.length === 0, "every moral found for a fable is shown with it", some(missed));

/* The reference names the ebook of the edition it is given for, or, for
   an edition read from its scan, the printing, the fable and the scan.
   A Project Gutenberg number that belongs to another edition is the
   fault the owner found in October: a fable credited to one translator
   and checked against another's book. */
const pgOf = (ref) => { const m = String(ref || "").match(/Project Gutenberg ebook (\d+)/); return m ? Number(m[1]) : null; };
const refOff = [];
for (const p of a) {
  for (const [ed, ref] of [[p.source, p.sourceRef], ...(p.moralRef ? [[p.moralSource, p.moralRef]] : [])]) {
    const n = pgOf(ref);
    const ok = n != null ? GUTENBERG[n] === ed : !!SCAN_REFS[ed] && SCAN_REFS[ed].test(ref);
    if (!ok) refOff.push(p.id);
  }
}
chk(refOff.length === 0, "every reference names the ebook (or, for an edition read from its scan, the printing) of the edition it is given for", some(refOff));
chk(Object.entries(GUTENBERG).every(([, ed]) => EDITIONS.includes(ed)), "every Gutenberg number stands for one of the editions");

/* A moral is typed as the fable's second paragraph, so a fable whose
   moral went or changed on 8 November 2026 says so (`changed`), and a
   typed mark made on its old text is let go (engine/stale-marks.js). */
const changedSet = new Set(CHANGED_ON);
const changedOff = a.filter((p) => (changedSet.has(p.id) ? p.changed !== TEXT_CHANGED : "changed" in p));
chk(changedOff.length === 0 && CHANGED_ON.every((id) => ids.includes(id)), `the ${CHANGED_ON.length} fables whose typed text changed on ${TEXT_CHANGED} say so, and no other does`, some(changedOff));

/* What the pages and the link-preview card say about it. */
const creditOff = a.filter((p) => {
  const page = moralCredit(p), card = moralLabel(p);
  if (!p.moral) return page !== "";
  if (ownMoral(p)) return page !== "" || card !== "Moral";
  const title = String(p.moralSource || "").replace(/\s*\(.*$/, "");
  return page !== `Moral from ${p.moralSource}` || !card.startsWith(`Moral (${title}`);
});
chk(creditOff.length === 0, "the page and the card credit each moral alike: nothing for the text's own or for none, the edition for a borrowed one", some(creditOff));
/* Where the credit shows: the parable's page and the reader (reading
   views), the results card's Details and the link-preview card; never
   the typing screen, whose caption names only the work (the owner's
   request of 7 November 2026; check-layouts types a fable to its end
   and reads both places). */
const bootSrc = readFileSync(resolve("src/assets/js/pages/practice-boot.js"), "utf8");
const shellSrc = pageSource("src/_includes/partials/practice/typing-shell.njk");
const captionSrc = (bootSrc.match(/function captionParts\(\)[\s\S]*?\n}\n/) || [""])[0];
const cardSrc = (bootSrc.match(/function sourceCreditLines\(\)[\s\S]*?\n}\n/) || [""])[0];
chk(captionSrc.length > 0 && !/moral/i.test(captionSrc) && !/tt-attribution__moral|Moral from|written for this site/.test(shellSrc),
  "the typing screen's caption, in its first paint and after, says nothing of whose a moral is");
chk(/moralSource/.test(cardSrc) && /Moral from/.test(cardSrc),
  "the results card's Details says whose a moral is, in the words of moral-credit.js");

/* notes/fable-morals.md says where each moral found on 8 November came
   from, word for word, and names every fable left with none. */
const note = readFileSync(resolve("notes/fable-morals.md"), "utf8");
const unlisted = [...lent.filter((p) => changedSet.has(p.id) && (!note.includes(p.id) || !note.includes(BORROWED_MORALS[p.id].moral))), ...none.filter((p) => !note.includes(p.id))];
chk(unlisted.length === 0, "notes/fable-morals.md lists every moral found that day, word for word, and every fable with none", some(unlisted));

console.log(`  (${own.length} morals from the text's own edition, ${lent.length} from another edition, ${none.length} fables with none)`);

if (process.env.BASE_URL) await pagesHalf(process.env.BASE_URL.replace(/\/$/, ""));
else console.log("\n(BASE_URL not set: section D, in the browser, is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

async function pagesHalf(B) {
  console.log("\n## D. In the browser: a fable with no moral, and typed marks on a changed text");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const page = await (await browser.newContext()).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e && e.message || e)));
  const bare = none.slice().sort((x, y) => x.text.length - y.text.length)[0];
  const found = lent.filter((p) => changedSet.has(p.id))[0];
  try {
    /* Its page shows the story alone: no moral, no credit for one. */
    await page.goto(`${B}/parables/${bare.id}/`, { waitUntil: "domcontentloaded" });
    const shown = await page.evaluate(() => ({ moral: !!document.querySelector(".corpus-page__moral"), credit: !!document.querySelector(".corpus-page__moral-credit"), text: (document.querySelector(".corpus-page") || document.body).textContent }));
    chk(!shown.moral && !shown.credit && !/Moral/.test(shown.text), "a fable with no moral shows no moral and no credit on its page", bare.id);
    await page.goto(`${B}/parables/${found.id}/`, { waitUntil: "domcontentloaded" });
    const credit = await page.evaluate(() => (document.querySelector(".corpus-page__moral-credit") || {}).textContent || "");
    chk(credit.trim() === `Moral from ${found.moralSource}`, "a moral found on 8 November names the edition it is from", credit.trim());

    /* A typed mark made on the old text goes; one made since stays. */
    const setMarks = (marks) => page.evaluate(async (m) => {
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((p) => { p.corpusProgress = { ...(p.corpusProgress || {}), parable: m }; return p; });
    }, marks);
    const marksNow = () => page.evaluate(async () => {
      const prof = await import("/assets/js/profiles.js");
      return Object.keys(((prof.getActive() || {}).corpusProgress || {}).parable || {}).sort();
    });
    const old = { wpm: 40, acc: 99, at: "2026-11-01T10:00:00.000Z" };
    const ownId = own[0].id;
    await setMarks({ [bare.id]: old, [found.id]: { ...old, v: TEXT_CHANGED }, [ownId]: old });
    await page.goto(`${B}/parables/${bare.id}/`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#corpus-done") && document.readyState === "complete", null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const tick = await page.evaluate(() => !document.getElementById("corpus-done").hidden);
    const after = await marksNow();
    chk(!tick && !after.includes(bare.id) && after.includes(found.id) && after.includes(ownId), "on the fable's page, a typed mark made before its text changed goes quietly, and the others stay", JSON.stringify({ tick, after }));
    await setMarks({ [found.id]: old, [ownId]: old });
    await page.goto(`${B}/parables/`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction((id) => { const r = document.querySelector(`.lib-item[data-id="${id}"]`); return r && r.dataset.changed; }, found.id, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const listed = await page.evaluate(([a, b]) => [a, b].map((id) => document.querySelector(`.lib-item[data-id="${id}"]`).classList.contains("is-done")), [found.id, ownId]);
    const after2 = await marksNow();
    chk(JSON.stringify(listed) === "[false,true]" && !after2.includes(found.id) && after2.includes(ownId), "on the parables list too, and an unchanged fable keeps its mark", JSON.stringify({ listed, after2 }));

    /* Typing a changed fable to its end marks its new text. */
    await page.goto(`${B}/practice/?mode=parable&pid=${bare.id}`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelectorAll(".tt-char").length > 10, null, { timeout: 15000 });
    await page.click("#tt-stage").catch(() => {});
    const target = await page.evaluate(() => String(window.__tt.target));
    await page.keyboard.type(target.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2014/g, "-"), { delay: 25 });
    await page.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 }).catch(() => {});
    const mark = await page.evaluate(async (id) => { const prof = await import("/assets/js/profiles.js"); return (((prof.getActive() || {}).corpusProgress || {}).parable || {})[id] || null; }, bare.id);
    chk(!!mark && mark.v === TEXT_CHANGED, "typing a changed fable to its end marks it with the date of its text", JSON.stringify(mark));
    chk(errors.length === 0, "no page error on the way", errors.slice(0, 2).join(" | "));
  } finally {
    await browser.close();
  }
}
