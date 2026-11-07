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
   Section C gives every fable a moral and says whose it is. Section B
   holds every text to its edition, word for word: the Vernon
   Jones fables to the copy of Project Gutenberg ebook 11339 in the repo,
   the other eleven to the texts copied from their editions in
   scripts/lib/aesop-editions.mjs. The old corpus had both kinds of
   fault this catches: famous fables cut off before their ending (the
   Hare and the Tortoise stopped before the race), and nineteen fables
   run on inside the one before them, heading and all.

   No browser needed. Run: node scripts/check-parables.mjs */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseVernonJones, VERNON_JONES, TOWNSEND, JACOBS, JAMES, FOR_CHILDREN, LOVELL, GUTENBERG, vernonJonesRef,
  OTHER_EDITIONS, HELD_BACK, BORROWED_MORALS, WRITTEN_MORALS, SITE_MORAL,
} from "./lib/aesop-editions.mjs";
import { moralCredit, SITE_MORAL as PAGE_SITE_MORAL } from "../src/assets/js/engine/moral-credit.js";
import { moralLabel } from "../lib/og/card.js";
import { typesetProse, typedOk } from "./lib/typeset.mjs";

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

console.log("\n## C. Every fable has a moral, and says whose it is");
/* The owner, 7 November 2026: "every fable/parable should have a
   lesson, some are missing theirs". A moral the text's edition does not
   print is either another public-domain edition's, named as
   `moralSource` with `moralRef` saying where to check it, or written
   for the site and marked SITE_MORAL, so no page passes it off as the
   translator's. */
const noMoral = a.filter((p) => !String(p.moral || "").trim());
chk(noMoral.length === 0, "every parable has a moral", some(noMoral));

const own = a.filter((p) => ownMoral(p));
const notOwn = a.filter((p) => !ownMoral(p));
chk(own.every((p) => !p.moralSource && !p.moralRef), "a moral from the text's own edition carries no other credit", some(own.filter((p) => p.moralSource || p.moralRef)));
const uncredited = notOwn.filter((p) => !p.moralSource);
chk(uncredited.length === 0, "every moral not from the text's own edition names where it is from (moralSource)", some(uncredited));

const EDITIONS = [VERNON_JONES, TOWNSEND, JACOBS, JAMES, FOR_CHILDREN, LOVELL];
const lent = notOwn.filter((p) => p.moralSource !== SITE_MORAL);
const written = notOwn.filter((p) => p.moralSource === SITE_MORAL);
const badEdition = lent.filter((p) => !EDITIONS.includes(p.moralSource) || p.moralSource === p.source);
chk(badEdition.length === 0, "a borrowed moral names another of the editions, never the text's own", some(badEdition));
const lentOff = lent.filter((p) => {
  const b = BORROWED_MORALS[p.id];
  return !b || p.moral !== typesetProse(b.moral) || p.moralSource !== b.moralSource || p.moralRef !== b.moralRef;
});
chk(lentOff.length === 0, "every borrowed moral is word for word the one copied from its edition, with its reference", some(lentOff));
/* Set as literature, as the import sets every moral (typesetProse). */
const writtenOff = written.filter((p) => p.moral !== typesetProse(WRITTEN_MORALS[p.id] || "") || p.moralRef);
chk(writtenOff.length === 0, "every moral written for the site is the one listed for it, with no edition's reference", some(writtenOff));
const spare = [...Object.keys(BORROWED_MORALS), ...Object.keys(WRITTEN_MORALS)].filter((id) => {
  const p = a.find((x) => x.id === id);
  return !p || ownMoral(p);
});
chk(spare.length === 0, "no moral is borrowed or written for a fable that has its own, or for one that is not here", spare.slice(0, 3).join(", "));
chk(Object.keys(BORROWED_MORALS).every((id) => !WRITTEN_MORALS[id]), "no fable has both a borrowed and a written moral");

/* The site's own lessons are site copy, so they follow plans/copy.md:
   one short plain sentence, no dashes, no exclamation, no "we". */
