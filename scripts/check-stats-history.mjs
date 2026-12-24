/* check-stats-history: the History section of the stats page, driven
   in a real browser against a seeded profile.

   Seeds a few hundred synthetic sessions through the real profile API
   (never the raw localStorage key), a third of them in the shape the
   recorder wrote before `cs` existed, then checks the filters, the
   sort, the paging, the presets round trip through
   preferences.historyPresets, the CSV download, the histogram, the
   Setup column (extras and rule level, "not kept" for older runs),
   and that a thousand rows render in reasonable time.

   Run against a static build: BASE_URL=http://localhost:8765 node
   scripts/check-stats-history.mjs */

import { chromium } from "./lib/gate-browser.mjs";
/* The quiet redesign (plans/quiet.md, S5 and S8): the press that reaches a control now one level down. */
import { openDetails } from "./lib/test-bar.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

const MODES = ["time", "words", "quote", "lesson"];
const LANGS = ["en-1k", "en-5k", "de-1k"];
const DURS = [15, 30, 60];
const WORDS = [25, 50];

/* Deterministic, so a failure reproduces. */
function synth(n, startDay = Date.UTC(2026, 0, 1)) {
  const out = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < n; i++) {
    const mode = MODES[i % MODES.length];
    const lang = LANGS[Math.floor(rnd() * LANGS.length)];
    const wpm = Math.round(40 + rnd() * 60);
    const chars = 150 + Math.round(rnd() * 400);
    const s = {
      id: `s_h${i}`,
      at: new Date(startDay + i * 3 * 3600 * 1000).toISOString(),
      mode,
      duration: mode === "time" ? DURS[i % DURS.length] : undefined,
      wpm, raw: wpm + 5, acc: Math.round(90 + rnd() * 10), cons: Math.round(50 + rnd() * 40),
      chars, correctChars: chars - 10, errors: 10, lang, layout: "qwerty", suspect: false,
      ms: mode === "time" ? DURS[i % DURS.length] * 1000 : 20000,
    };
    if (mode === "words") s.link = { v: 1, exact: {}, words: WORDS[i % 2] };
    if (mode === "time") s.link = { v: 1, exact: {}, dur: s.duration };
    /* Every third row is an old record: no cs, no ms, no link, and no
       setup. The rest keep their rule level, and every fifth of them
       was assisted, with punctuation on a timed or word run. */
    if (i % 3 === 0) { delete s.link; delete s.ms; } else {
      s.cs = [chars - 12, 4, 3, 5];
      s.rule = i % 5 === 0 ? "assisted" : "standard";
      if (i % 5 === 0 && (mode === "time" || mode === "words")) s.extras = "p";
    }
    out.push(s);
  }
  return out.reverse(); // newest first, as the recorder keeps them
}

