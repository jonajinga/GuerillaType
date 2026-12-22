#!/usr/bin/env node
/* People like you (release 61; plans/social.md, section 6, and
   plans/boards.md, "Release 61, people like you"), with the totals
   worked out from synced profiles it needs (release 19's unfinished
   part). The plan's gate, as the owner changed it on 22 November 2026:
   every group at its true size, a group of one and of two included, and
   nothing in the chart names a person. The account service's routes are tested in
   workers/api/test/people.test.ts; this holds the shared rules and the
   page.

   Node only, always:
     F. A profile's facts (engine/profile-totals.js): the speed of each
        of its first five weeks from its first run, a week not over yet
        left out, nothing at all when its first runs are no longer kept;
        the achievements held; the books read to their end; the five
        hardest letter pairs, letters only. Nothing else is in them: no
        name, no date, no id, nothing typed. The service's fence refuses
        anything else.
     G. Everyone's facts into the answer: every group, however small, a
        group of one and of two with their true figures, and every week
        anyone reached; two profiles of one account are one person; the
        middle speed; and the answer names no account, profile or handle.
     W. The Worker takes both rules from the same file, and gives everyone
        only the day's stored answer.
     P. The page's words (stats/people-view.js): a band in the person's
        unit, the line for a group, one typist said as one, and the plain
        words for a band nobody began in (61.5). The privacy page's sentences are as pinned here (a
        sentence a gate pins changes with the gate).
     M. The markup: the report's row and its view are only in the build
        with accounts.

   In a browser, with BASE_URL (the build served), in whichever mode the
   site was BUILT (read from the gt-api tag):
     O. Accounts off: no People like you on Stats, in the guide or on the
        privacy page, and the site totals page is not built.
     S. Accounts on, the account service's answer stood in by a fixture:
        opening Stats asks nothing of the service; the report does, once,
        without a cookie. With a seeded profile it opens on the person's
        own group, draws the group's line and the dashed line of their
        own, and says how many typists; Show my line hides theirs; a band
        with no group says so in plain words and draws nothing. Nothing on
        the page holds an id or a handle. The site totals page shows the
        three lists from the same answer, by name.

   Usage: node scripts/check-people-like-you.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-people-like-you.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}

/* The privacy page's sentences on the facts, accounts on. */
const PRIVACY = [
  "After a sync, your browser also works out a few facts from the profile you have open and sends them to the account service: your average speed in each of the profile's first five weeks, counted from its first run, the achievements it holds, the library books you read to their end, and its five hardest letter pairs.",
  "They carry no name, no date and nothing you typed.",
  "None of these figures names anyone.",
  "So a figure from a small group may describe very few people, even one person.",
  "Your own line on People like you is drawn in your browser and is never sent.",
  "A profile's facts for the site totals stay until the profile leaves your account, a browser with Count my visits off deletes them, or you delete your account; the figures worked out from everyone's are replaced each day.",
];

const T = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/profile-totals.js")).href);
const DAY = 86400000;
const NOW = Date.UTC(2026, 10, 16, 12);
const iso = (t) => new Date(t).toISOString();
const pad = (n) => String(n).padStart(2, "0");
const localDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
/* A profile whose first run was `ago` days before NOW, with runs of
   `speed(day)` wpm on each day since. */
function profile(ago, speed, more = {}) {
  const start = NOW - ago * DAY;
  const sessions = [], daily = {};
  for (let d = 0; d < ago; d++) {
    const t = start + d * DAY + 3600000;
    const w = speed(d);
    if (w == null) continue;
    sessions.unshift({ id: `r${d}`, at: iso(t), mode: "time", wpm: w, acc: 96, chars: 200 });
    daily[localDay(t)] = { sessions: 1, timeMs: 30000, chars: 200 };
  }
  return { id: "11111111-2222-4333-8444-555555555555", name: "Ada's laptop", sessions, daily, ...more };
}

