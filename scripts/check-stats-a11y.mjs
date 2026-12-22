#!/usr/bin/env node
/* check-stats-a11y: every chart in Stats has a text or table
   alternative and can be reached by keyboard (release 255; the gaps
   audit, part A, and the merges of part C, the owner's decision of
   November 30, 2026).

   Node (the template, src/stats.njk):
     A. The speed chart by run is one picture with a table under it; the
        fingers' chart is hidden from a screen reader beside a table; the
        day's strip is a picture; the lessons are a list with a table;
        the keyboard is a group with a legend in words and its
        characters table as "Show as a table"; Missed words is no <ol>
        any more, so nothing but rows sits in a list; Recent runs, the
        Records timeline and Keys at a glance are gone, each id kept as
        an alias of the part that took its place.
   Browser (BASE_URL; GT_ACCOUNTS=1 for the build with accounts), a
   seeded profile at 1280 px:
     B. Speed by run: role=img, a name with the range of the runs, and a
        row a run in its table.
     C. The day's strip: its name gives each hour typed.
     D. Fingers: a row a finger, led by its row header, with its rate,
        time and presses.
     E. The keyboard: a group; one key is a Tab stop; Tab reaches it from
        the coloring's buttons; the arrow keys move along a row and
        between rows, Home and End to a row's ends, and the card follows
        focus; every key has a name with its figures; the legend says
        what the colors mean, for each coloring, and Mastery counts its
        three tones, and on a layout with no letters (the number pad)
        Mastery and its counts are not offered; its "Show as a table" holds the characters table,
        with column headers, a caption, sort buttons that say which is
        pressed, and a box that takes focus.
     F. Missed words: a real list of rows of text, with no div or svg
        inside it; sort buttons with aria-pressed, which a press moves;
        a named box that takes focus.
     G. Slowest keys: each row a Tab stop whose words carry its samples
        and error rate.
     H. History holds what Recent runs did: a Time column and a Share
        button on each row, and its sort says aria-sort.
     I. A personal best opens its own history.
     J. The old addresses (#recent-runs, #sessions-list, #records-list,
        #keys-at-a-glance, #key-strip-host, #character-report-title,
        #lesson-trends-svg) each open the report that holds their part,
        and a part inside a closed table opens it.
     K. No page errors.

   Usage: node scripts/check-stats-a11y.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-a11y.mjs */

import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};

/* ---------------------------------------------------------------- A */
console.log("\nA. The template");
{
  const t = readFileSync(join(ROOT, "src", "stats.njk"), "utf8");
  const tag = (id) => (t.match(new RegExp(`<[a-z]+[^>]*\\bid="${id}"[^>]*>`)) || [""])[0];
  chk(/role="img"/.test(tag("trend-svg")) && /<tbody id="trend-rows">/.test(t), "Speed by run is a picture, with a table of its runs");
  chk(/<div class="chart" aria-hidden="true"><svg id="perfinger-svg"/.test(t) && /<tbody id="perfinger-rows">/.test(t), "Fingers: the chart is hidden from a screen reader, beside a table");
  chk(/role="img"/.test(tag("contrib-day-svg")), "the day's strip is a picture");
  chk(/id="lesson-trends-list"/.test(t) && /<tbody id="lesson-trends-rows">/.test(t) && !/id="lesson-trends-svg"/.test(t), "Lessons are a list, with a table, and the chart is gone");
  chk(/role="group"/.test(tag("kb-svg")) && /id="kb-legend"/.test(t) && /<details[^>]*id="character-report"[^>]*>[\s\S]*?Show as a table[\s\S]*?id="char-table-host"/.test(t), "the keyboard is a group, with a legend and the characters table as its Show as a table");
  chk(/data-metric="mastery"/.test(t), "the keyboard has a mastery coloring");
  chk(/<div class="missed-words" id="missed-words-list"><\/div>/.test(t), "Missed words' host is no list, so a list inside it holds only rows");
  const gone = ["recent-runs", "sessions-list", "records", "records-list", "keys-at-a-glance", "key-strip-host", "lesson-trends-svg"].filter((id) => new RegExp(`\\bid="${id}"`).test(t));
  chk(gone.length === 0, "Recent runs, the Records timeline, Keys at a glance and the lesson chart are gone", gone.join(", "));
  const aliases = [...t.matchAll(/data-alias="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/));
  const want = ["recent-runs", "recent-runs-title", "sessions-list", "records", "timeline-of-records", "records-list", "keys-at-a-glance", "keys-at-a-glance-title", "key-strip-host", "character-report-title", "lesson-trends-svg"];
  chk(want.every((id) => aliases.includes(id)), "each of their ids is an alias of the part that took its place", want.filter((id) => !aliases.includes(id)).join(", "));
}

if (!B) {
  console.log("\n(BASE_URL not set: the browser checks B to K are skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block", timezoneId: "UTC" });
/* The page's clock is pinned to noon on November 18, 2026 (UTC), so the
   twelve runs of the last few minutes are all today's. */
await ctx.clock.setFixedTime(new Date("2026-11-18T12:00:00Z"));
const p = await ctx.newPage();
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));