const b = await chromium.launch();
const downloadDir = mkdtempSync(join(tmpdir(), "tt-history-"));
const ctx = await b.newContext({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block", acceptDownloads: true, timezoneId: "UTC" });
/* Each page's clock starts at noon on November 18, 2026 (UTC) and runs
   on, so no check turns on today's date. */
const CLOCK = new Date("2026-11-18T12:00:00Z");
await ctx.clock.setSystemTime(CLOCK);
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

async function seed(sessions, presets) {
  await p.goto(B + "/stats/#history", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  await p.evaluate(async ({ rows, presets }) => {
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => {
      x.sessions = rows;
      x.lifetime = x.lifetime || {};
      x.lifetime.sessions = rows.length;
      if (presets) { x.preferences = x.preferences || {}; x.preferences.historyPresets = presets; }
      return x;
    });
  }, { rows: sessions, presets: presets || null });
  const t0 = Date.now();
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector("#history-root [data-history-table] tbody tr", { timeout: 15000 });
  const took = Date.now() - t0;
  /* The histogram waits for d3 (or for the loader to give up and
     draw by hand), which is a network round trip the table does not
     make; the timing above is the table. */
  await p.waitForSelector("#history-root [data-histogram] rect", { timeout: 20000 }).catch(() => {});
  return took;
}

const read = () => p.evaluate(() => {
  const root = document.getElementById("history-root");
  const rows = [...root.querySelectorAll("[data-history-table] tbody tr")];
  return {
    count: (root.querySelector("[data-history-count]") || {}).textContent || "",
    pageInfo: (root.querySelector("[data-page-info]") || {}).textContent || "",
    rows: rows.length,
    first: rows[0] ? [...rows[0].children].map((td) => td.textContent.trim()) : null,
    wpms: rows.map((r) => Number(r.children[4].textContent)),
    modes: rows.map((r) => r.children[1].textContent.trim()),
    cs: rows.map((r) => r.children[9].textContent.trim()),
    setup: rows.map((r) => r.children[11].textContent.trim()),
    head: [...root.querySelectorAll("[data-history-table] thead th")].map((t) => t.textContent.trim()),
    pbs: rows.filter((r) => r.hasAttribute("data-pb")).length,
    bars: root.querySelectorAll("[data-histogram] rect").length,
    histNote: (root.querySelector("[data-histogram-note]") || {}).textContent || "",
    presetOptions: [...root.querySelectorAll("[data-preset-pick] option")].map((o) => o.textContent),
    sortState: [...root.querySelectorAll("th[data-col]")].map((t) => t.dataset.col + ":" + t.getAttribute("aria-sort")).filter((s) => !s.endsWith(":none")),
  };
});

console.log("\n## Three hundred runs, a third of them old records");
const THREE = synth(300);
await seed(THREE);
let g = await read();
chk(g.rows === 50, "the first page holds fifty rows", String(g.rows));
chk(/^300 runs$/.test(g.count), "the count names every run", g.count);
chk(g.pageInfo === "1 to 50 of 300", "the pager says where we are, in words and not with a dash", g.pageInfo);
chk(g.sortState.join() === "at:descending", "sorted newest first by default", g.sortState.join());
chk(g.first && g.first[0].length > 6, "the first row carries a date", String(g.first && g.first[0]));
chk(g.cs.some((c) => c === "not kept") && g.cs.some((c) => /\d+ \/ \d+ \/ \d+ \/ \d+/.test(c)), "old rows say the character counts were not kept (no dash, which a screen reader reads as \"dash\"), new rows show the four numbers", g.cs.slice(0, 4).join(" | "));
chk(g.head[11] === "Setup", "a Setup column", g.head.join("|"));
chk(g.setup.some((c) => c === "not kept") && g.setup.some((c) => c === "standard") && g.setup.some((c) => c === "punctuation · assisted"),
  "it says a run's extras and rule level in words, standard when there is nothing more, and not kept for a run from before", [...new Set(g.setup)].join(" | "));
chk(g.bars >= 4, "the histogram has bars", String(g.bars));
chk(/wpm per bar/.test(g.histNote), "and says how wide a bar is", g.histNote);
chk(g.pbs >= 0, "best markers are drawn without error");

console.log("\n## Paging");
await p.click("#history-root [data-page-next]");
g = await read();
chk(g.pageInfo === "51 to 100 of 300", "next page", g.pageInfo);
const prevDisabled = await p.$eval("#history-root [data-page-prev]", (b) => b.disabled);
chk(prevDisabled === false, "previous is enabled off the first page");
await p.click("#history-root [data-page-prev]");
g = await read();
chk(g.pageInfo === "1 to 50 of 300", "and back", g.pageInfo);

console.log("\n## Sorting");
await p.click("#history-root [data-sort=\"wpm\"]");
g = await read();
chk(g.sortState.join() === "wpm:descending", "clicking wpm sorts descending first", g.sortState.join());
chk(g.wpms.every((v, i, a) => i === 0 || a[i - 1] >= v), "rows descend by wpm", g.wpms.slice(0, 5).join());
await p.click("#history-root [data-sort=\"wpm\"]");
g = await read();
chk(g.sortState.join() === "wpm:ascending" && g.wpms.every((v, i, a) => i === 0 || a[i - 1] <= v), "clicking again flips to ascending");
await p.click("#history-root [data-sort=\"at\"]");

console.log("\n## Filters");
await p.selectOption("#history-root [data-filter=\"mode\"]", "time");
g = await read();
/* The Mode column shows each mode by its name (stats/mode-names.js), not
   its id, since 1 November 2026; the filter's values are still ids. */
chk(g.modes.every((m) => m === "Time") && /^75 of 300 runs$/.test(g.count), "mode filter: 75 timed runs, named Time", g.count);
await p.selectOption("#history-root [data-filter=\"len\"]", "d:30");
g = await read();
chk(/^25 of 300 runs$/.test(g.count), "length filter narrows to the 30-second runs", g.count);
await p.selectOption("#history-root [data-filter=\"len\"]", "");
await p.selectOption("#history-root [data-filter=\"mode\"]", "words");
await p.selectOption("#history-root [data-filter=\"len\"]", "w:50");
g = await read();
chk(/^50 of 300 runs$/.test(g.count), "a words length comes from the link record: 75 word runs, a third of them old records without one", g.count);
await p.click("#history-root [data-history-clear]");
await p.selectOption("#history-root [data-filter=\"lang\"]", "de-1k");
g = await read();
const deCount = Number((g.count.match(/^(\d+) of/) || [])[1]);
chk(deCount > 0 && deCount < 300, "list filter", g.count);
await p.click("#history-root [data-history-clear]");
await p.fill("#history-root [data-filter=\"from\"]", "2026-01-10");
await p.fill("#history-root [data-filter=\"to\"]", "2026-01-12");
await p.$eval("#history-root [data-filter=\"to\"]", (el) => el.dispatchEvent(new Event("change", { bubbles: true })));
g = await read();
const dateCount = Number((g.count.match(/^(\d+) of/) || [])[1]);
chk(dateCount >= 16 && dateCount <= 26, "date range: three days at eight runs a day", g.count);
await p.click("#history-root [data-history-clear]");
await p.check("#history-root [data-filter=\"pb\"]");
g = await read();
const pbCount = Number((g.count.match(/^(\d+) of/) || [])[1]);
chk(pbCount > 0 && pbCount <= 30 && g.pbs === Math.min(50, pbCount), "personal bests only: one per setup, from the runs that kept one", g.count);
await p.waitForFunction(() => document.querySelectorAll("#history-root [data-histogram] rect").length > 0, null, { timeout: 10000 }).catch(() => {});
g = await read();
chk(g.bars >= 1, "the histogram follows the filter", String(g.bars));
await p.click("#history-root [data-history-clear]");
g = await read();
chk(/^300 runs$/.test(g.count), "clear restores every row", g.count);

console.log("\n## Presets");
await p.selectOption("#history-root [data-filter=\"mode\"]", "quote");
await p.fill("#history-root [data-preset-name]", "Quotes");
await p.click("#history-root [data-preset-save]");
g = await read();
chk(g.presetOptions.includes("Quotes"), "a preset is listed once saved", g.presetOptions.join());
let stored = await p.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  return (prof.getActive().preferences || {}).historyPresets || null;
});
chk(Array.isArray(stored) && stored.length === 1 && stored[0].name === "Quotes" && stored[0].f.mode === "quote", "and stored in preferences.historyPresets through the profile API", JSON.stringify(stored));
await p.click("#history-root [data-history-clear]");
g = await read();
chk(/^300 runs$/.test(g.count), "cleared");
await p.selectOption("#history-root [data-preset-pick]", "0");
g = await read();
chk(/^75 of 300 runs$/.test(g.count) && g.modes.every((m) => m === "Quote"), "picking the preset applies its filter", g.count);
await p.click("#history-root [data-preset-delete]");
/* Deleting a preset asks first, with a typed word (release 5). */
await confirmOk(p);
await p.waitForFunction(() => ![...document.querySelectorAll("#history-root [data-preset-pick] option")].some((o) => o.textContent === "Quotes"), null, { timeout: 5000 }).catch(() => {});
g = await read();
chk(!g.presetOptions.includes("Quotes"), "delete removes it", g.presetOptions.join());
stored = await p.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  return (prof.getActive().preferences || {}).historyPresets;
});
chk(Array.isArray(stored) && stored.length === 0, "and from the profile", JSON.stringify(stored));
for (let i = 0; i < 9; i++) {
  await p.fill("#history-root [data-preset-name]", "p" + i);
  await p.click("#history-root [data-preset-save]");
}
g = await read();
chk(g.presetOptions.length === 9, "eight presets at most (plus the none option)", String(g.presetOptions.length));
const noteText = await p.$eval("#history-root [data-preset-note]", (el) => el.textContent);
chk(/delete one first/i.test(noteText), "the ninth is refused with a reason", noteText);

