#!/usr/bin/env node
/* Three things landed on main with no public note (handoffs/notes-2026-10-02.md):

     1. 69679c6 -- the restyle onto The Great Agnostic's design system.
        Its own changelog entry, tag v0.9, dated 2026-10-02.
     2. 3283eee -- lesson 15's capitals, and the null-entry profile fix.
     3. e82fe4d -- the practice follow-ups batch (15s home sprint,
        keyboard access to the results card, the physical-keyboard switch).

   Items 2 and 3 are NOT separate version entries. House practice (set by
   dd0afb0, "session replay shipped") is to fold a later fix into the
   existing version it belongs with by appending plain note strings to
   that entry's notes array -- no per-note date, the entry keeps its
   original date and tag. Both fixes landed after v0.8 (2026-09-16) and
   before whatever comes after it, so both are appended there, matching
   that shape exactly (an earlier version of this gate used v0.10/v0.11
   for them; that was wrong and is why this gate checks the TAG an entry
   sits under, not just that an entry with the right date exists).

   This gate reads the BUILT /roadmap/ and /changelog/ pages over HTTP and
   proves the note is actually there, not just that an edit happened
   somewhere in the templates:

     A. Each item's exact lead sentence is present on /roadmap/, inside
        the "Recently shipped" section, and that same text is absent from
        "Planned" (a note added to the wrong section would still make a
        plain substring check pass).
     B. /changelog/ carries each item's lead sentence inside the ONE
        <article> entry whose version tag and rendered date match what
        is expected for that item -- the restyle under v0.9 / October 2,
        2026, and the two fixes under v0.8 / September 16, 2026 (the
        tag is read from the entry's own <span class=changelog__tag>,
        not assumed from position, so a note added to the wrong version
        is caught even if some v0.8-shaped entry still exists).
     C. None of the SIX new blocks of text (three on each page) uses an
        em dash (U+2014) or an en dash (U+2013) -- the published rule
        (src/posts/why-no-emdash.md) is about the corpus, but new
        interface and documentation copy in this fleet adds none either.
        This is scoped to the new text, not the whole page: both pages
        already carry pre-existing em dashes elsewhere (14 in
        src/roadmap.njk, 13 in src/_data/changelog.js, noted in STATE.md
        as a site-wide open question -- the owner's call, not this task's), so
        a whole-page scan would fail on a clean build and prove nothing
        about this change. Each block is isolated from its own <li> or
        changelog <article>, not from a fixed character window, so
        growing or shrinking the surrounding page cannot shift a dash
        into or out of view.

   Usage:
     OG_SKIP=1 npm run build
     node scripts/check-notes.mjs          # BASE_URL to point elsewhere
     BASE_URL=http://127.0.0.1:8638 node scripts/check-notes.mjs
*/

const B = process.env.BASE_URL || "http://localhost:8638";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

const get = async (path) => {
  const res = await fetch(B + path);
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return await res.text();
};

// tinyhtml (the build's minifier) drops quotes from attributes whose
// value has no whitespace, so a built page has id=recently-shipped, not
// id="recently-shipped". Match either form.
const findId = (html, id, from = 0) => {
  const re = new RegExp(`id=["']?${id}["']?[\\s>]`);
  const m = html.slice(from).match(re);
  return m ? from + m.index : -1;
};

const sectionSlice = (html, startId, endId) => {
  const s = findId(html, startId);
  if (s === -1) return "";
  const e = endId ? findId(html, endId, s) : html.length;
  return html.slice(s, e === -1 ? html.length : e);
};

// Given a point inside a block, walk outward to the nearest enclosing
// <tag ...> ... </tag> pair, so "the new text" means one real element,
// not a fixed number of characters that could clip it short or swallow
// a neighbour.
const enclosingTag = (html, idx, tag) => {
  const openRe = new RegExp(`<${tag}[ >]`, "g");
  let s = -1;
  let m;
  while ((m = openRe.exec(html)) && m.index <= idx) s = m.index;
  if (s === -1) return null;
  const e = html.indexOf(`</${tag}>`, idx);
  if (e === -1) return null;
  return html.slice(s, e + `</${tag}>`.length);
};

// tinyhtml also drops the OPTIONAL closing tag for <li> (valid HTML5: an
// <li> ends at the next <li> or at </ul>), so there is no literal </li>
// to search for. A list item's extent is "up to the next <li> or </ul>".
const liBlock = (html, idx) => {
  const openRe = /<li[ >]/g;
  let s = -1;
  let m;
  while ((m = openRe.exec(html)) && m.index <= idx) s = m.index;
  if (s === -1) return null;
  const nextLi = html.indexOf("<li", s + 3);
  const closeUl = html.indexOf("</ul>", s);
  const candidates = [nextLi, closeUl].filter((n) => n !== -1);
  if (candidates.length === 0) return null;
  const e = Math.min(...candidates);
  return html.slice(s, e);
};

