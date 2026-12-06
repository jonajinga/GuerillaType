#!/usr/bin/env node
/* check-dictionary-page: the dictionary, A to Z (release 214,
   plans/dictionary.md, D1; src/library-dictionary.njk,
   pages/dictionary-page.js, lib/dictionary-az.js).

   Node, on a built site (_site):
     A. The alphabetical files (the whole dictionary since release 236):
        every sense Dictionary mode uses, and only those, in order, under
        its entry, numbered as the test types it; pages of whole entries
        up to PAGE_BYTES, none over 100 KB, no page holding two letters;
        each letter's file is its pages' first keys and counts, and
        small; the page's HTML holds the first screen of A's first page
        (whole entries, about 40 senses, batch 6a) and each letter's
        count.

   Browser (BASE_URL), at 1440, 390 and 320 px:
     B. The index: a column at the left on a computer, each letter with
        its count; a thin column at the right edge on a phone, which
        covers no row; X dimmed and not a link.
     C. Paging: a screen of A's first page; more of it, then the next
        page, as the reader nears the end of a letter (a page is drawn a
        screen at a time since batch 6a, from the file already fetched);
        Show more loads it from the keyboard and moves
        the focus to the first new row; at a letter's end the button
        waits, so the footer can be reached; no more than one file is
        asked for at a time.
     D. The address: a letter adds a step (#<its first entry>), the
        address follows the entry at the top as the reader scrolls, Type
        opens a test on that entry with a way back, and Back returns to
        it; a link to a word opens there.
     E. Favorites: the star keeps the entry in profile.itemFavorites,
        the count at the top follows, Show Favorites lists it alone, and
        it is kept after a reload.
     F. Typed: a typed entry has its check; the top says how many of the
        whole and the best speed; Typed and Not yet list it and leave it
        out.
     G. Find a word goes to it, or says what it found.
     H. Nothing cut off and nothing wider than the screen; long S
        scrolls with its pages laid out only near the screen.
     I. Keyboard and screen reader names: the search, Show, the index,
        the star (pressed or not, for its word) and Type (for its word).
     K. Next word from a word typed on the page (release 233): the
        next sense in order, then the next entry, with from=dictionary
        kept; on past a letter's end (W into X); in the view Type carried
        (Favorites); after the last entry, Back to the dictionary; a
        restart retypes the same word; without from, Next word stays
        random.
     J. No console error.

   Usage: npm run build, then
          node scripts/check-dictionary-page.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-dictionary-page.mjs */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DICTIONARY_SHARDS, dictionaryLine } from "../src/assets/js/engine/dictionary.js";
import { PAGE_BYTES, keyOf } from "../lib/dictionary-az.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${!ok && x !== "" ? "  -- " + String(x).slice(0, 400) : ""}`); ok ? pass++ : fail++; };

