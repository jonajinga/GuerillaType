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
     H. A part of one of your texts (a paragraph, typed in the reader's
        paragraph mode; the old ?seg= address goes on to it): left part
        way, the part opens at the spot.
     I. A library book in the reader: where typing stopped is marked,
        the reader opens there when typing is newer than reading, and
        Type this book, in More, types from that very character.
     J. Continue on the book's page opens the view and the character
        where typing stopped.
     K. On a phone (the owner's report of 22 November 2026): type part
        of a page, go back by the way back. The book's page shows the
        part typed and a line at the spot; the results card of a run
        ended part way says Continue and goes back to the same page;
        Continue opens it at the spot, and the four lines on show hold
        the cursor, not the start of the page.

   And every text opened at its spot still shows what came before it
   (the owner's report of 9 November 2026: the words typed before were
   gone from the page): in the DOM, drawn as typed, and drawn so by the
   early script too, with the cursor on the kept character. It counts
   for nothing: the engine's text starts at the spot, Backspace stops
   there, and a run typed on from it counts only its own keys.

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
/* The characters drawn on the surface, as text: those still to type,
   or (before) those a resumed run left behind. */
const drawnText = (before) => p.evaluate((b) => [...document.querySelectorAll(`#tt-text .tt-char${b ? ".tt-char--before" : ":not(.tt-char--before)"}`)].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""), before);
const flat = (s) => String(s).replace(/\s+/g, " ");
/* What a resumed run shows before its spot: the whole text up to the
   spot, drawn as typed (the class and the color of a typed letter), and
   the cursor on the spot's character. */
const priorShown = (label, full, at) => p.waitForTimeout(500).then(() => p.evaluate(() => {
  const r = window.__tt.renderer;
  const bs = [...document.querySelectorAll("#tt-text .tt-char--before")];
  const letter = bs.find((e) => !e.classList.contains("tt-char--space"));
  const probe = document.createElement("span");
  probe.className = "tt-char tt-char--correct";
  probe.textContent = "x";
  (letter ? letter.parentNode : document.getElementById("tt-text")).appendChild(probe);
  const typedColor = getComputedStyle(probe).color;
  probe.remove();
  const caret = document.querySelector("#tt-text .tt-caret").getBoundingClientRect();
  const first = r.chars[0].el.getBoundingClientRect();
  return {
    n: bs.length,
    typed: bs.every((e) => e.classList.contains("tt-char--correct")),
    color: letter ? getComputedStyle(letter).color === typedColor : false,
    caretOn: Math.abs(caret.left - first.left) < 3 && Math.abs(caret.top - first.top) < first.height,
    cursor: window.__tt.cursor,
  };
})).then(async (got) => {
  const shown = await drawnText(true);
  chk(got.n === at && flat(shown) === flat(full.slice(0, at)) && got.typed && got.color, `${label}: the text before the spot is still on the page, drawn as typed`, JSON.stringify({ want: full.slice(Math.max(0, at - 30), at), got: shown.slice(-30), n: got.n, at, typed: got.typed, color: got.color }));
  chk(got.caretOn && got.cursor === 0, `${label}: the cursor is on the kept character`, JSON.stringify(got));
});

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
  /* And what each leaves before the spot (textBefore and its hand copy). */
  const { textBefore } = await import("/assets/js/engine/resume-spot.js");
  const eb = window.__ttSpotBefore;
  if (typeof eb !== "function") return { early: true, before: false };
  for (const s of samples) {
    const len = Array.isArray(s) ? s.reduce((t, x, i) => t + x.length + (i ? 1 : 0), 0) : s.length;
    for (let o = 1; o < len; o++) {
      const c = sliceTarget(s, o);
      if (!c) continue;
      n++;
      const a = JSON.stringify(textBefore(s, c.offset)), b = JSON.stringify(eb(s, c.offset));
      const back = textBefore(s, c.offset);
      const sum = back.paras.reduce((t, x) => t + x.length + 1, 0) + back.lead.length;
      if (a !== b || sum !== c.offset) bad.push([s, o, a, b, sum]);
    }
  }
  return { early: true, n, bad: bad.slice(0, 3) };
});
chk(agree.early && agree.n > 50 && agree.bad.length === 0, "A. at every offset of six samples, the two cuts are the same, and so is what each leaves before the spot", JSON.stringify(agree));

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
/* The first text drawn, and what is drawn before its spot, at the same
   moment, with whether the page's script had drawn it yet. */