const ITEMS = [
  {
    key: "restyle",
    roadmapLead: "A new look: ink on paper, no colour.",
    changelogTag: "v0.9",
    changelogRenderedDate: "October 2, 2026",
    changelogLead: "The whole site adopted The Great Agnostic's design system",
  },
  {
    key: "lesson-caps-and-profile-null",
    roadmapLead: "Lesson 15 asks for capitals again, and a damaged profile list stops blanking the page.",
    changelogTag: "v0.8",
    changelogRenderedDate: "September 16, 2026",
    changelogLead: "Lesson 15, 'Capital letters', declared the key set A-Z",
  },
  {
    key: "practice-followups",
    roadmapLead: "The home sprint runs 15 seconds like it says, and the results card works from the keyboard.",
    changelogTag: "v0.8",
    changelogRenderedDate: "September 16, 2026",
    changelogLead: "The home page's sprint mode was advertised as 15 seconds",
  },
  {
    key: "bigram-chord",
    roadmapLead: "Bigram chord diagram.",
    changelogTag: "v0.9",
    changelogRenderedDate: "October 2, 2026",
    changelogLead: "The bigram chord diagram on Stats shows which bigrams chain into which trigrams",
  },
];

console.log("\nA. /roadmap/ -- each item is under Recently shipped, not Planned, not In flight");
const roadmapHtml = await get("/roadmap/");
const shipped = sectionSlice(roadmapHtml, "recently-shipped", "in-flight");
const inFlight = sectionSlice(roadmapHtml, "in-flight", "planned");
const planned = sectionSlice(roadmapHtml, "planned", "deferred");
chk(shipped.length > 200, "the Recently shipped section was found and is non-trivial", `${shipped.length} chars`);
chk(inFlight.length > 0, "the In flight section was found", `${inFlight.length} chars`);
chk(planned.length > 50, "the Planned section was found and is non-trivial", `${planned.length} chars`);
const roadmapBlocks = [];
for (const item of ITEMS) {
  chk(shipped.includes(item.roadmapLead), `${item.key}: exact lead sentence is under Recently shipped`, item.roadmapLead);
  chk(!planned.includes(item.roadmapLead), `${item.key}: lead sentence is NOT under Planned`);
  chk(!inFlight.includes(item.roadmapLead), `${item.key}: lead sentence is NOT under In flight`);
  const idx = roadmapHtml.indexOf(item.roadmapLead);
  const li = idx === -1 ? null : liBlock(roadmapHtml, idx);
  chk(!!li, `${item.key}: the lead sentence sits inside a single <li> element`);
  if (li) roadmapBlocks.push([`${item.key} (roadmap <li>)`, li]);
}

// The bigram-chord item must sit FIRST under Recently shipped: its <li>
// must be the very first <li> that appears in the shipped section.
{
  const firstLiInShipped = shipped.indexOf("<li");
  const bigram = ITEMS.find((i) => i.key === "bigram-chord");
  const bigramIdxInShipped = shipped.indexOf(bigram.roadmapLead);
  chk(firstLiInShipped !== -1 && bigramIdxInShipped !== -1 && bigramIdxInShipped > firstLiInShipped
      && bigramIdxInShipped < firstLiInShipped + 400,
    "bigram-chord: its <li> is the first item under Recently shipped",
    `first <li> at ${firstLiInShipped}, bigram lead at ${bigramIdxInShipped}`);
}

console.log("\nB. /changelog/ -- each item's entry carries the right version tag and date");
const changelogHtml = await get("/changelog/");
const TAG_RE = /class=["']?changelog__tag["']?>([^<]*)</;
const changelogBlocks = [];
for (const item of ITEMS) {
  const leadIdx = changelogHtml.indexOf(item.changelogLead);
  chk(leadIdx !== -1, `${item.key}: changelog entry's lead sentence is present`, item.changelogLead);
  if (leadIdx !== -1) {
    const entry = enclosingTag(changelogHtml, leadIdx, "article");
    chk(!!entry, `${item.key}: the lead sentence sits inside a single changelog <article> entry`);
    if (entry) {
      const tagMatch = entry.match(TAG_RE);
      const tag = tagMatch ? tagMatch[1] : null;
      chk(tag === item.changelogTag,
        `${item.key}: this entry's version tag is exactly "${item.changelogTag}"`,
        `found ${tag === null ? "no tag" : `"${tag}"`}`);
      const hasRendered = entry.includes(item.changelogRenderedDate);
      chk(hasRendered,
        `${item.key}: this entry's rendered date is "${item.changelogRenderedDate}"`,
        hasRendered ? "" : "date not found in entry");
      changelogBlocks.push([`${item.key} (changelog <article>)`, entry]);
    }
  } else {
    chk(false, `${item.key}: cannot check tag/date, lead sentence missing`);
  }
}

console.log("\nC. no em dash or en dash in any of the six new blocks");
for (const [name, block] of [...roadmapBlocks, ...changelogBlocks]) {
  const emCount = (block.match(/—/g) || []).length;
  const enCount = (block.match(/–/g) || []).length;
  chk(emCount === 0, `${name}: no em dash (U+2014)`, `found ${emCount}`);
  chk(enCount === 0, `${name}: no en dash (U+2013)`, `found ${enCount}`);
}
chk(roadmapBlocks.length === ITEMS.length, "all three roadmap blocks were isolated for the dash check", `${roadmapBlocks.length}/${ITEMS.length}`);
chk(changelogBlocks.length === ITEMS.length, "all three changelog blocks were isolated for the dash check", `${changelogBlocks.length}/${ITEMS.length}`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
