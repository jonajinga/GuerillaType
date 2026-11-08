#!/usr/bin/env node
/* Coming back to the spot where a long text was left, and marks only
   for what was typed to its end (engine/resume-spot.js; the owner's
   request of 1 November 2026).

     A. The early script's cut (window.__ttSpotSlice, a hand copy in
        partials/practice/typing-shell.njk) and the module's
        (sliceTarget) agree on strings and paragraph lists, at every
        offset of each sample.
     B. A book page: type part of it and leave the page. The spot is in
        the profile. Open the page again: the text starts at the spot,
        drawn so before the module loads (the early script) and typed
        so by the engine, and a note says so. Restart starts the page
        from the top.
     C. A book paragraph typed part way and ended with Esc is not marked
        typed (it was, however little was typed); typed to its end, it
        is, and its spot is cleared.
     D. A poem by its id: leave it part way, come back to the spot,
        finish it, and it is marked typed and its spot cleared.
     E. The same for a parable by its id, the whole fable and then its
        moral as a second paragraph: The Tortoise and the Hare.
     F. A quote by its id (the owner's request of 8 November 2026: every
        kind of text kept to the character): left part way, it opens at
        the spot, drawn so before the module loads; finished, its spot
        is cleared.
     G. An idiom by its id, the same.
     H. A segment of one of your texts: left part way, the segment
        opens at the spot.
     I. A library book in the reader: where typing stopped is marked,
        the reader opens there when typing is newer than reading, and
        Type this book types from that very character.

   Run against a built site:
     python3 -m http.server 8765 -d _site
     BASE_URL=http://127.0.0.1:8765 node scripts/check-resume-spot.mjs */

import { chromium } from "./lib/gate-browser.mjs";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
/* Literature keeps its curly quotes and dashes, and a person types each
   with its plain key (engine/plain-keys.js). Playwright sends a
   character with no key as text input, which the capture takes for an
   echo of the key before it when it comes within 50 ms
   (input-capture.js), so the gate types the plain keys, as a person does. */
import { keyFor } from "../src/assets/js/engine/plain-keys.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("BASE_URL is not set; skipping (this gate needs a built site served locally)."); process.exit(0); }

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));

const ready = async () => {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0, null, { timeout: 15000 });
};
const target = () => p.evaluate(() => window.__tt.target);
const typeN = async (n) => {
  await p.click(".tt-stage").catch(() => {});
  const t = await target();
  for (let i = 0; i < n && i < t.length; i++) await p.keyboard.type(keyFor(t[i], true), { delay: 25 });
  return t;
};
const resumeMap = () => p.evaluate(async () => ((await import("/assets/js/profiles.js")).getActive() || {}).resume || {});
const firstNonSpace = (t, o) => { while (o < t.length && /\s/.test(t[o])) o++; return o; };

/* ---------------------------------------------------------------- A */
console.log("\nA. the early script's cut and the module's agree");
await p.goto(B + "/practice/?book=" + readdirSync(resolve("_site/library"), { withFileTypes: true }).find((d) => d.isDirectory()).name + "&ch=0&page=0", { waitUntil: "load" });
await ready();
const agree = await p.evaluate(async () => {
  const { sliceTarget } = await import("/assets/js/engine/resume-spot.js");
  const early = window.__ttSpotSlice;
  if (typeof early !== "function") return { early: false };
  const samples = ["hello world, again", "  lead and trail  ", ["First paragraph here.", "Second one.", "Third"], ["ab ", " cd", "ef"], ["one"], ""];
  let n = 0, bad = [];
  for (const s of samples) {
    const len = Array.isArray(s) ? s.reduce((t, x, i) => t + x.length + (i ? 1 : 0), 0) : s.length;
    for (let o = -1; o <= len + 1; o++) {
      n++;
      const a = JSON.stringify(sliceTarget(s, o)), b = JSON.stringify(early(s, o));
      if (a !== b) bad.push([s, o, a, b]);
    }
  }
  return { early: true, n, bad: bad.slice(0, 3) };
});
chk(agree.early && agree.n > 50 && agree.bad.length === 0, "A. at every offset of six samples, the two cuts are the same", JSON.stringify(agree));