/* ================================================================ F */
console.log("## F. A profile's facts");
{
  const p = profile(40, (d) => 30 + Math.floor(d / 7) * 5, {
    achievements: ["first-session", "ten-k-chars", "first-session", "Bad Id"],
    reading: { "book:walden": { at: iso(NOW), done: iso(NOW) }, "book:moby-dick": { at: iso(NOW) }, "quote:q-1": { at: iso(NOW), done: iso(NOW) } },
    perBigram: { th: { n: 100, errors: 12 }, he: { n: 100, errors: 3 }, "e ": { n: 100, errors: 40 }, "1a": { n: 100, errors: 50 }, qu: { n: 10, errors: 9 }, In: { n: 60, errors: 12 }, er: { n: 100, errors: 8 }, an: { n: 100, errors: 6 }, re: { n: 100, errors: 5 } },
  });
  const f = T.factsOf(p, NOW);
  chk(JSON.stringify(f.weeks) === JSON.stringify([30, 35, 40, 45, 50]), "each of the first five weeks, from the first run, as its average speed", JSON.stringify(f.weeks));
  chk(JSON.stringify(T.firstWeeks(profile(10, () => 40), NOW)) === JSON.stringify([40, null, null, null, null]), "a week not over yet is left out");
  chk(JSON.stringify(T.firstWeeks(profile(10, () => 40), NOW, { open: true })) === JSON.stringify([40, 40, null, null, null]), "the person's own line shows the week in progress");
  const dropped = profile(40, () => 50);
  dropped.daily[localDay(NOW - 60 * DAY)] = { sessions: 3, timeMs: 1, chars: 1 };
  chk(T.firstWeeks(dropped, NOW).every((w) => w === null), "when the first runs are no longer kept, nothing is guessed");
  chk(JSON.stringify(T.firstWeeks(profile(30, (d) => (d < 7 ? 30 : d < 14 ? null : 40)), NOW)) === JSON.stringify([30, null, 40, 40, null]), "a week with no run is empty");
  chk(JSON.stringify(f.ach) === JSON.stringify(["first-session", "ten-k-chars"]), "the achievements held, once each", JSON.stringify(f.ach));
  chk(JSON.stringify(f.books) === JSON.stringify(["walden"]), "the books read to their end, and only books", JSON.stringify(f.books));
  chk(JSON.stringify(f.pairs) === JSON.stringify(["in", "th", "er", "an", "re"]), "the five hardest letter pairs: letters only, enough presses, lower case", JSON.stringify(f.pairs));
  chk(JSON.stringify(Object.keys(f).sort()) === JSON.stringify(["ach", "books", "pairs", "weeks"]), "nothing else is in them");
  const text = JSON.stringify(f);
  chk(!text.includes(p.id) && !text.includes("Ada") && !/\d{4}-\d{2}-\d{2}/.test(text), "no profile id, no name and no date", text);
  chk(JSON.stringify(T.cleanFacts(f)) === text, "the service's fence takes them as they are");
  const bad = [null, [], { ...f, weeks: [1, 2] }, { ...f, weeks: [30, 35, 40, 45, 999] }, { ...f, ach: ["<b>"] }, { ...f, pairs: ["th", "he", "in", "er", "an", "re"] }, { ...f, pairs: ["t1"] }, { ...f, pairs: ["TH"] }, { ...f, books: Array(T.MAX_IDS + 1).fill("walden") }];
  chk(bad.every((x) => T.cleanFacts(x) === null), "and refuses anything else");
  chk(!("name" in (T.cleanFacts({ ...f, name: "Ada" }) || {})), "a key it does not know is dropped");
}