console.log("\n## Presets survive a reload, and a saved preset is restored on load");
await seed(THREE, [{ name: "Timed", f: { mode: "time" } }]);
g = await read();
chk(g.presetOptions.includes("Timed"), "a preset seeded in the profile is offered", g.presetOptions.join());

console.log("\n## Picking \"none\" is no preset at all (it used to apply, and arm Delete against, the first one)");
await seed(THREE, [{ name: "German only", f: { lang: "de-1k" } }, { name: "Timed", f: { mode: "time" } }, { name: "Old zen", f: { mode: "zen" } }]);
await p.selectOption("#history-root [data-preset-pick]", "1");
g = await read();
chk(/^75 of 300 runs$/.test(g.count), "the second preset applies", g.count);
await p.selectOption("#history-root [data-preset-pick]", "");
g = await read();
const noneState = await p.evaluate(() => ({
  del: document.querySelector("#history-root [data-preset-delete]").disabled,
  lang: document.querySelector("#history-root [data-filter=\"lang\"]").value,
}));
chk(/^75 of 300 runs$/.test(g.count) && noneState.lang === "", "picking none leaves the table as it was, not filtered to the first preset", `${g.count} lang=${noneState.lang}`);
chk(noneState.del === true, "and Delete is disabled");
await p.click("#history-root [data-preset-delete]", { force: true }).catch(() => {});
stored = await p.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  return ((prof.getActive().preferences || {}).historyPresets || []).map((x) => x.name);
});
chk(stored.join() === "German only,Timed,Old zen", "and nothing is deleted", stored.join());
/* Another tab saves a preset; this page then saves its own. */
await p.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  prof.updateActive((x) => { x.preferences.historyPresets = [...x.preferences.historyPresets, { name: "From tab B", f: { mode: "quote" } }]; return x; });
});
await p.fill("#history-root [data-preset-name]", "Mine");
await p.click("#history-root [data-preset-save]");
stored = await p.evaluate(async () => {
  const prof = await import("/assets/js/profiles.js");
  return ((prof.getActive().preferences || {}).historyPresets || []).map((x) => x.name);
});
chk(stored.includes("From tab B") && stored.includes("Mine"), "saving keeps a preset another tab saved meanwhile", stored.join());
/* A preset naming a mode no kept run has. */
await p.selectOption("#history-root [data-preset-pick]", "2");
let zen = await p.evaluate(() => {
  const sel = document.querySelector("#history-root [data-filter=\"mode\"]");
  return { value: sel.value, label: sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : "", count: document.querySelector("#history-root [data-history-count]").textContent };
});
chk(zen.value === "zen" && /no runs/.test(zen.label) && /^0 of 300/.test(zen.count), "a preset for a mode with no kept runs shows that mode in its dropdown, marked as having none", JSON.stringify(zen));
await p.selectOption("#history-root [data-filter=\"len\"]", "d:30");
zen = await p.evaluate(() => ({ value: document.querySelector("#history-root [data-filter=\"mode\"]").value, count: document.querySelector("#history-root [data-history-count]").textContent }));
chk(zen.value === "zen" && /^0 of 300/.test(zen.count), "and changing another filter keeps that condition rather than dropping it", JSON.stringify(zen));
await p.click("#history-root [data-history-clear]");

console.log("\n## Keyboard: the pager keeps the focus, and the Save as field is named by its label");
await p.focus("#history-root [data-page-next]");
for (let i = 0; i < 5; i++) await p.keyboard.press("Enter");
const pager = await p.evaluate(() => ({
  info: document.querySelector("#history-root [data-page-info]").textContent,
  role: document.querySelector("#history-root [data-page-info]").getAttribute("role"),
  focused: document.activeElement && document.activeElement.matches("#history-root [data-page-prev]"),
  nameAttr: document.querySelector("#history-root [data-preset-name]").getAttribute("aria-label"),
  histLabel: document.querySelector("#history-root [data-histogram]").getAttribute("aria-label"),
  histItems: document.querySelectorAll("#history-root [data-histogram-list] li").length,
}));
chk(pager.info === "251 to 300 of 300" && pager.focused, "pressing Next to the last page moves the focus to Previous instead of dropping it", JSON.stringify(pager));
chk(pager.role === "status", "the page range is announced");
chk(pager.nameAttr === null, "the Save as field takes its name from its visible label");
chk(/\d+ runs?,/.test(pager.histLabel) && pager.histItems > 0, "the histogram's bars are listed for a screen reader", `${pager.histLabel} / ${pager.histItems}`);