const firstDraw = await p.waitForFunction(() => {
  const text = (sel) => [...document.querySelectorAll(sel)].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("");
  const c = document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)");
  return c.length ? { text: text("#tt-text .tt-char:not(.tt-char--before)"), prior: text("#tt-text .tt-char--before"), booted: !!window.__ttBooted } : null;
}, null, { timeout: 15000, polling: 5 }).then((h) => h.jsonValue()).catch(() => null);
const drawnEarly = firstDraw && firstDraw.text;
await ready();
const o = firstNonSpace(full, 37);
const resumed = await target();
chk(resumed === full.slice(o), "B. opened again, the page starts at the spot", JSON.stringify({ want: full.slice(o, o + 30), got: resumed.slice(0, 30) }));
chk(!!drawnEarly && full.slice(o).replace(/\s+/g, " ").startsWith(drawnEarly.replace(/\s+/g, " ").slice(0, 25)), "B. and is drawn from the spot before the page's script loads, so nothing jumps", JSON.stringify((drawnEarly || "").slice(0, 30)));
const note = await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
chk(/Back where you stopped, \d+% of the way in\./.test(note), "B. a note says it is back where you stopped", note);
await priorShown("B", full, o);
/* The early script draws it too, when it drew the page before the
   module took over. */
chk(!!firstDraw && (firstDraw.booted || flat(firstDraw.prior) === flat(full.slice(0, o))), "B. and the early script draws it the same, so nothing jumps", JSON.stringify(firstDraw && { booted: firstDraw.booted, prior: firstDraw.prior.slice(-30) }));
await p.click(".tt-stage").catch(() => {});
await p.keyboard.press("Backspace");
await p.keyboard.press("Backspace");
const back = await p.evaluate(() => ({ cursor: window.__tt.cursor, n: window.__tt.renderer.before.length, keys: window.__tt.totalKeystrokes, errors: window.__tt.errors }));
chk(back.cursor === 0 && back.n === o && back.errors === 0, "B. Backspace stops at the spot: the text before it stays as it was", JSON.stringify(back));
await p.evaluate(() => window.ttRestart && window.ttRestart());
await ready();
chk(await target() === full, "B. Restart starts the page from the top");
chk(await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char--before").length) === 0, "B. and draws nothing as typed");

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
await priorShown("C", pt, firstNonSpace(pt, 12));
await p.click(".tt-stage").catch(() => {});
for (const ch of rest) await p.keyboard.type(keyFor(ch, true), { delay: 20 });
const counted = await p.evaluate(() => ({ keys: window.__tt.totalKeystrokes, right: window.__tt.correctChars, errors: window.__tt.errors }));
chk(counted.keys === Array.from(rest).length && counted.errors === 0, "C. typed on to its end, the run counts only the keys typed from the spot", JSON.stringify({ ...counted, rest: Array.from(rest).length }));
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
await p.waitForTimeout(300);
chk((await marks()).includes(`0:${short.id}`), "C. typed to its end, it is marked typed", JSON.stringify(await marks()));
chk(((await resumeMap())[`b:${slug}:0:${short.id}`] || {}).offset === 0, "C. and its spot is cleared", JSON.stringify((await resumeMap())[`b:${slug}:0:${short.id}`]));

/* A paragraph typed alone, then Type this page: the page starts at the
   first paragraph not yet typed (the owner, 24 November 2026). */
console.log("\nC2. a paragraph typed alone is remembered by its page");
{
  const first = paras[0], second = paras[1];
  if (first && second && first.text.length < 700) {
    await p.goto(B + `/practice/?book=${encodeURIComponent(slug)}&ch=0&p=${encodeURIComponent(first.id)}`, { waitUntil: "load" });
    await ready();
    const ft = await target();
    await p.click(".tt-stage").catch(() => {});
    for (const ch of ft) await p.keyboard.type(keyFor(ch, true), { delay: 15 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(300);
    chk((await marks()).includes(`0:${first.id}`), "C2. the first paragraph, typed alone to its end, is marked typed", JSON.stringify(await marks()));
    /* The page's own spot from B is cleared, so only the mark can say where to start. */
    await p.evaluate((k) => { const all = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); if (all[0] && all[0].resume) delete all[0].resume[k]; localStorage.setItem("tt:profiles", JSON.stringify(all)); }, key);
    await p.goto(B + pageUrl, { waitUntil: "load" });
    await ready();
    const start = (await target()).replace(/\s+/g, " ").slice(0, 25);
    chk(start === second.text.replace(/\s+/g, " ").trim().slice(0, 25), "C2. Type this page then starts at the second paragraph", JSON.stringify({ want: second.text.slice(0, 25), got: start }));
    const note2 = await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "");
    chk(/Starting at the first paragraph you have not typed\./.test(note2), "C2. and a note says so", note2);
    await p.evaluate(() => window.ttRestart && window.ttRestart());
    await ready();
    chk((await target()).replace(/\s+/g, " ").startsWith(first.text.replace(/\s+/g, " ").trim().slice(0, 25)), "C2. Restart begins the page from the top");
  } else console.log("  (skipped: the first page has one paragraph, or a long first one)");
}

/* ---------------------------------------------------------------- C3 */
console.log("\nC3. a page typed in two visits is wholly typed (hard test, December 12, 2026)");
{
  /* Type part of a page, leave, come back, finish it: the paragraphs typed on the first visit
     are marked typed, as they are when the page is typed straight through. A page left by
     leaving is not a run: nothing is recorded for it but its spot. */
  const typedKeys = (slugOf) => p.evaluate((sl) => { const bp = (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).bookProgress || {}; return Object.keys((bp[sl] || {}).typed || {}).sort(); }, slugOf);
  const twoVisits = async (label, url, slugOf, want, firstVisitFraction) => {
    await p.goto(B + url, { waitUntil: "load" });
    await p.evaluate((sl) => { const all = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); if (all[0]) { if (all[0].bookProgress) delete all[0].bookProgress[sl]; if (all[0].resume) for (const k of Object.keys(all[0].resume)) if (k.startsWith(`b:${sl}:`)) delete all[0].resume[k]; } localStorage.setItem("tt:profiles", JSON.stringify(all)); }, slugOf);
    await p.goto(B + url, { waitUntil: "load" });
    await ready();
    const t = await target();
    await typeN(Math.floor(t.length * firstVisitFraction));
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    chk((await typedKeys(slugOf)).length === 0, `${label}: leaving a page part way marks nothing`, JSON.stringify(await typedKeys(slugOf)));
    await p.goto(B + url, { waitUntil: "load" });
    await ready();
    const rest = await target();
    await p.click(".tt-stage").catch(() => {});
    for (const ch of rest) await p.keyboard.type(keyFor(ch, true), { delay: 12 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(300);
    const got = await typedKeys(slugOf);
    const whole = want ? JSON.stringify(got) === JSON.stringify(want) : got.length >= 2 && got.every((k, i) => k === `0:p${i}`);
    chk(whole, `${label}: finished on a second visit, every paragraph of the page is typed`, JSON.stringify({ want, got }));
  };
  const ownTwo = await p.evaluate(async () => {
    const ct = await import("/assets/js/engine/custom-text.js");
    const raw = ["The lamp on the desk burned low.", "The rain kept on at the window all night.", "Nobody came by the road that evening.", "At last the kettle began to sing."].join("\n\n");
    const r = await ct.saveText({ title: "Two visits", raw });
    return r.id;
  });
  const ownSlug = `custom:${ownTwo}`;
  const ownUrl = `/practice/?book=${encodeURIComponent(ownSlug)}&ch=0&page=0`;
  await twoVisits("C3. your text, stopped in the third paragraph", ownUrl, ownSlug, ["0:p0", "0:p1", "0:p2", "0:p3"], 0.6);
  await twoVisits("C3. your text, stopped just after the first paragraph", ownUrl, ownSlug, ["0:p0", "0:p1", "0:p2", "0:p3"], 0.23);
  /* A library book's page: the same, where the first page is short enough to type here. */
  const firstPage = paras.slice(0, 6);
  const total = firstPage.reduce((n, x) => n + x.text.length + 1, 0);
  if (firstPage.length >= 2 && total < 2200) {
    /* A library page may hold more paragraphs than the six a text of yours does: every paragraph of
       it, from the first, is marked, none left out. */
    await twoVisits("C3. a library book's page", pageUrl, slug, null, 0.55);
  } else console.log(`  (library page skipped: its first page is ${total} characters, too long to type twice here)`);
}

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
await priorShown("D", pfull, firstNonSpace(pfull, 25));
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
const fdrawn = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)"); return c.length ? [...c].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
await ready();
const frest = await target();
chk(frest === ffull.slice(firstNonSpace(ffull, 300)), "E. opened again, it starts at the spot", JSON.stringify(frest.slice(0, 20)));
chk(!!fdrawn && frest.replace(/\s+/g, " ").startsWith(fdrawn.replace(/\s+/g, " ").slice(0, 25)), "E. and is drawn from the spot before the page's script loads", JSON.stringify((fdrawn || "").slice(0, 25)));
chk(await p.evaluate(() => document.querySelectorAll(".tt-text .tt-paragraph").length) === 2, "E. the moral is still its own paragraph");
await priorShown("E", ffull, firstNonSpace(ffull, 300));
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
const qdrawn = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)"); return c.length ? [...c].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
await ready();
const qrest = await target();
chk(qrest === qfull.slice(firstNonSpace(qfull, 40)), "F. opened again, it starts at the spot", JSON.stringify(qrest.slice(0, 20)));
await priorShown("F", qfull, firstNonSpace(qfull, 40));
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
await priorShown("G", ifull, firstNonSpace(ifull, 12));