/* ================================================================ G */
console.log("\n## G. Everyone's facts into the answer");
{
  const F = (weeks, more = {}) => ({ weeks, ach: [], books: [], pairs: [], ...more });
  const rows = [];
  for (let i = 0; i < 10; i++) rows.push({ user: `u-a${i}`, facts: F([30 + i, 40 + i, i < 9 ? 50 : null, null, null], { books: ["walden"], ach: ["first-session"] }) });
  for (let i = 0; i < 9; i++) rows.push({ user: `u-b${i}`, facts: F([60 + i, 70, 80, 90, 95], { ach: ["first-session"], pairs: ["th"] }) });
  /* 9 people at 100 to 109 wpm, one of them with three profiles. */
  for (let i = 0; i < 9; i++) rows.push({ user: `u-c${i}`, facts: F([100, 101, 102, 103, 104]) });
  rows.push({ user: "u-c0", facts: F([105, 101, 102, 103, 104]) }, { user: "u-c0", facts: F([106, 101, 102, 103, 104]) });
  const a = T.answerOf(rows);
  chk(JSON.stringify(a.groups.map((g) => [g.from, g.to, g.people])) === JSON.stringify([[30, 39, 10], [60, 69, 9], [100, 109, 9]]), "every group is in it, however small", JSON.stringify(a.groups));
  chk(!("MIN_PEOPLE" in T), "no floor of people is left in the rules");
  chk(JSON.stringify(a.groups[0].weeks) === JSON.stringify([35, 45, 50, null, null]), "each week's middle speed, a week 9 reached included", JSON.stringify(a.groups[0].weeks));
  chk(a.groups[2].people === 9 && a.groups[2].weeks[0] === 100, "two or three profiles of one account are one person", JSON.stringify(a.groups[2]));
  chk(JSON.stringify(a.achievements) === JSON.stringify([{ id: "first-session", people: 19 }]) && JSON.stringify(a.books) === JSON.stringify([{ id: "walden", people: 10 }]) && JSON.stringify(a.pairs) === JSON.stringify([{ pair: "th", people: 9 }]), "each count at its true size", JSON.stringify([a.achievements, a.books, a.pairs]));
  /* A group of one, and a group of two, with their true figures. */
  const one = T.answerOf([{ user: "u-x", facts: F([72, 75, null, null, null], { books: ["walden"] }) }]);
  chk(one.people === 1 && JSON.stringify(one.groups) === JSON.stringify([{ from: 70, to: 79, people: 1, weeks: [72, 75, null, null, null], n: [1, 1, 0, 0, 0] }]) && JSON.stringify(one.books) === JSON.stringify([{ id: "walden", people: 1 }]), "a group of one shows its true figures", JSON.stringify(one));
  const two = T.answerOf([{ user: "u-y", facts: F([41, 50, null, null, null], { pairs: ["qu"] }) }, { user: "u-z", facts: F([43, 54, 60, null, null], { pairs: ["qu"] }) }]);
  chk(two.people === 2 && JSON.stringify(two.groups) === JSON.stringify([{ from: 40, to: 49, people: 2, weeks: [42, 52, 60, null, null], n: [2, 2, 1, 0, 0] }]) && JSON.stringify(two.pairs) === JSON.stringify([{ pair: "qu", people: 2 }]), "a group of two shows its true figures, a week one of them reached included", JSON.stringify(two));
  chk(a.people === 28, "the people counted", String(a.people));
  const text = JSON.stringify(a);
  chk(!/u-[abc]\d/.test(text), "the answer names no account", text.slice(0, 200));
  chk(JSON.stringify(Object.keys(a).sort()) === JSON.stringify(["achievements", "books", "groups", "pairs", "people"]) && a.groups.every((g) => JSON.stringify(Object.keys(g).sort()) === JSON.stringify(["from", "n", "people", "to", "weeks"])), "and holds nothing but bands, weeks and counts, each week's typists among them (release 242)");
  chk(T.answerOf(rows.slice(0, 9)).people === 9 && T.answerOf([]).people === 0 && T.answerOf([]).groups.length === 0, "fewer than 10 people in all: their true count");
  chk(T.median([1, 2, 3]) === 2 && T.median([1, 2, 3, 4]) === 3 && T.median([]) === null, "the middle of a list");
  chk(T.bandOf(39.9) === 30 && T.bandOf(150) === 150 && T.bandOf(230) === 150 && T.BANDS.length === 16, "bands of 10 wpm, the last from 150 up (61.2 A)");
}

/* ================================================================ W */
console.log("\n## W. The Worker");
{
  const svc = readFileSync(join(ROOT, "workers/api/src/totals/people.ts"), "utf8").replace(/\r\n/g, "\n");
  chk(/import \{ cleanFacts, answerOf \} from "\.\.\/\.\.\/\.\.\/\.\.\/src\/assets\/js\/engine\/profile-totals\.js"/.test(svc), "the Worker takes its rules from the same file as the site");
  const read = (svc.match(/export async function readTotals[^]*?\n}\n/) || [""])[0];
  chk(/FROM profile_totals/.test(read) && !/profile_facts|user_id|handle/.test(read), "everyone is given only the day's stored answer", read.slice(0, 300));
  chk(/WHERE EXISTS \(SELECT 1 FROM profile_blobs WHERE user_id = \?1 AND profile_id = \?2\)/.test(svc), "facts are kept only for a profile the account syncs");
  const sync = readFileSync(join(ROOT, "workers/api/src/sync/routes.ts"), "utf8");
  chk(/DELETE FROM profile_facts WHERE user_id = \? AND profile_id = \?/.test(sync), "a profile that leaves the account takes its facts with it");
  const mig = readFileSync(join(ROOT, "workers/api/migrations/0032_profile_facts.sql"), "utf8");
  chk(/REFERENCES users\(id\) ON DELETE CASCADE/.test(mig), "and so does a deleted account");
}