console.log("\nA. The alphabetical files");
const AZ = path.join(SITE, "data/dictionary/az");
const used = [];
for (let i = 0; i < DICTIONARY_SHARDS; i++) {
  for (const e of JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/dictionary", `${i}.json`), "utf8"))) if (e && e.w && e.d) used.push(e);
}
const letters = {};
{
  chk(fs.existsSync(AZ), "the build wrote /data/dictionary/az/");
  const names = fs.existsSync(AZ) ? fs.readdirSync(AZ) : [];
  const seen = [];
  let order = true, mixed = [], sizes = [], listsOk = true, keyOrder = [];
  const sensesOf = (g) => g.s.map(([suf, d], i) => ({ id: g.e + suf, w: g.w, p: g.p, n: g.s.length > 1 ? i + 1 : undefined, d }));
  for (const l of "abcdefghijklmnopqrstuvwxyz") {
    const pages = names.filter((f) => new RegExp(`^${l}-\\d+\\.json$`).test(f)).map((f) => Number(f.slice(2, -5))).sort((a, b) => a - b);
    const items = [], groups = [], index = [];
    pages.forEach((n, k) => {
      if (n !== k) order = false;
      const raw = fs.readFileSync(path.join(AZ, `${l}-${n}.json`), "utf8");
      const page = JSON.parse(raw);
      if (page.some((g) => keyOf(g.w)[0] !== l)) mixed.push(`${l}-${n}`);
      const bytes = Buffer.byteLength(raw);
      if (!page.length || bytes > 100 * 1024 || (bytes > PAGE_BYTES && page.length > 1)) sizes.push(`${l}-${n}:${bytes}`);
      index.push([keyOf(page[0].w), page.reduce((c, g) => c + g.s.length, 0)]);
      groups.push(...page);
      for (const g of page) items.push(...sensesOf(g));
    });
    const file = fs.existsSync(path.join(AZ, `${l}.json`)) ? fs.readFileSync(path.join(AZ, `${l}.json`), "utf8") : "[]";
    if (JSON.stringify(JSON.parse(file)) !== JSON.stringify(index) || Buffer.byteLength(file) > 4096) listsOk = false;
    letters[l] = { count: items.length, pages: pages.length, first: items[0] && items[0].id };
    for (let i = 1; i < groups.length; i++) if (keyOf(groups[i - 1].w) > keyOf(groups[i].w)) { order = false; keyOrder.push(groups[i].e); }
    seen.push(...items);
  }
  chk(mixed.length === 0, "no page holds two letters", mixed.join(", "));
  chk(sizes.length === 0, `every page holds whole entries up to ${PAGE_BYTES / 1024} KB, never over 100 KB, so a phone loads it lightly`, sizes.slice(0, 8).join(", "));
  chk(order, "the pages are numbered from 0 and the entries are in alphabetical order", keyOrder.slice(0, 5).join());
  chk(listsOk, "each letter's file is its pages' first keys and counts, under 4 KB, for search and for finding an id's page");
  const want = new Map(used.map((e) => [e.id, e]));
  const got = new Map(seen.map((e) => [e.id, e]));
  const missing = [...want.keys()].filter((id) => !got.has(id));
  const extra = [...got.keys()].filter((id) => !want.has(id));
  const changed = [...got.values()].filter((e) => { const w = want.get(e.id); return w && dictionaryLine(w) !== dictionaryLine(e); });
  chk(seen.length === got.size && !missing.length && !extra.length && !changed.length, `every sense Dictionary mode uses, and only those, once each, as the test types it (${seen.length.toLocaleString("en-US")})`, JSON.stringify({ missing: missing.slice(0, 5), extra: extra.slice(0, 5), changed: changed.slice(0, 3).map((e) => e.id), dup: seen.length - got.size }));
  chk(Object.values(letters).every((v) => v.count > 0) && letters.s.count === Math.max(...Object.values(letters).map((v) => v.count)), "every letter has entries, X too since release 236, and S is the largest", JSON.stringify({ s: letters.s, x: letters.x }));
  const files = names.length;
  const bytes = names.reduce((n, f) => n + fs.statSync(path.join(AZ, f)).size, 0);
  console.log(`  (${files} files, ${(bytes / 1048576).toFixed(2)} MB)`);
  chk(files <= 700, "the alphabetical files stay few, for the file budget", files);
  const html = fs.readFileSync(path.join(SITE, "library/dictionary/index.html"), "utf8");
  const a0 = JSON.parse(fs.readFileSync(path.join(AZ, "a-0.json"), "utf8"));
  /* The minified HTML: attributes in any order, quoted or not. */
  const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)=("[^"]*"|[^\s>]+)/g)].map((m) => [m[1], m[2].replace(/^"|"$/g, "")]));
  const rows = [...html.matchAll(/<li [^>]*>/g)].map((m) => attrs(m[0])).filter((a) => /\bdict-row\b/.test(a.class || "")).map((a) => a.id.replace(/^e-/, ""));
  /* A screen of it (batch 6a): whole entries until 40 senses. */
  const a0ids = a0.flatMap((g) => sensesOf(g).map((x) => x.id));
  let firstN = 0;
  for (const g of a0) { if (firstN >= 40) break; firstN += sensesOf(g).length; }
  chk(JSON.stringify(rows) === JSON.stringify(a0ids.slice(0, firstN)), "the page's HTML holds the first screen of A's first page, whole entries, in order", `${rows.length} of ${a0ids.length}: ${rows.slice(0, 3).join()}`);
  console.log(`  (the page's HTML: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
  const tags = [...html.matchAll(/<(a|span) [^>]*data-letter=[^>]*>/g)].map((m) => ({ tag: m[1], ...attrs(m[0]) }));
  const counts = Object.fromEntries(tags.filter((a) => a.tag === "a").map((a) => [a["data-letter"], [Number(a["data-count"]), Number(a["data-pages"])]]));
  const bad = Object.entries(letters).filter(([l, v]) => v.count ? !(counts[l] && counts[l][0] === v.count && counts[l][1] === v.pages) : !!counts[l]);
  chk(!bad.length, "the index gives each letter's count and pages, computed from the files", bad.map(([l]) => l).join());
  const total = (html.match(/data-total="?(\d+)/) || [])[1];
  chk(Number(total) === seen.length && html.includes(seen.length.toLocaleString("en-US")), "the page's count of the whole is the files' own", total);
}

if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
async function open(width, height, init) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block", hasTouch: width < 768, isMobile: width < 768 });
  await ctx.addInitScript(() => {
    /* How many alphabetical files are asked for at once, at most. */
    window.__azMax = 0; window.__azNow = 0; window.__azUrls = [];
    const f = window.fetch;
    window.fetch = function (u, o) {
      const s = String(u && u.url || u);
      if (!/\/data\/dictionary\/az\//.test(s)) return f.call(this, u, o);
      window.__azNow++; window.__azMax = Math.max(window.__azMax, window.__azNow); window.__azUrls.push(s);
      return f.call(this, u, o).finally(() => { window.__azNow--; });
    };
  });
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  /* A reader's own scroll: the page loads more only after a wheel, a
     finger, a key or a press (pages/dictionary-page.js). */
  p.byHand = () => p.evaluate(() => window.dispatchEvent(new WheelEvent("wheel")));
  p.on("pageerror", (e) => errors.push(`${width}: ${String(e.stack || e).slice(0, 500)}`));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(`${width}: ${m.text().slice(0, 300)}`); });
  return { ctx, p };
}
const URL = B + "/library/dictionary/";
const rowsNow = (p) => p.evaluate(() => [...document.querySelectorAll(".dict-row")].map((r) => r.dataset.id));
const settle = (p) => p.waitForFunction(() => !document.querySelector(".dict-main[data-wait]") && window.__azNow === 0, null, { timeout: 15000 }).then(() => p.waitForTimeout(250));
const hashOf = (p) => p.evaluate(() => decodeURIComponent(location.hash.slice(1)));
const topId = (p) => p.evaluate(() => {
  const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64) + 12;
  for (const li of document.querySelectorAll(".dict-row")) if (li.getBoundingClientRect().bottom > line) return li.dataset.id;
  return "";
});
const az = (l, n) => JSON.parse(fs.readFileSync(path.join(AZ, `${l}-${n}.json`), "utf8"));
const azIds = (l, n) => az(l, n).flatMap((g) => g.s.map(([suf]) => g.e + suf));
const firstOf = (l) => letters[l].first;

/* What is cut off or wider than the screen. */
const cutOff = (p) => p.evaluate(() => {
  const out = { wide: document.documentElement.scrollWidth > innerWidth + 1, cut: [] };
  for (const el of document.querySelectorAll(".dict *, .dict-index *")) {
    if (!el.getClientRects().length || el.closest(".visually-hidden") || el.matches(".visually-hidden, svg, svg *, select, option, script")) continue;
    const cs = getComputedStyle(el);
    if (cs.textOverflow === "ellipsis" || (cs.webkitLineClamp && cs.webkitLineClamp !== "none")) out.cut.push(`ellipsis: ${el.className}`);
    if (el.children.length === 0 && el.textContent.trim() && (el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== "visible") ) out.cut.push(`${el.className || el.tagName}: ${el.textContent.trim().slice(0, 30)}`);
    const r = el.getBoundingClientRect();
    if (r.right > innerWidth + 1 && el.textContent.trim()) out.cut.push(`off the right: ${el.className || el.tagName}`);
  }
  out.cut = [...new Set(out.cut)].slice(0, 8);
  return out;
});

/* WIDTHS=390 runs one width, while working on it. */
const SIZES = [[1440, 900], [390, 844], [320, 640]].filter(([w]) => !process.env.WIDTHS || process.env.WIDTHS.split(",").includes(String(w)));
for (const [W, H] of SIZES) {
  const phone = W < 768;
  console.log(`\nB to J at ${W} px`);
  const { ctx, p } = await open(W, H);
  await p.goto(URL, { waitUntil: "load" });
  await settle(p);

  // B. The index.
  const ix = await p.evaluate(() => {
    const nav = document.getElementById("dict-index").getBoundingClientRect();
    const list = document.getElementById("dict-list").getBoundingClientRect();
    const links = [...document.querySelectorAll("a.dict-index__a")];
    const x = document.querySelector('.dict-index__a[data-letter="x"]');
    const letters = [...document.querySelectorAll(".dict-index__a")].map((a) => { const r = a.getBoundingClientRect(); return { l: a.dataset.letter, top: r.top, bottom: r.bottom, h: r.height, text: a.textContent.replace(/\s+/g, " ").trim(), n: a.querySelector(".dict-index__n") ? getComputedStyle(a.querySelector(".dict-index__n")).position : "" }; });
    const types = [...document.querySelectorAll(".dict-row .lib-item__type, .dict-show, #dict-q")].slice(0, 12).map((b) => b.getBoundingClientRect().right);
    return { nav: { left: nav.left, right: nav.right, top: nav.top, bottom: nav.bottom, width: nav.width }, list: { left: list.left, right: list.right }, links: links.length, xLink: !!(x && x.closest("a")), xOpacity: x ? Number(getComputedStyle(x).opacity) : 1, letters, types, pos: getComputedStyle(document.getElementById("dict-index")).position, vh: innerHeight };
  });
  chk(ix.links === 26 && ix.xLink, "B. all 26 letters link to their entries, X among them since release 236", JSON.stringify({ links: ix.links, xLink: ix.xLink }));
  if (!phone) {
    chk(ix.nav.right <= ix.list.left && ix.pos === "sticky", "B. on a computer the index is a column at the left, held on the screen", JSON.stringify(ix.nav));
    const s = ix.letters.find((x) => x.l === "s");
    chk(!!s && s.text === `S ${letters.s.count.toLocaleString("en-US")} entries`, "B. each letter shows its count (S)", s && s.text);
    /* Held under the header once the page scrolls. */
    await p.evaluate(() => window.scrollTo(0, 1500));
    await p.waitForTimeout(150);
    const held = await p.evaluate(() => [...document.querySelectorAll(".dict-index__a")].map((a) => a.getBoundingClientRect().bottom));
    chk(held.every((b) => b <= ix.vh && b > 0), "B. as the list scrolls, every letter of the index stays on the screen", JSON.stringify(held.slice(-2)));
    await p.evaluate(() => window.scrollTo(0, 0));
  } else {
    chk(ix.pos === "fixed" && ix.nav.right >= W - 1 && ix.nav.width <= 32, "B. on a phone the index is a thin column at the right edge", JSON.stringify(ix.nav));
    chk(ix.letters.every((x) => x.top >= ix.nav.top - 1 && x.bottom <= ix.vh && x.h >= 16) && ix.letters.every((x) => x.n === "absolute"), "B. all 26 letters fit between the header and the tab bar, each at least 16 px, the counts left to a screen reader", JSON.stringify(ix.letters.filter((x) => x.h < 16 || x.bottom > ix.vh).slice(0, 3)));
    chk(ix.types.every((r) => r <= ix.nav.left + 0.5), "B. the index covers no row's Type, nor the search or Show", JSON.stringify({ types: ix.types.slice(0, 3), nav: ix.nav.left }));
  }

  // C. Paging.
  const a0 = azIds("a", 0);
  let ids = await rowsNow(p);
  const first = ids.length;
  chk(first >= 40 && first < 80 && first < a0.length && JSON.stringify(ids) === JSON.stringify(a0.slice(0, first)), "C. the page opens on a screen of A's first page, in order", `${ids.length} of ${a0.length}`);
  /* Scrolled by a script, as a gate or a crawler does, it stays as drawn. */
  await p.evaluate(() => { const a = document.getElementById("dict-after"); window.scrollTo(0, a.getBoundingClientRect().top + scrollY - innerHeight + 200); });
  await p.waitForTimeout(700);
  chk((await rowsNow(p)).length === first, "C. a page only opened and scrolled by a script draws no more");
  await p.byHand();
  await p.evaluate(() => window.scrollBy(0, -50));
  await p.evaluate(() => window.scrollBy(0, 50));
  await p.waitForFunction((n) => document.querySelectorAll(".dict-row").length > n, first, { timeout: 10000 }).catch(() => {});
  await settle(p);
  ids = await rowsNow(p);
  chk(ids.length > first && JSON.stringify(ids.slice(0, Math.min(ids.length, a0.length))) === JSON.stringify(a0.slice(0, Math.min(ids.length, a0.length))), "C. more of the page comes, in order, as the reader nears the end", ids.length);
  /* and on into the next page */
  for (let k = 0; k < 40 && (await rowsNow(p)).length <= a0.length; k++) {
    await p.byHand();
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(250);
  }
  ids = await rowsNow(p);
  chk(ids.length > a0.length && ids[a0.length] === azIds("a", 1)[0], "C. then the next page, as the reader goes on", ids.length);
  const btn = await p.evaluate(() => { const b = document.getElementById("dict-next"); const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), w: r.width, h: r.height, hidden: b.closest("[hidden]") !== null }; });
  chk(btn.text === "Show more" && !btn.hidden && btn.h >= 44, "C. Show more is a real button, 44 px tall", JSON.stringify(btn));
  // Y: two pages, then Z: the button waits at Y's end, so the footer can be reached.
  await p.click('.dict-index__a[data-letter="y"]');
  await settle(p);
  /* Scrolled down by hand, a screen of rows at a time, to Y's end. */
  for (let k = 0; k < 60 && (await p.evaluate(() => document.querySelectorAll(".dict-row").length)) < letters.y.count; k++) {
    await p.byHand();
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(250);
  }
  await p.waitForFunction((n) => document.querySelectorAll(".dict-row").length >= n, letters.y.count, { timeout: 8000 }).catch(() => {});
  await settle(p);
  await p.waitForTimeout(800);
  await settle(p);
  ids = await rowsNow(p);
  const foot = await p.evaluate(() => { const f = document.querySelector("footer.site-footer, footer"); if (!f) return null; window.scrollTo(0, document.documentElement.scrollHeight); const r = f.getBoundingClientRect(); return { top: r.top, vh: innerHeight }; });
  chk(ids.length === letters.y.count && ids.every((id) => id[0] === "y"), "C. the next page of a letter loads on its own; the next letter waits for the button", JSON.stringify({ n: ids.length, y: letters.y.count }));
  chk(!!foot && foot.top < foot.vh, "C. the footer can be reached", JSON.stringify(foot));
  await p.focus("#dict-next");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.querySelector(".dict-row[data-id^='z']"), null, { timeout: 10000 }).catch(() => {});
  await settle(p);
  const focusZ = await p.evaluate(() => ({ id: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : "", after: document.getElementById("dict-after").hidden, status: document.getElementById("dict-status").textContent }));
  chk(focusZ.id === firstOf("z"), "C. Enter on Show more loads Z and moves the focus to its first entry", JSON.stringify(focusZ));
  const zn = await p.evaluate(() => document.querySelectorAll(".dict-row[data-id^='z']").length);
  chk(zn > 0 && zn <= azIds("z", 0).length && new RegExp(`^${zn.toLocaleString("en-US")} more (entries|entry) shown\\.$`).test(focusZ.status), "C. and says how many more show", `${focusZ.status} (${zn} drawn)`);
  chk((await p.evaluate(() => window.__azMax)) === 1, "C. no more than one file is asked for at a time", await p.evaluate(() => window.__azMax));

  // D. The address.
  await p.click('.dict-index__a[data-letter="l"]');
  await settle(p);
  chk((await hashOf(p)) === firstOf("l") && (await topId(p)) === firstOf("l"), "D. a letter goes to its first entry, and the address names it", await hashOf(p));
  await p.evaluate(() => window.scrollBy(0, 900));
  await p.waitForTimeout(500);
  const top = await topId(p);
  chk(top && top !== firstOf("l") && (await hashOf(p)) === top, "D. the address follows the entry at the top as the reader scrolls", JSON.stringify({ top, hash: await hashOf(p) }));
  const pick = await p.evaluate((t) => { const rows = [...document.querySelectorAll(".dict-row")]; return rows[rows.findIndex((r) => r.dataset.id === t) + 1].dataset.id; }, top);
  const entry = used.find((e) => e.id === pick);
  const href = await p.getAttribute(`#e-${pick} .lib-item__type`, "href");
  chk(href === `/practice/?mode=dictionary&wid=${pick}&from=dictionary`, "D. Type opens a test on that entry", href);
  await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click(`#e-${pick} .lib-item__type`)]);
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 20000 }).catch(() => {});
  const run = await p.evaluate(() => ({ target: window.__tt && window.__tt.target, back: (document.querySelector("#tt-back-link:not([hidden]) .tt-back-link__label") || {}).textContent || "", backHref: (document.getElementById("tt-back-link") || {}).getAttribute ? document.getElementById("tt-back-link").getAttribute("href") : "" }));
  chk(!!entry && run.target === dictionaryLine(entry), "D. the test types that entry", JSON.stringify({ want: entry && dictionaryLine(entry), got: run.target }));
  chk(run.back === "Back to the dictionary" && run.backHref === `/library/dictionary/#${pick}`, "D. and its way back names the dictionary and the entry", JSON.stringify(run));
  await p.goBack({ waitUntil: "load" });
  await settle(p);
  const backAt = await p.evaluate((id) => { const r = document.getElementById("e-" + id); return r ? Math.round(r.getBoundingClientRect().top) : null; }, pick);
  const hh = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64);
  chk((await hashOf(p)) === pick && backAt !== null && Math.abs(backAt - hh - 8) <= 12, "D. Back returns to the entry typed, at the top", JSON.stringify({ hash: await hashOf(p), backAt, hh }));
  await p.goBack({ waitUntil: "load" }).catch(() => {});
  await settle(p).catch(() => {});
  // A link to a word.
  await p.goto(URL + "#lucid", { waitUntil: "load" });
  await settle(p);
  chk((await topId(p)) === "lucid", "D. a link to a word (#lucid) opens there", await topId(p));
  {
    const at = await p.evaluate(() => ({ top: document.getElementById("e-lucid").getBoundingClientRect().top, n: document.querySelectorAll(".dict-row").length, shown: !document.getElementById("dict-before").hidden }));
    await p.evaluate(() => { const b = document.getElementById("dict-prev"); b.scrollIntoView({ block: "center" }); });
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.click("#dict-prev");
    await settle(p);
    const now = await p.evaluate(() => ({ n: document.querySelectorAll(".dict-row").length, y: scrollY, before: document.querySelector(".dict-row").dataset.id }));
    const kept = await p.evaluate(() => { const b = document.getElementById("dict-before"); return b.hidden || b.getBoundingClientRect().bottom <= document.getElementById("dict-list").getBoundingClientRect().top + 1; });
    chk(at.shown && now.n > at.n && now.y > 1000 && kept, "D. Show earlier entries loads the page above, and the screen stays where it was", JSON.stringify({ at, now }));
  }

  // E. Favorites.
  await p.click("#e-lucid [data-fav]");
  await p.waitForTimeout(100);
  const fav = await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const a = m.getActive();
    return { pressed: document.querySelector("#e-lucid [data-fav]").getAttribute("aria-pressed"), saved: (a.itemFavorites || []).some((f) => f.id === "dictionary:lucid"), count: document.getElementById("dict-favs").textContent };
  });
  chk(fav.pressed === "true" && fav.saved && fav.count === "1", "E. the star keeps the entry in the profile's favorites, and the top counts it", JSON.stringify(fav));
  await p.selectOption("#dict-show", "fav");
  await settle(p);
  ids = await rowsNow(p);
  chk(ids.length === 1 && ids[0] === "lucid" && (await p.textContent("#dict-show-text")) === "Favorites", "E. Show Favorites lists it alone", ids.join());
  await p.reload({ waitUntil: "load" });
  await settle(p);
  ids = await rowsNow(p);
  chk(ids.length === 1 && ids[0] === "lucid" && (await p.getAttribute("#e-lucid [data-fav]", "aria-pressed")) === "true", "E. a reload keeps the favorite and the view", ids.join());
  await p.click("#e-lucid [data-fav]");
  await p.selectOption("#dict-show", "all");
  await settle(p);

  // F. Typed.
  const typedId = azIds("m", 3)[7];
  await p.evaluate(async (id) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.corpusProgress = pr.corpusProgress || {}; pr.corpusProgress.dictionary = { [id]: { wpm: 55.4, acc: 98, at: new Date().toISOString() } }; return pr; });
  }, typedId);
  await p.goto(URL + "#" + typedId, { waitUntil: "load" });
  await settle(p);
  const tf = await p.evaluate((id) => ({ mark: !!document.querySelector(`#e-${id} .lib-item__mark--done`), name: (document.querySelector(`#e-${id} .lib-item__mark--done`) || {}).getAttribute ? document.querySelector(`#e-${id} .lib-item__mark--done`).getAttribute("aria-label") : "", typed: document.getElementById("dict-typed").textContent, best: document.getElementById("dict-best").textContent, others: document.querySelectorAll(".lib-item__mark--done").length }), typedId);
  chk(tf.mark && tf.name === "Typed" && tf.others === 1, "F. a typed entry has its check, named Typed, and no other has one", JSON.stringify(tf));
  chk(tf.typed === `1 of ${used.length.toLocaleString("en-US")}` && /^55(\.\d+)? wpm$/.test(tf.best), "F. the top says how many of the whole are typed and the best speed", JSON.stringify(tf));
  await p.selectOption("#dict-show", "typed");
  await settle(p);
  ids = await rowsNow(p);
  chk(ids.length === 1 && ids[0] === typedId, "F. Show Typed lists it", ids.join());
  await p.selectOption("#dict-show", "todo");
  await settle(p);
  ids = await rowsNow(p);
  chk(ids.length >= 40 && !ids.includes(typedId), "F. Show Not yet leaves it out", ids.length);
  await p.selectOption("#dict-show", "all");
  await settle(p);

  // G. Find a word.
  await p.fill("#dict-q", "Serendip");
  await p.press("#dict-q", "Enter");
  await settle(p);
  const found = await topId(p);
  chk(found.startsWith("serendip") || /nearest/.test(await p.textContent("#dict-status")), "G. find a word goes to it, or to the nearest and says so", JSON.stringify({ found, status: await p.textContent("#dict-status") }));
  await p.fill("#dict-q", "1913");
  await p.press("#dict-q", "Enter");
  await p.waitForTimeout(200);
  chk((await p.textContent("#dict-status")) === "Type a word of the letters a to z.", "G. digits alone say to type a word of the letters a to z", await p.textContent("#dict-status"));
  await p.fill("#dict-q", "xylophone");
  await p.press("#dict-q", "Enter");
  await settle(p);
  chk((await topId(p)).startsWith("xylophone"), "G. X has entries since release 236 (xylophone)", await topId(p));
  await p.fill("#dict-q", "lucidly");
  await p.press("#dict-q", "Enter");
  await settle(p);
  chk((await hashOf(p)) === (await topId(p)) && (await topId(p)).startsWith("lucid"), "G. and the address names what it found", await hashOf(p));

  // H. Nothing cut off; long S.
  for (const where of ["#" + firstOf("a"), "#" + azIds("s", 30)[0], "#line-3"]) {
    await p.goto(URL + where, { waitUntil: "load" });
    await settle(p);
    const o = await cutOff(p);
    chk(!o.wide && !o.cut.length, `H. nothing cut off or wider than the screen (${where})`, JSON.stringify(o));
  }
  if (W === 390) {
    /* A long scroll of S: page after page loaded as the reader goes,
       and the longest frame in the scroll. Since release 236 a page is
       whole entries up to 32 KB, some 300 rows and about 30,000 px on a
       phone, so the scroll goes on until a third page is in (or 400
       screens' worth), not a fixed 60 steps. */
    const frames = await p.evaluate(async () => {
      let worst = 0, last = performance.now();
      let go = true;
      const tick = (t) => { worst = Math.max(worst, t - last); last = t; if (go) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      window.dispatchEvent(new WheelEvent("wheel"));
      for (let i = 0; i < 400 && document.querySelectorAll(".dict-page").length < 3; i++) { window.scrollBy(0, 600); await new Promise((r) => setTimeout(r, 60)); }
      for (let i = 0; i < 10; i++) { window.scrollBy(0, 600); await new Promise((r) => setTimeout(r, 60)); }
      go = false;
      return { worst: Math.round(worst), pages: document.querySelectorAll(".dict-page").length, rows: document.querySelectorAll(".dict-row").length };
    });
    console.log(`  (S: ${frames.pages} pages, ${frames.rows} rows, longest frame ${frames.worst} ms)`);
    chk(frames.pages >= 3 && frames.worst < 400, "H. a long scroll of S on a phone loads page after page and stays smooth", JSON.stringify(frames));
  }
  /* A page is left out only once none of it is on the screen (release
     286: leaving it out while shown moved its rows). */
  await p.goto(URL, { waitUntil: "load" });
  await settle(p);
  const cvShown = await p.evaluate(() => getComputedStyle(document.querySelector(".dict-page")).contentVisibility);
  chk(cvShown !== "auto", "H. a page on the screen is laid out in full", cvShown);
  /* Scroll on, a screen at a time (the next page comes as the end nears),
     until the first page is above the screen. */
  for (let i = 0; i < 150 && (await p.evaluate(() => document.querySelector(".dict-page").getBoundingClientRect().bottom >= 0)); i++) {
    await p.evaluate(() => { window.scrollBy(0, innerHeight); const n = document.getElementById("dict-next"); if (n && n.offsetParent && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n.click(); });
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(900);
  const cv = await p.evaluate(() => getComputedStyle(document.querySelector(".dict-page")).contentVisibility);
  chk(cv === "auto", "H. a page scrolled past is laid out only near the screen", cv + " " + JSON.stringify(await p.evaluate(() => ({ b: Math.round(document.querySelector(".dict-page").getBoundingClientRect().bottom), y: scrollY, h: document.documentElement.scrollHeight, w: innerWidth, n: document.querySelectorAll(".dict-page").length }))));

  // I. Keyboard and screen reader names.
  await p.goto(URL, { waitUntil: "load" });
  await settle(p);
  const names = await p.evaluate(() => {
    const q = document.getElementById("dict-q");
    const lab = q.closest("label").querySelector(".visually-hidden").textContent;
    const show = document.getElementById("dict-show").getAttribute("aria-label");
    const row = document.querySelector(".dict-row");
    const w = row.closest(".dict-entry").querySelector(".dict-row__w");
    const star = row.querySelector("[data-fav]");
    const type = row.querySelector(".lib-item__type");
    const desc = (el) => (el.getAttribute("aria-describedby") || "").split(" ").map((id) => document.getElementById(id).textContent).join(" ");
    const nav = document.getElementById("dict-index");
    return { lab, show, star: [star.tagName, star.getAttribute("aria-label"), star.getAttribute("aria-pressed"), desc(star)], type: [type.tagName, type.textContent.trim(), desc(type)], word: w.textContent, nav: nav.tagName + ":" + nav.getAttribute("aria-label"), h1: document.querySelector("h1").textContent.trim(), info: (document.querySelector(".page-title .info-btn") || {}).getAttribute ? document.querySelector(".page-title .info-btn").getAttribute("aria-label") : "" };
  });
  chk(names.lab === "Find a word" && names.show === "Show" && names.nav === "NAV:Letters", "I. the search, Show and the index are named", JSON.stringify(names));
  chk(names.star[0] === "BUTTON" && names.star[1] === "Favorite" && names.star[2] === "false" && (names.star[3] === names.word || names.star[3] === `${names.word} 1.`), "I. the star is a toggle named Favorite, for its word and the sense's number", JSON.stringify(names.star));
  chk(names.type[0] === "A" && names.type[1] === "Type" && names.type[2] === names.star[3], "I. Type is a link named Type, for its word and the sense's number", JSON.stringify(names.type));
  chk(names.h1 === "Dictionary" && names.info === "About the dictionary" && !(await p.$(".page-title__lede")), "I. the title is Dictionary, with its explanation in the i box and no lede", JSON.stringify(names));
  await p.click(".page-title .info-btn");
  await p.waitForTimeout(250);
  chk(await p.evaluate(() => document.getElementById("dict-about").open), "I. the i box opens the explanation");
  chk(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("#dict-about dl.dict-about dt")].map((d) => d.textContent))) === JSON.stringify(["Source", "Left out", "How to use"]), "I. the explanation is three labeled lines: Source, Left out and How to use (release 294)");
  await p.keyboard.press("Escape");
  /* The keyboard reaches a letter and goes to it. */
  await p.focus('.dict-index__a[data-letter="q"]');
  await p.keyboard.press("Enter");
  await settle(p);
  const kq = await p.evaluate(() => ({ id: document.activeElement.dataset && document.activeElement.dataset.id, hash: location.hash }));
  chk(kq.id === firstOf("q") && kq.hash === "#" + firstOf("q"), "I. Enter on a letter goes to its first entry and moves the focus there", JSON.stringify(kq));
  await p.keyboard.press("Tab");
  chk(await p.evaluate(() => document.activeElement.matches(".dict-row [data-fav]")), "I. Tab goes on to the entry's star");

  await ctx.close();
}

