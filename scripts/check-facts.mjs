#!/usr/bin/env node
/* Facts at /facts/ (notes/facts.md; the owner's decisions of 8 November
   2026). Each fact is the site's own wording, checked against a source
   recorded with it, and written to stay true.

     A. The list (scripts/lib/facts.json): every source has a title, a
        publisher, an https address and the day it was checked; every
        fact has a known topic, a source, one or two sentences of 6 to 50
        words, none of the words that go stale ("currently", "the
        largest", "as of", "this year", "record" ...), no dash the voice
        rules out, nothing the word filter blocks; no id twice; no fact
        twice; every source backs a fact.
     B. The files: src/data/facts/ and src/data/fact-sources.json are
        exactly what the import script gives; every character can be
        typed with a plain key; the import, the pages and the cards find a
        fact in the same file.
     C. The build: the list has every fact, each opening in the reader
        and on the practice page; the search's list has every fact; the
        list of sources ships; no fact has a page or a card of its own;
        the guide, the site map and the license page describe them; the
        menus link the list.
     D. In a browser (with BASE_URL): the topic filter and search, the
        site search, the reader with the fact's Source link and Next,
        typing a fact, its mode, the results card's Source, the list's
        mark, and a share link that carries no words.

   Run: node scripts/check-facts.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-facts.mjs */

import fs from "node:fs";
import path from "node:path";
import { readManifest, buildShards, buildSources, readLong, OUT, SOURCES_OUT, SHARDS, TOPIC_IDS, wordCount } from "./import-facts.mjs";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { plainKey, baseLetter } from "../src/assets/js/engine/plain-keys.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { shortShard as pageShard, SHORTS, SHELVES, shelfOf, longFile } from "../src/assets/js/shorts/data.js";
import { shortShard as cardShard, SHORT_FILES } from "../lib/og/resolve.js";
import { STALE } from "./lib/stale-words.mjs";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const some = (list) => list.slice(0, 3).join(", ") + (list.length > 3 ? ` (+${list.length - 3})` : "");

/* STALE, the words that make a fact go stale, is in scripts/lib/stale-words.mjs. */