/* ================================================================ P */
console.log("\n## P. The page's words, and the privacy page");
{
  const V = await import(pathToFileURL(join(ROOT, "src/assets/js/stats/people-view.js")).href);
  chk(V.bandText(30) === "30 to under 40 wpm" && V.bandText(30, "cpm") === "150 to under 200 cpm" && V.bandText(150) === "150 wpm and faster" && V.bandText(30, "wps") === "0.5 to under 0.67 wps", "a band in the person's unit", [V.bandText(30), V.bandText(30, "cpm"), V.bandText(150), V.bandText(30, "wps")].join(" | "));
  const answer = { day: "2026-11-16", people: 40, groups: [{ from: 30, to: 39, people: 12, weeks: [34, 38, 41, 44, 46], n: [12, 12, 12, 12, 12] }] };
  const g = V.peopleLines({ answer, band: 30, own: 35 });
  chk(g.line === "Typists who began at 30 to under 40 wpm, and the middle speed of their group in each of their first five weeks. From 12 typists, with no names.", "a group: who they are and how many, with no names", g.line);
  /* A later week of fewer, or an answer counted before each week's
     typists were (release 242): "up to". */
  const fewer = V.peopleLines({ answer: { ...answer, groups: [{ ...answer.groups[0], n: [12, 12, 9, 5, 2] }] }, band: 30 });
  const uncounted = V.peopleLines({ answer: { ...answer, groups: [{ from: 30, to: 39, people: 12, weeks: [34, 38, 41, 44, 46] }] }, band: 30 });
  chk(/From up to 12 typists, with no names\.$/.test(fewer.line) && /From up to 12 typists, with no names\.$/.test(uncounted.line), "with fewer in a later week, or no count of each week, the line says up to", fewer.line);
  const lone = V.peopleLines({ answer: { ...answer, groups: [{ from: 70, to: 79, people: 1, weeks: [72, null, null, null, null] }] }, band: 70 });
  chk(lone.line === "Typists who began at 70 to under 80 wpm, and the middle speed of their group in each of their first five weeks. From 1 typist, with no names.", "a group of one shows, and says 1 typist", lone.line);
  const few = V.peopleLines({ answer, band: 50, own: 55 });
  chk(few.line === "I have no chart for your starting speed yet. No typist had begun at 50 to under 60 wpm when I last counted.", "a band nobody began in says so in plain words (61.5)", few.line);
  chk(V.peopleLines({ answer, band: 50, own: 35 }).line.startsWith("I have no chart for this starting speed yet."), "another band than your own is not called yours");
  chk(/^Nothing has been counted yet\./.test(V.peopleLines({ answer: { day: null, groups: [] }, band: 30 }).line), "before the first day's answer, it says so");
  const html = readFileSync(join(ROOT, "src/stats.njk"), "utf8");
  chk(!html.includes("people-why") && !/10 people or more/.test(html), "the page holds no line about a floor of people");
  const priv = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missing.length, "the privacy page's sentences on the facts are as pinned", missing.join(" | "));
}

/* ================================================================ M */
console.log("\n## M. The markup");
{
  const html = readFileSync(join(ROOT, "src/stats.njk"), "utf8");
  chk(/\{ id: "people-like-you", label: "People like you", accounts: true \}/.test(html) && /\{% if not r\.accounts or site\.accounts\.enabled %\}/.test(html), "the report's row is only in the build with accounts");
  chk(/\{% if site\.accounts\.enabled -%\}\s*\{# ─+ People like you[^]*?id="people-like-you"[^]*?\{%- endif %\}/.test(html), "and so is its view");
  const boot = readFileSync(join(ROOT, "src/assets/js/pages/stats-boot.js"), "utf8");
  chk(/if \(root\.querySelector\("#people-svg"\)\)/.test(boot), "a build without accounts loads none of its code");
}

/* ================================================================ browser */
if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const STATS = join(ROOT, "_site", "stats", "index.html");
if (!existsSync(STATS)) { console.error("\n_site/stats/index.html is missing. Build first.\n"); process.exit(2); }
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(STATS, "utf8"));
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
};

