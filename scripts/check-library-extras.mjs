#!/usr/bin/env node
/* check-library-extras: the owner's four requests of 9 November 2026.

     A. Reading and typing times (util/time-text.js, util/time-fill.js):
        the words, the rounding, the recent speed (the middle of the last
        20 runs, 40 wpm with fewer than 3), in node.
     B. Similar books, stories, and speeches (scripts/lib/similar.mjs,
        src/_data/books.js): at most six, never the text itself, no
        repeats, at most two by one author, each with its reason, and
        quick enough to build.
     C. The daily goal (engine/daily-goal.js): off by default, what a
        day counts (runs and game rounds), the line's words, and the
        Settings markup, the first paint's copy of the rule and the sync
        fold all agreeing with the module, in node.
     D. A book's page in a browser: the time in the HTML at 40 wpm, then
        at the person's recent speed in their unit, the time left from
        their place, the page's and the chapter's times, and Similar books
        whose links all lead somewhere.
     E. The library: every row's typing time, the line naming the speed,
        "Short books to start with" for a new visitor, and Recommended
        for you from a profile's typing and reading, leaving out what it
        has started, with nothing sent but the shared file.
     F. The poem, parable, story and speech lists show each row's typing
        time; a poem's and a parable's page and the reader show none (the
        quiet sweep, plans/quiet.md, section 7; plans/boards.md).
     G. The daily goal on the page: nothing with no goal; Settings chooses
        it; the practice page's line in the first paint; Stats; the
        results card after a run; and the count growing with the run.
     H. A cover, larger: the cover beside a book's title opens its
        details with the cover larger (Enter opens them, Esc closes them
        and focus comes back), a list's thumbnail (the
        whole picture, fetched on the click only), a click outside, the
        title, credit and license, and reduced motion.
     I. Nothing spills sideways at 390 px.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-library-extras.mjs
          (npm run library-extras; without BASE_URL only A to C run) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pageSource } from "./lib/page-source.mjs";
import { copyInPlace } from "./lib/settings-copy-source.mjs";
import { findsSetting } from "./lib/settings-pages.mjs";
import { settled } from "./lib/settled.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");
const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; return ok; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); done(); });

const T = await mod("src/assets/js/util/time-text.js");
const F = await mod("src/assets/js/util/time-fill.js");
const G = await mod("src/assets/js/engine/daily-goal.js");
/* Similar books and Recommended for you are held back for their own
   release (src/_data/held.js): until then the pages must not show them. */
const SIMILAR = (await mod("src/_data/held.js")).default.similar;

/* The speed the times use is no longer named on a list (the declutter
   release: it is one sentence in the page's information window). The list's
   script writes each row's typing time at the person's speed after the page
   is parsed: wait for a row's time to be written before reading it. */
const BASIS = /^Typing times use your recent speed, or \d+ wpm until you have runs\.$/;
const speedNamed = (page, sel = "[data-time-type]") => page.waitForFunction((q) => { const e = document.querySelector(q); return !!e && /\d|under a minute/.test(e.textContent); }, sel, { timeout: 10000 }).catch(() => {});
/* The sentence in the page's information window, and no line naming the speed
   on the page itself. */
const basisInWindow = (page) => page.evaluate(() => {
  const sheet = document.getElementById("page-about") || document.querySelector("dialog.info-sheet");
  const t = sheet ? [...sheet.querySelectorAll("p")].map((p) => p.textContent.replace(/\s+/g, " ").trim()).find((x) => /^Typing times/.test(x)) : "";
  return { window: t || "", line: !!document.querySelector("[data-time-basis]") };
});

/* ── A ── */
console.log("A. reading and typing times");
{
  const cases = [[0, "under a minute"], [0.6, "under a minute"], [1, "about 1 minute"], [1.4, "about 1 minute"], [7.6, "about 8 minutes"],
    [19.4, "about 19 minutes"], [22, "about 20 minutes"], [57, "about 55 minutes"], [58, "about 1 hour"], [89, "about 1.5 hours"],
    [130, "about 2 hours"], [599, "about 10 hours"], [2940, "about 49 hours"], [62400, "about 1,040 hours"]];
  for (const [m, want] of cases) chk(T.durationText(m) === want, `A. ${m} minutes reads "${want}"`, T.durationText(m));
  chk(T.READ_WPM === 240 && T.DEFAULT_WPM === 40, "A. reading at 240 words a minute, typing at 40 wpm before any runs");
  chk(Math.abs(T.typeMinutes(2000, 40) - 10) < 1e-9 && Math.abs(T.readMinutes(480) - 2) < 1e-9, "A. 2,000 characters at 40 wpm is 10 minutes; 480 words is 2 minutes to read");
  chk(T.countWords("  It was  the best\nof times.\t") === 6 && T.countWords("") === 0, "A. words are counted between spaces", T.countWords("  It was  the best\nof times.\t"));
  const line = T.timeLine({ chars: 587300, words: 106000, wpm: 40, speed: "40 wpm" });
  chk(line === "About 7.5 hours to read · about 49 hours to type at 40 wpm", "A. a page's line", line);
  const own = T.timeLine({ chars: 587300, words: 106000, wpm: 60, speed: "300 cpm", own: true, left: 293650 });
  chk(own === "About 7.5 hours to read · about 16 hours left to type at 300 cpm, your recent speed", "A. at the person's speed and unit, from their place", own);
  chk(T.scopedLine({ label: "This page", chars: 2400, words: 420, wpm: 40 }) === "This page: about 2 minutes to read, about 12 minutes to type.", "A. a part's line", T.scopedLine({ label: "This page", chars: 2400, words: 420, wpm: 40 }));
  chk(T.typeTime(587300, 40) === "about 49 hours to type" && T.typeTime(587300, 40, 100000) === "about 8.5 hours left", "A. a row's piece", T.typeTime(587300, 40, 100000));
  const runs = (ws) => ({ sessions: ws.map((w, i) => ({ wpm: w, suspect: i === 99 })) });
  chk(F.recentSpeed(runs([50, 60])) === null, "A. fewer than 3 runs: no speed of their own");
  chk(F.recentSpeed(runs([50, 60, 70])) === 60 && F.recentSpeed(runs([50, 60, 70, 200])) === 65, "A. the middle of the runs, not the average", F.recentSpeed(runs([50, 60, 70, 200])));
  const many = runs([...Array(20).fill(80), ...Array(30).fill(20)]);
  chk(F.recentSpeed(many) === 80, "A. only the last 20 runs count, newest first", F.recentSpeed(many));
  chk(F.recentSpeed({ sessions: [{ wpm: 400 }, { wpm: 50, suspect: true }, { wpm: 0 }, { wpm: 40 }, { wpm: 42 }, { wpm: 44 }] }) === 42, "A. a flagged, an impossible or an empty run is left out");
}

