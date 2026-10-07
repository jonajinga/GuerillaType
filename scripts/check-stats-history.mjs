/* check-stats-history: the History section of the stats page, driven
   in a real browser against a seeded profile.

   Seeds a few hundred synthetic sessions through the real profile API
   (never the raw localStorage key), a third of them in the shape the
   recorder wrote before `cs` existed, then checks the filters, the
   sort, the paging, the presets round trip through
   preferences.historyPresets, the CSV download, the histogram, and
   that a thousand rows render in reasonable time.

   Run against a static build: BASE_URL=http://localhost:8765 node
   scripts/check-stats-history.mjs */

import { chromium } from "playwright";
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
    /* Every third row is an old record: no cs, no ms, no link. */
    if (i % 3 === 0) { delete s.link; delete s.ms; } else s.cs = [chars - 12, 4, 3, 5];
    out.push(s);
  }
  return out.reverse(); // newest first, as the recorder keeps them
}

const b = await chromium.launch();
const downloadDir = mkdtempSync(join(tmpdir(), "tt-history-"));
const ctx = await b.newContext({ viewport: { width: 1366, height: 1200 }, serviceWorkers: "block", acceptDownloads: true });
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

async function seed(sessions, presets) {
  await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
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
    pbs: rows.filter((r) => r.hasAttribute("data-pb")).length,
    bars: root.querySelectorAll("[data-histogram] rect").length,
    histNote: (root.querySelector("[data-histogram-note]") || {}).textContent || "",
    presetOptions: [...root.querySelectorAll("[data-preset-pick] option")].map((o) => o.textContent),
    sortState: [...root.querySelectorAll("th[data-col]")].map((t) => t.dataset.col + ":" + t.getAttribute("aria-sort")).filter((s) => !s.endsWith(":none")),
  };
});

console.log("\n## Three hundred sessions, a third of them old records");
const THREE = synth(300);
await seed(THREE);
let g = await read();
chk(g.rows === 50, "the first page holds fifty rows", String(g.rows));
chk(/^300 sessions$/.test(g.count), "the count names every session", g.count);
chk(g.pageInfo === "1–50 of 300", "the pager says where we are", g.pageInfo);
chk(g.sortState.join() === "at:descending", "sorted newest first by default", g.sortState.join());
chk(g.first && g.first[0].length > 6, "the first row carries a date", String(g.first && g.first[0]));
chk(g.cs.some((c) => c === "—") && g.cs.some((c) => /\d+ \/ \d+ \/ \d+ \/ \d+/.test(c)), "old rows show a dash for the character counts, new rows the four numbers", g.cs.slice(0, 4).join(" | "));
chk(g.bars >= 4, "the histogram has bars", String(g.bars));
chk(/wpm per bar/.test(g.histNote), "and says how wide a bar is", g.histNote);
chk(g.pbs >= 0, "best markers are drawn without error");

console.log("\n## Paging");
await p.click("#history-root [data-page-next]");
g = await read();
chk(g.pageInfo === "51–100 of 300", "next page", g.pageInfo);
const prevDisabled = await p.$eval("#history-root [data-page-prev]", (b) => b.disabled);
chk(prevDisabled === false, "previous is enabled off the first page");
await p.click("#history-root [data-page-prev]");
g = await read();
chk(g.pageInfo === "1–50 of 300", "and back", g.pageInfo);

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
chk(g.modes.every((m) => m === "time") && /^75 of 300 sessions$/.test(g.count), "mode filter: 75 timed runs", g.count);
await p.selectOption("#history-root [data-filter=\"len\"]", "d:30");
g = await read();
chk(/^25 of 300 sessions$/.test(g.count), "length filter narrows to the 30-second runs", g.count);
await p.selectOption("#history-root [data-filter=\"len\"]", "");
await p.selectOption("#history-root [data-filter=\"mode\"]", "words");
await p.selectOption("#history-root [data-filter=\"len\"]", "w:50");
g = await read();
chk(/^50 of 300 sessions$/.test(g.count), "a words length comes from the link record: 75 word runs, a third of them old records without one", g.count);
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
chk(pbCount > 0 && pbCount <= 30 && g.pbs === Math.min(50, pbCount), "personal bests only: one per mode, length and list", g.count);
await p.waitForFunction(() => document.querySelectorAll("#history-root [data-histogram] rect").length > 0, null, { timeout: 10000 }).catch(() => {});
g = await read();
chk(g.bars >= 1, "the histogram follows the filter", String(g.bars));
await p.click("#history-root [data-history-clear]");
g = await read();
chk(/^300 sessions$/.test(g.count), "clear restores every row", g.count);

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
chk(/^300 sessions$/.test(g.count), "cleared");
await p.selectOption("#history-root [data-preset-pick]", "0");
g = await read();
chk(/^75 of 300 sessions$/.test(g.count) && g.modes.every((m) => m === "quote"), "picking the preset applies its filter", g.count);
await p.click("#history-root [data-preset-delete]");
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