/* ---------------------------------------------------------------- B */
console.log("\nB. a book page, left part way, opens at the spot");
const slug = readdirSync(resolve("_site/library"), { withFileTypes: true }).find((d) => d.isDirectory()).name;
const pageUrl = `/practice/?book=${encodeURIComponent(slug)}&ch=0&page=0`;
const key = `b:${slug}:0:p0`;
await p.goto(B + pageUrl, { waitUntil: "load" });
await p.evaluate(() => localStorage.clear());
await p.goto(B + pageUrl, { waitUntil: "load" });
await ready();
const full = await typeN(37);
await p.waitForTimeout(200);
await p.goto(B + "/privacy/", { waitUntil: "load" });
const saved = (await resumeMap())[key];
chk(saved && saved.offset === 37 && saved.len === full.length, "B. leaving the page saves the spot: 37 characters into the page", JSON.stringify(saved));

await p.goto(B + pageUrl, { waitUntil: "domcontentloaded" });
const drawnEarly = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char"); return c.length ? [...c].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
await ready();
const o = firstNonSpace(full, 37);
const resumed = await target();
chk(resumed === full.slice(o), "B. opened again, the page starts at the spot", JSON.stringify({ want: full.slice(o, o + 30), got: resumed.slice(0, 30) }));
chk(!!drawnEarly && full.slice(o).replace(/\s+/g, " ").startsWith(drawnEarly.replace(/\s+/g, " ").slice(0, 25)), "B. and is drawn from the spot before the page's script loads, so nothing jumps", JSON.stringify((drawnEarly || "").slice(0, 30)));
const note = await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
chk(/Back where you stopped, \d+% of the way in\./.test(note), "B. a note says it is back where you stopped", note);
await p.evaluate(() => window.ttRestart && window.ttRestart());
await ready();
chk(await target() === full, "B. Restart starts the page from the top");

/* ---------------------------------------------------------------- C */
console.log("\nC. a paragraph is marked typed only when typed to its end");
const bookIndex = JSON.parse(readFileSync(resolve(`_site/data/books/${slug}/index.json`), "utf8"));
// A book in one part carries it in its outline (scripts/lib/book-parts.mjs).
const part = bookIndex.chapters[0].part === 0 && bookIndex.text ? bookIndex.text : JSON.parse(readFileSync(resolve(`_site/data/books/${slug}/${bookIndex.chapters[0].part}.json`), "utf8"));
const raw = part.chapters[0 - part.first] || [];
const paras = raw.map((x, i) => (typeof x === "string" ? { id: "p" + i, text: x } : x));
const short = paras.find((x) => x.text.length > 20 && x.text.length < 160) || paras[0];
const paraUrl = `/practice/?book=${encodeURIComponent(slug)}&ch=0&p=${encodeURIComponent(short.id)}`;
const marks = () => p.evaluate((s) => { const bp = (((window.__ttProf = null), JSON.parse(localStorage.getItem("tt:profiles") || "[]"))[0] || {}).bookProgress || {}; return Object.keys((bp[s] || {}).typed || {}); }, slug);
await p.goto(B + paraUrl, { waitUntil: "load" });
await ready();
const pt = await typeN(12);
await p.keyboard.press("Escape");
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
chk(!(await marks()).includes(`0:${short.id}`), "C. twelve characters and Esc: the paragraph is not marked typed", JSON.stringify(await marks()));
chk(((await resumeMap())[`b:${slug}:0:${short.id}`] || {}).offset === 12, "C. and its spot is saved", JSON.stringify((await resumeMap())[`b:${slug}:0:${short.id}`]));
await p.goto(B + paraUrl, { waitUntil: "load" });
await ready();
const rest = await target();
chk(rest === pt.slice(firstNonSpace(pt, 12)), "C. opened again, it starts where it was left", JSON.stringify(rest.slice(0, 20)));
await p.click(".tt-stage").catch(() => {});
for (const ch of rest) await p.keyboard.type(keyFor(ch, true), { delay: 20 });
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
await p.waitForTimeout(300);
chk((await marks()).includes(`0:${short.id}`), "C. typed to its end, it is marked typed", JSON.stringify(await marks()));
chk(((await resumeMap())[`b:${slug}:0:${short.id}`] || {}).offset === 0, "C. and its spot is cleared", JSON.stringify((await resumeMap())[`b:${slug}:0:${short.id}`]));