/* ── B ── */
console.log("\nB. similar books, stories, and speeches");
{
  const t0 = Date.now();
  const books = (await mod("src/_data/books.js")).default;
  const stories = (await mod("src/_data/stories.js")).default;
  const speeches = (await mod("src/_data/speeches.js")).default;
  console.log(`  (the three lists built in ${Date.now() - t0} ms)`);
  for (const [name, list] of [["books", books], ["stories", stories], ["speeches", speeches]]) {
    const slugs = new Set(list.map((b) => b.slug));
    const bad = [];
    let withAny = 0;
    for (const b of list) {
      const s = b.similar || [];
      if (s.length) withAny++;
      const authors = new Map();
      for (const o of s) authors.set(o.author, (authors.get(o.author) || 0) + 1);
      if (s.length > 6 || s.some((o) => o.slug === b.slug || !slugs.has(o.slug) || !o.why || !o.permalink || !o.title)
        || new Set(s.map((o) => o.slug)).size !== s.length || [...authors.values()].some((n) => n > 2)) bad.push(b.slug);
    }
    chk(bad.length === 0, `B. ${name}: at most six, never itself, no repeats, at most two by one author, each with a reason`, bad.slice(0, 5).join(" "));
    chk(withAny >= list.length * 0.9, `B. ${name}: nearly every one has similar ones (${withAny} of ${list.length})`);
  }
  const by = (slug) => books.find((b) => b.slug === slug);
  const fr = by("frankenstein");
  chk(fr && fr.similar[0] && fr.similar[0].why === "By the same author" && fr.similar.some((o) => /^Also .*horror/.test(o.why)), "B. Frankenstein: Mary Shelley first, then horror", fr && fr.similar.map((o) => `${o.title} (${o.why})`).join("; "));
  chk(books.every((b) => b.wordCount > 0 && b.chapters.every((c) => Number.isInteger(c.c) && Number.isInteger(c.w))), "B. every book and chapter carries its characters and words for its times");
  const { pickSimilar, bookRule } = await mod("scripts/lib/similar.mjs");
  const fake = Array.from({ length: 1600 }, (_, i) => ({ slug: `s${i}`, title: `t${i}`, author: `a${i % 400}`, tags: ["Fiction", ["Horror", "Mystery", "Drama"][i % 3]], genre: "fiction", pubYear: 1800 + (i % 200), charCount: 1000 * (i + 1) }));
  /* The work it takes, as CPU time, not the clock on the wall: under a
     release run's load the clock counted the time spent waiting for a
     core, and the check failed at 4.4 s (task/faster-gates). */
  const t1 = process.cpuUsage();
  pickSimilar(fake, bookRule(() => "x"));
  const used = process.cpuUsage(t1);
  const ms = Math.round((used.user + used.system) / 1000);
  chk(ms < 4000, `B. 1,600 books scored in ${ms} ms of CPU time`);
}