const offVoice = written.filter((p) => {
  const m = String(p.moral);
  return m.length > 90 || /--|[\u2013\u2014!]/.test(m) || /\b(we|our|us)\b/i.test(m) || !/^[A-Z][^.]*\.$/.test(m);
});
chk(offVoice.length === 0, "every lesson written for the site is one short plain sentence in the site's voice", some(offVoice));

/* The reference names the ebook of the edition it is given for. A
   Project Gutenberg number that belongs to another edition is the
   fault the owner found in October: a fable credited to one
   translator and checked against another's book. */
const pgOf = (ref) => { const m = String(ref || "").match(/Project Gutenberg ebook (\d+)/); return m ? Number(m[1]) : null; };
const refOff = [];
for (const p of a) {
  for (const [ed, ref] of [[p.source, p.sourceRef], ...(p.moralRef ? [[p.moralSource, p.moralRef]] : [])]) {
    const n = pgOf(ref);
    const ok = n != null ? GUTENBERG[n] === ed
      : ed === JAMES && /^John Murray, London, 1882 printing, Fable \d+, ".+" \(Internet Archive aesopsfablesnewv00rcla\)$/.test(ref);
    if (!ok) refOff.push(p.id);
  }
}
chk(refOff.length === 0, "every reference names the ebook (or, for James, the printing) of the edition it is given for", some(refOff));
chk(Object.entries(GUTENBERG).every(([, ed]) => EDITIONS.includes(ed)), "every Gutenberg number stands for one of the editions");

/* What the pages and the link-preview card say about it. */
chk(PAGE_SITE_MORAL === SITE_MORAL, "the pages and the data mark a written moral the same way", `${PAGE_SITE_MORAL} / ${SITE_MORAL}`);
const creditOff = a.filter((p) => {
  const page = moralCredit(p), card = moralLabel(p);
  if (ownMoral(p)) return page !== "" || card !== "Moral";
  if (p.moralSource === SITE_MORAL) return page !== "Moral written for this site" || card !== "Moral (written for this site)";
  const title = String(p.moralSource || "").replace(/\s*\(.*$/, "");
  return page !== `Moral from ${p.moralSource}` || !card.startsWith(`Moral (${title}`);
});
chk(creditOff.length === 0, "the page and the card credit each moral alike: nothing for the text's own, the edition for a borrowed one, the site for a written one", some(creditOff));
/* Where the credit shows: the parable's page and the reader (reading
   views), the results card's Details and the link-preview card; never
   the typing screen, whose caption names only the work (the owner's
   request of 7 November 2026; check-layouts types a fable to its end
   and reads both places). */
const bootSrc = readFileSync(resolve("src/assets/js/pages/practice-boot.js"), "utf8");
const shellSrc = readFileSync(resolve("src/_includes/partials/practice/typing-shell.njk"), "utf8");
const captionSrc = (bootSrc.match(/function captionParts\(\)[\s\S]*?\n}\n/) || [""])[0];
const cardSrc = (bootSrc.match(/function sourceCreditLines\(\)[\s\S]*?\n}\n/) || [""])[0];
chk(captionSrc.length > 0 && !/moral/i.test(captionSrc) && !/tt-attribution__moral|Moral from|written for this site/.test(shellSrc),
  "the typing screen's caption, in its first paint and after, says nothing of whose a moral is");
chk(/moralSource/.test(cardSrc) && /Moral from/.test(cardSrc) && /moralCredit\(meta\)/.test(cardSrc),
  "the results card's Details says whose a moral is, in the words of moral-credit.js");

/* The owner reviews the site's own lessons in notes/fable-morals.md. */
const note = readFileSync(resolve("notes/fable-morals.md"), "utf8");
const unlisted = written.filter((p) => !note.includes(p.id) || !note.includes(WRITTEN_MORALS[p.id]));
chk(unlisted.length === 0, "notes/fable-morals.md lists every lesson written for the site, word for word", some(unlisted));

console.log(`  (${own.length} morals from the text's own edition, ${lent.length} from another edition, ${written.length} written for the site)`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