/* ---------------------------------------------------------------- D */
console.log("\nD. a poem by its id");
const poems = JSON.parse(readFileSync(resolve("_site/data/poetry.json"), "utf8"));
const poem = poems.filter((x) => x.text && x.text.length > 80 && x.text.length < 400)[0];
const poemUrl = `/practice/?mode=poem&pid=${encodeURIComponent(poem.id)}`;
await p.goto(B + poemUrl, { waitUntil: "load" });
await ready();
const pfull = await typeN(25);
await p.goto(B + "/privacy/", { waitUntil: "load" });
chk(((await resumeMap())[`poem:${poem.id}`] || {}).offset === 25, "D. leaving a poem part way saves its spot", JSON.stringify((await resumeMap())[`poem:${poem.id}`]));
await p.goto(B + poemUrl, { waitUntil: "load" });
await ready();
const prest = await target();
chk(prest === pfull.slice(firstNonSpace(pfull, 25)), "D. opened again, it starts at the spot", JSON.stringify(prest.slice(0, 20)));
await p.click(".tt-stage").catch(() => {});
for (const ch of prest) await p.keyboard.type(keyFor(ch, true), { delay: 20 });
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 }).catch(() => {});
await p.waitForTimeout(300);
const done = await p.evaluate(async (id) => { const a = (await import("/assets/js/profiles.js")).getActive() || {}; return { typed: !!(a.corpusProgress && a.corpusProgress.poem && a.corpusProgress.poem[id]), spot: (a.resume || {})["poem:" + id] }; }, poem.id);
chk(done.typed && done.spot && done.spot.offset === 0, "D. finished, the poem is marked typed and its spot cleared", JSON.stringify(done));

/* ---------------------------------------------------------------- E */
/* The fable the owner named when the parables were made whole (2
   November 2026): it used to stop before the race. Whole, it is a
   story and a moral, typed as two paragraphs, long enough to leave in
   the middle. */
console.log("\nE. a whole parable and its moral, by its id");
const parables = JSON.parse(readFileSync(resolve("_site/data/parables.json"), "utf8"));
const fable = parables.find((x) => x.id === "p-aesop-tortoise");
const fableUrl = `/practice/?mode=parable&pid=${fable.id}`;
await p.goto(B + fableUrl, { waitUntil: "load" });
await ready();
chk(await target() === `${fable.text} ${fable.moral}`, "E. the surface holds the whole story and then its moral", `${(await target()).length} characters`);
const ffull = await typeN(300);
await p.goto(B + "/privacy/", { waitUntil: "load" });
const fspot = (await resumeMap())[`parable:${fable.id}`] || {};
chk(fspot.offset === 300 && fspot.len === ffull.length, "E. leaving it part way saves its spot, against the whole text's length", JSON.stringify(fspot));
await p.goto(B + fableUrl, { waitUntil: "domcontentloaded" });
const fdrawn = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char"); return c.length ? [...c].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
await ready();
const frest = await target();
chk(frest === ffull.slice(firstNonSpace(ffull, 300)), "E. opened again, it starts at the spot", JSON.stringify(frest.slice(0, 20)));
chk(!!fdrawn && frest.replace(/\s+/g, " ").startsWith(fdrawn.replace(/\s+/g, " ").slice(0, 25)), "E. and is drawn from the spot before the page's script loads", JSON.stringify((fdrawn || "").slice(0, 25)));
chk(await p.evaluate(() => document.querySelectorAll(".tt-text .tt-paragraph").length) === 2, "E. the moral is still its own paragraph");
await p.click(".tt-stage").catch(() => {});
for (const ch of frest) await p.keyboard.type(keyFor(ch, true), { delay: 15 });
await p.waitForSelector("#tt-results:not([hidden])", { timeout: 20000 }).catch(() => {});
await p.waitForTimeout(300);
const fdone = await p.evaluate(async (id) => { const a = (await import("/assets/js/profiles.js")).getActive() || {}; return { typed: !!(a.corpusProgress && a.corpusProgress.parable && a.corpusProgress.parable[id]), spot: (a.resume || {})["parable:" + id] }; }, fable.id);
chk(fdone.typed && fdone.spot && fdone.spot.offset === 0, "E. finished through its moral, the parable is marked typed and its spot cleared", JSON.stringify(fdone));


