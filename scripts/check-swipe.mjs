#!/usr/bin/env node
import { readFileSync } from "node:fs";
/* Swipe to turn the page (the owner's request of 8 November 2026;
   util/page-swipe.js). On an emulated phone (390 x 844, touch), with
   touches sent the way a finger sends them (CDP Input.dispatchTouchEvent):

     A. Every reading view: a swipe left goes where its Next goes and a
        swipe right where its Previous goes:
        - the reader, one paragraph alone (a book, on into the next
          chapter and back), a whole chapter (a book; a Wikipedia
          article's pages), a quote (the next and previous in its list,
          and in the order the list last showed when it was filtered),
          a song (the songs' order), Zen;
        - Read on the practice page (a book's paragraph and chapter);
        - a book's, a story's and a speech's own page (its pages);
        - the page of an idiom, a parable and a poem (its Previous and
          Next links).
     B. Nothing turns: a mostly vertical drag (the page scrolls), a short
        swipe, a slow one, a swipe from the screen's edge, a swipe while
        words are selected, while a dialog is open, on a field, and
        with two fingers. A swipe on a paragraph does not also choose it.
     C. The swipe area is touch-action pan-y pinch-zoom.
     D. Motion: the text follows the finger; with reduced motion nothing
        slides and the text simply changes.
     E. The note "Swipe to turn the page" shows once on a touch screen,
        never again on that device once it has been seen, and never with a
        mouse. It stands under the text and its Previous and Next, where it
        covers no words at any width, moves nothing as it comes, and goes at
        the first swipe. The bar of one paragraph alone stands clear of the
        phone's tab bar.
     F. Settings, Reading, Swipe to turn pages: on at first, found by
        Settings search and the command line; off, a swipe does nothing.
     G. Focus and what a screen reader hears after a swipe are what the
        arrow keys give: focus on the paragraph shown, its count said.
     H. Nothing moves: the reader's Previous and Next for a song keep
        their room while the songs' list loads (no layout shift).

   Needs a built site: BASE_URL=http://127.0.0.1:8765 node scripts/check-swipe.mjs */

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
if (!B) {
  console.log("BASE_URL is not set: this gate needs a built site served locally.");
  process.exit(0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errs = [];
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" };
const BOOK = "pride-and-prejudice";
/* A quote and the ones either side of it in the list's own order, the
   order of /data/quotes.json (by author since 8 November 2026). */
const QUOTE_IDS = JSON.parse(readFileSync("src/data/quotes.json", "utf8")).map((q) => q.id);
const QUOTE = "q-emerson-friend", QUOTE_PREV = QUOTE_IDS[QUOTE_IDS.indexOf(QUOTE) - 1], QUOTE_NEXT = QUOTE_IDS[QUOTE_IDS.indexOf(QUOTE) + 1];
const SONG = "the-unquiet-grave", SONG_PREV = "the-u-s-a-recruit", SONG_NEXT = "unto-the-temple-of-thy-beauty";

async function phone(opts = {}) {
  const ctx = await browser.newContext({ ...PHONE, reducedMotion: "no-preference", ...opts });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  /* No one-time note in the way unless a section asks for it. */
  if (!opts.withHint) await ctx.addInitScript(() => { try { localStorage.setItem("tt:swipe-hint", "1"); } catch {} });
  p.cdp = await ctx.newCDPSession(p);
  return p;
}
const close = (p) => p.context().close();
/* A finger: down at (x, y), across dx and down dy over `ms`, up. */
async function swipe(p, { x = 195, y = 520, dx = -180, dy = 0, ms = 180, steps = 10, fingers = 1 } = {}) {
  const pts = (k) => Array.from({ length: fingers }, (_, f) => ({ x: x + (dx * k) / steps + f * 40, y: y + (dy * k) / steps, id: f + 1 }));
  await p.cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(0) });
  for (let k = 1; k <= steps; k++) {
    await p.waitForTimeout(ms / steps);
    await p.cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(k) });
  }
  await p.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForTimeout(650);
}
const left = (p, o = {}) => swipe(p, { dx: -180, ...o });
const right = (p, o = {}) => swipe(p, { dx: 180, ...o });
const qp = (p, k) => new URL(p.url()).searchParams.get(k);
/* The address follows the place a moment after it settles (reader.js). */
const addressSays = (p, k, v) => p.waitForFunction(([k, v]) => new URLSearchParams(location.search).get(k) === v, [k, v], { timeout: 3000 }).then(() => true, () => false);
const current = (p) => p.evaluate(() => { const el = document.querySelector(".reader__para.is-current"); return el ? Number(el.dataset.para) : null; });
const chapterOf = (p) => p.evaluate(() => { const s = document.querySelector(".reader__select"); return s ? Number(s.value) : null; });
/* A point on the text, inside the swipe area, on the screen. */
async function onText(p, sel) {
  return p.evaluate((sel) => {
    const els = [...document.querySelectorAll(sel)];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const top = Math.max(r.top, 80), bottom = Math.min(r.bottom, innerHeight - 80);
      if (bottom - top > 20) return { x: Math.round(innerWidth / 2), y: Math.round((top + bottom) / 2) };
    }
    return { x: Math.round(innerWidth / 2), y: Math.round(innerHeight / 2) };
  }, sel);
}