console.log("\n## A. The list");
const M = readManifest();
const S = new Map(M.sources.map((s) => [s.id, s]));
chk(M.facts.length >= 100 && M.facts.length <= 2000, "between 100 and 2,000 facts", `${M.facts.length}`);
const badSrc = M.sources.filter((s) => !(s.title && s.publisher && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//.test(s.url) && /^20\d\d-\d\d-\d\d$/.test(s.checked))).map((s) => s.id);
chk(badSrc.length === 0, "every source has a title, a publisher, an https address and the day it was checked", some(badSrc));
const urls = M.sources.map((s) => s.url);
chk(new Set(urls).size === urls.length, "no source is listed twice");
const noMail = M.sources.filter((s) => /@|mailto:/i.test(JSON.stringify(s))).map((s) => s.id);
chk(noMail.length === 0, "no source record holds an email address", some(noMail));
const ids = M.facts.map((f) => f.id);
chk(new Set(ids).size === ids.length, "every id is unique");
chk(ids.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80), "every id is lower case, digits and hyphens");
const thin = M.facts.filter((f) => !TOPIC_IDS.includes(f.topic) || !S.has(f.source) || !f.text).map((f) => f.id);
chk(thin.length === 0, "every fact has a known topic, a recorded source and words", some(thin));
const sentences = (t) => t.replace(/\b(?:[A-Z]\.){1,3}|\b(?:Mr|Dr|St|Mt|vs)\./g, "x").split(/(?<=[.!?])["”’)]*\s+(?=[A-Z"“])/).length;
const shape = M.facts.filter((f) => { const n = wordCount(f.text); return n < 6 || n > 50 || sentences(f.text) > 2 || !/[.!?]["”’)]*$/.test(f.text); }).map((f) => `${f.id} (${wordCount(f.text)})`);
chk(shape.length === 0, "every fact is one or two whole sentences of 6 to 50 words", some(shape));
const stale = M.facts.filter((f) => STALE.test(f.text)).map((f) => `${f.id}: ${(f.text.match(STALE) || [""])[0]}`);
chk(stale.length === 0, "no fact uses words that go stale (currently, the largest, as of, this year, a record ...)", some(stale));
const dashes = M.facts.filter((f) => /[–—]| -- /.test(f.text)).map((f) => f.id);
chk(dashes.length === 0, "no fact has an em or en dash", some(dashes));
const blocked = M.facts.filter((f) => blockedIn(f.text).length).map((f) => `${f.id}: ${blockedIn(f.text).join(" ")}`);
chk(blocked.length === 0, "the word filter blocks nothing in any fact", some(blocked));
const seen = new Map(), dupe = [];
for (const f of M.facts) { const k = f.text.toLowerCase().replace(/[^a-z0-9]/g, ""); if (seen.has(k)) dupe.push(`${seen.get(k)} = ${f.id}`); else seen.set(k, f.id); }
chk(dupe.length === 0, "no fact is on the list twice", some(dupe));
const unused = M.sources.filter((s) => !M.facts.some((f) => f.source === s.id)).map((s) => s.id);
chk(unused.length === 0, "every source backs at least one fact", some(unused));
const by = {};
for (const f of M.facts) by[f.topic] = (by[f.topic] || 0) + 1;
console.log(`  (${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(", ")}; ${M.sources.length} sources)`);

console.log("\n## B. The files");
const shards = buildShards(M);
const staleFiles = shards.map((o, n) => [n, JSON.stringify(o) + "\n"]).filter(([n, t]) => !fs.existsSync(path.join(OUT, `${n}.json`)) || fs.readFileSync(path.join(OUT, `${n}.json`), "utf8") !== t).map(([n]) => String(n));
chk(staleFiles.length === 0, `the ${SHARDS} files are exactly what the import script gives`, some(staleFiles));
chk(fs.existsSync(SOURCES_OUT) && fs.readFileSync(SOURCES_OUT, "utf8") === JSON.stringify(buildSources(M), null, 1) + "\n", "the list of sources is exactly what the import script gives");
{
  const listed = new Set(buildSources(M).flatMap((s) => s.facts)), all = readLong().map((f) => f.id);
  chk(all.every((id) => listed.has(id)), "the list of sources names every long fact too", some(all.filter((id) => !listed.has(id))));
}
const extra = fs.readdirSync(OUT).filter((f) => !/^\d+\.json$/.test(f) || Number(f.slice(0, -5)) >= SHARDS);
chk(extra.length === 0, "src/data/facts/ holds the facts' files and nothing else", some(extra));
const recs = shards.flatMap((o) => Object.values(o));
const odd = [];
for (const r of recs) {
  if (!typedOk(r.text)) odd.push(r.id);
  for (const ch of r.text) if (!/^[\x20-\x7E]$/.test(baseLetter(plainKey(ch)))) { odd.push(`${r.id} U+${ch.codePointAt(0).toString(16)}`); break; }
}
chk(odd.length === 0, "every character in every fact can be typed with a plain key", some(odd));
const wrongShard = recs.filter((r) => pageShard("fact", r.id) !== cardShard("fact", r.id)).map((r) => r.id);
chk(wrongShard.length === 0 && SHORTS.fact.shards === SHARDS && SHORT_FILES.fact[1] === SHARDS && SHORT_FILES.fact[0] === SHORTS.fact.dir, "the import, the pages and the cards find a fact in the same file");
/* Since release 218 the two shared cards are listed in
   scripts/lib/og-cards.mjs (og/facts.png and og/self-talk.png). */
const cardIds = [...fs.readFileSync("scripts/lib/og-cards.mjs", "utf8").matchAll(/out: "og\/(?:facts|self-talk)\.png", src: "(?:ft|st):([a-z0-9-]+)"/g)].map((m) => m[1]);
const selfTalk = JSON.parse(fs.readFileSync("scripts/lib/self-talk.json", "utf8"));
chk(cardIds.length === 2 && ids.includes(cardIds.find((x) => /^[a-z]+-\d+$/.test(x) && ids.includes(x)) || "") && selfTalk.lines.some((l) => cardIds.includes(l.id)), "the shared cards draw a fact and a line that exist", cardIds.join(", "));

console.log("\n## C. The build");
const SITE = "_site";
if (!fs.existsSync(path.join(SITE, "facts", "index.html"))) {
  console.log("  (skipped: no _site/facts/; run npm run build first)");
} else {
  const list = fs.readFileSync(path.join(SITE, "facts", "index.html"), "utf8").replace(/&amp;/g, "&");
  const has = (h) => list.includes(`${h}"`) || list.includes(`${h} `) || list.includes(`${h}>`);
  const notListed = ids.filter((id) => !has(`/read/?fact=${id}`));
  chk(notListed.length === 0, "/facts/ lists every fact, each opening in the reader", some(notListed));
  const noType = ids.filter((id) => !list.includes(`/practice/?book=fact:${id}`));
  chk(noType.length === 0, "every row offers Type on the practice page", some(noType));
  const search = JSON.parse(fs.readFileSync(path.join(SITE, "data", "facts.json"), "utf8"));
  chk(search.length === M.facts.length && search.every((x) => ids.includes(x.id) && x.topic && x.text), "the search's list has every fact", `${search.length}`);
  chk(fs.existsSync(path.join(SITE, "data", "fact-sources.json")), "the list of sources ships at /data/fact-sources.json");
  const pages = fs.readdirSync(path.join(SITE, "facts")).filter((f) => f !== "index.html" && !TOPIC_IDS.includes(f) && !SHELVES.some(([id]) => id === f));
  chk(pages.length === 0, "no fact has a page of its own, only a topic's long facts together", some(pages));
  const shipped = fs.readdirSync(path.join(SITE, "data", "facts"));
  chk(shipped.length === SHARDS && shipped.every((f) => /^\d+\.json$/.test(f)), `the facts ship in ${SHARDS} files`, `${shipped.length}`);
  const cards = fs.existsSync(path.join(SITE, "og")) ? fs.readdirSync(path.join(SITE, "og"), { recursive: true }).filter((f) => /^facts?(?:[/\\.]|$)/.test(f)) : [];
  chk(cards.every((f) => f === "facts.png"), "no fact has a card of its own (one card, /og/facts.png)", some(cards));
  const human = fs.readFileSync(path.join(SITE, "sitemap", "index.html"), "utf8");
  chk(/href="?\/facts\/"?/.test(human), "the site map describes the facts");
  const guide = fs.readFileSync(path.join(SITE, GUIDE_ALL_FILE), "utf8");
  chk(/>Facts<\/h2>/.test(guide) && guide.includes("/facts/"), "the guide has a section on facts");
  const license = fs.readFileSync(path.join(SITE, "license", "index.html"), "utf8");
  chk(/id="?facts/.test(license) && license.includes("/data/fact-sources.json"), "the license page describes the facts and links their sources");
  const nav = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
  chk(/href="?\/facts\/"?/.test(nav), "the menus link the facts");
}

const B = process.env.BASE_URL;
if (B) {
  console.log("\n## D. In a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const rowsFor = async (query) => {
    await page.goto(`${B}/facts/${query}`, { waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector("[data-lc-results]").hasAttribute("data-lc-wait"), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    return page.evaluate(() => Number((document.getElementById("facts-count").textContent.match(/[\d,]+/) || ["0"])[0].replace(/,/g, "")));
  };
  const all = await rowsFor("");
  chk(all === M.facts.length, "/facts/ counts every fact", `${all}`);
  const body = await rowsFor("?topic=body");
  chk(body === M.facts.filter((f) => f.topic === "body").length && body > 0, "the topic filter keeps that topic", `${body}`);
  const fact = M.facts.find((f) => /less dense than water/.test(f.text)) || M.facts[0];
  await page.goto(`${B}/facts/`, { waitUntil: "load" });
  await page.fill("#facts-search", "less dense than water");
  await page.waitForTimeout(800);
  const found = await page.evaluate(() => [...document.querySelectorAll(".short-row:not([hidden])")].map((r) => r.dataset.id));
  chk(found.includes(fact.id), "the search finds a fact by its words", JSON.stringify(found.slice(0, 5)));
  await page.goto(`${B}/search/?q=${encodeURIComponent("less dense than water")}`, { waitUntil: "load" });
  await page.waitForFunction((k) => [...document.querySelectorAll("a")].some((a) => (a.getAttribute("href") || "").startsWith(`/read/?${k}=`)), "fact", { timeout: 10000 }).catch(() => {});
  const hit = await page.evaluate((id) => [...document.querySelectorAll("a")].some((a) => a.getAttribute("href") === `/read/?fact=${id}`), fact.id);
  chk(hit, "the site search finds a fact and opens it in the reader");

  const rec = recs.find((r) => r.id === fact.id);
  await page.goto(`${B}/read/?fact=${fact.id}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  await page.waitForTimeout(800);
  const reader = await page.evaluate(() => ({ h1: (document.querySelector(".reader__title") || {}).textContent, back: document.getElementById("reader-back").getAttribute("href"), text: document.querySelector(".reader__body").innerText, source: [...document.querySelectorAll(".reader__source a")].map((a) => a.getAttribute("href")), next: [...document.querySelectorAll("a")].filter((a) => /^\/read\/\?fact=/.test(a.getAttribute("href") || "")).map((a) => a.getAttribute("href")) }));
  chk(reader.back === "/facts/" && reader.text.replace(/\s+/g, " ").includes(rec.text.slice(0, 30)), "the reader opens a fact by its address, with the way back to the list", JSON.stringify({ h1: reader.h1, back: reader.back }));
  chk(reader.source.includes(rec.source.url) && reader.source.includes("/data/fact-sources.json"), "the reader links the fact's source and the list of sources", JSON.stringify(reader.source));
  chk(reader.next.some((h) => h !== `/read/?fact=${fact.id}`), "the reader offers the next or previous fact", JSON.stringify(reader.next.slice(0, 2)));

  const plain = (t) => t.replace(/[—–‒‐‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").normalize("NFD").replace(/[̀-ͯ]/g, "");
  await page.goto(`${B}/practice/?book=fact:${fact.id}`, { waitUntil: "load" });
  await page.waitForSelector(".tt-text", { timeout: 15000 });
  await page.waitForTimeout(1200);
  const shown = await page.evaluate(() => document.querySelector(".tt-text").textContent.replace(/\s+/g, " ").trim());
  await page.keyboard.type(plain(shown), { delay: 2 });
  // The run is written a moment after the last key, and a busy machine takes longer over it.
  await page.waitForFunction((s) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const p = ps.find((x) => x.id === JSON.parse(localStorage.getItem("tt:active-profile") || "null")) || ps[0] || {};
    return !!(p.bookProgress && p.bookProgress[s] && Object.keys(p.bookProgress[s].typed || {}).length && (p.sessions || []).some((x) => x.mode === "fact"));
  }, `fact:${fact.id}`, { timeout: 15000 }).catch(() => {});
  await page.waitForSelector(".results__credit a", { state: "attached", timeout: 5000 }).catch(() => {});
  const prof = await page.evaluate((s) => {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
    const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
    const p = ps.find((x) => x.id === id) || ps[0] || {};
    return { typed: p.bookProgress && p.bookProgress[s] ? Object.keys(p.bookProgress[s].typed || {}).length : 0, modes: [...new Set((p.sessions || []).map((x) => x.mode))] };
  }, `fact:${fact.id}`);
  chk(prof.typed === 1 && prof.modes.includes("fact"), "typed to its end, the fact is marked typed and its run is its own mode", JSON.stringify(prof));
  const credit = await page.evaluate(() => [...document.querySelectorAll(".results__credit a")].map((a) => a.getAttribute("href")));
  chk(credit.includes(rec.source.url), "the results card's Details links the fact's source", JSON.stringify(credit.slice(0, 3)));
  const shared = await page.evaluate(async (id) => {
    const m = await import("/assets/js/share/result-link.js");
    const link = await m.build({ origin: location.origin, result: { wpm: 50, raw: 52, accuracy: 97, ms: 20000, chars: 100, mode: "fact", target: "x" }, state: { bookSlug: `fact:${id}`, bookCh: 0, bookPage: 0, mode: "book" } });
    return link.fullUrl;
  }, fact.id);
  chk(/src=ft(%3A|:)/.test(shared) && !/dense|water/i.test(shared) && !/[#&]t=/.test(shared), "the share link names the fact by its id and carries none of its words", shared.slice(0, 140));
  await page.goto(`${B}/facts/`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  const row = await page.evaluate((s) => (document.querySelector(`.library-row__progress[data-slug="${s}"]`) || {}).textContent || "", `fact:${fact.id}`);
  chk(/Typed/.test(row), "the list marks it typed", row);
  /* The list of runs is in Stats' Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  const statsMode = await page.goto(`${B}/stats/#recent-runs`, { waitUntil: "load" }).then(() => page.waitForTimeout(1500)).then(() => page.evaluate(() => /\bFact\b/.test(document.body.innerText)));
  chk(statsMode, "the stats page names the run's mode, Fact");

  /* The long facts: a topic's come when its fold opens, and only then. */
  const L = readLong(), of = (t) => L.filter((f) => shelfOf(f) === t).map((f) => f.id);
  const asked = [];
  page.on("request", (r) => { const m = /\/data\/long-facts\/([a-z]+)\.json/.exec(r.url()); if (m) asked.push(m[1]); });
  const rowsIn = (t) => page.evaluate((x) => [...document.querySelectorAll(`[data-long-topic="${x}"] .lib-item__type`)].map((a) => a.getAttribute("href").split("=")[1]), t);
  await page.goto(`${B}/facts/`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  chk(asked.length === 0, "/facts/ asks for no long fact until Long is chosen", asked.join());
  await page.click('[data-facts-kind="long"]');
  const first = await page.getAttribute("[data-long-topic][open]", "data-long-topic");
  await page.waitForSelector(`[data-long-topic="${first}"] .short-row`, { timeout: 10000 });
  chk(asked.join() === first && (await rowsIn(first)).join() === of(first).join(), "Long opens the first topic and asks for that topic alone", asked.join());
  await page.click('[data-long-topic="small-animals"] summary');
  await page.waitForSelector('[data-long-topic="small-animals"] .short-row', { timeout: 10000 }).catch(() => {});
  chk((await rowsIn("small-animals")).join() === of("small-animals").join() && asked.at(-1) === "animals", "a shelf of a topic shows its own facts, from the topic's file", asked.join());
  /* A topic in two files: the second is a stand-in, since none is so long yet. */
  await page.route("**/data/long-facts/plants*.json*", async (r) => {
    const all = L.filter((f) => f.topic === "plants"), two = r.request().url().includes(longFile("plants", 2));
    await r.fulfill({ json: { parts: 2, facts: Object.fromEntries((two ? all.slice(40) : all.slice(0, 40)).map((f) => [f.id, f])) } });
  });
  await page.click('[data-long-topic="plants"] summary');
  await page.waitForSelector('[data-long-topic="plants"] .short-row', { timeout: 10000 }).catch(() => {});
  const firstForty = (await rowsIn("plants")).length;
  await page.click('[data-long-topic="plants"] .lc-more button');
  await page.waitForFunction(() => document.querySelectorAll('[data-long-topic="plants"] .short-row').length > 40, null, { timeout: 10000 }).catch(() => {});
  chk(firstForty === 40 && (await rowsIn("plants")).join() === of("plants").join() && await page.locator('[data-long-topic="plants"] .lc-more button').count() === 0, "a topic in two files shows the first, and Show more brings the second", `${firstForty}`);
  await page.unroute("**/data/long-facts/plants*.json*");
  await page.route("**/data/long-facts/earth.json*", (r) => r.abort());
  await page.click('[data-long-topic="earth"] summary');
  const again = page.locator('[data-long-topic="earth"] button', { hasText: "Try again" });
  await again.waitFor({ timeout: 10000 }).catch(() => {});
  chk(/did not load/.test(await page.textContent('[data-long-topic="earth"] [data-long-body]')) && await again.count() === 1, "when the host does not answer, the fold says so and offers Try again");
  await page.unroute("**/data/long-facts/earth.json*");
  await again.click();
  await page.waitForSelector('[data-long-topic="earth"] .short-row', { timeout: 10000 }).catch(() => {});
  chk((await rowsIn("earth")).join() === of("earth").join(), "Try again brings the topic's facts");
  /* Next stays in the topic, long or short. */
  const one = of("plants")[1];
  await page.goto(`${B}/read/?fact=${one}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  await page.waitForTimeout(800);
  const near = await page.evaluate(() => [...document.querySelectorAll('a[href^="/read/?fact="]')].map((a) => a.getAttribute("href").split("=")[1]));
  chk(near.length > 0 && near.every((id) => of("plants").includes(id)) && near.includes(of("plants")[2]), "a long fact opens by its address, and Next stays in its topic", near.join());
  const lastShort = M.facts.filter((f) => f.topic === "animals").map((f) => f.id).pop();
  await page.goto(`${B}/read/?fact=${lastShort}`, { waitUntil: "load" });
  await page.waitForSelector(".reader__para", { timeout: 15000 });
  await page.waitForTimeout(800);
  const shortNear = await page.evaluate(() => [...document.querySelectorAll('a[href^="/read/?fact="]')].map((a) => a.getAttribute("href").split("=")[1]));
  chk(shortNear.length > 0 && shortNear.every((id) => M.facts.find((f) => f.id === id).topic === "animals"), "a short fact's Next and Previous stay in its topic", shortNear.join());
  await page.goto(`${B}/practice/?book=fact:${one}`, { waitUntil: "load" });
  /* Waits for the fact itself, and not a moment: a busy machine takes longer. */
  await page.waitForFunction((w) => (document.querySelector(".tt-text") || {}).textContent?.replace(/\s+/g, " ").includes(w), L.find((f) => f.id === one).text.split(" ").slice(0, 2).join(" "), { timeout: 15000 }).catch(() => {});
  chk(plain((await page.textContent(".tt-text")).replace(/\s+/g, " ")).includes(plain(L.find((f) => f.id === one).text).slice(0, 30)), "a long fact types on the practice page by its address");

  chk(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