console.log("\nK. Next word from the dictionary page");
{
  /* A letter's senses in order, from its pages (release 236). */
  const idsOf = (l) => Array.from({ length: letters[l].pages }, (_, n) => azIds(l, n)).flat();
  const entryOf = (id) => used.find((x) => x.id === id) || null;
  const typeUrl = (id, view) => `/practice/?mode=dictionary&wid=${id}&from=dictionary${view ? `&view=${view}` : ""}`;
  const { ctx, p } = await open(1440, 900);
  const ready = () => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
  const targetOf = () => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });
  const nextOf = () => p.evaluate(() => {
    const x = [...document.querySelectorAll("#tt-results a, #tt-results button")].find((y) => /^\s*(Next word|Back to the dictionary)/.test(y.textContent));
    return x ? { label: x.querySelector(".results__btn-label").textContent.trim(), href: x.getAttribute("href") || "" } : null;
  });
  /* Open the word as Type does, type it to its end, and read the card's
     first action. */
  async function typeIt(url) {
    await p.goto(B + url, { waitUntil: "load" });
    await ready();
    const text = await targetOf();
    /* The order loads while the run goes on. */
    await p.waitForFunction(() => !window.__azNow, null, { timeout: 10000 }).catch(() => {});
    await p.click("#tt-text").catch(() => {});
    await p.keyboard.type([...text].map((c) => keyFor(c, true)).join(""), { delay: 12 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 60000 });
    await p.waitForTimeout(500);
    return { text, next: await nextOf() };
  }
  const l = idsOf("l");
  const mid = l[Math.floor(l.length / 2)];
  let r = await typeIt(typeUrl(mid));
  chk(r.text === dictionaryLine(entryOf(mid)), "K. a word typed from the page is that word", r.text.slice(0, 60));
  chk(r.next && r.next.label === "Next word" && r.next.href === typeUrl(l[l.indexOf(mid) + 1]), "K. Next word goes to the next entry in order, and keeps from=dictionary", JSON.stringify({ want: typeUrl(l[l.indexOf(mid) + 1]), got: r.next }));
  if (r.next && r.next.href) {
    await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click("#tt-results a[href^='/practice/']")]);
    await ready();
    const after = await p.evaluate(() => ({ back: (document.querySelector("#tt-back-link:not([hidden]) .tt-back-link__label") || {}).textContent || "", href: document.getElementById("tt-back-link").getAttribute("href") }));
    chk((await targetOf()) === dictionaryLine(entryOf(l[l.indexOf(mid) + 1])) && after.back === "Back to the dictionary" && after.href === `/library/dictionary/#${l[l.indexOf(mid) + 1]}`, "K. it types that entry, and its way back is to that entry", JSON.stringify(after));
    /* A restart types the same word again. */
    const before = await targetOf();
    await p.evaluate(() => window.ttRestart());
    await p.waitForTimeout(800);
    await ready();
    chk((await targetOf()) === before && new globalThis.URL(p.url()).searchParams.get("wid") === l[l.indexOf(mid) + 1], "K. a restart types the same word again", (await targetOf()).slice(0, 60));
  }
  /* The end of W goes on into X, which has entries since release 236. */
  const w = idsOf("w");
  r = await typeIt(typeUrl(w[w.length - 1]));
  chk(r.next && r.next.label === "Next word" && r.next.href === typeUrl(firstOf("x")), "K. at a letter's end, Next word goes on to the next letter's first entry", JSON.stringify(r.next));
  /* Within an entry of several senses, Next word goes to its next sense. */
  r = await typeIt(typeUrl("lucid"));
  chk(r.next && r.next.href === typeUrl("lucid-s2"), "K. Next word goes on to the entry's next sense (lucid, then lucid-s2)", JSON.stringify(r.next));
  /* The last entry of all leads back to it. */
  const z = idsOf("z");
  r = await typeIt(typeUrl(z[z.length - 1]));
  chk(r.next && r.next.label === "Back to the dictionary" && r.next.href === `/library/dictionary/#${z[z.length - 1]}`, "K. after the last entry, the card offers Back to the dictionary, not a wrap", JSON.stringify(r.next));
  /* Favorites: Type carries the view, and Next word keeps to it. */
  const favs = [l[3], idsOf("m")[5], idsOf("p")[7]];
  await p.goto(URL, { waitUntil: "load" });
  await settle(p);
  await p.evaluate(async (ids) => { const m = await import("/assets/js/personal.js"); for (const id of ids) m.setItemFavorite("dictionary", id, true); }, favs);
  await p.reload({ waitUntil: "load" });
  await settle(p);
  await p.selectOption("#dict-show", "fav");
  await settle(p);
  const href = await p.evaluate((id) => { const a = document.querySelector(`#e-${id} .lib-item__type`); a.addEventListener("click", (e) => e.preventDefault(), { once: true }); a.click(); return a.getAttribute("href"); }, favs[0]);
  chk(href === typeUrl(favs[0], "fav"), "K. Type from Favorites carries the view", href);
  r = await typeIt(typeUrl(favs[0], "fav"));
  chk(r.next && r.next.href === typeUrl(favs[1], "fav"), "K. in Favorites, Next word goes to the next favorite, across letters", JSON.stringify({ want: typeUrl(favs[1], "fav"), got: r.next }));
  r = await typeIt(typeUrl(favs[2], "fav"));
  chk(r.next && r.next.label === "Back to the dictionary", "K. after the last favorite, the way back", JSON.stringify(r.next));
  /* Without from, Dictionary mode stays random. */
  r = await typeIt(`/practice/?mode=dictionary&wid=${mid}`);
  chk(r.next && r.next.label === "Next word" && r.next.href === "/practice/?mode=dictionary&dictionary=medium", "K. a word opened without from: Next word draws at random, as before", JSON.stringify(r.next));
  r = await typeIt("/practice/?mode=dictionary&dictionary=short");
  const fresh = await p.evaluate(() => { const x = [...document.querySelectorAll("#tt-results button")].find((y) => /^\s*Next word/.test(y.textContent)); return x ? x.getAttribute("onclick") || "" : ""; });
  chk(/ttRestart/.test(fresh), "K. Dictionary mode from the Mode list: Next word draws another at random", fresh);
  await ctx.close();
}

console.log("\nJ. No console error");
chk(errors.length === 0, "no page error or console error", errors.slice(0, 4).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