/* ---------------------------------------------------------------- F */
console.log("\nF. a quote by its id");
const quotes = JSON.parse(readFileSync(resolve("_site/data/quotes.json"), "utf8"));
const quote = quotes.filter((x) => x.text && !/\n/.test(x.text) && x.text.length > 120 && x.text.length < 300)[0];
const quoteUrl = `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(quote.id)}&from=quote`;
await p.goto(B + quoteUrl, { waitUntil: "load" });
await ready();
const qfull = await typeN(40);
await p.goto(B + "/privacy/", { waitUntil: "load" });
chk(((await resumeMap())[`quote:${quote.id}`] || {}).offset === 40, "F. leaving a quote part way saves its spot", JSON.stringify((await resumeMap())[`quote:${quote.id}`]));
await p.goto(B + quoteUrl, { waitUntil: "domcontentloaded" });
const qdrawn = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char"); return c.length ? [...c].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
await ready();
const qrest = await target();
chk(qrest === qfull.slice(firstNonSpace(qfull, 40)), "F. opened again, it starts at the spot", JSON.stringify(qrest.slice(0, 20)));
chk(!!qdrawn && qrest.replace(/\s+/g, " ").startsWith(qdrawn.replace(/\s+/g, " ").slice(0, 20)), "F. and is drawn from the spot before the page's script loads", JSON.stringify((qdrawn || "").slice(0, 20)));
await p.click(".tt-stage").catch(() => {});
for (const ch of qrest) await p.keyboard.type(keyFor(ch, true), { delay: 15 });
await p.waitForSelector("#tt-results:not([hidden])", { timeout: 20000 }).catch(() => {});
await p.waitForTimeout(300);
chk(((await resumeMap())[`quote:${quote.id}`] || {}).offset === 0, "F. finished, its spot is cleared");
/* The reader page: the quote's place marked, and Type this quote from it. */
await p.goto(B + quoteUrl, { waitUntil: "load" });
await ready();
await typeN(30);
await p.goto(B + `/read/?quote=${encodeURIComponent(quote.id)}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 15000 });
const qr = await p.evaluate(() => ({ here: (() => { const h = document.querySelector(".reader__here"); if (!h) return ""; const c = h.cloneNode(true); c.querySelectorAll("[data-hl-ui]").forEach((x) => x.remove()); return c.textContent; })(), type: document.querySelector(".reader__type").getAttribute("href") }));
const qat = firstNonSpace(qfull, 30);
chk(!!qr.here && qfull.slice(qat).startsWith(qr.here) && new URL(qr.type, B).searchParams.get("at") === String(qat), "F. the reader marks where typing stopped, and Type this quote types from there", JSON.stringify(qr));

/* ---------------------------------------------------------------- G */
console.log("\nG. an idiom by its id");
const idioms = JSON.parse(readFileSync(resolve("_site/data/idioms.json"), "utf8"));
const idiom = idioms.slice().sort((a, b) => b.text.length - a.text.length)[0];
const idiomUrl = `/practice/?mode=idiom&iid=${encodeURIComponent(idiom.id)}&from=idiom`;
await p.goto(B + idiomUrl, { waitUntil: "load" });
await ready();
const ifull = await typeN(12);
await p.goto(B + "/privacy/", { waitUntil: "load" });
chk(((await resumeMap())[`idiom:${idiom.id}`] || {}).offset === 12, "G. leaving an idiom part way saves its spot", JSON.stringify((await resumeMap())[`idiom:${idiom.id}`]));
await p.goto(B + idiomUrl, { waitUntil: "load" });
await ready();
chk(await target() === ifull.slice(firstNonSpace(ifull, 12)), "G. opened again, it starts at the spot", JSON.stringify((await target()).slice(0, 20)));

/* ---------------------------------------------------------------- H */
console.log("\nH. a segment of one of your texts");
const own = await p.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  const s = "The lamp on the desk burned low while the rain kept on at the window. ";
  const raw = Array.from({ length: 6 }, (_, i) => `Paragraph ${i + 1}. ` + s.repeat(5)).join("\n\n");
  const r = await ct.saveText({ title: "Rain at the window", raw });
  return { id: r.id, segs: (await ct.getSegments(r.id)).length };
});
const segUrl = `/practice/?mode=custom&custom=${encodeURIComponent(own.id)}&seg=1`;
await p.goto(B + segUrl, { waitUntil: "load" });
await ready();
const sfull = await typeN(33);
await p.goto(B + "/privacy/", { waitUntil: "load" });
chk(own.segs > 2 && ((await resumeMap())[`b:custom:${own.id}:s:1`] || {}).offset === 33, "H. leaving a segment part way saves its spot, filed under the text", JSON.stringify({ segs: own.segs, spot: (await resumeMap())[`b:custom:${own.id}:s:1`] }));
await p.goto(B + segUrl, { waitUntil: "load" });
await ready();
chk(await target() === sfull.slice(firstNonSpace(sfull, 33)), "H. opened again, it starts at the spot", JSON.stringify((await target()).slice(0, 20)));

/* ---------------------------------------------------------------- I */
console.log("\nI. a library book in the reader");
{
  const bslug = slug;
  const bpage = `/practice/?book=${encodeURIComponent(bslug)}&ch=0&page=1`;
  await p.goto(B + bpage, { waitUntil: "load" });
  await ready();
  const bfull = await typeN(45);
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  await p.goto(B + `/read/?book=${encodeURIComponent(bslug)}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__here", { timeout: 15000 }).catch(() => {});
  const br = await p.evaluate(() => ({ here: (() => { const h = document.querySelector(".reader__here"); if (!h) return ""; const c = h.cloneNode(true); c.querySelectorAll("[data-hl-ui]").forEach((x) => x.remove()); return c.textContent; })(), type: document.querySelector(".reader__type").getAttribute("href"), top: (() => { const r = document.querySelector(".reader__para.is-here"); return r ? Math.round(r.getBoundingClientRect().top) : null; })() }));
  const bat = firstNonSpace(bfull, 45);
  const tu = new URL(br.type, B);
  chk(!!br.here && bfull.slice(bat).startsWith(br.here) && br.top != null && br.top < 900, "I. the reader opens at the paragraph where typing stopped, the word marked", JSON.stringify(br));
  chk(tu.searchParams.get("page") === "1" && tu.searchParams.get("at") === String(bat), "I. Type this book types from that very character", br.type);
  await p.click(".reader__type");
  await ready();
  chk(await target() === bfull.slice(bat), "I. and does", JSON.stringify((await target()).slice(0, 20)));
}

chk(errs.length === 0, "no page errors", errs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