/* A profile with something in every part. */
async function seed(hash) {
  await p.goto(B + "/stats/" + hash, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    const T = await import("/assets/js/engine/test-rules.js");
    const now = Date.now();
    const pad = (n) => String(n).padStart(2, "0");
    const d = new Date();
    const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    prof.updateActive((x) => {
      x.sessions = Array.from({ length: 12 }, (_, i) => ({ id: `s_a${i}`, at: new Date(now - i * 60e3).toISOString(), mode: i % 3 ? "time" : "words", duration: 30, wpm: 70 - i, raw: 72 - i, acc: 96, cons: 80, chars: 200, correctChars: 194, errors: 6, ms: 30000, lang: "en-1k", layout: "qwerty", rule: "standard" }));
      x.lifetime = Object.assign(x.lifetime || {}, { sessions: 12 });
      const top = x.sessions.filter((s) => s.mode === "time").reduce((a, b) => (b.wpm > a.wpm ? b : a));
      x.testBests = { [T.testKey(T.setupOfRun(top))]: { wpm: top.wpm, acc: top.acc, at: top.at, id: top.id } };
      x.hourly = { [`${today}T${pad(d.getHours())}`]: { sessions: 12, timeMs: 6 * 60000, chars: 2400 } };
      x.daily = { [today]: { sessions: 12, timeMs: 6 * 60000, chars: 2400 } };
      const letters = "etaoinshrdlucmfwypvbgkqjxz";
      x.perCharDetail = Object.fromEntries([...letters].map((ch, i) => [ch, { n: 400 - i * 12, errors: i % 7, sumMs: (400 - i * 12) * (150 + i * 9), t: 400 - i * 12, tMs: (400 - i * 12) * (150 + i * 9), lastSeen: now, lastError: now - 3600e3 }]));
      x.perKey = JSON.parse(JSON.stringify(x.perCharDetail));
      x.perFinger = { L_index: { n: 900, errors: 27, sumMs: 900 * 160 }, R_index: { n: 800, errors: 8, sumMs: 800 * 150 } };
      x.missedWords = { their: { n: 5, last: now - 2 * 86400e3, since: now }, which: { n: 3, last: now - 60e3, since: now }, about: { n: 1, last: now - 9 * 86400e3, since: now } };
      x.lessonResults = [{ lessonId: 1, at: new Date(now - 7200e3).toISOString(), wpm: 30, acc: 95, passed: true }, { lessonId: 1, at: new Date(now - 3600e3).toISOString(), wpm: 34, acc: 96, passed: true }];
      return x;
    });
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => document.querySelector("#kb-svg .kb__keygroup") && document.querySelector("#history-root tbody tr[data-history-id]") && document.querySelector("#missed-words-list li"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(400);
}
const view = () => p.evaluate(() => document.getElementById("stats-main").dataset.view);

await seed("#progress");

/* ---------------------------------------------------------------- B */
console.log("\nB. Speed by run");
await p.click('#speed-by [data-unit="run"]');
await p.waitForFunction(() => document.querySelectorAll("#trend-rows tr").length > 0, null, { timeout: 15000 }).catch(() => {});
{
  const t = await p.evaluate(() => {
    const svg = document.getElementById("trend-svg");
    return { role: svg.getAttribute("role"), name: svg.getAttribute("aria-label") || "", rows: [...document.querySelectorAll("#trend-rows tr")].map((tr) => [...tr.children].map((c) => c.textContent.trim())), caption: (svg.closest("#speed-run").querySelector("table caption") || {}).textContent || "" };
  });
  chk(t.role === "img" && /: 12 runs, from .+ to .+\. Slowest 59\.00 wpm, fastest 70\.00 wpm, average \d+\.\d\d wpm\. The dashed line is the average of each run and the six before it\.$/.test(t.name), "a picture named with its runs, their range and what the dashed line is", t.name);
  chk(t.rows.length === 12 && t.rows[11][2] === "70.00 wpm" && t.rows[0][2] === "59.00 wpm" && t.rows[6][3] !== "" && t.rows[5][3] === "" && t.rows[0][4] === "96%" && /^(Words|Time|Timed)/i.test(t.rows[0][5]), "its table gives each run, oldest first, with the average of seven from the seventh", JSON.stringify(t.rows.slice(0, 1).concat(t.rows.slice(6, 7))));
  chk(/each seven/.test(t.caption), "and says what it holds", t.caption);
}

/* ---------------------------------------------------------------- C */
console.log("\nC. The day's strip");
{
  const today = await p.$('#contrib-month .month__day[aria-current="date"]');
  if (today) { await today.click(); await p.waitForTimeout(300); }
  const s = await p.evaluate(() => { const svg = document.getElementById("contrib-day-svg"); return { role: svg.getAttribute("role"), name: svg.getAttribute("aria-label") || "" }; });
  chk(s.role === "img" && /^The day by hour: \d+:00, 12 runs, 6 minutes\.$/.test(s.name), "its name gives each hour typed, with its runs and minutes", JSON.stringify(s));
}

/* ---------------------------------------------------------------- D */
console.log("\nD. Fingers");
{
  const f = await p.evaluate(() => ({
    hidden: document.getElementById("perfinger-svg").closest("[aria-hidden]") !== null,
    rows: [...document.querySelectorAll("#perfinger-rows tr")].map((tr) => [...tr.children].map((c) => `${c.tagName}:${c.textContent.trim()}`)),
  }));
  const li = f.rows.find((r) => r[0] === "TH:Left index") || [];
  chk(f.hidden && f.rows.length === 10, "the chart is hidden from a screen reader, and its table has a row a finger", `${f.rows.length} rows`);
  chk(li.join("|") === "TH:Left index|TD:3.0%|TD:160 ms|TD:900", "each row led by the finger, with its error rate, time and presses", li.join("|"));
  chk((f.rows.find((r) => r[0] === "TH:Left pinky") || [])[1] === "TD:None yet", "a finger not used says None yet");
}

/* ---------------------------------------------------------------- E */
console.log("\nE. The keyboard");
await p.goto(B + "/stats/#heatmap", { waitUntil: "domcontentloaded" });
await p.waitForFunction(() => document.querySelector("#kb-svg .kb__keygroup[aria-label]"), null, { timeout: 15000 }).catch(() => {});
await p.waitForTimeout(300);
{
  const k = await p.evaluate(() => {
    const svg = document.getElementById("kb-svg");
    const g = [...svg.querySelectorAll(".kb__keygroup")];
    return {
      role: svg.getAttribute("role"), name: svg.getAttribute("aria-label") || "",
      keys: g.length, stops: g.filter((x) => x.getAttribute("tabindex") === "0").length,
      roles: g.every((x) => x.getAttribute("role") === "button"),
      named: g.filter((x) => !(x.getAttribute("aria-label") || "").trim()).length,
      t: (svg.querySelector('.kb__keygroup[data-ch="t"]') || { getAttribute: () => "" }).getAttribute("aria-label"),
      legend: document.getElementById("kb-legend").textContent.replace(/\s+/g, " ").trim(),
    };
  });
  chk(k.role === "group" && /colored by errors/.test(k.name), "a group, named for its coloring", k.name);
  chk(k.keys >= 27 && k.stops === 1 && k.roles, "every key a button, and one of them a Tab stop", JSON.stringify(k));
  chk(k.named === 0 && /^t: \d+\.\d\d wpm, [\d.]+% errors, 388 presses, (mastered|learning)$/.test(k.t), "every key named with its figures and its mastery", k.t);
  chk(/^Fewer errors More errors$/.test(k.legend), "the legend says what the shades of errors mean", k.legend);
  /* Tab from the last button of the coloring reaches the key. */
  await p.focus('.kb-toggle__btn[data-metric="mastery"]');
  let hops = 0, onKey = false;
  while (hops++ < 6 && !onKey) { await p.keyboard.press("Tab"); onKey = await p.evaluate(() => !!(document.activeElement && document.activeElement.classList.contains("kb__keygroup"))); }
  chk(onKey, "Tab reaches the keyboard from the buttons above it", `${hops} presses`);
  const at = () => p.evaluate(() => ({ ch: document.activeElement.getAttribute("data-ch"), card: (document.querySelector("#kb-detail kbd") || {}).textContent || "", y: Number(document.activeElement.querySelector("rect").getAttribute("y")), stops: [...document.querySelectorAll("#kb-svg .kb__keygroup[tabindex='0']")].map((x) => x.getAttribute("data-ch")) }));
  /* Start on q, at the left end of the top row of letters. */
  await p.evaluate(() => document.querySelector('#kb-svg .kb__keygroup[data-ch="q"]').focus());
  let a = await at();
  chk(a.ch === "q" && a.card === "q" && a.stops.join("") === "q", "a key focused shows in the card, and is the one Tab stop", JSON.stringify(a));
  await p.keyboard.press("ArrowRight");
  a = await at();
  chk(a.ch === "w" && a.card === "w", "ArrowRight moves along the row, and the card follows", JSON.stringify(a));
  const row = a.y;
  await p.keyboard.press("ArrowDown");
  a = await at();
  chk(a.y > row && /^[a-z]$/.test(a.ch) && a.card === a.ch, "ArrowDown goes to the nearest key of the row below", JSON.stringify(a));
  await p.keyboard.press("ArrowUp");
  a = await at();
  chk(a.y === row, "ArrowUp comes back up", JSON.stringify(a));
  await p.keyboard.press("End");
  const end = await at();
  await p.keyboard.press("Home");
  const home = await at();
  chk(end.y === row && home.y === row && end.ch !== home.ch, "End and Home go to the ends of the row", `${home.ch} to ${end.ch}`);
  /* The legend for each coloring. */
  await p.click('.kb-toggle__btn[data-metric="avgMs"]');
  await p.waitForTimeout(200);
  const speed = await p.evaluate(() => document.getElementById("kb-legend").textContent.replace(/\s+/g, " ").trim());
  chk(speed === "Faster Slower", "speed's legend says faster and slower", speed);
  await p.click('.kb-toggle__btn[data-metric="mastery"]');
  await p.waitForTimeout(200);
  const m = await p.evaluate(() => ({
    legend: document.getElementById("kb-legend").textContent.replace(/\s+/g, " ").trim(),
    pressed: [...document.querySelectorAll(".kb-toggle__btn")].map((b) => `${b.dataset.metric}:${b.getAttribute("aria-pressed")}`).join(" "),
    toned: [...document.querySelectorAll("#kb-svg rect[data-status]")].length,
  }));
  const counts = (m.legend.match(/\((\d+)\)/g) || []).map((x) => Number(x.slice(1, -1)));
  chk(/^Mastered \(\d+\) Learning \(\d+\) Untyped \(\d+\)$/.test(m.legend) && counts.reduce((t, n) => t + n, 0) === 26, "mastery's legend names its three tones and counts the 26 letters", m.legend);
  chk(m.pressed === "avgMs:false errorRate:false mastery:true" && m.toned >= 26, "the coloring's buttons say which is pressed, and each letter takes its tone", JSON.stringify(m));
  /* Show as a table. */
  await p.click("#character-report > summary");
  await p.waitForSelector("#char-table-host table", { timeout: 10000 }).catch(() => {});
  const c = await p.evaluate(() => {
    const host = document.getElementById("char-table-host");
    const box = host.querySelector(".chart-table__scroll");
    return {
      open: document.getElementById("character-report").open,
      caption: (host.querySelector("caption") || {}).textContent || "",
      cols: [...host.querySelectorAll("thead th")].map((th) => `${th.getAttribute("scope")}:${th.textContent.trim()}`),
      rowHead: [...host.querySelectorAll("tbody tr")].every((tr) => tr.children[0].tagName === "TH" && tr.children[0].getAttribute("scope") === "row"),
      mastery: (([...host.querySelectorAll("tbody tr")].find((tr) => tr.children[0].textContent.trim() === "t") || { children: [] }).children[5] || {}).textContent || "",
      pressed: [...host.querySelectorAll(".chart-table__sort")].map((b) => b.getAttribute("aria-pressed")),
      box: box ? { tab: box.getAttribute("tabindex"), role: box.getAttribute("role"), name: box.getAttribute("aria-label") } : null,
    };
  });
  /* Release 256 added Typed instead, the seventh column. */
  chk(c.open && c.cols.length === 7 && c.cols[6] === "col:Typed instead" && c.cols.every((x) => x.startsWith("col:")) && c.rowHead && /mastery/.test(c.caption), "the characters table: a caption, a header for each column (Typed instead the seventh), a row header for each character", JSON.stringify({ cols: c.cols, rowHead: c.rowHead, caption: c.caption }));
  chk(/^(mastered|learning)$/.test(c.mastery.trim()), "and a letter's mastery, as the keyboard colors it", c.mastery);
  chk(c.pressed.filter((x) => x === "true").length === 1 && c.pressed.every((x) => x === "true" || x === "false"), "its sort buttons say which one is pressed", c.pressed.join(" "));
  chk(c.box && c.box.tab === "0" && c.box.role === "region" && !!c.box.name, "its box takes focus, so the arrow keys scroll it", JSON.stringify(c.box));
  await p.click('#char-table-host .chart-table__sort[data-sort="char"]');
  await p.waitForTimeout(200);
  const after = await p.evaluate(() => ({ pressed: [...document.querySelectorAll("#char-table-host .chart-table__sort")].map((b) => `${b.dataset.sort}:${b.getAttribute("aria-pressed")}`).join(" "), focus: document.activeElement.dataset.sort }));
  chk(/char:true/.test(after.pressed) && (after.pressed.match(/:true/g) || []).length === 1 && after.focus === "char", "a press moves aria-pressed, and focus stays on the button", JSON.stringify(after));
}

/* ---------------------------------------------------------------- E2 */
console.log("\nE2. A layout with no letters offers no Mastery");
{
  await p.evaluate(async () => { const prof = await import("/assets/js/profiles.js"); prof.updateActive((x) => { x.settings = Object.assign(x.settings || {}, { layout: "numpad" }); return x; }); });
  await p.goto(B + "/stats/?" + Date.now() + "#heatmap", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => document.querySelector("#kb-svg .kb__keygroup"), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
  const n = await p.evaluate(() => {
    const b = document.querySelector('.kb-toggle__btn[data-metric="mastery"]');
    return { hidden: !!b && b.hidden && getComputedStyle(b).display === "none", letters: document.getElementById("kb-svg").dataset.letters, legend: document.getElementById("kb-legend").textContent.replace(/\s+/g, " ").trim(), pressed: [...document.querySelectorAll(".kb-toggle__btn")].filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.dataset.metric) };
  });
  chk(n.letters === "0" && n.hidden, "on the number pad the Mastery choice is hidden", JSON.stringify(n));
  chk(!/Mastered|Learning|Untyped/.test(n.legend) && n.pressed.join() === "errorRate", "and its legend and counts are not shown; Errors is chosen", JSON.stringify(n));
  await p.evaluate(async () => { const prof = await import("/assets/js/profiles.js"); prof.updateActive((x) => { x.settings.layout = "qwerty"; return x; }); });
}

/* ---------------------------------------------------------------- F */
console.log("\nF. Missed words");
await p.goto(B + "/stats/#missed-words-section", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#missed-words-list li", { timeout: 15000 }).catch(() => {});
{
  const m = await p.evaluate(() => {
    const host = document.getElementById("missed-words-list");
    const ol = host.querySelector("ol");
    const box = host.querySelector(".missed-d3__scroll");
    return {
      host: host.tagName,
      olKids: ol ? [...ol.children].map((c) => c.tagName) : [],
      svg: host.querySelectorAll("svg").length,
      rows: ol ? [...ol.children].map((li) => li.textContent.replace(/\s+/g, " ").trim()) : [],
      pressed: [...host.querySelectorAll("[data-sort]")].map((b) => `${b.dataset.sort}:${b.getAttribute("aria-pressed")}`).join(" "),
      box: box ? { tab: box.getAttribute("tabindex"), role: box.getAttribute("role"), name: box.getAttribute("aria-label") } : null,
    };
  });
  chk(m.host === "DIV" && m.olKids.length === 3 && m.olKids.every((t) => t === "LI") && m.svg === 0, "a real list: only rows inside it, no div and no svg", JSON.stringify(m.olKids));
  chk(/^their 5 misses 2 days ago$/.test(m.rows[0] || "") && /^which 3 misses (just now|1 minute ago)$/.test(m.rows[1] || ""), "each row is text: the word, its misses and when, most missed first", m.rows.join(" | "));
  chk(m.pressed === "score:true n:false recent:false alpha:false", "its sort buttons say which is pressed", m.pressed);
  chk(m.box && m.box.tab === "0" && m.box.role === "region" && /^Missed words, 3 words$/.test(m.box.name || ""), "its box is a named region that takes focus", JSON.stringify(m.box));
  await p.click('#missed-words-list [data-sort="alpha"]');
  await p.waitForTimeout(200);
  const a = await p.evaluate(() => ({ pressed: [...document.querySelectorAll("#missed-words-list [data-sort]")].map((b) => `${b.dataset.sort}:${b.getAttribute("aria-pressed")}`).join(" "), first: document.querySelector("#missed-words-list li .missed-word__text").textContent, focus: document.activeElement.dataset.sort }));
  chk(a.pressed === "score:false n:false recent:false alpha:true" && a.first === "about" && a.focus === "alpha", "A to Z sorts, says so, and keeps focus", JSON.stringify(a));
  await p.focus("#missed-words-list .missed-d3__scroll");
  chk(await p.evaluate(() => document.activeElement.classList.contains("missed-d3__scroll")), "the box takes focus");
}

/* ---------------------------------------------------------------- G */
console.log("\nG. Slowest keys");
await p.goto(B + "/stats/#slowest-keys", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#perkey-list [data-ch]", { timeout: 15000 }).catch(() => {});
{
  const s = await p.evaluate(() => {
    const rows = [...document.querySelectorAll("#perkey-list .slow-keys__row:not([hidden])")];
    return { n: rows.length, tab: rows.every((r) => r.getAttribute("tabindex") === "0"), said: rows.map((r) => (r.querySelector(".visually-hidden") || {}).textContent || "") };
  });
  chk(s.n === 6 && s.tab, "each row shown is a Tab stop, so its tooltip opens from the keyboard", JSON.stringify(s.n));
  chk(s.said.every((t) => /^, [\d,]+ samples?, [\d.]+% errors, \d+ ms on average$/.test(t)), "and its words carry its samples and error rate for a screen reader", s.said[0]);
  await p.focus("#perkey-list .slow-keys__row");
  await p.waitForTimeout(300);
  const tip = await p.evaluate(() => { const t = document.querySelector("[data-tippy-root], .tippy-box"); return t ? t.textContent : ""; });
  chk(/samples/.test(tip), "focus opens the tooltip", tip);
}

/* ---------------------------------------------------------------- H */
console.log("\nH. History holds what Recent runs did");
await p.goto(B + "/stats/#recent-runs", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#history-root tbody tr[data-session-id] button[data-share]", { timeout: 20000 }).catch(() => {});
{
  const h = await p.evaluate(() => ({
    view: document.getElementById("stats-main").dataset.view,
    heads: [...document.querySelectorAll("#history-root thead th")].map((th) => th.textContent.trim()),
    rows: document.querySelectorAll("#history-root tbody tr[data-session-id]").length,
  }));
  /* The rows that are not words runs (check-stats-share holds the rest
     of what a row may share). */
  const timed = await p.evaluate(() => [...document.querySelectorAll("#history-root tbody tr[data-session-id]")].filter((tr) => !/^Words$/i.test(tr.children[1].textContent.trim())).map((tr) => !!tr.querySelector("td[data-share-slot] button[data-share]")));
  chk(h.view === "runs-and-bests" && h.heads.includes("Time") && h.heads[h.heads.length - 1] === "Share", "the address of Recent runs opens History, with Time and Share columns", JSON.stringify(h.heads));
  chk(h.rows === 12 && timed.length === 8 && timed.every(Boolean), "each timed test's row has its Share button, in the Share column", `${timed.filter(Boolean).length} of ${timed.length}, ${h.rows} rows`);
  await p.click('#history-root [data-sort="time"]');
  const sort = await p.evaluate(() => document.querySelector('#history-root th[data-col="time"]').getAttribute("aria-sort"));
  chk(sort === "descending", "sorting by Time says so in aria-sort", sort);
}

/* ---------------------------------------------------------------- I */
console.log("\nI. A personal best's history");
{
  const d = await p.evaluate(() => { const x = document.querySelector("#mode-bests .mode-best__history"); return x ? { open: x.open, summary: x.querySelector("summary").textContent.replace(/\s+/g, " ").trim(), items: x.querySelectorAll("li").length } : null; });
  chk(d && !d.open && /^Its history \d+ bests?$/.test(d.summary) && d.items >= 1, "a best opens its own history, closed at first", JSON.stringify(d));
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. The old addresses");
for (const [hash, want] of [["#sessions-list", "runs-and-bests"], ["#records-list", "runs-and-bests"], ["#timeline-of-records", "runs-and-bests"], ["#keys-at-a-glance", "keys-and-fingers"], ["#key-strip-host", "keys-and-fingers"], ["#character-report-title", "keys-and-fingers"], ["#lesson-trends-svg", "progress"]]) {
  await p.goto(B + "/stats/?" + Date.now() + hash, { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(500);
  chk((await view()) === want, `${hash} opens ${want}`, await view());
}
await p.goto(B + "/stats/?" + Date.now() + "#char-table-host", { waitUntil: "domcontentloaded" });
await p.waitForTimeout(800);
chk(await p.evaluate(() => document.getElementById("character-report").open), "#char-table-host opens the keyboard's table");

/* ---------------------------------------------------------------- E3 */
console.log("\nE3. The keyboard on your desk, on the key map");
{
  const own = (id, plain = false) => p.evaluate(async ({ id, plain }) => {
    const prof = await import("/assets/js/profiles.js"), dep = await import("/assets/js/engine/depot.js");
    localStorage.removeItem("tt:kb-skin");
    prof.updateActive((x) => {
      const d = dep.depotOf(x);
      if (id) dep.withPurchase(d, id, new Date().toISOString(), 50);
      x.depot = d;
      const q = { ...((x.preferences || {}).quarters || {}) };
      q.places = id ? { keyboard: id } : {};
      x.preferences = { ...(x.preferences || {}), quarters: q, plainKeyboard: plain };
      x.settings = Object.assign(x.settings || {}, { layout: "dvorak" });
      return x;
    });
  }, { id, plain });
  const board = async (metric) => {
    await p.goto(B + "/stats/?" + Date.now() + "#heatmap", { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => document.querySelector("#kb-svg .kb__keygroup"), null, { timeout: 15000 }).catch(() => {});
    if (metric) await p.click(`.kb-toggle__btn[data-metric="${metric}"]`);
    await p.waitForTimeout(700);
    return p.evaluate(() => {
      const svg = document.getElementById("kb-svg");
      return { skin: svg.dataset.skin || "", cases: svg.querySelectorAll(".kb__case").length, rims: svg.querySelectorAll(".kb__rim").length, keys: svg.querySelectorAll(".kb__keygroup").length, vb: svg.getAttribute("viewBox"),
        fills: [...svg.querySelectorAll(".kb__key")].map((r) => getComputedStyle(r).fill + "|" + (r.getAttribute("data-status") || "")).join(","), labels: [...svg.querySelectorAll(".kb__keylabel")].map((t) => getComputedStyle(t).fill + t.textContent).join(","),
        caseFill: svg.querySelector(".kb__case") ? getComputedStyle(svg.querySelector(".kb__case")).fill : "", rimFill: svg.querySelector(".kb__rim") ? getComputedStyle(svg.querySelector(".kb__rim")).fill : "" };
    });
  };
  await own(null);
  const bare = {};
  for (const m of ["errorRate", "avgMs", "mastery"]) bare[m] = await board(m);
  chk(Object.values(bare).every((b) => !b.skin && !b.cases && !b.rims && b.keys > 30), "with no keyboard on the desk the key map is plain: no case, no rims");
  await own("keyboard-caps-navy");
  const worn = {};
  for (const m of ["errorRate", "avgMs", "mastery"]) worn[m] = await board(m);
  chk(Object.values(worn).every((b) => b.skin === "keyboard-caps-navy" && b.cases === 1 && b.rims === b.keys && /^(rgb|color)/.test(b.caseFill) && /^(rgb|color)/.test(b.rimFill)), "with one on the desk the key map has its case and a rim round each key, in Dvorak, in all three colorings", JSON.stringify(Object.values(worn).map((b) => [b.skin, b.cases, b.rims, b.keys])));
  chk(["errorRate", "avgMs", "mastery"].every((m) => worn[m].fills === bare[m].fills && worn[m].labels === bare[m].labels && worn[m].vb === bare[m].vb && worn[m].keys === bare[m].keys), "and no key's fill or legend, which are the data, and no size changes", ["errorRate", "avgMs", "mastery"].filter((m) => worn[m].fills !== bare[m].fills || worn[m].labels !== bare[m].labels).join());
  await own("keyboard-caps-navy", true);
  const plain = await board("errorRate");
  chk(!plain.skin && !plain.cases && !plain.rims, "Use the plain keyboard keeps the key map plain, with the keyboard still on the desk");
  await own(null);
  await p.evaluate(async () => { const prof = await import("/assets/js/profiles.js"); prof.updateActive((x) => { x.settings = Object.assign(x.settings || {}, { layout: "qwerty" }); return x; }); });
}

/* ---------------------------------------------------------------- K */
console.log("\nK. No page errors");
chk(!errors.length, "no page errors", errors.join(" | "));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