if (!API) {
  console.log("\n## O. Accounts off: no People like you anywhere");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/stats/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("people-like-you") && ![...document.querySelectorAll("#stats-nav .glist__label")].some((l) => /People like you/.test(l.textContent))), "Stats has no People like you, and no row for it");
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("people-like-you") && !document.getElementById("people-like-you-in-stats") && !/People like you/.test(document.body.textContent)), "the guide says nothing of it");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => !/People like you|synced profiles/.test(document.body.textContent)), "nor does the privacy page");
  chk(!existsSync(join(ROOT, "_site", "totals", "index.html")), "the site totals page is not built");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

console.log("\n## S. Accounts on, the service's answer from a fixture");
const ANSWER = {
  day: "2026-11-16", people: 140,
  groups: [{ from: 30, to: 39, people: 23, weeks: [34, 38, 42, 45, 47], n: [23, 23, 23, 23, 23] }, { from: 60, to: 69, people: 2, weeks: [64, 66, null, null, null], n: [2, 2, 0, 0, 0] }, { from: 90, to: 99, people: 1, weeks: [92, null, null, null, null], n: [1, 0, 0, 0, 0] }],
  achievements: [{ id: "first-session", people: 140 }, { id: "not-an-achievement", people: 30 }],
  books: [{ id: "walden", people: 12 }],
  pairs: [{ pair: "th", people: 41 }, { pair: "qu", people: 1 }],
};
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const asked = [];
  await ctx.route((u) => u.href.startsWith(API + "/"), (route) => {
    const r = route.request();
    const url = new URL(r.url());
    if (url.pathname === "/totals/profiles") {
      asked.push({ cookie: r.headers().cookie || "", query: url.search });
      return route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(ANSWER) });
    }
    return route.fulfill({ status: 503, body: "" });
  });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/stats/", { waitUntil: "load" });
  /* A profile whose first week averaged 35 wpm, five weeks ago. */
  await p.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    const now = Date.now(), runs = [];
    for (let d = 0; d < 36; d++) {
      const t = now - (36 - d) * 86400000;
      runs.unshift({ id: `r${d}`, at: new Date(t).toISOString(), mode: "time", duration: 30, wpm: 35 + Math.floor(d / 7) * 3, acc: 96, chars: 200, correctChars: 194, errors: 2, lang: "en-1k", layout: "qwerty", ms: 30000 });
    }
    prof.updateActive((x) => { x.sessions = runs; x.daily = {}; x.lifetime = { ...(x.lifetime || {}), sessions: runs.length }; return x; });
  });
  await p.goto(B + "/stats/", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  chk(asked.length === 0, "opening Stats asks nothing of the service", JSON.stringify(asked));
  const row = await p.evaluate(() => (document.querySelector('[data-preview="people-like-you"]') || {}).textContent || "");
  chk(row === "30 to under 40 wpm", "its row shows your starting band", row);
  await p.click('#stats-nav a[href="#people-like-you"]');
  await p.waitForFunction(() => /Typists who began|no chart|could not/.test(document.getElementById("people-line").textContent), null, { timeout: 8000 }).catch(() => {});
  const seen = await p.evaluate(() => ({
    line: document.getElementById("people-line").textContent,
    group: document.querySelectorAll("#people-svg path.people-group").length,
    mine: document.querySelectorAll("#people-svg path.people-mine").length,
    dash: getComputedStyle(document.querySelector("#people-svg path.people-mine") || document.body).strokeDasharray,
    options: document.querySelectorAll("#people-band option").length,
    band: document.getElementById("people-band").value,
    rows: document.querySelectorAll("#people-rows tr").length,
    tiny: [...document.querySelectorAll("#people-svg text")].filter((t) => parseFloat(getComputedStyle(t).fontSize) * (t.ownerSVGElement.getBoundingClientRect().width / (t.ownerSVGElement.viewBox.baseVal.width || 1)) < 11.9).length,
    wide: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  chk(asked.length === 1 && !asked[0].cookie && !asked[0].query, "the report asks once, without a cookie and with nothing about you", JSON.stringify(asked));
  chk(seen.line === "Typists who began at 30 to under 40 wpm, and the middle speed of their group in each of their first five weeks. From 23 typists, with no names.", "it opens on your own group (61.4 A), with how many typists", seen.line);
  chk(seen.group === 1 && seen.mine === 1 && seen.dash && seen.dash !== "none", "the group's line, and yours dashed (61.3 A)", JSON.stringify(seen));
  chk(seen.options === 16 && seen.band === "30" && seen.rows === 5, "Started at lists every band; the chart is a table too", JSON.stringify(seen));
  chk(seen.tiny === 0 && !seen.wide, "its text is 12 px or more, with no sideways scroll", JSON.stringify(seen));
  const mineSwitch = 'label:has(#people-mine) .glist__label';
  await p.click(mineSwitch);
  chk(await p.evaluate(() => document.querySelectorAll("#people-svg path.people-mine").length === 0 && document.getElementById("people-key-mine").hidden), "Show my line hides yours");
  await p.click(mineSwitch);
  await p.selectOption("#people-band", "50");
  const few = await p.evaluate(() => ({ line: document.getElementById("people-line").textContent, why: !!document.getElementById("people-why"), chart: document.getElementById("people-chart").hidden }));
  chk(few.line === "I have no chart for this starting speed yet. No typist had begun at 50 to under 60 wpm when I last counted." && !few.why && few.chart, "a band with no group says so and draws nothing (61.5)", JSON.stringify(few));
  await p.selectOption("#people-band", "60");
  const sixty = await p.evaluate(() => ({ line: document.getElementById("people-line").textContent, dots: document.querySelectorAll("#people-svg circle.people-group__dot").length, cells: [...document.querySelectorAll("#people-rows tr td:first-of-type")].map((td) => td.textContent) }));
  chk(/^Typists who began at 60 to under 70 wpm.* From up to 2 typists, with no names\.$/.test(sixty.line) && sixty.dots === 2 && sixty.cells[2] === "None yet", "a group of two shows, up to 2 typists since later weeks have fewer, and a week nobody in it reached is not drawn", JSON.stringify(sixty));
  await p.selectOption("#people-band", "90");
  const ninety = await p.evaluate(() => ({ line: document.getElementById("people-line").textContent, chart: document.getElementById("people-chart").hidden, dots: document.querySelectorAll("#people-svg circle.people-group__dot").length, cell: (document.querySelector("#people-rows tr td") || {}).textContent }));
  chk(/ From 1 typist, with no names\.$/.test(ninety.line) && !ninety.chart && ninety.dots === 1 && ninety.cell === "92.00 wpm", "a group of one shows its chart, with its true speed", JSON.stringify(ninety));
  const page = await p.evaluate(() => document.getElementById("people-like-you").outerHTML);
  /* "u-" only at the start of a word: class names such as menu-title
     hold it too. */
  const leak = /(?<![\w-])u-\w|handle|user_id|profile_id|[0-9a-f]{8}-[0-9a-f]{4}-/.exec(page);
  chk(!leak, "nothing on the page holds an id or a handle", leak && page.slice(Math.max(0, leak.index - 60), leak.index + 60));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await ctx.route((u) => u.href.startsWith(API + "/"), (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/totals/profiles") return route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(ANSWER) });
    return route.fulfill({ status: 503, body: "" });
  });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/totals/", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  const lists = await p.evaluate(() => Object.fromEntries(["achievements", "books", "pairs"].map((k) => [k, [...document.querySelectorAll(`[data-profile-list="${k}"] li`)].map((li) => [...li.children].map((c) => c.textContent.trim()).join(" ").replace(/\s+/g, " ")), ])));
  chk(lists.achievements.length === 1 && /^First keystroke 140 people$/.test(lists.achievements[0]), "the site totals list the achievements held most, by name, and leave out an id this build does not know", JSON.stringify(lists.achievements));
  chk(/^Walden.* 12 people$/.test(lists.books[0] || ""), "the books read to the end most, by title", JSON.stringify(lists.books));
  chk(lists.pairs[0] === "th 41 people" && lists.pairs[1] === "qu 1 person", "and the hardest letter pairs, a pair of one person included", JSON.stringify(lists.pairs));
  await ctx.close();
}
chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
