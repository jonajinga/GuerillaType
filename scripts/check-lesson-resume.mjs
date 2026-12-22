#!/usr/bin/env node
/* A custom text pinned as a lesson must go on where the reader got to.

   The card on /lessons/ hard-coded seg=0, so a pinned 481-segment book
   restarted from the start every time it was opened from there. Since
   release 486 a text has one place, the reader's, and the card links to
   it: the address names the text and no page, and the practice page goes
   on from where typing stopped. The card says how much is typed.

   The trap in testing this: assert only that the card's link opens the
   text, and a card that always opens the start passes. So the suite
   types to three different places, including none, and requires the
   link to land on each, and the card's words to follow.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-lesson-resume.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { seedTexts, typingTarget } from "./lib/texts-pages.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* Ten paragraphs, each numbered so a specific one is identifiable. */
const PARAS = Array.from({ length: 10 }, (_, i) => `Paragraph number ${i} of the pinned lesson, carrying enough words to look like real prose.`);
const ID = "c_pinned";

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

await p.goto(B + "/license/", { waitUntil: "domcontentloaded" });
await p.evaluate(() => { localStorage.clear(); localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
await seedTexts(p, [{ id: ID, title: "Pinned reading", forLesson: true, chapters: [{ title: "Full text", paragraphs: PARAS }] }]);

async function setPlace(n) {
  await p.evaluate(async ({ id, n }) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((prof) => {
      prof.bookProgress = prof.bookProgress || {};
      const at = "2026-12-10T09:00:00.000Z";
      if (n === 0) delete prof.bookProgress["custom:" + id];
      else prof.bookProgress["custom:" + id] = { typed: Object.fromEntries(Array.from({ length: n }, (_, i) => [`0:p${i}`, { wpm: 40, acc: 99, at }])), lastChapter: 0, lastPage: 0, lastParagraphId: `p${n - 1}` };
      return prof;
    });
  }, { id: ID, n });
}

async function card() {
  await p.goto(B + "/lessons/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#user-lessons-grid .lesson-row", { timeout: 30000 });
  await p.waitForTimeout(400);
  return p.evaluate(() => {
    const a = document.querySelector("#user-lessons-grid .lesson-row");
    return { href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim() };
  });
}

console.log("\n## The card follows the place, wherever it is");
const wants = [{ n: 3, pct: "30% typed" }, { n: 7, pct: "70% typed" }, { n: 0, pct: null }];
for (const want of wants) {
  await setPlace(want.n);
  const { href, text } = await card();
  chk(href === `/practice/?book=custom%3A${ID}`, `${want.n} parts typed → the card links to the text's place, in the reader`, href);
  chk(text.includes("10 parts") && !/segment|resuming/i.test(text), "…and counts its parts, with no word of segments", JSON.stringify(text));
  if (want.pct) chk(text.includes(want.pct), `…and says how much is typed (${want.pct})`, JSON.stringify(text));
  else chk(!/typed/.test(text), "…and says nothing of progress when nothing is typed", JSON.stringify(text));
}

console.log("\n## All of it typed");
await setPlace(10);
chk((await card()).text.includes("finished"), "a text typed to its end reads finished", "");

console.log("\n## The link actually lands where typing stopped");
await setPlace(3);
const { href } = await card();
await p.goto(B + href, { waitUntil: "domcontentloaded" });
await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
const landed = await typingTarget(p);
chk(landed.startsWith(PARAS[3]) && !landed.includes(PARAS[2]),
  "following the card puts paragraph 3, the first not typed, on the typing surface, not paragraph 0",
  landed.slice(0, 60) + " …");
await p.goto(B + "/practice/?mode=custom&custom=" + ID + "&seg=99", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
chk((await typingTarget(p)) === PARAS[9], "an old address with a part past the end goes to the last part, not off the edge", "");

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