/* ---------------------------------------------------------------- H */
console.log("\nH. a part of one of your texts");
const own = await p.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  const s = "The lamp on the desk burned low while the rain kept on at the window. ";
  const raw = Array.from({ length: 6 }, (_, i) => `Paragraph ${i + 1}. ` + s.repeat(5)).join("\n\n");
  const r = await ct.saveText({ title: "Rain at the window", raw });
  return { id: r.id, segs: (await ct.getSegments(r.id)).length };
});
/* The old address of part 2, which goes on to the reader (release 486). */
const segUrl = `/practice/?mode=custom&custom=${encodeURIComponent(own.id)}&seg=1`;
const ownKey = `b:custom:${own.id}:0:p1`;
await p.goto(B + segUrl, { waitUntil: "load" });
await ready();
const sfull = await typeN(33);
await p.goto(B + "/privacy/", { waitUntil: "load" });
chk(own.segs === 6 && ((await resumeMap())[ownKey] || {}).offset === 33, "H. leaving a part part way saves its spot, filed under the text and the paragraph", JSON.stringify({ parts: own.segs, spot: (await resumeMap())[ownKey] }));
await p.goto(B + segUrl, { waitUntil: "load" });
await ready();
chk(await target() === sfull.slice(firstNonSpace(sfull, 33)), "H. opened again, it starts at the spot", JSON.stringify((await target()).slice(0, 20)));
await priorShown("H", sfull, firstNonSpace(sfull, 33));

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
  chk(tu.searchParams.get("page") === "1" && tu.searchParams.get("at") === String(bat), "I. Type this book, in More, types from that very character", br.type);
  await p.click(".reader__more");
  await p.click(".reader__type");
  await ready();
  chk(await target() === bfull.slice(bat), "I. and does", JSON.stringify((await target()).slice(0, 20)));
  await priorShown("I", bfull, bat);
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. Continue typing on the book's page comes back to the same view and character");
{
  const slug = readdirSync(resolve("_site/library"), { withFileTypes: true }).find((d) => d.isDirectory()).name;
  for (const [label, url, n, want] of [["a paragraph", `/practice/?book=${slug}&ch=0&p=p2`, 37, (u) => u.searchParams.get("p") === "p2" && !u.searchParams.has("page")], ["a page", `/practice/?book=${slug}&ch=0&page=0`, 61, (u) => u.searchParams.get("page") === "0" && !u.searchParams.has("p")]]) {
    await p.evaluate(() => localStorage.clear());
    await p.goto(B + url, { waitUntil: "load" });
    await ready();
    const t = await typeN(n);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(1200);
    await p.goto(`${B}/library/${slug}/`, { waitUntil: "load" });
    await p.waitForSelector("#book-resume");
    await p.click("#book-resume");
    await p.waitForURL(/\/practice\//);
    await ready();
    await p.waitForTimeout(600);
    const got = await p.evaluate(() => ({ before: document.querySelectorAll(".tt-char--before").length, cursor: window.__tt.cursor }));
    chk(want(new URL(p.url())), `J. ${label}: Continue typing opens the view it was left in`, p.url());
    chk(got.before === n && got.cursor === 0, `J. ${label}: and the cursor is on the character where typing stopped`, JSON.stringify({ ...got, n }));
    /* Type this page, on the page that holds the place, starts at the
       same character, whether the place was kept for the page or for a
       paragraph typed alone (the owner, December 7, 2026). */
    const rest = flat(t.slice(firstNonSpace(t, n))).slice(0, 24);
    await p.goto(`${B}/library/${slug}/`, { waitUntil: "load" });
    await p.waitForSelector("#book-stop", { timeout: 15000 }).catch(() => {});
    await p.click("#book-type-page");
    await p.waitForURL(/\/practice\/.*page=/);
    await ready();
    await p.waitForTimeout(600);
    const tp = await p.evaluate(() => { const x = window.__tt.target; return { head: (Array.isArray(x) ? x.join("\n") : x).slice(0, 40), cursor: window.__tt.cursor, url: location.search }; });
    chk(flat(tp.head).startsWith(rest) && tp.cursor === 0 && !/[?&](at|back)=/.test(tp.url), `J. ${label}: Type this page starts at the character where typing stopped`, JSON.stringify({ ...tp, rest }));
  }
}

/* ---------------------------------------------------------------- K */
console.log("\nK. a phone: stop part way down a page, go back, Continue");
{
  const ctxK = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  const q = await ctxK.newPage();
  q.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const kslug = "a-christmas-carol";
  const kurl = `/practice/?book=${kslug}&ch=0&page=0`;
  await q.goto(B + kurl, { waitUntil: "load" });
  await q.evaluate(() => localStorage.clear());
  await q.goto(B + kurl, { waitUntil: "load" });
  await q.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0, null, { timeout: 20000 });
  const kt = await q.evaluate(() => window.__tt.target);
  const kfull = Array.isArray(kt) ? kt.join("\n") : kt;
  /* Past the first paragraph's first lines, to a sentence's end: the
     owner stopped at "...hand to." */
  const N = kfull.indexOf("hand to.") + "hand to.".length;
  await q.evaluate(() => document.getElementById("tt-input").focus());
  for (let i = 0; i < N; i++) await q.keyboard.type(keyFor(kfull[i], true), { delay: 5 });
  await q.waitForTimeout(300);
  /* The card of a run ended part way: Continue, back to this page. */
  await q.keyboard.press("Escape");
  await q.waitForSelector("#tt-results:not([hidden])", { timeout: 10000 }).catch(() => {});
  const card = await q.evaluate(() => { const a = document.getElementById("tt-next-page"); return a ? { text: a.textContent.trim(), href: a.getAttribute("href") } : null; });
  chk(!!card && /^Continue/.test(card.text) && !/Next page/.test(card.text) && new URL(card.href, B).searchParams.get("page") === "0", "K. the card of a run stopped part way says Continue, and goes back to the same page", JSON.stringify(card));
  await Promise.all([q.waitForURL(/\/library\//), q.click("#tt-back-link")]);
  await q.waitForSelector(".book-reader__stop", { timeout: 15000 }).catch(() => {});
  const shown = await q.evaluate(() => { const d = document.querySelector(".book-reader__done"), s = document.getElementById("book-stop"); return { done: d ? d.textContent : "", stop: !!s, said: s ? s.textContent : "", label: document.getElementById("book-page-label").textContent }; });
  const at = firstNonSpace(kfull, N);
  const paraStart = kfull.lastIndexOf("\n", at - 1) + 1;
  chk(shown.stop && flat(shown.done).trim() === flat(kfull.slice(paraStart, at)).trim() && /You stopped here/.test(shown.said), "K. the book's page shows the part typed, and a line at the spot", JSON.stringify({ ...shown, done: shown.done.slice(-30) }));
  await Promise.all([q.waitForURL(/\/practice\//), q.click("#book-resume")]);
  await q.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0, null, { timeout: 20000 });
  await q.waitForTimeout(800);
  const win = await q.evaluate(() => {
    const box = document.getElementById("tt-text").getBoundingClientRect();
    const c = document.querySelector("#tt-text .tt-caret").getBoundingClientRect();
    const first = window.__tt.renderer.chars[0].el.getBoundingClientRect();
    return { target: (Array.isArray(window.__tt.target) ? window.__tt.target.join("\n") : window.__tt.target).slice(0, 30), cursor: window.__tt.cursor, box: [Math.round(box.top), Math.round(box.bottom)], caret: [Math.round(c.top), Math.round(c.bottom)], first: [Math.round(first.top), Math.round(first.bottom)] };
  });
  chk(win.target === kfull.slice(at, at + 30) && win.cursor === 0, "K. Continue opens the page at the spot", JSON.stringify(win));
  chk(win.caret[0] >= win.box[0] - 1 && win.caret[1] <= win.box[1] + 1 && win.first[0] >= win.box[0] - 1 && win.first[1] <= win.box[1] + 1, "K. and the four lines on show hold the cursor and the next letter to type", JSON.stringify(win));
  await ctxK.close();
}

chk(errs.length === 0, "no page errors", errs.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