/* ---------------------------------------------------------------- A */
console.log("\nA. a swipe goes where Next and Previous go");
{
  const p = await phone();
  /* The reader: one paragraph alone. */
  await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  let at = await onText(p, ".reader__para.is-current");
  await left(p, at);
  chk(await current(p) === 4 && await addressSays(p, "p", "4"), "the reader, one paragraph alone: a swipe left shows the next paragraph (and the address follows)", `${await current(p)} ${p.url()}`);
  at = await onText(p, ".reader__para.is-current");
  await right(p, at);
  chk(await current(p) === 3 && await addressSays(p, "p", "3"), "a swipe right shows the one before", `${await current(p)} ${p.url()}`);
  /* On into the next chapter, and back, as the arrow keys go. */
  await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=33&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  await left(p, await onText(p, ".reader__para.is-current"));
  chk(await chapterOf(p) === 1 && await current(p) === 0, "past a chapter's last paragraph a swipe goes on to the next chapter's first", `${await chapterOf(p)} ${await current(p)}`);
  await right(p, await onText(p, ".reader__para.is-current"));
  chk(await chapterOf(p) === 0 && await current(p) === 33, "and back to the last paragraph of the one before", `${await chapterOf(p)} ${await current(p)}`);
  /* The whole chapter: the pager's Next and Previous chapter; a swipe
     on a paragraph does not also choose it. */
  await p.goto(`${B}/read/?book=${BOOK}&ch=2`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para", { timeout: 15000 });
  await left(p, await onText(p, ".reader__para"));
  chk(await chapterOf(p) === 3 && qp(p, "ch") === "3", "the reader, a whole chapter: a swipe left goes to the next chapter", `${await chapterOf(p)} ${p.url()}`);
  chk(await p.evaluate(() => document.querySelector(".reader").dataset.view) === "chapter", "a swipe on a paragraph does not also choose it (the view stays the whole chapter)");
  await right(p, await onText(p, ".reader__para"));
  chk(await chapterOf(p) === 2, "a swipe right goes to the chapter before", await chapterOf(p));
  /* The first chapter has none before: nothing happens. */
  await p.goto(`${B}/read/?book=${BOOK}&ch=0`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para", { timeout: 15000 });
  await right(p, await onText(p, ".reader__para"));
  chk(await chapterOf(p) === 0 && qp(p, "ch") === "0", "at the first chapter a swipe right does nothing, as Previous chapter is off", p.url());

  /* A quote: the next and previous in its list. */
  await p.goto(`${B}/read/?quote=${QUOTE}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__others a", { timeout: 15000 });
  const links = await p.evaluate(() => [...document.querySelectorAll(".reader__others a")].map((a) => [a.textContent.trim(), a.getAttribute("href")]));
  chk(JSON.stringify(links) === JSON.stringify([["Previous quote", `/read/?quote=${QUOTE_PREV}`], ["Next quote", `/read/?quote=${QUOTE_NEXT}`]]), "the reader has Previous quote and Next quote under a quote, in the list's order", JSON.stringify(links));
  await Promise.all([p.waitForURL(new RegExp(`quote=${QUOTE_NEXT}`), { timeout: 8000 }).catch(() => {}), left(p, await onText(p, ".reader__para"))]);
  chk(qp(p, "quote") === QUOTE_NEXT, "a quote in the reader: a swipe left opens the next quote", p.url());
  await p.waitForSelector(".reader__para", { timeout: 15000 });
  await Promise.all([p.waitForURL(new RegExp(`quote=${QUOTE}$`), { timeout: 8000 }).catch(() => {}), right(p, await onText(p, ".reader__para"))]);
  chk(qp(p, "quote") === QUOTE, "a swipe right goes back to the one before", p.url());
  /* The list left filtered: its order. */
  await p.evaluate((ids) => localStorage.setItem("tt:list-order:quotes", JSON.stringify(ids)), ["q-aristotle-friend", QUOTE, "q-anthony-failure"]);
  await p.reload({ waitUntil: "load" });
  await p.waitForSelector(".reader__others a", { timeout: 15000 });
  const kept = await p.evaluate(() => [...document.querySelectorAll(".reader__others a")].map((a) => a.getAttribute("href")));
  chk(JSON.stringify(kept) === JSON.stringify(["/read/?quote=q-aristotle-friend", "/read/?quote=q-anthony-failure"]), "with the list left filtered, Previous and Next (and a swipe) follow the order it showed", JSON.stringify(kept));
  await p.evaluate(() => localStorage.removeItem("tt:list-order:quotes"));
  /* The quotes list keeps that order when it is filtered. */
  await p.goto(`${B}/quotes/?length=short`, { waitUntil: "load" });
  await p.waitForSelector("[data-lc-ready]", { timeout: 15000 });
  await p.waitForTimeout(700);
  const order = await p.evaluate(() => { const ids = JSON.parse(localStorage.getItem("tt:list-order:quotes") || "null"); const shown = [...document.querySelectorAll(".lib-list .lc-row:not([hidden])")].slice(0, 5).map((r) => r.dataset.id); return { n: ids && ids.length, first: ids && ids.slice(0, 5), shown }; });
  chk(order.n > 0 && JSON.stringify(order.first) === JSON.stringify(order.shown), "the quotes list, filtered, keeps the order it shows for the reader", JSON.stringify(order));
  await p.goto(`${B}/quotes/`, { waitUntil: "load" });
  await p.waitForSelector("[data-lc-ready]", { timeout: 15000 });
  await p.evaluate(() => { const c = document.querySelector("[data-lc-clear]"); if (c) c.click(); });
  await p.waitForTimeout(700);
  chk(await p.evaluate(() => localStorage.getItem("tt:list-order:quotes")) === null, "with nothing chosen the kept order goes, and the list's own order holds");

  /* A song. */
  await p.goto(`${B}/read/?song=${SONG}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__others a[rel=next]", { timeout: 15000 });
  await Promise.all([p.waitForURL(new RegExp(`song=${SONG_NEXT}`), { timeout: 8000 }).catch(() => {}), left(p, await onText(p, ".reader__para"))]);
  chk(qp(p, "song") === SONG_NEXT, "a song in the reader: a swipe left opens the next song in the songs' order", p.url());
  await p.waitForSelector(".reader__others a[rel=prev]", { timeout: 15000 });
  await Promise.all([p.waitForURL(new RegExp(`song=${SONG}$`), { timeout: 8000 }).catch(() => {}), right(p, await onText(p, ".reader__para"))]);
  chk(qp(p, "song") === SONG, "a swipe right goes back to it", p.url());
  /* Its stanzas one at a time. */
  await p.goto(`${B}/read/?song=${SONG}&p=1&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  await left(p, await onText(p, ".reader__para.is-current"));
  chk(await current(p) === 2, "a song's verse alone: a swipe left shows the next verse", await current(p));

  /* Zen. */
  await p.evaluate(() => localStorage.setItem("tt:reader-zen", "1"));
  await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=5&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  chk(await p.evaluate(() => document.documentElement.hasAttribute("data-zen")), "Zen is on");
  await left(p, await onText(p, ".reader__para.is-current"));
  chk(await current(p) === 6, "in Zen a swipe left shows the next paragraph", await current(p));
  await right(p, await onText(p, ".reader__para.is-current"));
  chk(await current(p) === 5, "and a swipe right the one before", await current(p));
  await p.evaluate(() => localStorage.setItem("tt:reader-zen", "0"));

  /* A Wikipedia article: its pages. The article is kept on the device
     (wikipedia/store.js), so no relay is needed. */
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.evaluate(async () => {
    const store = await import("/assets/js/wikipedia/store.js");
    const para = (t, n) => Array.from({ length: n }, (_, i) => ({ text: `${t}, paragraph ${i + 1}. This is a sentence of the kept article for the swipe gate.` }));
    const chapters = [{ title: "Introduction", paragraphs: para("Introduction", 3) }, { title: "History", paragraphs: para("History", 4) }, { title: "Legacy", paragraphs: para("Legacy", 2) }];
    await store.putCopy({ lang: "en", id: 990001, rev: 77, key: "Swipe_test", title: "Swipe test", description: "", picture: null, words: 200, chapters, clean: 1 });
    store.noteOpened({ lang: "en", id: 990001, title: "Swipe test", key: "Swipe_test", rev: 77, paras: [3, 4, 2] });
  });
  await p.goto(`${B}/read/?wiki=en:990001&ch=0`, { waitUntil: "load" });
  const wikiUp = await p.waitForSelector(".reader__para", { timeout: 15000 }).then(() => true, () => false);
  if (wikiUp) {
    await left(p, await onText(p, ".reader__para"));
    chk(await chapterOf(p) === 1 && qp(p, "ch") === "1", "a Wikipedia article: a swipe left goes to its next page", `${await chapterOf(p)} ${p.url()}`);
    await right(p, await onText(p, ".reader__para"));
    chk(await chapterOf(p) === 0, "and a swipe right to the page before", await chapterOf(p));
  } else chk(false, "a Wikipedia article kept on the device opens in the reader", await p.evaluate(() => document.querySelector("#reader-host").textContent.slice(0, 200)));

  /* Read on the practice page. */
  await p.goto(`${B}/practice/?book=${BOOK}&ch=0&page=0`, { waitUntil: "load" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.click("#tt-read-btn");
  await p.waitForSelector("#tt-read .reader__para", { timeout: 20000 });
  await p.waitForTimeout(400);
  await left(p, await onText(p, "#tt-read .reader__para"));
  chk(await chapterOf(p) === 1, "Read on the practice page, the whole chapter: a swipe left goes to the next chapter", await chapterOf(p));
  await right(p, await onText(p, "#tt-read .reader__para"));
  chk(await chapterOf(p) === 0, "and a swipe right to the one before", await chapterOf(p));
  await p.evaluate(() => document.querySelector('#tt-read .reader__para[data-para="2"]').click());
  await p.waitForSelector("#tt-read .reader__para.is-current", { timeout: 5000 });
  await left(p, await onText(p, "#tt-read .reader__para.is-current"));
  chk(await current(p) === 3, "Read on the practice page, one paragraph alone: a swipe left shows the next", await current(p));
  await right(p, await onText(p, "#tt-read .reader__para.is-current"));
  chk(await current(p) === 2, "and a swipe right the one before", await current(p));
  /* Never during a run: the text being typed takes no swipe. */
  await p.click("#tt-read-btn");
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  const before = await p.evaluate(() => location.href + "|" + (window.__tt && window.__tt.target || "").slice(0, 40));
  await left(p, await onText(p, "#tt-text, .tt-text"));
  const after = await p.evaluate(() => location.href + "|" + (window.__tt && window.__tt.target || "").slice(0, 40));
  chk(before === after, "the text being typed takes no swipe", `${before} -> ${after}`);

  /* A book's, a story's and a speech's own page. */
  for (const [what, url, n] of [["a book's page", `/library/${BOOK}/`, 3], ["a story's page", "/stories/a-case-of-identity/", 19], ["a speech's page", "/speeches/a-strategy-of-peace/", 5]]) {
    await p.goto(B + url, { waitUntil: "load" });
    await p.waitForSelector("#book-page-content .book-reader__para", { timeout: 15000 });
    /* Past the cover, to the page itself, as a reader scrolls. */
    await p.evaluate(() => { document.getElementById("book-page-content").scrollIntoView({ block: "start" }); });
    await p.waitForTimeout(200);
    await left(p, await onText(p, "#book-page-content .book-reader__para"));
    const l1 = await p.evaluate(() => document.getElementById("book-page-label").textContent);
    chk(l1 === `Page 2 of ${n}` && /\/(library|stories|speeches)\//.test(p.url()), `${what}: a swipe left turns to the next page (and does not type the paragraph under the finger)`, `${l1} ${p.url()}`);
    await p.evaluate(() => { document.getElementById("book-page-content").scrollIntoView({ block: "start" }); });
    await p.waitForTimeout(200);
    await right(p, await onText(p, "#book-page-content .book-reader__para"));
    const l2 = await p.evaluate(() => document.getElementById("book-page-label").textContent);
    chk(l2 === `Page 1 of ${n}`, `${what}: a swipe right turns back`, l2);
  }

  /* The page of an idiom, a parable and a poem. (A quote is swiped in
     the reader, above: quotes are moving to the songs' model, read and
     typed by their address, with no page of their own.) */
  for (const [kind, dir] of [["idiom", "idioms"], ["parable", "parables"], ["poem", "poetry"]]) {
    const file = { quote: "quotes", idiom: "idioms", parable: "parables", poem: "poetry" }[kind];
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    const ids = await p.evaluate(async (f) => (await (await fetch(`/data/${f}.json`)).json()).filter((x) => x && x.id && x.text).map((x) => x.id), file);
    const id = ids[5];
    await p.goto(`${B}/${dir}/${id}/`, { waitUntil: "load" });
    const next = await p.evaluate(() => document.querySelector('.corpus-page__nav a[rel="next"]').href);
    await Promise.all([p.waitForURL(next, { timeout: 8000 }).catch(() => {}), left(p, await onText(p, ".corpus-page__head"))]);
    chk(p.url() === next && next.endsWith(`/${ids[6]}/`), `the page of a ${kind}: a swipe left goes to Next`, p.url());
    const prev = await p.evaluate(() => document.querySelector('.corpus-page__nav a[rel="prev"]').href);
    await Promise.all([p.waitForURL(prev, { timeout: 8000 }).catch(() => {}), right(p, await onText(p, ".corpus-page__head"))]);
    chk(p.url() === prev && prev.endsWith(`/${id}/`), `and a swipe right to Previous`, p.url());
    /* Back from a page left by a swipe: the text is in its place. */
    await p.goBack({ waitUntil: "load" });
    const moved = await p.evaluate(() => [...document.querySelector(".corpus-page").children].some((el) => el.style.transform || el.style.opacity === "0"));
    chk(!moved, `the page of a ${kind}, come back to with Back: its text is in place, not slid out`);
  }
  await close(p);
}

/* ---------------------------------------------------------------- B */
console.log("\nB. what never turns the page");
{
  const p = await phone();
  const open = async () => {
    await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=10&view=paragraph`, { waitUntil: "load" });
    await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
    await p.waitForTimeout(300);
  };
  await open();
  const at = await onText(p, ".reader__para.is-current");
  const y0 = await p.evaluate(() => scrollY);
  await swipe(p, { ...at, dx: -40, dy: -260, ms: 250 });
  chk(await current(p) === 10, "a mostly vertical drag does not turn", await current(p));
  await open();
  await swipe(p, { ...at, dx: -40 });
  chk(await current(p) === 10, "a short swipe (40 px) does not turn", await current(p));
  await swipe(p, { ...at, dx: -70, ms: 900, steps: 20 });
  chk(await current(p) === 10, "a slow, short swipe (70 px in 0.9 s) does not turn", await current(p));
  await swipe(p, { x: 12, y: at.y, dx: 200 });
  await swipe(p, { x: 380, y: at.y, dx: -200 });
  chk(await current(p) === 10, "a swipe from within 24 px of either edge is left to the browser", await current(p));
  await swipe(p, { ...at, dx: -180, fingers: 2 });
  chk(await current(p) === 10, "two fingers (a pinch) do not turn", await current(p));
  await p.evaluate(() => { const t = document.querySelector(".reader__para.is-current p"); const r = document.createRange(); r.selectNodeContents(t); getSelection().removeAllRanges(); getSelection().addRange(r); });
  await left(p, at);
  chk(await current(p) === 10, "a swipe while words are selected does not turn", await current(p));
  await p.evaluate(() => getSelection().removeAllRanges());
  await p.evaluate(() => { const d = document.createElement("dialog"); d.id = "gate-dialog"; d.textContent = "x"; document.body.appendChild(d); d.show(); });
  await left(p, at);
  chk(await current(p) === 10, "a swipe while a dialog is open does not turn", await current(p));
  await p.evaluate(() => document.getElementById("gate-dialog").remove());
  /* The highlight bar and a field never start one. */
  const fieldAt = await p.evaluate(() => {
    const i = document.createElement("input"); i.id = "gate-field"; i.style.cssText = "display:block;width:300px;height:60px";
    document.querySelector(".reader__body").prepend(i);
    const r = i.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  await left(p, fieldAt);
  chk(await current(p) === 10, "a swipe that starts on a field does not turn", await current(p));
  await p.evaluate(() => document.getElementById("gate-field").remove());
  const wideAt = await p.evaluate(() => {
    const w = document.createElement("div"); w.id = "gate-wide"; w.style.cssText = "overflow-x:auto;height:60px;white-space:nowrap";
    w.textContent = "x".repeat(400);
    document.querySelector(".reader__body").prepend(w);
    const r = w.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  });
  await left(p, wideAt);
  chk(await current(p) === 10, "a swipe on a box that scrolls sideways (a table, code) does not turn", await current(p));
  await p.evaluate(() => document.getElementById("gate-wide").remove());
  /* The vertical drag scrolled the page, as a finger should. */
  await p.goto(`${B}/read/?book=${BOOK}&ch=0`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para", { timeout: 15000 });
  const s0 = await p.evaluate(() => scrollY);
  await swipe(p, { x: 200, y: 700, dx: 10, dy: -400, ms: 300 });
  const s1 = await p.evaluate(() => scrollY);
  chk(s1 > s0 + 100 && await chapterOf(p) === 0, "a vertical drag scrolls the text and turns nothing", `${s0} -> ${s1}`);
  void y0;
  await close(p);
}

/* ---------------------------------------------------------------- C */
console.log("\nC. touch-action");
{
  const p = await phone();
  /* The swipe may start anywhere in the page's main part, so a short
     paragraph alone leaves no dead space under it. */
  for (const [what, url, sel] of [["the reader", `/read/?book=${BOOK}&ch=0`, "#main"], ["a book's page", `/library/${BOOK}/`, "#main"], ["an idiom's page", "/idioms/id-bucket/", "#main"]]) {
    await p.goto(B + url, { waitUntil: "load" });
    await p.waitForSelector(`${sel}.swipe-area`, { timeout: 15000 }).catch(() => {});
    const ta = await p.evaluate((sel) => { const el = document.querySelector(sel); return el ? getComputedStyle(el).touchAction : null; }, sel);
    chk(ta === "pan-y pinch-zoom", `${what}: the swipe area leaves scrolling and pinching to the browser (touch-action pan-y pinch-zoom)`, ta);
  }
  await close(p);
}

/* ---------------------------------------------------------------- D */
console.log("\nD. motion");
{
  /* What the text did during the swipe, frame by frame. */
  const WATCH = () => {
    window.__moved = [];
    const look = () => {
      for (const el of document.querySelectorAll(".reader__body, .reader__chapter, .reader__text")) {
        if (el.style.transform) window.__moved.push(el.style.transform);
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  };
  for (const motion of ["no-preference", "reduce"]) {
    const p = await phone({ reducedMotion: motion });
    await p.addInitScript(WATCH);
    await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, { waitUntil: "load" });
    await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
    await left(p, await onText(p, ".reader__para.is-current"));
    const moved = await p.evaluate(() => window.__moved.length);
    const now = await current(p);
    const clean = await p.evaluate(() => !document.querySelector(".reader__body").style.transform);
    if (motion === "reduce") chk(moved === 0 && now === 4 && clean, "with reduced motion nothing slides: the next paragraph simply shows", `${moved} frames moved, at ${now}`);
    else chk(moved > 3 && now === 4 && clean, "the text follows the finger, slides out and the next slides in, and ends in place", `${moved} frames moved, at ${now}`);
    await close(p);
  }
}

/* ---------------------------------------------------------------- E */
console.log("\nE. the one-time note");
{
  const p = await phone({ withHint: true });
  await p.goto(`${B}/read/?book=${BOOK}&ch=0`, { waitUntil: "load" });
  const shown = await p.waitForSelector(".swipe-hint", { timeout: 8000 }).then(() => true, () => false);
  const text = shown ? await p.evaluate(() => document.querySelector(".swipe-hint").textContent) : "";
  const early = await p.evaluate(() => localStorage.getItem("tt:swipe-hint"));
  await p.evaluate(() => document.querySelector(".swipe-hint")?.scrollIntoView({ block: "center" }));
  await p.waitForFunction(() => localStorage.getItem("tt:swipe-hint") === "1", null, { timeout: 5000 }).catch(() => {});
  const kept = await p.evaluate(() => localStorage.getItem("tt:swipe-hint"));
  chk(early === null, "a note still below the screen is not counted as seen", String(early));
  chk(shown && text === "Swipe to turn the page" && kept === "1", "the first reading on a touch screen shows \"Swipe to turn the page\", and the device remembers it", `${shown} ${text} ${kept}`);
  await p.waitForTimeout(4500);
  chk(await p.evaluate(() => !!document.querySelector(".swipe-hint")), "it stays while the page is read, with no clock on it");
  await left(p, await onText(p, ".reader__para"));
  chk(await chapterOf(p) === 1 && await p.evaluate(() => !document.querySelector(".swipe-hint")), "the first swipe turns the page, and the note goes", `chapter ${await chapterOf(p)}`);
  await p.goto(`${B}/library/${BOOK}/`, { waitUntil: "load" });
  await p.waitForTimeout(1200);
  await p.goto(`${B}/read/?book=${BOOK}&ch=1`, { waitUntil: "load" });
  await p.waitForTimeout(1500);
  chk(await p.evaluate(() => !document.querySelector(".swipe-hint")), "never again on that device, on any reading page");
  await close(p);
  /* Every page that shows the note, at every width a touch screen has:
     the note is in the page's flow, under the text, over no words. */
  const PLACES = { "a book's page": `/library/${BOOK}/`, "the reader, a chapter": `/read/?book=${BOOK}&ch=0`, "the reader, one paragraph": `/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, "a quote": `/read/?quote=${QUOTE}`, "a song": `/read/?song=${SONG}` };
  for (const width of [320, 390, 768, 1024, 1440]) {
    const bad = [];
    for (const [name, url] of Object.entries(PLACES)) {
      const t = await phone({ withHint: true, viewport: { width, height: 844 }, isMobile: width < 1024 });
      await t.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.sources.some((x) => x.node && x.node.nodeType === 1 && (x.node.matches(".swipe-hint") || (x.node.previousElementSibling && x.node.previousElementSibling.matches(".swipe-hint"))))) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
      await t.goto(B + url, { waitUntil: "load" });
      await t.waitForSelector(".swipe-hint", { state: "attached", timeout: 10000 }).catch(() => {});
      const r = await t.evaluate(() => {
        const h = document.querySelector(".swipe-hint");
        if (!h) return { none: true };
        /* Words kept for a screen reader alone are clipped to a pixel. */
        const unseen = (e) => { for (; e; e = e.parentElement) if (e.offsetWidth <= 1 && getComputedStyle(e).overflow !== "visible") return true; return false; };
        const over = () => {
          const b = h.getBoundingClientRect(), out = [];
          const w = document.createTreeWalker(document.getElementById("main"), NodeFilter.SHOW_TEXT);
          for (let n; (n = w.nextNode());) {
            if (h.contains(n) || !n.data.trim() || n.parentElement.closest("script, style, option") || unseen(n.parentElement)) continue;
            const g = document.createRange(); g.selectNodeContents(n);
            for (const q of g.getClientRects()) if (q.width > 1 && q.height > 1 && q.left < b.right && q.right > b.left && q.top < b.bottom - 1 && q.bottom > b.top + 1) { out.push(n.data.trim().slice(0, 30)); break; }
          }
          return out;
        };
        scrollTo(0, 0);
        const first = over();
        h.scrollIntoView({ block: "center" });
        const then = over();
        const text = document.querySelector(".reader__body, #book-page-content");
        const bar = document.querySelector(".reader__single"), tabs = document.querySelector(".tab-bar");
        const seen = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
        const gap = seen(bar) && seen(tabs) && document.documentElement.hasAttribute("data-reader-one") ? tabs.getBoundingClientRect().top - bar.getBoundingClientRect().bottom : null;
        return { first, then, position: getComputedStyle(h).position, under: !text || h.getBoundingClientRect().top >= text.getBoundingClientRect().bottom - 1, gap, wide: h.scrollWidth > h.clientWidth + 1, cls: window.__cls };
      });
      if (r.none || r.first.length || r.then.length || r.position !== "static" || !r.under || r.wide || r.cls > 0.001 || (r.gap !== null && r.gap < 0)) bad.push(`${name} ${JSON.stringify(r)}`);
      await close(t);
    }
    chk(bad.length === 0, `at ${width} px the note stands under the text, covers no words and moves nothing, and the reader's bar is clear of the tab bar`, bad.join(" | "));
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  const d = await ctx.newPage();
  await d.goto(`${B}/read/?book=${BOOK}&ch=0`, { waitUntil: "load" });
  await d.waitForTimeout(1500);
  chk(await d.evaluate(() => !document.querySelector(".swipe-hint") && !localStorage.getItem("tt:swipe-hint")), "with a mouse and no touch screen there is no note");
  await ctx.close();
}

/* ---------------------------------------------------------------- F */
console.log("\nF. the setting");
{
  const p = await phone();
  await p.goto(`${B}/settings/`, { waitUntil: "load" });
  await p.waitForSelector("#pref-swipePages", { state: "attached", timeout: 15000 });
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(500);
  const on = await p.evaluate(() => ({ checked: document.getElementById("pref-swipePages").checked, name: document.getElementById("pref-swipePages-name").textContent, inReading: !!document.querySelector("#reading #pref-swipePages") }));
  chk(on.checked && on.name === "Swipe to turn pages" && on.inReading, "Settings, Reading has Swipe to turn pages, on at first", JSON.stringify(on));
  const meta = await p.evaluate(async () => { const m = await import("/assets/js/util/settings-meta.js"); return { d: m.DEFAULTS["pref-swipePages"], k: (m.KEYWORDS || {})["pref-swipePages"] || "" }; });
  chk(meta.d === true && /swipe/.test(meta.k), "it is in util/settings-meta.js, with its default and the words Settings search reads", JSON.stringify(meta));
  const cmds = await p.evaluate(async () => { const r = await fetch("/data/commands.json"); const t = await r.text(); return /pref-swipePages/.test(t) && /Swipe to turn pages/.test(t); });
  chk(cmds, "the command line in Search finds it (/data/commands.json)");
  await p.evaluate(() => { const el = document.getElementById("pref-swipePages"); el.checked = false; el.dispatchEvent(new Event("change", { bubbles: true })); });
  const saved = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.swipePages);
  chk(saved === false, "turned off, the profile keeps swipePages false", saved);
  await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  await left(p, await onText(p, ".reader__para.is-current"));
  chk(await current(p) === 3, "with the setting off a swipe does nothing", await current(p));
  await p.goto(`${B}/library/${BOOK}/`, { waitUntil: "load" });
  await p.waitForSelector("#book-page-content .book-reader__para", { timeout: 15000 });
  await p.evaluate(() => { document.getElementById("book-page-content").scrollIntoView({ block: "start" }); });
  await left(p, await onText(p, "#book-page-content .book-reader__para"));
  chk(await p.evaluate(() => document.getElementById("book-page-label").textContent.startsWith("Page 1 ")), "nor on a book's page");
  await p.evaluate(async () => (await import("/assets/js/profiles.js")).updateActive((x) => { delete x.preferences.swipePages; return x; }));
  await close(p);
}

/* ---------------------------------------------------------------- G */
console.log("\nG. focus and what a screen reader hears");
{
  const results = {};
  for (const how of ["key", "swipe"]) {
    const p = await phone();
    await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, { waitUntil: "load" });
    await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
    await p.evaluate(() => document.querySelector(".reader__para.is-current").focus());
    if (how === "key") await p.keyboard.press("ArrowRight");
    else await left(p, await onText(p, ".reader__para.is-current"));
    await p.waitForTimeout(400);
    results[how] = await p.evaluate(() => {
      const a = document.activeElement;
      return { focus: a && a.classList.contains("reader__para") ? `para ${a.dataset.para}` : a ? a.tagName + "." + a.className : null, said: document.querySelector(".reader > [role=status]").textContent };
    });
    await close(p);
  }
  chk(results.swipe.focus === "para 4" && JSON.stringify(results.swipe) === JSON.stringify(results.key), "after a swipe, focus is where the arrow key puts it (the paragraph shown) and the same count is said", JSON.stringify(results));
}

/* ---------------------------------------------------------------- H */
console.log("\nH. nothing moves");
{
  const p = await phone();
  await p.route("**/data/songs.json", async (route) => { await new Promise((r) => setTimeout(r, 1500)); route.continue(); });
  await p.addInitScript(() => {
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
  });
  await p.goto(`${B}/read/?song=${SONG}`, { waitUntil: "load" });
  await p.waitForSelector(".reader__others", { timeout: 15000 });
  const h0 = await p.evaluate(() => document.querySelector(".reader__others").getBoundingClientRect().height);
  await p.waitForSelector(".reader__others a", { timeout: 15000 });
  await p.waitForTimeout(300);
  const h1 = await p.evaluate(() => document.querySelector(".reader__others").getBoundingClientRect().height);
  const cls = await p.evaluate(() => window.__cls);
  chk(h0 === h1 && h0 >= 44, "the songs' Previous and Next keep their room while the list loads", `${h0} -> ${h1}`);
  chk(cls < 0.01, "no layout shift on the reader page while it loads and fills them", cls.toFixed(4));
  await close(p);
}

/* Under a short paragraph alone, in the empty part of the screen. */
{
  const p = await phone();
  await p.goto(`${B}/read/?book=${BOOK}&ch=0&p=3&view=paragraph`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para.is-current", { timeout: 15000 });
  const below = await p.evaluate(() => Math.round(document.querySelector(".reader__para.is-current").getBoundingClientRect().bottom + 200));
  await left(p, { x: 300, y: Math.min(below, 760) });
  chk(await current(p) === 4, "a swipe in the empty space under a short paragraph turns it too", await current(p));
  await close(p);
}

chk(errs.length === 0, "no page errors", errs.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