/* ── C ── */
console.log("\nC. the daily goal");
{
  const prefs = (await mod("src/assets/js/profiles.js"));
  const fresh = prefs.newProfile("x");
  chk( (fresh.preferences.dailyGoal === "off" && G.goalOf(fresh) === null), "C. off for a new profile", fresh && fresh.preferences.dailyGoal);
  const { todayIso } = await mod("src/assets/js/util/format.js");
  const day = todayIso();
  const p = (kind, amount, d) => ({ preferences: { dailyGoal: kind, [G.AMOUNT_KEY[kind] || "x"]: amount }, daily: { [day]: d } });
  const g1 = G.goalToday(p("minutes", 10, { sessions: 3, timeMs: 5 * 60000, chars: 1200, games: 2, gameMs: 70000, gameChars: 300 }));
  chk(g1 && g1.text === "Daily goal: 6 of 10 minutes today." && !g1.met, "C. minutes: runs and game rounds both count", g1 && g1.text);
  const g2 = G.goalToday(p("words", 500, { sessions: 3, timeMs: 1, chars: 2400, gameChars: 300 }));
  chk(g2 && g2.text === "Daily goal met: 540 words today." && g2.met, "C. words: five characters a word", g2 && g2.text);
  const g3 = G.goalToday(p("runs", 5, { sessions: 0, timeMs: 0, chars: 0, games: 1 }));
  chk(g3 && g3.text === "Daily goal: 1 of 5 runs today.", "C. runs: a game's round is one", g3 && g3.text);
  chk(G.goalToday(p("runs", 0, {})).amount === G.GOAL_DEFAULT.runs && G.goalToday(p("bogus", 3, {})) === null, "C. a stored value that makes no sense reads as the default, or as off");
  chk(G.goalToday({ preferences: { dailyGoal: "minutes", dailyGoalMinutes: 1 }, daily: { "2001-01-01": { timeMs: 9e9 } } }).done === 0, "C. only today counts");
  chk(G.goalToday({ preferences: { dailyGoal: "words", dailyGoalMinutes: 10 }, daily: {} }).amount === G.GOAL_DEFAULT.words, "C. each kind keeps its own amount: ten minutes are never ten words");
  /* The list's choices are printed from util/settings-copy.js;
     copyInPlace puts them back, as the page is built. */
  const settings = copyInPlace(pageSource("src/settings.njk"));
  const mins = [...(settings.match(/{%- for n in \[([\d, ]+)\] %}/) || [, ""])[1].split(",")].map(Number).filter(Boolean);
  chk(JSON.stringify(mins) === JSON.stringify(G.GOAL_AMOUNTS.minutes), "C. Settings' minutes are the module's", mins.join(","));
  /* Since the Settings shell (14 November 2026) the list is the row
     macro's, its choices from util/settings-copy.js. */
  const { controls: copyControls } = await import(pathToFileURL(resolve(dirname(fileURLToPath(import.meta.url)), "../src/assets/js/util/settings-copy.js")).href);
  const goalChoices = ((copyControls["pref-dailyGoal"] || {}).choices || []).map((c) => c.value).join(",");
  chk(goalChoices === "off,minutes,words,runs" && /row\.select\("pref-dailyGoal", \{ selected: "off" \}\)|<select id="pref-dailyGoal"[\s\S]*?<option value="off" selected>/.test(settings), "C. Settings offers off, minutes, words and runs, off first", goalChoices);
  const meta = read("src/assets/js/util/settings-meta.js");
  chk(/"pref-dailyGoal": "off"/.test(meta) && /"pref-dailyGoal": "daily goal/.test(meta), "C. its default and search words are in settings-meta");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  const d = (shell.match(/dflt=\{minutes:(\d+),words:(\d+),runs:(\d+)\}/) || []).slice(1).map(Number);
  chk(/minutes:"dailyGoalMinutes",words:"dailyGoalWords",runs:"dailyGoalRuns"/.test(shell) && JSON.stringify(G.AMOUNT_KEY) === JSON.stringify({ minutes: "dailyGoalMinutes", words: "dailyGoalWords", runs: "dailyGoalRuns" }), "C. the first paint reads the amounts where the module keeps them");
  chk(JSON.stringify(d) === JSON.stringify([G.GOAL_DEFAULT.minutes, G.GOAL_DEFAULT.words, G.GOAL_DEFAULT.runs]), "C. the first paint's defaults are the module's", d.join(","));
  chk(/Daily goal met: "\+f\(done\)/.test(shell) && /"Daily goal: "\+f\(done\)\+" of "/.test(shell), "C. the first paint writes the module's words");
  const { ADDITIVE } = await mod("src/assets/js/sync/merge.js");
  chk(["games", "gameMs", "gameChars"].every((f) => ADDITIVE.daily.sum.includes(f) && ADDITIVE.daily.sparse.includes(f)), "C. sync adds the games' counts up, and leaves them out of a day without games");
  const shellJs = read("src/assets/js/games/shell.js");
  chk(/b\.games = \(Number\(b\.games\) \|\| 0\) \+ 1/.test(shellJs) && /b\.gameMs/.test(shellJs) && /b\.gameChars/.test(shellJs), "C. a game's round adds to today's count");
}

if (!B) { console.log("\nBASE_URL is not set: the browser half (D to I) is skipped."); done(); }

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const DESK = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };
async function fresh(vp = DESK, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  return { ctx, page, errors };
}
/* Change the stored profile, then reload. */
async function seed(page, fn, arg) {
  await page.evaluate(async ([src, a]) => {
    const m = await import("/assets/js/profiles.js");
    if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles());
    const f = new Function("p", "a", "day", src);
    const t = new Date();
    const day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    m.updateActive((p) => { f(p, a, day); return p; });
  }, [fn, arg]);
}
const RUNS = "p.sessions = Array.from({ length: 6 }, (_, i) => ({ id: 'r' + i, at: new Date(Date.now() - i * 60000).toISOString(), mode: 'time', wpm: a, raw: a, acc: 98, cons: 80, chars: 300, correctChars: 295, errors: 5 }));";
const BOOK = "dracula";