console.log("\n## CSV export");
await p.selectOption("#history-root [data-filter=\"mode\"]", "time");
const [download] = await Promise.all([
  p.waitForEvent("download", { timeout: 10000 }),
  p.click("#history-root [data-history-csv]"),
]);
const csvPath = join(downloadDir, "history.csv");
await download.saveAs(csvPath);
const csv = readFileSync(csvPath, "utf8");
const lines = csv.trim().split(/\r?\n/);
chk(/^guerillatype-history-\d{4}-\d{2}-\d{2}\.csv$/.test(download.suggestedFilename()), "named by date", download.suggestedFilename());
chk(lines[0].startsWith("id,at,day,mode,list,layout,length,elapsed_ms,wpm"), "header row", lines[0].slice(0, 60));
chk(lines.length === 76, "75 filtered rows, every page, not just the one on screen", String(lines.length));
chk(lines.slice(1).every((l) => l.split(",")[3] === "time"), "every exported row is a timed run");
chk(lines.some((l) => /,4,3,5,/.test(l)) && lines.some((l) => /,,,,/.test(l)), "character counts where kept, blanks where not");
chk(lines[0].endsWith(",tags,punctuation,numbers,rules,no_best"), "the setup columns close the header", lines[0].slice(-60));
chk(lines.some((l) => l.endsWith(",1,0,assisted,")) && lines.some((l) => l.endsWith(",0,0,standard,")) && lines.some((l) => l.endsWith(",,,,")),
  "each row's extras and rule level where kept, blanks where not", lines.slice(1, 4).map((l) => l.slice(-24)).join(" | "));

console.log("\n## A thousand runs");
const ms = await seed(synth(1000));
g = await read();
chk(/^1000 runs$/.test(g.count), "all thousand are counted", g.count);
chk(g.rows === 50 && g.pageInfo === "1 to 50 of 1000", "and paged", g.pageInfo);
chk(ms < 8000, `the page is interactive in under eight seconds (${ms} ms)`);
const t0 = Date.now();
await p.click("#history-root [data-sort=\"acc\"]");
await read();
await p.selectOption("#history-root [data-filter=\"mode\"]", "lesson");
g = await read();
const t1 = Date.now() - t0;
chk(t1 < 2000, `a sort and a filter over a thousand rows take under two seconds (${t1} ms)`);
chk(/^250 of 1000 runs$/.test(g.count), "and the filter is right", g.count);

console.log("\n## Keyboard: the sort headers are buttons, the filters are labelled fields");
const a11y = await p.evaluate(() => {
  const root = document.getElementById("history-root");
  const headers = [...root.querySelectorAll("th[data-col] button")];
  const fields = [...root.querySelectorAll("[data-filter]")];
  return {
    buttons: headers.length,
    cols: headers.map((h) => h.dataset.sort).join(","),
    labelled: fields.every((f) => f.closest("label") || f.getAttribute("aria-label")),
    nav: !!root.querySelector("nav[aria-label]"),
    live: !!root.querySelector("[data-history-count][aria-live]"),
  };
});
/* Release 255 added Time, the thirteenth, after Setup (Recent runs
   sorted by it); Tags and Share are not sorted. */
chk(a11y.buttons === 13 && /time$/.test(a11y.cols), "thirteen sortable headers, each a real button (Setup the twelfth, Time the thirteenth)", `${a11y.buttons}: ${a11y.cols}`);
chk(a11y.labelled && a11y.nav && a11y.live, "fields are labelled, the pager is a nav, the count is a live region");

