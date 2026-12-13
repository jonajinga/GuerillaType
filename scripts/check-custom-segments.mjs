/* Parts. A part of a text of yours is one paragraph, typed in the book
   reader's paragraph mode (release 486); a segment is no longer a thing a
   person meets. This holds down what that means:

     A. A part is a paragraph: the old address ?mode=custom&custom=<id>&seg=N
        opens part N in the reader, counted over every paragraph of the
        text and held to the last, and types that paragraph alone.
     B. No heading and no title is typed. The title is the way back and
        the chapter is in the header; the words typed are the paragraph.
     C. A run of a part marks it typed, and the list says so (the share),
        the text's page says so (its Continue opens where typing stopped,
        the line and the contents), and Where you left off names it.
     D. The address with no seg opens the text's place.
     E. Parts are not listed on their own any more (release 487): the
        text's page lists its chapters, each a link to its first page,
        with a bar on the one part typed, and never says "segment".
     F. The last part ends the text: Continue goes back to the text's page.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-custom-segments.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { openTexts, openText, seedTexts, typeAll, typingTarget } from "./lib/texts-pages.mjs";

const B = process.env.BASE_URL;
if (!B) { console.log("custom-segments: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));

await p.goto(B + "/license/", { waitUntil: "domcontentloaded" });
await p.evaluate(() => { localStorage.clear(); localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
await seedTexts(p, [{
  id: "c_big", title: "Big PDF",
  chapters: [
    { title: "Opening Words", paragraphs: ["Alpha one text.", "Bravo two text."] },
    { title: "Second Words", paragraphs: ["Charlie three text.", "Delta four text."] },
  ],
}]);

const land = async (url) => {
  await p.goto(B + url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 20000 });
  return { url: new URL(p.url()), target: await typingTarget(p) };
};

// A. the old address lands on the part
const a2 = await land("/practice/?mode=custom&custom=c_big&seg=2");
chk(a2.url.searchParams.get("book") === "custom:c_big" && a2.url.searchParams.get("ch") === "1" && a2.url.searchParams.get("p") === "p0",
  "seg=2 lands on part 2 (the first paragraph of the second chapter), in the reader", a2.url.search);
chk(a2.target === "Charlie three text.", "…and types that paragraph alone", JSON.stringify(a2.target));
const a9 = await land("/practice/?mode=custom&custom=c_big&seg=99");
chk(a9.url.searchParams.get("ch") === "1" && a9.url.searchParams.get("p") === "p1" && a9.target === "Delta four text.", "a part past the end is held to the last part", a9.url.search);
const a0 = await land("/practice/?mode=custom&custom=c_big&seg=0");
chk(a0.target === "Alpha one text.", "seg=0 is the first part", JSON.stringify(a0.target));

// B. no heading or title is typed
chk(!/Opening|Second|Big PDF/i.test(a0.target + a2.target), "no heading and no title is typed");
const head = await p.evaluate(() => ({
  back: (document.getElementById("tt-back-link") || {}).textContent,
  cap: (document.getElementById("tt-caption") || {}).textContent,
}));
chk((head.back || "").trim() === "Big PDF", "the title is the way back", JSON.stringify(head.back));
chk(/Part 1\/4/.test(head.cap || ""), "under the text: the part's number in the whole text", JSON.stringify(head.cap));
await land("/practice/?mode=custom&custom=c_big&seg=3");
chk(/Part 4\/4/.test(await p.textContent("#tt-caption")), "seg=3 reads Part 4/4");

// C. a run marks the part typed
await land("/practice/?mode=custom&custom=c_big&seg=0");
await typeAll(p);
const next = await p.waitForSelector("#tt-next-page", { timeout: 10000 }).then((h) => h.getAttribute("href")).catch(() => null);
chk(!!next && /p=p1/.test(next) && /ch=0/.test(next), "Continue goes on to the next part", next || "(missing)");
await openTexts(p, B);
await p.waitForSelector("#text-c_big .saved-item__fact");
const fact = await p.textContent("#text-c_big .saved-item__fact");
chk(/^25%/.test(fact.trim()), "the list shows one part of four typed", JSON.stringify(fact.trim()));
const lo = await p.textContent("#left-off-line");
chk(/^Chapter 1\/2/.test(lo), "Where you left off names the chapter of a text of two", JSON.stringify(lo));
await openText(p, B, "c_big");
const row = await p.evaluate(() => ({ text: document.querySelector("#tp-continue").textContent.trim(), href: document.querySelector("#tp-continue").getAttribute("href"), line: (() => { const c = document.querySelector("#tp-line").cloneNode(true); c.querySelectorAll(".visually-hidden").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); })() }));
chk(row.text === "Continue" && /book=custom/.test(row.href), "the page's button reads Continue and opens the reader", JSON.stringify(row));
chk(row.line === "Chapter 1/2 · 25%", "…and its line says Chapter 1/2 · 25%", JSON.stringify(row.line));

// D. the place
const d = await land(row.href);
chk(d.target === "Bravo two text.", "Continue opens where typing stopped, after the part typed", JSON.stringify(d.target));
const d2 = await land("/practice/?mode=custom&custom=c_big");
chk(d2.target === "Bravo two text." && d2.url.searchParams.get("book") === "custom:c_big", "the old address with no part opens the place", d2.url.search);

// E. the contents, in place of Choose part
await openText(p, B, "c_big");
const rows = await p.$$eval("#tp-rows a.tp-row", (as) => as.map((a) => ({ name: a.querySelector(".tp-row__name").textContent.trim(), href: a.getAttribute("href"), bar: a.querySelector(".tp-row__bar")?.getAttribute("aria-valuenow") || null, cur: a.getAttribute("aria-current") })));
chk(rows.length === 2 && rows.map((r) => r.name).join() === "Opening Words,Second Words", "the contents list the two chapters, in order", JSON.stringify(rows.map((r) => r.name)));
chk(rows[1].href.includes("ch=1") && rows[1].href.includes("page=0"), "a row opens its chapter's first page in the reader", rows[1].href);
chk(rows[0].bar === "50" && rows[1].bar === null && rows[0].cur === "true", "the chapter with a part typed has a bar, and is the current one", JSON.stringify(rows.map((r) => [r.bar, r.cur])));
chk(!/segment/i.test(await p.textContent("#tp-body")) && !(await p.$('[data-action="segments"]')), "the page says nothing of a segment, and offers no Choose part");

// F. the last part
await land("/practice/?mode=custom&custom=c_big&seg=3");
await typeAll(p);
const end = await p.waitForSelector("#tt-next-page", { timeout: 10000 }).then((h) => h.getAttribute("href")).catch(() => null);
chk(!!end && /\/texts\/text\/#c_big$/.test(end), "after the last part, Continue goes back to the text's page", end || "(missing)");

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