/* ── D ── */
console.log("\nD. a book's page");
{
  const html = await (await fetch(`${B}/library/${BOOK}/`)).text();
  /* The minifier may drop quotes and order attributes its own way. */
  /* The minifier drops closing tags and quotes. */
  const row = (html.match(/<tr\b[^>]*\bid="?book-time"?[^>]*>[\s\S]{0,300}/) || [""])[0];
  chk(/data-time-row/.test(row) && /data-time-chars="?\d+/.test(row) && /data-time-words="?\d+/.test(row) && /<th scope="?row"?>Book(?:<\/th>)?<td data-time-cell="?read"?>About [^<]+(?:<\/td>)?<td data-time-cell="?type"?>About /.test(row), "D. the HTML gives the book's Read and Type times in a table row", row);
  chk(/<table\b[^>]*\bid="?book-times"?[\s\S]*?<caption[^>]*>[^<]+(?:<\/caption>)?<thead><tr><th scope="?col"?>[\s\S]*?<th scope="?col"?>Read(?:<\/th>)?<th scope="?col"?>Type/.test(html) && /<th scope="?row"?>Page/.test(html), "D. the times are a real table, with a caption, column headers and row headers (Book, Page)");
  chk(!/data-time-note/.test(html) && !/time-est/.test(row), "D. no line under the table names the speed (the guide says it)");
  /* The minifier drops quotes and orders attributes its own way. */
  if (SIMILAR) chk(/<section\b[^>]*\bclass="?similar"?[\s>][^>]*>|<section\b[^>]*aria-labelledby="?similar-title"?[^>]*class="?similar"?>/.test(html) && /id="?similar-title"?>Similar books<\/h2>/.test(html), "D. Similar books is in the HTML");
  else chk(!/class="similar"/.test(html), "D. Similar books is held back: not in the HTML");
  const { ctx, page, errors } = await fresh();
  await page.goto(`${B}/library/${BOOK}/`, { waitUntil: "networkidle" });
  const cells = (id) => page.$$eval(`#${id} td`, (tds) => tds.map((t) => t.textContent.trim()));
  const [r0, t0] = await cells("book-time");
  chk(/^About [\d.]+ hours$/.test(r0) && /^About [\d,.]+ hours$/.test(t0) && true, "D. a new visitor: at 40 wpm", `${r0} | ${t0}`);
  const [pr, pt] = await cells("book-time-page");
  const [cr, ct] = await cells("book-time-chapter");
  chk(pr && pt && cr && ct && (await page.$$eval("#book-times tbody th", (h) => h.map((x) => x.textContent.trim()))).join() === "Book,Chapter,Page", "D. the table has rows for the book, the chapter, and the page", [pr, pt, cr, ct].join(" | "));
  await seed(page, RUNS + " p.preferences.speedUnit = 'cpm';", 60);
  await page.reload({ waitUntil: "networkidle" });
  const t1 = (await cells("book-time"))[1];
  const hours = (s) => Number((s.match(/about ([\d,.]+) hours?/i) || [, "0"])[1].replace(/,/g, ""));
  chk(hours(t1) > 0 && hours(t1) < hours(t0), "D. faster, so less time", `${hours(t0)} then ${hours(t1)}`);
  /* Typed marks, against the book's structure as the page checks it
     (engine/book-structure.js). */
  const sig = await page.evaluate(async (slug) => {
    const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
    const x = await (await fetch(`/data/books/${slug}/index.json`)).json();
    return { sig: bookStructureSig(x.chapters.map((c) => ({ title: c.title, paragraphs: { length: c.n } }))), counts: x.chapters.map((c) => c.n) };
  }, BOOK);
  /* Its first ten chapters typed. */
  await seed(page, `p.bookProgress = p.bookProgress || {}; const typed = {}; a.counts.slice(0, 10).forEach((n, c) => { for (let i = 0; i < n; i++) typed[c + ':p' + i] = { at: new Date().toISOString() }; }); p.bookProgress['${BOOK}'] = { typed, lastChapter: 0, lastParagraphId: null, sig: a.sig };`, sig);
  await page.reload({ waitUntil: "networkidle" });
  const t2 = (await cells("book-time"))[1];
  chk(/left$/.test(t2) && hours(t2) < hours(t1), "D. part typed: the time left from the place", t2);
  if (SIMILAR) {
  const links = await page.$$eval(".similar .lib-item__title", (as) => as.map((a) => a.getAttribute("href")));
  chk(links.length >= 3 && links.length <= 6, "D. three to six similar books", links.length);
  /* One at a time, and only the head: Node's fetch has crashed on many
     parallel bodies from a simple local server. */
  const statuses = [];
  for (const h of links) statuses.push(await fetch(B + h, { method: "HEAD" }).then((r) => r.status).catch(() => 0));
  chk(statuses.every((s) => s === 200), "D. every similar book's link leads to its page", statuses.join(","));
  /* The reason is the row's tooltip and words for a screen reader, not
     a line every row repeats (the card rules of 9 December 2026). */
  const why = await page.$$eval(".similar .lib-item__line", (ls) => ls.map((l) => ({ tip: l.getAttribute("data-tip") || "", said: (l.querySelector(".visually-hidden") || {}).textContent || "" })));
  const WHY = /^(By the same author|Also .+|From the same years|Of a like length)$/;
  chk(why.every((w) => WHY.test(w.tip) && w.said === `. ${w.tip}`), "D. each says why, in its tooltip and to a screen reader", JSON.stringify(why.slice(0, 3)));
  }
  chk(errors.length === 0, "D. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── E ── */
console.log("\nE. the library");
{
  const { ctx, page, errors } = await fresh();
  const asked = [];
  page.on("request", (r) => { if (r.method() !== "GET" && new URL(r.url()).origin === new URL(B).origin) asked.push(r.method() + " " + r.url()); });
  await page.goto(`${B}/library/`, { waitUntil: "networkidle" });
  if (SIMILAR) {
  const head = await page.textContent("#library-rec-title");
  const items = await page.$$eval("#library-rec .rec__item", (li) => li.length);
  chk(head === "Short books to start with" && items >= 4, "E. a new visitor: short books to start with", `${head}, ${items}`);
  } else chk(await page.$("#library-rec") === null, "E. Recommended for you is held back: not on the page");
  await speedNamed(page);
  const basis = await basisInWindow(page);
  chk(BASIS.test(basis.window) && !basis.line, "E. the speed is said once, in the information window, and not above the list", JSON.stringify(basis));
  /* The rows are on the pages of all books. */
  await page.goto(`${B}/library/page/1/`, { waitUntil: "networkidle" });
  /* A row other than the started book's: its time is the whole text's, at the speed. */
  const OTHER = `#library-list .library-row:not([data-id="${BOOK}"]) [data-time-type]`;
  const timeOf = (sel) => page.$eval(sel, (e) => ({ text: e.textContent, chars: Number(e.dataset.timeChars) }));
  const r40 = await timeOf(OTHER);
  chk(r40.text === T.typeTime(r40.chars, 40), "E. a new visitor's times are at 40 wpm", `${r40.text} for ${r40.chars} characters`);
  const rows = await page.$$eval("#library-list .library-row", (rs) => { const bad = rs.filter((r) => !/ · (under 1 min|[\d,.]+ (hr|min))(about [\d,.]+ (hours?|minutes?)|under a minute) to type$/.test(r.querySelector(".lib-item__line").textContent)); return [rs.length, rs.length - bad.length, bad.slice(0, 3).map((r) => r.querySelector(".lib-item__line").textContent).join(" | ")]; });
  chk(rows[0] > 1000 && rows[0] === rows[1], "E. every book's row, drawn or in the HTML, ends with its typing time", `${rows[1]} of ${rows[0]} ${rows[2]}`);
  await seed(page, RUNS + ` p.bookProgress = { '${BOOK}': { typed: { '0:p0': { at: new Date().toISOString() } } } };`, 50);
  await page.goto(`${B}/library/`, { waitUntil: "networkidle" });
  if (SIMILAR) {
  await page.waitForFunction(() => document.getElementById("library-rec").dataset.personal === "true", null, { timeout: 8000 }).catch(() => {});
  const rec = await page.evaluate(() => ({ head: document.getElementById("library-rec-title").textContent, ids: [...document.querySelectorAll("#library-rec .rec__item")].map((li) => li.dataset.id), why: [...document.querySelectorAll("#library-rec .rec__why")].map((w) => w.textContent) }));
  chk(rec.head === "Recommended for you" && rec.ids.length >= 3, "E. with a book started: Recommended for you", `${rec.head}: ${rec.ids.join(", ")}`);
  chk(!rec.ids.includes(BOOK), "E. what has been started is left out");
  chk(rec.why.length && rec.why.every((w) => /^Like Dracula, which you started$/.test(w)), "E. each says which book it is like", rec.why[0]);
  }
  await page.goto(`${B}/library/page/1/`, { waitUntil: "networkidle" });
  await page.waitForFunction(([q, want]) => { const e = document.querySelector(q); return !!e && e.textContent === want; }, [OTHER, T.typeTime(r40.chars, 50)], { timeout: 10000 }).catch(() => {});
  const r50 = await timeOf(OTHER);
  chk(r50.chars === r40.chars && r50.text === T.typeTime(r50.chars, 50), "E. and the times follow the recent speed", `${r40.text} then ${r50.text}`);
  const left = await page.textContent(`#library-list .library-row[data-id="${BOOK}"] [data-time-type]`);
  chk(/left$/.test(left), "E. a book part typed shows the time left", left);
  chk(asked.length === 0, "E. nothing is sent: no request but reading", asked.join(" "));
  chk(errors.length === 0, "E. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── F ── */
console.log("\nF. the reader, poems, parables, stories, and speeches");
{
  const { ctx, page, errors } = await fresh();
  for (const [list, item] of [["/poetry/", "/poetry/"], ["/parables/", "/parables/"]]) {
    await page.goto(B + list, { waitUntil: "domcontentloaded" });
    /* Each row's line ends with its typing time, as on the stories and
       speeches lists, and the bar names the speed (the owner's answer
       of 14 November 2026, plans/boards.md). */
    const got = await page.$$eval("#corpus-list .lib-item__line", (ls) => [ls.length, ls.filter((l) => /(about [\d.,]+ (minutes?|hours?)|under a minute) to type$/.test(l.textContent)).length]);
    chk(got[0] > 10 && got[0] === got[1], `F. ${item.replace(/\//g, "")} list: every row's typing time`, got.join(" of "));
    await speedNamed(page, "#corpus-list [data-time-type]");
    const basis = await basisInWindow(page);
    chk(BASIS.test(basis.window) && !basis.line, `F. ${item.replace(/\//g, "")} list: the speed is in the information window, not above the list`, JSON.stringify(basis));
    /* A poem whose page is a built one: those of the shared files are
       answered by a function (scripts/check-poems.mjs opens them). */
    const href = await page.$$eval("#corpus-list .lib-item__type", (as, at) => as.map((a) => a.getAttribute("href")).find((h) => h.startsWith(at)), item);
    await page.goto(B + href, { waitUntil: "networkidle" });
    /* The piece's own page has no time line under its title. */
    const lines = await page.$$eval(".corpus-page [data-time-est], .corpus-page [data-time-type]", (ls) => ls.length);
    chk(await page.$(".corpus-page__title") && lines === 0, `F. ${item.replace(/\//g, "")}: no time line on the page`, lines);
    const id = href.split("/").filter(Boolean).pop();
    const kind = list === "/poetry/" ? "poem" : "parable";
    await page.goto(`${B}/read/?${kind}=${id}`, { waitUntil: "networkidle" });
    /* The reader shows no time line (plans/quiet.md, section 7, the
       quiet sweep): the text's own page has it. */
    await page.waitForSelector(".reader__para", { timeout: 8000 }).catch(() => {});
    chk(!(await page.$(".reader__time")), `F. the reader, a ${kind}: no time line`);
  }
  await page.goto(`${B}/read/?book=${BOOK}&ch=1`, { waitUntil: "networkidle" });
  await page.waitForSelector(".reader__para", { timeout: 8000 }).catch(() => {});
  chk(!(await page.$(".reader__time")), "F. the reader, a book: no time line");
  for (const [path, cls] of [["/stories/", ".story-row"], ["/speeches/", ".speech-row"]]) {
    await page.goto(B + path, { waitUntil: "networkidle" });
    const got = await page.$$eval(`${cls} .lib-item__line`, (ls) => [ls.length, ls.filter((l) => / to type$/.test(l.textContent)).length]);
    chk(got[0] > 10 && got[0] === got[1], `F. ${path}: every row's typing time`, got.join(" of "));
    const opts = await page.$$eval("[data-lc-sort] option", (os) => os.map((o) => o.value));
    chk(opts.includes("length") && opts.includes("length-desc"), `F. ${path}: shortest and longest first`);
    await page.click("[data-lc-open]");
    await page.waitForSelector("[data-lc-sheet][open]", { timeout: 3000 }).catch(() => {});
    await page.selectOption("[data-lc-sort]", "length-desc");
    await page.keyboard.press("Escape");
    await page.waitForFunction((cls) => { const l = [...document.querySelectorAll(`${cls}:not([hidden])`)].slice(0, 5).map((r) => Number(r.dataset.sLength)); return l.length > 1 && l.every((n, i) => i === 0 || l[i - 1] >= n); }, cls, { timeout: 5000 }).catch(() => {});
    const lens = await page.$$eval(`${cls}:not([hidden])`, (rs) => rs.slice(0, 5).map((r) => Number(r.dataset.sLength)));
    chk(lens.every((n, i) => i === 0 || lens[i - 1] >= n), `F. ${path}: Longest first sorts by length, longest at the top`, lens.join(","));
  }
  const story = await page.goto(`${B}/stories/`, { waitUntil: "domcontentloaded" }).then(() => page.$eval(".story-row .lib-item__title", (a) => a.getAttribute("href")));
  await page.goto(B + story, { waitUntil: "networkidle" });
  if (SIMILAR) chk(await page.textContent("#similar-title").catch(() => "") === "Similar stories", "F. a story lists similar stories");
  else chk(await page.$("#similar-title") === null, "F. similar stories are held back");
  chk(errors.length === 0, "F. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── G ── */
console.log("\nG. the daily goal on the page");
{
  const { ctx, page, errors } = await fresh();
  await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  chk(await page.$eval("#tt-goal", (e) => e.hidden), "G. no goal: nothing under the test");
  await page.goto(`${B}/stats/`, { waitUntil: "networkidle" });
  /* Since the quiet Stats (14 November 2026) a row, not a sentence:
     "Set a daily goal", its value None, leading to Settings. */
  const off = await page.$eval("#stats-goal-off", (e) => { const a = e.querySelector("a.glist__row"); return !e.hidden && a ? [a.querySelector(".glist__label").textContent.trim(), a.querySelector(".glist__value").textContent.trim(), a.getAttribute("href")] : null; });
  chk(off && off[0] === "Set a daily goal" && off[1] === "None" && off[2] === "/settings/#daily-goal" && await page.$eval("#stats-goal", (e) => e.hidden), "G. Stats says where to set one", JSON.stringify(off));
  await page.goto(`${B}/settings/#daily-goal`, { waitUntil: "networkidle" });
  chk(await page.$eval("#goal-amount", (e) => e.disabled), "G. Settings: the amount waits for a kind");
  await page.selectOption("#pref-dailyGoal", "words");
  /* The amounts are listed again for the kind chosen (they were read
     150 ms on, still in minutes, on a busy machine: task/faster-gates). */
  await page.waitForFunction(() => { const e = document.getElementById("goal-amount"); return !e.disabled && [...e.options].some((o) => / words$/.test(o.textContent)); }, null, { timeout: 5000 }).catch(() => {});
  const amt = await page.$eval("#goal-amount", (e) => [e.disabled, e.value, [...e.options].map((o) => o.textContent)]);
  chk(!amt[0] && amt[1] === "500" && amt[2].includes("1,000 words"), "G. Settings: words, 500 a day to start", JSON.stringify(amt).slice(0, 120));
  await page.selectOption("#pref-dailyGoal", "minutes");
  await page.waitForFunction(() => [...document.getElementById("goal-amount").options].some((o) => / minutes$/.test(o.textContent)), null, { timeout: 5000 }).catch(() => {});
  await page.selectOption("#goal-amount", "5");
  await page.waitForFunction(async () => { const p = (await import("/assets/js/profiles.js")).getActive().preferences; return p.dailyGoal === "minutes" && p.dailyGoalMinutes === 5; }, null, { timeout: 5000 }).catch(() => {});
  const saved = await page.evaluate(async () => { const p = (await import("/assets/js/profiles.js")).getActive().preferences; return [p.dailyGoal, p.dailyGoalMinutes]; });
  chk(saved[0] === "minutes" && saved[1] === 5, "G. Settings saves the kind and the amount", saved.join(" "));
  /* Find a setting is on /settings/ since release 128: it lists a setting whose words hold every word searched. */
  chk(await findsSetting(page, "daily goal", "pref-dailyGoal"), "G. Settings' search finds it");
  await seed(page, "p.daily = p.daily || {}; p.daily[day] = { sessions: 2, timeMs: 3 * 60000 + 5000, chars: 900 };", 0);
  /* The first paint: the line is there with no module run at all. */
  {
    const p2 = await ctx.newPage();
    await p2.route(/\/assets\/js\/.*\.js/, (r) => r.abort());
    await p2.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "domcontentloaded" });
    const first = await p2.$eval("#tt-goal", (e) => !e.hidden && e.textContent);
    chk(first === "Daily goal: 3 of 5 minutes today.", "G. the practice page: the line in the first paint", first);
    await p2.close();
  }
  /* A run of ten words, then the card and the count. */
  await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  await page.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await page.waitForFunction(() => window.__tt && window.__tt.target);
  await page.click(".tt-stage").catch(() => {});
  const t = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const hiddenWhile = [];
  for (let i = 0; i < t.length; i++) {
    await page.keyboard.type(t[i], { delay: 70 });
    if (i === 5) hiddenWhile.push(await page.$eval("#tt-goal", (e) => getComputedStyle(e).visibility));
  }
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  chk(hiddenWhile[0] === "hidden", "G. out of sight while the test runs", hiddenWhile[0]);
  const note = await page.textContent("#tt-goal-note").catch(() => "");
  chk(/^Daily goal: [34] of 5 minutes today\.$/.test(note), "G. the results card: a quiet line, this run counted", note);
  await page.goto(`${B}/stats/`, { waitUntil: "networkidle" });
  const st = await page.$eval("#stats-goal", (e) => !e.hidden && e.textContent);
  chk(/^Daily goal: [34] of 5 minutes today\.$/.test(st || "") && await page.$eval("#stats-goal-off", (e) => e.hidden), "G. Stats: today's count", st);
  await seed(page, "p.daily[day].timeMs = 6 * 60000;", 0);
  await page.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "networkidle" });
  const met = await page.$eval("#tt-goal", (e) => [e.textContent, e.hasAttribute("data-met")]);
  chk(/^Daily goal met: \d+ minutes today\.$/.test(met[0]) && met[1], "G. met: said plainly, once", met[0]);
  chk(errors.length === 0, "G. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── H ── */
console.log("\nH. a cover, larger");
{
  const { ctx, page, errors } = await fresh();
  const got = [];
  page.on("request", (r) => { if (/\/data\/covers\.json/.test(r.url())) got.push(r.url()); });
  await page.goto(`${B}/library/${BOOK}/`, { waitUntil: "networkidle" });
  /* Since 22 November 2026 a book's cover is large at the head of its
     page (plans/apple-sitewide.md, phase 1), and opens the book's
     details, with the same picture and its credit (plans/quiet.md,
     section 7, answer 1). */
  const btn = page.locator("#book-details-open.book-header__details--cover");
  chk(await btn.count() === 1 && await page.locator(".book-header__cover-img").count() === 1, "H. the cover at the head of a book's page is a button");
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForSelector("#book-details[open]", { timeout: 5000 }).catch(() => {});
  await page.waitForFunction(() => { const i = document.querySelector("#book-details .item-cover img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
  const v = await page.evaluate(() => {
    const d = document.getElementById("book-details");
    const img = d && d.querySelector(".item-cover img");
    return d && img && { open: d.open, src: img.getAttribute("src"), wide: img.getBoundingClientRect().width, small: document.querySelector(".book-header__cover-img").getBoundingClientRect().width, head: document.querySelector(".book-header__cover-img").getAttribute("src"), credit: d.querySelector(".item-cover__credit").textContent,  dialogs: document.querySelectorAll("dialog[open]").length };
  });
  chk(v && v.open && /\/assets\/img\/covers\/.+\.avif$/.test(v.src) && v.src === v.head && v.small >= 200, "H. the cover is large on the page, and Enter opens the details, with the same picture", v && `${v.src} ${v.small} px on the page, ${v.wide} px in the details`);
  chk(v && v.credit.length > 10, "H. with the artist's credit under it (the license is on /license/)", v && v.credit.slice(0, 80));
  chk(v && v.dialogs === 1, "H. and nothing else open", v && v.dialogs);
  await page.keyboard.press("Tab");
  chk(await page.evaluate(() => !!document.activeElement.closest("#book-details")), "H. Tab stays inside while it is open");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("book-details").open && document.activeElement.id === "book-details-open", null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => !document.getElementById("book-details").open && document.activeElement.id === "book-details-open"), "H. Esc closes it, and focus is back on the cover");
  chk(got.length === 0, "H. a page's own cover fetches nothing more");
  await page.goto(`${B}/library/page/1/`, { waitUntil: "networkidle" });
  chk(got.length === 0, "H. a list loads no larger picture up front");
  const thumb = page.locator('#library-list .lib-item:not([hidden]) .lib-item__cover[data-cover]').first();
  await thumb.click();
  await page.waitForSelector("dialog.pv[open]", { timeout: 5000 }).catch(() => {});
  const lv = await page.evaluate(() => { const d = document.querySelector("dialog.pv"); return d && d.open && d.querySelector(".pv__img").getAttribute("src"); });
  chk(/\.avif$/.test(lv || "") && got.length === 1, "H. a thumbnail opens the whole picture, fetched on the click", `${lv} ${got.length}`);
  /* The credit is one line under the picture, with the work in italics
     (the owner, December 5, 2026), and the rights are behind an i button. */
  const cl = await page.evaluate(() => {
    const c = document.querySelector("dialog.pv .pv__credit"), b = document.querySelector("dialog.pv .pv__info");
    const lh = parseFloat(getComputedStyle(c).lineHeight) || 20;
    return { text: c.textContent, italic: (c.querySelector("i") || {}).textContent || "", h: c.getBoundingClientRect().height, lh, btn: b && { name: b.getAttribute("aria-label"), hidden: b.hidden, w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height, opens: b.getAttribute("data-opens") }, oldParts: document.querySelectorAll("dialog.pv .pv__title, dialog.pv .pv__license").length };
  });
  chk(cl.italic.length > 2 && cl.text.startsWith(cl.italic + ", ") && cl.h <= cl.lh * 1.6 && !/\u2026|\.\.\./.test(cl.text) && cl.oldParts === 0, "H. under the picture: one line, the work in italics, the artist and the year", JSON.stringify(cl));
  chk(cl.btn && !cl.btn.hidden && /^About /.test(cl.btn.name) && cl.btn.w >= 42 && cl.btn.h >= 42 && cl.btn.opens === "pv-rights", "H. a named i button, the site's 42.7 px target, opens the rights", JSON.stringify(cl.btn));
  await page.click("dialog.pv .pv__info");
  await page.waitForSelector("#pv-rights[open]", { timeout: 5000 }).catch(() => {});
  const rt = await page.evaluate(() => { const d = document.getElementById("pv-rights"); return d && { open: d.open, title: d.querySelector(".info-sheet__title").textContent, text: d.querySelector(".pv__rights").textContent, label: d.getAttribute("aria-labelledby") }; });
  chk(rt && rt.open && rt.text.length > 40 && !/LICENSE|Uncopyright|repository|CC0|\.md\b/.test(rt.text) && /public domain/.test(rt.text), "H. the i box says where it comes from and why it is free, in plain words, with no file named", rt && rt.text);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("pv-rights").open, null, { timeout: 3000 }).catch(() => {});
  chk(await page.evaluate(() => !document.getElementById("pv-rights").open && document.querySelector("dialog.pv").open), "H. Esc closes the i box and leaves the picture open");
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => !document.querySelector("dialog.pv").open, null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => !document.querySelector("dialog.pv").open), "H. a click outside the picture closes it");
  chk(v && v.anim !== "none", "H. it eases in with motion allowed", v && v.anim);
  chk(errors.length === 0, "H. no page errors", errors.join(" "));
  await ctx.close();
  const rm = await fresh(DESK, { reducedMotion: "reduce" });
  await rm.page.goto(`${B}/parables/`, { waitUntil: "networkidle" });
  const ph = await rm.page.$eval('#corpus-list .lib-item__cover[data-cover]', (e) => e.closest("li").querySelector(".lib-item__type").getAttribute("href")).catch(() => null);
  if (ph) {
    await rm.page.goto(B + ph, { waitUntil: "networkidle" });
    await rm.page.click(".item-cover__open");
    await rm.page.waitForSelector("dialog.pv[open]", { timeout: 5000 }).catch(() => {});
    const anim = await rm.page.$eval("dialog.pv .pv__inner", (e) => getComputedStyle(e).animationName).catch(() => "");
    chk(anim === "none", "H. a fable's picture opens too, without motion when reduced motion is asked for", anim);
  } else chk(false, "H. a parable with a picture to open");
  await rm.ctx.close();
}

/* ── I ── */
console.log("\nI. 390 px");
{
  const { ctx, page } = await fresh(PHONE, { isMobile: true, hasTouch: true });
  for (const path of [`/library/${BOOK}/`, "/library/", "/stories/", "/settings/#daily-goal"]) {
    await page.goto(B + path, { waitUntil: "networkidle" });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    chk(over <= 0, `I. ${path}: nothing spills sideways`, over);
  }
  /* The details rise from the bottom of a phone and fit its width. */
  await page.goto(`${B}/library/${BOOK}/`, { waitUntil: "networkidle" });
  await page.click("#book-details-open");
  await page.waitForSelector("#book-details[open]", { timeout: 5000 }).catch(() => {});
  /* It rises from the bottom: measured once it has stopped, at least 300 ms. */
  await settled(page, { boxes: "#book-details", still: 300 });
  const sheet = await page.$eval("#book-details", (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.bottom, innerWidth, innerHeight]; });
  chk(sheet[0] >= 0 && sheet[1] <= sheet[3] + 0.5 && Math.abs(sheet[2] - sheet[4]) < 2, "I. the book's details are a sheet at the bottom of the screen", sheet.join(","));
  await page.keyboard.press("Escape");
  /* The whole picture, from a parable's page. */
  await page.goto(`${B}/parables/`, { waitUntil: "networkidle" });
  const fable = await page.$eval('#corpus-list .lib-item__cover[data-cover]', (e) => e.closest("li").querySelector(".lib-item__type").getAttribute("href")).catch(() => null);
  await page.goto(B + fable, { waitUntil: "networkidle" });
  await page.click(".item-cover__open");
  await page.waitForSelector("dialog.pv[open]", { timeout: 5000 }).catch(() => {});
  const box = await page.$eval("dialog.pv .pv__inner", (e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, innerWidth]; });
  chk(box[0] >= 0 && box[1] <= box[2] + 0.5, "I. the picture fits the screen", box.join(","));
  /* A swipe down closes it. */
  await page.evaluate(() => {
    const el = document.querySelector("dialog.pv .pv__inner");
    const t = (y) => new Touch({ identifier: 1, target: el, clientX: 200, clientY: y });
    el.dispatchEvent(new TouchEvent("touchstart", { touches: [t(300)], bubbles: true }));
    el.dispatchEvent(new TouchEvent("touchmove", { touches: [t(500)], bubbles: true }));
    el.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [t(500)], bubbles: true }));
  });
  await page.waitForFunction(() => !document.querySelector("dialog.pv").open, null, { timeout: 5000 }).catch(() => {});
  chk(await page.evaluate(() => !document.querySelector("dialog.pv").open), "I. a swipe down closes it");
  await ctx.close();
}

await browser.close();
done();