console.log("\n## Personal bests: one per setup, by kind and length, named in words");
{
  const K = (kl, list, extras, rule, layout) => `${kl}|${list}|${extras}|${rule}|${layout}`;
  const rec = (wpm, at) => ({ wpm, acc: 96, raw: wpm + 3, cons: 80, at, id: "s_" + wpm });
  const bests = {
    [K("time:120", "en-1k", "-", "standard", "qwerty")]: rec(61, "2026-10-03T10:00:00.000Z"),
    [K("time:15", "en-1k", "-", "standard", "qwerty")]: rec(88, "2026-10-01T10:00:00.000Z"),
    [K("time:60", "en-5k", "pn", "assisted", "qwerty")]: rec(70, "2026-10-02T10:00:00.000Z"),
    [K("time:60", "en-1k", "-", "standard", "qwerty")]: rec(74, "2026-10-02T11:00:00.000Z"),
    [K("words:25", "en-1k", "p", "expert", "qwerty")]: rec(66, "2026-10-04T10:00:00.000Z"),
    [K("quote:long", "-", "-", "standard", "qwerty")]: rec(58, "2026-10-05T10:00:00.000Z"),
    [K("quote:short", "-", "-", "standard", "qwerty")]: rec(64, "2026-10-06T10:00:00.000Z"),
  };
  const panel = async (testBests, extra = {}) => {
    await p.goto(B + "/stats/#history", { waitUntil: "domcontentloaded" });
    await p.evaluate(() => localStorage.clear());
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.evaluate(async ({ testBests, extra }) => {
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((x) => { x.testBests = testBests; x.lifetime = { ...(x.lifetime || {}), sessions: 3, bestTestWpm: 88, bestTestAcc: 99 }; Object.assign(x, extra); return x; });
    }, { testBests, extra });
    await p.reload({ waitUntil: "domcontentloaded" });
    /* With no best the section is left out (below), so there the wait
       is for the page to have drawn Runs and bests at all. */
    if (Object.keys(testBests).length) await p.waitForSelector("#mode-bests", { timeout: 15000 });
    else await p.waitForFunction(() => { const h = document.getElementById("history-root"); return !!h && h.textContent.trim() !== ""; }, null, { timeout: 15000 });
    await p.waitForTimeout(300);
    return p.evaluate(() => ({
      title: (document.querySelector("#personal-bests h3") || {}).textContent || "",   // a report under Runs and bests since 7 November 2026
      groups: [...document.querySelectorAll("#mode-bests .mode-bests__group")].map((g) => ({
        kind: g.querySelector(".mode-bests__kind").textContent.trim(),
        labels: [...g.querySelectorAll(".mode-bests__list:not([data-by]) .mode-best__label")].map((e) => e.textContent.trim()),
        sub: (g.querySelector(".mode-bests__sub") || {}).textContent || "",
        byQuote: [...g.querySelectorAll('.mode-bests__list[data-by="quote"] .mode-best__label')].map((e) => e.textContent.trim()),
        wpms: [...g.querySelectorAll(".mode-best__wpm")].map((e) => parseInt(e.textContent, 10)),
        more: [...g.querySelectorAll(".mode-best__more")].map((e) => e.textContent.trim()),
      })),
      empty: document.getElementById("mode-bests").classList.contains("stats-empty") ? document.getElementById("mode-bests").textContent.trim() : "",
      out: (() => { const s = document.getElementById("personal-bests"); return !s || s.hidden || s.getClientRects().length === 0; })(),
      words: document.getElementById("mode-bests").textContent.trim(),
      tiles: [document.querySelector('[data-tile="bestWpm"]').textContent, document.querySelector('[data-tile="avgAcc"]').textContent],
    }));
  };
  let v = await panel(bests);
  chk(v.title === "Personal bests", "the panel is called Personal bests", v.title);
  chk(JSON.stringify(v.groups.map((g) => g.kind)) === JSON.stringify(["Timed tests", "Word tests", "Quotes"]), "grouped by kind: timed, words, quotes", JSON.stringify(v.groups.map((g) => g.kind)));
  const timed = v.groups[0] || { labels: [] };
  chk(JSON.stringify(timed.labels) === JSON.stringify(["15 seconds · English 1k", "60 seconds · English 1k", "60 seconds · English 5k · punctuation and numbers · assisted", "120 seconds · English 1k"]),
    "ordered by length (15 before 120), each named in words, the rules only when not standard", JSON.stringify(timed.labels));
  chk(JSON.stringify((v.groups[1] || {}).labels) === JSON.stringify(["25 words · English 1k · punctuation · expert"]), "a word test with its extras and rule level", JSON.stringify((v.groups[1] || {}).labels));
  chk(JSON.stringify((v.groups[2] || {}).labels) === JSON.stringify(["Short quote", "Long quote"]), "quotes from short to long, with no word list", JSON.stringify((v.groups[2] || {}).labels));
  chk(JSON.stringify(timed.wpms) === JSON.stringify([88, 74, 70, 61]) && /^raw 91\.00 wpm · consistency 80%$/.test((timed.more || [])[0] || ""), "with speed, accuracy, raw and consistency", JSON.stringify([timed.wpms, timed.more && timed.more[0]]));
  chk(v.tiles[0] === "88.00" && v.tiles[1] === "None yet", "the best speed tile is the counted tests' own, and the accuracy tile, an average of kept runs, does not read the old lifetime best (this profile keeps no run)", JSON.stringify(v.tiles));
  v = await panel({ ...bests, [K("time:60", "en-1k", "-", "standard", "dvorak")]: rec(52, "2026-10-07T10:00:00.000Z") });
  chk(v.groups[0].labels.some((l) => /Dvorak$/.test(l)) && v.groups[0].labels.every((l) => / · [^·]+$/.test(l)), "with bests on two keyboard layouts, each names its layout", JSON.stringify(v.groups[0].labels));
  /* A best for each quote (qid keys), under Quotes, named by its first
     words and author; sorted by name. A profile with quote bests and no
     other still has the panel. */
  const qrec = (wpm, t, by) => ({ ...rec(wpm, "2026-10-08T10:00:00.000Z"), t, by });
  const quoteBests = {
    "qid:q-do-love|standard|qwerty": qrec(81, "The only way to do great...", "Steve Jobs"),
    "qid:q-do-love|assisted|qwerty": qrec(92, "The only way to do great...", "Steve Jobs"),
    "qid:q-aaa|standard|qwerty": qrec(60, "A journey of a thousand miles...", "Lao Tzu"),
  };
  v = await panel({ ...bests, ...quoteBests });
  const qg = v.groups[2] || {};
  chk(JSON.stringify(qg.labels) === JSON.stringify(["Short quote", "Long quote"]) && qg.sub === "By quote", "the Quotes group keeps its lengths, then a list By quote", JSON.stringify([qg.labels, qg.sub]));
  chk(JSON.stringify(qg.byQuote) === JSON.stringify(['"A journey of a thousand miles..." · Lao Tzu', '"The only way to do great..." · Steve Jobs', '"The only way to do great..." · Steve Jobs · assisted']),
    "each quote's best is named by its first words and author, with its rules when not standard", JSON.stringify(qg.byQuote));
  chk(v.groups.every((g) => g.labels.every((l) => !/qid|\|/.test(l))) && v.tiles[0] === "88.00", "no key shows as a code, and a quote's best leaves the tiles alone", JSON.stringify(v.tiles));
  /* A best on a quote since taken off the site (q-do-love went on 8
     November 2026, src/data/quotes-removed.json) keeps its place, and
     says the quote is no longer on the site; the others say nothing. */
  const goneNotes = await p.waitForFunction(() => {
    const els = [...document.querySelectorAll('[data-by="quote"] .mode-best')];
    return els.some((e) => e.querySelector(".mode-best__gone")) ? els.map((e) => (e.querySelector(".mode-best__gone") || {}).textContent || "") : null;
  }, null, { timeout: 8000 }).then((h) => h.jsonValue()).catch(() => null);
  chk(JSON.stringify(goneNotes) === JSON.stringify(["", "No longer on the site", "No longer on the site"]), "a best on a quote taken off the site says the quote is no longer on the site", JSON.stringify(goneNotes));
  v = await panel(quoteBests);
  chk(v.groups.length === 1 && v.groups[0].kind === "Quotes" && v.groups[0].byQuote.length === 3 && !v.empty, "with only quote bests, the panel shows them under Quotes", JSON.stringify(v.groups.map((g) => [g.kind, g.byQuote.length])));
  v = await panel({}, { modeBests: { "time:60": { wpm: 150, acc: 99, at: "2026-01-01T00:00:00.000Z" } } });
  /* Since December 9, 2026 (the quieter You area) the section is left
     out until a best is set, with no sentence in its place. */
  chk(v.groups.length === 0 && v.out && v.words === "", "with none the section is left out, with no sentence in its place, and old mode bests are not shown", JSON.stringify([v.out, v.words]));
}