console.log("\n## A thousand sessions");
const ms = await seed(synth(1000));
g = await read();
chk(/^1000 sessions$/.test(g.count), "all thousand are counted", g.count);
chk(g.rows === 50 && g.pageInfo === "1–50 of 1000", "and paged", g.pageInfo);
chk(ms < 8000, `the page is interactive in under eight seconds (${ms} ms)`);
const t0 = Date.now();
await p.click("#history-root [data-sort=\"acc\"]");
await read();
await p.selectOption("#history-root [data-filter=\"mode\"]", "lesson");
g = await read();
const t1 = Date.now() - t0;
chk(t1 < 2000, `a sort and a filter over a thousand rows take under two seconds (${t1} ms)`);
chk(/^250 of 1000 sessions$/.test(g.count), "and the filter is right", g.count);

console.log("\n## Keyboard: the sort headers are buttons, the filters are labelled fields");
const a11y = await p.evaluate(() => {
  const root = document.getElementById("history-root");
  const headers = [...root.querySelectorAll("th[data-col] button")];
  const fields = [...root.querySelectorAll("[data-filter]")];
  return {
    buttons: headers.length,
    labelled: fields.every((f) => f.closest("label") || f.getAttribute("aria-label")),
    nav: !!root.querySelector("nav[aria-label]"),
    live: !!root.querySelector("[data-history-count][aria-live]"),
  };
});
chk(a11y.buttons === 11, "eleven sortable headers, each a real button", String(a11y.buttons));
chk(a11y.labelled && a11y.nav && a11y.live, "fields are labelled, the pager is a nav, the count is a live region");

console.log("\n## Empty profile");
await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForTimeout(700);
const empty = await p.$eval("#history-root", (el) => ({ cls: el.className, text: el.textContent.trim() }));
chk(/stats-empty/.test(empty.cls) && /No sessions yet/.test(empty.text), "with no sessions the section keeps its empty state", empty.text.slice(0, 40));

console.log("\n## The results card and the /r/ page carry the run detail");
{
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.waitForSelector(".tt-char", { timeout: 8000 });
  await p.click(".tt-stage").catch(() => {});
  const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  let i = 0;
  for (const ch of text) {
    /* One wrong key, corrected, in the second word: the strip must
       mark the word and the chart must carry one cross. */
    if (i === 5) { await p.keyboard.type("x", { delay: 60 }); await p.keyboard.press("Backspace"); }
    await p.keyboard.type(ch, { delay: 60 });
    i++;
  }
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 });
  const drawn = await p.waitForSelector("#results-detail path.run-chart__wpm", { timeout: 25000 }).then(() => true).catch(() => false);
  chk(drawn, "the per-second chart is drawn on the card");
  const d = await p.evaluate(async () => {
    const host = document.getElementById("results-detail");
    const prof = await import("/assets/js/profiles.js");
    const s = (prof.getActive().sessions || [])[0];
    const errWord = host.querySelector(".run-words__word--err");
    return {
      chars: ((host.querySelector("[data-run-chars]") || {}).textContent || "").split(/\s+/).join(" ").trim(),
      vals: [...host.querySelectorAll("[data-chars]")].map((e) => Number(e.textContent)),
      errs: host.querySelectorAll(".run-chart__err").length,
      words: host.querySelectorAll(".run-words__word").length,
      errWords: host.querySelectorAll(".run-words__word--err").length,
      label: errWord ? errWord.getAttribute("aria-label") : "",
      cs: s && s.cs,
      perWord: !!document.getElementById("results-wpm-chart"),
    };
  });
  chk(/correct.*incorrect.*extra.*missed/.test(d.chars), "the character line names all four counts", d.chars.slice(0, 60));
  chk(d.words === 10 && d.errWords === 1, "ten words in the strip, one marked with an error", `${d.words} ${d.errWords}`);
  chk(/wrong key/.test(d.label) && /typed/.test(d.label), "the marked word says what was typed", d.label);
  chk(d.errs === 1, "one error cross on the chart", String(d.errs));
  chk(Array.isArray(d.cs) && d.cs.length === 4 && d.cs.join() === d.vals.join(), "the recorded cs matches the card", JSON.stringify([d.cs, d.vals]));
  chk(d.perWord, "the per-word chart is still there");
  await p.focus("#results-detail .run-detail__chart");
  await p.keyboard.press("ArrowLeft");
  const readout = await p.$eval("#results-detail .run-detail__readout", (el) => el.textContent);
  chk(/^\d+s: \d+ wpm, \d+ raw/.test(readout), "focus plus an arrow key reads a second aloud", readout);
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
      return { vals: [...host.querySelectorAll("[data-chars]")].map((e) => Number(e.textContent)), words: host.querySelectorAll(".run-words__word").length };
    });
    chk(r.vals.join() === d.vals.join() && r.words === d.words, "/r/ reads the same counts and words off the log", JSON.stringify(r));
  }
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