console.log("\n## Empty profile");
await p.goto(B + "/stats/#history", { waitUntil: "domcontentloaded" });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForTimeout(700);
const empty = await p.$eval("#history-root", (el) => ({ cls: el.className, text: el.textContent.trim() }));
chk(/stats-empty/.test(empty.cls) && /No runs yet/.test(empty.text), "with no runs the section keeps its empty state", empty.text.slice(0, 40));

console.log("\n## The results card and the /r/ page carry the run detail");
{
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.waitForSelector(".tt-char", { timeout: 8000 });
  await p.click(".tt-stage").catch(() => {});
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  let i = 0;
  /* The slip lands on the first letter of the second word, wherever
     the first word ends: a fixed index fell on the space after a
     five-letter first word, where no word owns it. */
  const slip = text.indexOf(" ") + 1;
  /* Six seconds at least: a run under five has no chart. */
  const pace = Math.max(60, Math.ceil(6000 / text.length));
  for (const ch of text) {
    /* One wrong key, corrected, in the second word: the strip must
       mark the word and the chart must carry one cross. */
    if (i === slip) { await p.keyboard.type(ch === "x" ? "q" : "x", { delay: pace }); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(ch, { delay: pace });
    i++;
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
  /* Since December 8, 2026 the chart is in the Chart section of More
     about this run (#results-speed), with the characters and the words
     in the Words section (#results-detail), all opened here. */
  await openDetails(p);
  const drawn = await p.waitForSelector("#results-speed path.run-chart__wpm", { state: "attached", timeout: 25000 }).then(() => true).catch(() => false);
  chk(drawn, "the per-second chart is drawn once the Chart section of Details opens");
  const d = await p.evaluate(async () => {
    const host = document.getElementById("results-detail");
    const prof = await import("/assets/js/profiles.js");
    const s = (prof.getActive().sessions || [])[0];
    const errWord = host.querySelector(".run-words__word--err");
    return {
      chars: ((host.querySelector("[data-run-chars]") || {}).textContent || "").split(/\s+/).join(" ").trim(),
      vals: [...host.querySelectorAll("[data-chars]:not([data-chars=\"fixed\"])")].map((e) => Number(e.textContent)),
      errs: document.querySelectorAll("#results-speed .run-chart__err").length,
      words: host.querySelectorAll(".run-words__word").length,
      errWords: host.querySelectorAll(".run-words__word--err").length,
      label: errWord ? errWord.getAttribute("aria-label") : "",
      cs: s && s.cs,
      perWord: !!document.querySelector('#results-speed [data-view="words"]'),
    };
  });
  chk(/correct.*incorrect.*extra.*missed/.test(d.chars), "the character line names all four counts", d.chars.slice(0, 60));
  chk(d.words === 10 && d.errWords === 1, "ten words in the strip, one marked with an error", `${d.words} ${d.errWords}`);
  chk(/wrong key/.test(d.label) && /(typed ".*"|fixed)$/.test(d.label), "the marked word says what was typed, or that it was fixed", d.label);
  chk(d.errs === 1, "one error cross on the chart", String(d.errs));
  chk(Array.isArray(d.cs) && d.cs.length === 4 && d.cs.join() === d.vals.join(), "the recorded cs matches the card", JSON.stringify([d.cs, d.vals]));
  chk(d.perWord, "the chart measures along the words as well as the seconds");
  await p.focus("#results-speed .run-detail__chart");
  await p.keyboard.press("ArrowLeft");
  const readout = await p.$eval("#results-speed .run-detail__readout", (el) => el.textContent);
  chk(/^\d+s: \d+\.\d\d wpm, \d+\.\d\d raw/.test(readout), "focus plus an arrow key reads a second aloud", readout);
  const sl = await p.$eval("#results-speed .run-detail__chart", (el) => ({ role: el.getAttribute("role"), text: el.getAttribute("aria-valuetext"), now: el.getAttribute("aria-valuenow") }));
  chk(sl.role === "slider" && sl.text === readout && Number(sl.now) >= 1, "the chart is a slider whose value text is the readout, so a screen reader hears it", JSON.stringify(sl));
  const strip = await p.evaluate(() => {
    const ws = [...document.querySelectorAll("#results-detail .run-words__word")];
    return { stops: ws.filter((w) => w.tabIndex === 0).length };
  });
  chk(strip.stops === 1, "the word strip is one tab stop, not one per word", String(strip.stops));
  /* The pointer rests where it clicked the stage: off the words, whose
     tooltips it would open. */
  await p.mouse.move(2, 2);
  await p.focus("#results-detail .run-words__word");
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(400);
  const wd = await p.evaluate(() => {
    const box = [...document.querySelectorAll("[data-tippy-root] .tippy-box")].find((b) => b.getAttribute("data-state") === "visible");
    return {
      focused: document.activeElement && document.activeElement.textContent,
      second: document.querySelectorAll("#results-detail .run-words__word")[1].textContent,
      tip: box ? box.textContent.trim() : "",
      line: !document.querySelector("#results-detail [data-run-word-detail]").hidden,
    };
  });
  chk(wd.focused === wd.second && wd.tip.startsWith(wd.second + ":") && /wpm/.test(wd.tip) && !wd.line, "an arrow key moves along the words, and the word's tooltip says its speed (no line under them)", JSON.stringify(wd));
  const share = await p.evaluate(async () => {
    const btn = document.querySelector("#tt-share");
    for (let k = 0; k < 40 && btn && !btn.dataset.shareReady; k++) await new Promise((r) => setTimeout(r, 200));
    return btn ? btn.dataset.shareUrl : null;
  });
  chk(!!share && share.includes("#"), "the share link carries a replay");
  if (share) {
    const u = new URL(share);
    await p.goto(B + u.pathname + u.search + u.hash, { waitUntil: "networkidle" });
    const rDrawn = await p.waitForSelector("#tt-run-detail path.run-chart__wpm", { timeout: 25000 }).then(() => true).catch(() => false);
    chk(rDrawn, "/r/ draws the same chart from the link");
    const r = await p.evaluate(() => {
      const host = document.getElementById("tt-run-detail");
      return { vals: [...host.querySelectorAll("[data-chars]:not([data-chars=\"fixed\"])")].map((e) => Number(e.textContent)), words: host.querySelectorAll(".run-words__word").length };
    });
    chk(r.vals.join() === d.vals.join() && r.words === d.words, "/r/ reads the same counts and words off the log", JSON.stringify(r));
  }
}

/* The calendar's day (the owner's report and request of 1 November
   2026): today's square holds today's runs, in the person's own time
   zone, and each run opens into its card with the chart, the counts,
   the words and Share. The run typed just above is today's. */
console.log("\n## The calendar's day: today's runs, each with its card and Share");
{
  await p.goto(B + "/stats/#contribution", { waitUntil: "networkidle" });
  const today = await p.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
  const cell = await p.waitForSelector(`#contrib-month [data-day="${today}"]`, { timeout: 15000 }).catch(() => null);
  chk(!!cell, "the calendar has a square for today, by the local date", today);
  if (cell) {
    await cell.click();
    await p.waitForSelector("#contrib-detail:not([hidden]) .day-run", { timeout: 8000 }).catch(() => {});
    const day = await p.evaluate(() => ({
      runs: document.querySelectorAll("#contrib-detail .day-run").length,
      sum: (document.getElementById("contrib-detail-sum") || {}).textContent || "",
      strip: !!document.querySelector("#contrib-day-svg rect, #contrib-day-svg path"),
      close: !!document.getElementById("contrib-detail-close"),
    }));
    chk(day.runs >= 1 && /^\d+ runs?, /.test(day.sum) && day.close, "today's square opens the day: its runs, a line that sums it up, and Close", JSON.stringify(day));
    /* The owner, December 20, 2026: the name of a run was squeezed to a
       few letters a line. Each row is two lines: the name across the first,
       its time and speed on the second, at a computer's width and a
       phone's. */
    for (const w of [1366, 390]) {
      await p.setViewportSize({ width: w, height: 1200 });
      await p.waitForTimeout(150);
      if (process.env.SHOT_DIR) await p.locator("#contrib-detail").screenshot({ path: `${process.env.SHOT_DIR}/activity-${w}.png` });
      const row = await p.evaluate(() => {
        const li = document.querySelector("#contrib-detail .day-run"), k = li.querySelector(".day-run__kind"), t = li.querySelector(".day-run__time"), v = li.querySelector(".day-run__wpm");
        const kr = k.getBoundingClientRect(), tr = t.getBoundingClientRect(), vr = v.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(k).lineHeight) || 20;
        return { kindLines: Math.round(kr.height / lh), kindW: Math.round(kr.width), timeUnder: tr.top >= kr.bottom - 2, speedUnder: vr.top >= kr.bottom - 2, speedRight: vr.left >= tr.right - 1, text: k.textContent };
      });
      chk(row.kindLines === 1 && row.kindW >= 200 && row.timeUnder && row.speedUnder && row.speedRight, `at ${w} px a run's row reads on two lines: its name across the first, its time and then its speed on the second`, JSON.stringify(row));
    }
    await p.setViewportSize({ width: 1366, height: 1200 });
    await p.click("#contrib-detail .day-run__summary");
    const opened = await p.waitForSelector("#contrib-detail .day-run [data-day-run-detail] path.run-chart__wpm", { timeout: 15000 }).then(() => true).catch(() => false);
    const card = await p.evaluate(() => {
      const li = document.querySelector("#contrib-detail .day-run");
      return {
        facts: [...li.querySelectorAll(".day-run__fact dt")].map((e) => e.textContent),
        words: li.querySelectorAll(".run-words__word").length,
        share: !!li.querySelector("button[data-share]"),
      };
    });
    chk(opened && card.words === 10, "a run opens into its card: the chart of each second and the speed of each word (the run's ten words)", JSON.stringify(card));
    chk(["speed", "accuracy", "characters"].every((f) => card.facts.includes(f)), "with every number the run kept", JSON.stringify(card.facts));
    chk(card.share, "and Share, as the recent runs have");
  }
  /* East of UTC, where the calendar used to be a day off. Asia/Tokyo is
     UTC+9: a run typed at 08:00 there is still the day before in UTC. */
  const tz = await b.newContext({ timezoneId: "Asia/Tokyo", viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await tz.clock.setSystemTime(CLOCK);
  const tp = await tz.newPage();
  await tp.goto(B + "/stats/#contribution", { waitUntil: "domcontentloaded" });
  const seeded = await tp.evaluate(async () => {
    const now = new Date(); now.setHours(8, 0, 0, 0);
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => {
      x.sessions = [{ id: "s_tz1", at: now.toISOString(), mode: "words", wpm: 61, raw: 63, acc: 97, cons: 80, chars: 120, ms: 20000, lang: "en-1k" }];
      x.lifetime = x.lifetime || {}; x.lifetime.sessions = 1;
      x.daily = { [iso]: { sessions: 1, timeMs: 20000, chars: 120 } };
      return x;
    });
    return iso;
  });
  await tp.reload({ waitUntil: "networkidle" });
  const tcell = await tp.waitForSelector(`#contrib-month [data-day="${seeded}"]`, { timeout: 15000 }).catch(() => null);
  const filled = tcell ? await tcell.evaluate((el) => el.getAttribute("fill") !== "var(--bg-2)") : false;
  chk(!!tcell && filled, "in Tokyo, today's square is today and is filled", seeded);
  if (tcell) {
    await tcell.click();
    await tp.waitForSelector("#contrib-detail .day-run", { timeout: 8000 }).catch(() => {});
    chk(await tp.evaluate(() => document.querySelectorAll("#contrib-detail .day-run").length === 1), "and its day lists the run typed at 8 in the morning there");
  }
  await tz.close();
}

/* A poem or a parable is shared by its public id, so the link carries
   the keystrokes and not the text, and /r/ has to rebuild the very
   string the engine typed. It used to rebuild something else (the
   poem's raw lines joined by newlines, blank stanza lines kept; the
   parable without its moral), and a perfect run read as a hundred
   errors. Each is typed perfectly here, shared, and read back. */
console.log("\n## /r/ reads a shared poem and parable against the text the engine typed");
for (const kind of ["poem", "parable"]) {
  await p.goto(B + "/stats/#history", { waitUntil: "domcontentloaded" });
  const link = await p.evaluate(async (kind) => {
    const { poemToLines, parableParts, asTypedString } = await import("/assets/js/engine/piece-target.js");
    const { build } = await import("/assets/js/share/result-link.js");
    const all = await (await fetch(kind === "poem" ? "/data/poetry.json" : "/data/parables.json")).json();
    const item = kind === "poem"
      ? all.find((x) => /\n\s*\n/.test(x.text || "") && (x.text || "").length < 900) || all[0]
      : all.find((x) => x.moral && (x.text || "").length < 700) || all[0];
    const target = asTypedString(kind === "poem" ? poemToLines(item.text) : parableParts(item.text, item.moral));
    const keylog = Array.from(target).map((ch, i) => [ch, i ? 150 : 0]);
    const ms = (keylog.length - 1) * 150;
    const wpm = (target.length / 5) / (ms / 60000);
    const res = await build({
      result: { wpm, raw: wpm, accuracy: 100, consistency: 90, ms, chars: keylog.length, errors: 0, keylog, target, mode: kind },
      state: { mode: kind, _customMeta: { kind, sourceId: item.id } },
      prefs: {},
    });
    return { url: res.fullUrl, src: res.src, len: Array.from(target).length, words: target.split(" ").filter(Boolean).length, wpm };
  }, kind);
  chk(/^p[oa]:/.test(link.src || ""), `the ${kind} is shared by its public id, without its text`, link.src);
  const u = new URL(link.url);
  await p.goto(B + u.pathname + u.search + u.hash, { waitUntil: "networkidle" });
  await p.waitForSelector("#tt-run-detail [data-chars]", { timeout: 20000 }).catch(() => {});
  const got = await p.evaluate(() => {
    const host = document.getElementById("tt-run-detail");
    const label = host.querySelector(".run-detail__summary, [id$='-sum']");
    return {
      vals: [...host.querySelectorAll("[data-chars]:not([data-chars=\"fixed\"])")].map((e) => Number(e.textContent)),
      words: host.querySelectorAll(".run-words__word").length,
      partial: host.querySelectorAll(".run-words__word--partial").length,
      sum: label ? label.textContent : "",
    };
  });
  chk(got.vals.join() === `${link.len},0,0,0`, `a perfect ${kind} reads as ${link.len} correct and nothing else`, JSON.stringify(got.vals));
  chk(got.words === link.words && got.partial === 0, `every word of the ${kind} is in the strip, the last one finished`, `${got.words} of ${link.words}, ${got.partial} partial`);
  const fin = Number((got.sum.match(/finished at ([\d.]+) wpm/) || [])[1]);
  chk(Math.abs(fin - Math.round(link.wpm)) <= 1, `the chart finishes at the card's ${Math.round(link.wpm)} wpm`, got.sum);
}

/* A browser with no room left: the profiles write is refused. The run
   used to be celebrated and lost; now the card says it was not saved. */
console.log("\n## A run the browser has no room for is reported on the card, not celebrated");
{
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.evaluate(() => { localStorage.clear(); });
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForSelector(".tt-char", { timeout: 8000 });
  await p.evaluate(() => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "tt:profiles" && window.__refuseProfiles) { const e = new Error("full"); e.name = "QuotaExceededError"; throw e; }
      return real.call(this, k, v);
    };
    window.__refuseProfiles = true;
  });
  await p.click(".tt-stage").catch(() => {});
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  for (const ch of text) await p.keyboard.type(ch, { delay: 60 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
  const card = await p.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    const note = document.getElementById("tt-not-saved");
    return {
      note: note ? note.textContent : "",
      best: !!document.querySelector("#tt-results .results__pr"),
      stored: (prof.getActive().sessions || []).length,
    };
  });
  chk(/no room left/i.test(card.note), "the card says the run was not saved", card.note.slice(0, 80));
  chk(!card.best && card.stored === 0, "and claims no best for a run that is not stored", JSON.stringify(card));
  await p.evaluate(() => { window.__refuseProfiles = false; });
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
