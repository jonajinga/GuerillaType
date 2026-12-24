/* History: every stored session in one table, with filters, saved
   filter presets, a CSV export and a histogram of the rows that are
   showing. Mounted by pages/stats-boot.js on the stats page.

   The table pages rather than scrolls through the whole list. A
   thousand rows of eleven cells is eleven thousand table cells, which
   a phone paints slowly and nobody reads top to bottom; fifty at a
   time, over an array that is filtered and sorted once per change, is
   instant at the cap and would be at ten times it. Filtering,
   sorting and the CSV all work on the same `rows` array, so what is
   exported is exactly what is on screen, every page of it.

   What is NOT here, on purpose: failed runs. A run that fell under a
   minimum or broke a difficulty rule is shown once on its card and
   then dropped (engine/session-recorder.js refuses to record one), so
   there is nothing to list, and the section says so rather than
   offering a filter that could never match.

   Presets live in preferences.historyPresets, inside the profile, as
   one plain JSON value: a list of at most eight { name, f } objects.
   One preference, because the whole list is one choice (the set you
   keep), and sync merges preferences last-writer-wins per field. */

import { mixName } from "../word-mixes.js";
import { htmlEscape } from "../util/dom.js";
import { localDayIso, fmtDuration } from "../util/format.js";
import { loadD3 } from "./d3-loader.js";
import { TAG_IDS, tagLabel, cleanTags, isOwnTag } from "../engine/social.js";
import { noteOf } from "../engine/run-note.js";
import { modeName } from "./mode-names.js";
import { setupNote, testKey, setupOfRun } from "../engine/test-rules.js";
import { speedUnit, speedUnitOf, speedValue, toUnit, runWpm, runRaw, ruleText, tickText } from "../util/speed-unit.js";
import { wholeAccuracy, hasConsistency, consistencyHtml } from "../util/number-look.js";
import { FLAG_WPM } from "../engine/limits.js";

/* A timed run's length: "45s" as always, and from an hour up, since a
   timed test has no upper limit (release 516), "1h30m" as the custom
   field reads it, rather than "5400s". */
function lengthLabel(sec) {
  const n = Number(sec) || 0;
  if (n < 3600) return `${n}s`;
  const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), x = n % 60;
  return `${h}h${m ? `${m}m` : ""}${x ? `${x}s` : ""}`;
}

export const PAGE_SIZE = 50;
export const PRESETS_MAX = 8;

/* `tag` (M9): one of the fixed result tags (engine/social.js), put on a
   run from its results card. A saved preset made before tags existed
   has no `tag` and reads as "any". */
/* A run's word list by its id, as ever; a mix by its lists. */
const listWords = (id) => mixName(id, { whole: true }) || id;
const EMPTY_FILTER = { mode: "", lang: "", len: "", from: "", to: "", pb: false, tag: "", note: false };

const COLUMNS = [
  ["at", "When", "l"],
  ["mode", "Mode", "l"],
  ["lang", "List", "l"],
  ["len", "Length", "l"],
  ["wpm", "wpm", "r"],
  ["raw", "raw", "r"],
  ["acc", "accuracy", "r"],
  ["cons", "cons", "r"],
  ["chars", "chars", "r"],
  ["cs", "c / i / e / m", "r"],
  ["pb", "best", "l"],
  ["setup", "Setup", "l"],
  /* The time a run took (release 255): Recent runs showed it and sorted
     by it, and became part of this table (stats.njk). Last but Tags and
     Share, so the columns before it keep their places. */
  ["time", "Time", "r"],
];

/* A picture story's title, or a unit's, from the list the page carries
   (src/stats.njk, story-names); "" for one it does not know. */
let storyNames = null;
export function storyName(id) {
  if (!storyNames) { try { storyNames = JSON.parse(document.getElementById("story-names").textContent); } catch { storyNames = {}; } }
  return Object.hasOwn(storyNames, id) ? storyNames[id] : "";
}

/* How long a run was, as Recent runs showed it. `duration` is the timer
   setting, and the engine stores it for every mode (a words run typed
   in five seconds was listed as "30s"), so it is the length only of a
   timed test; any other run shows the time it took (`ms`), and a
   record without one shows nothing. */
export function runLength(s) {
  if (!s) return "";
  if (s.mode === "time" && Number(s.duration) > 0) return fmtDuration(Number(s.duration));
  const ms = Number(s.ms);
  return ms > 0 ? fmtDuration(ms / 1000) : "";
}
/* What the Time column sorts on: the time the run took. A timed record
   from before `ms` was kept falls back to its setting. */
export function runMs(s) {
  const ms = Number(s && s.ms);
  if (ms > 0) return ms;
  return s && s.mode === "time" && Number(s.duration) > 0 ? Number(s.duration) * 1000 : 0;
}

/* One row per stored session, with the derived fields the table sorts
   and filters on worked out once. `len` is the length setting of the
   run as a string a select can hold: "d:30" for a thirty-second test,
   "w:50" for fifty words, "" when the mode has no length of its own. */
export function buildRows(sessions) {
  const list = Array.isArray(sessions) ? sessions : [];
  const rows = list.filter((s) => s && s.at).map((s) => {
    const link = s.link || {};
    /* `len` on the session is "w:50" or "q:long" (session-recorder.js,
       lengthTag). Older runs have only the share link's word count, and
       a quote run from before it says nothing about its length. */
    const tag = typeof s.len === "string" ? s.len : "";
    const words = link.words != null ? Number(link.words) : /^w:\d+$/.test(tag) ? Number(tag.slice(2)) : null;
    /* "g:medium", a dialogue passage's length (release 82); "e:short", a
       dictionary entry's (release 90). */
    const len = s.mode === "time" && s.duration ? `d:${s.duration}` : words ? `w:${words}` : /^[qge]:[a-z]+$/.test(tag) ? tag : "";
    const cs = Array.isArray(s.cs) && s.cs.length === 4 ? s.cs.map((n) => Number(n) || 0) : null;
    return {
      id: s.id || "",
      at: s.at,
      day: localDayIso(new Date(s.at)),
      ts: Date.parse(s.at) || 0,
      mode: s.mode || "",
      lang: s.lang || "",
      layout: s.layout || "",
      len,
      lenLabel: len.startsWith("d:") ? lengthLabel(s.duration) : len.startsWith("w:") ? `${words} words` : len.startsWith("q:") ? `${len.slice(2).replace("-", " ")} quote` : len.startsWith("g:") ? `${len.slice(2)} dialogue` : len.startsWith("e:") ? `${len.slice(2)} definition` : "",
      wpm: Number(s.wpm) || 0,
      raw: Number(s.raw) || 0,
      /* The characters behind the speeds, on a run saved since release
         241 (util/speed-unit.js runWpm). */
      nc: Number.isFinite(Number(s.nc)) ? Number(s.nc) : null,
      rk: Number.isFinite(Number(s.rk)) ? Number(s.rk) : null,
      acc: Number(s.acc) || 0,
      /* null: fewer than two finished words (release 241). */
      cons: hasConsistency(s.cons) ? Number(s.cons) : null,
      chars: Number(s.chars) || 0,
      correctChars: Number(s.correctChars) || 0,
      errors: Number(s.errors) || 0,
      ms: Number(s.ms) || 0,
      /* The Time column: the time taken, and its words, null and empty
         when the record has neither (runMs, runLength). */
      time: runMs(s) || null,
      timeLabel: runLength(s),
      cs,
      suspect: !!s.suspect,
      /* The picture story, or the unit of a subject, by its id. */
      story: typeof s.st === "string" ? s.st : "",
      tags: cleanTags(s.tags),
      noted: !!noteOf(s),
      /* A long run (pages/endurance-run.js): its row opens the run in
         full (/long-run/; release 33, E1 and E6). */
      long: Array.isArray(s.sp) && s.sp.length > 0,
      /* The rest of the setup (engine/test-rules.js): the extras and the
         rule level, in words, and why the run set no best. A run from
         before they were kept has no `rule`, and its setup reads
         "not kept". */
      setup: setupNote(s),
      rule: typeof s.rule === "string" ? s.rule : "",
      extras: typeof s.rule === "string" && (s.mode === "time" || s.mode === "words") ? String(s.extras || "") : null,
      noBest: typeof s.noBest === "string" ? s.noBest : "",
      /* The personal-best key this run could hold (engine/test-rules.js):
         a test that counted, with its setup kept. Null for practice, for
         a run that set no best, and for a run from before setups were
         kept, whose best schema 7 removed. */
      bestKey: typeof s.rule === "string" && !s.noBest && !s.suspect ? testKey(setupOfRun(s)) : null,
      pb: false,
    };
  });
  markBests(rows);
  return rows;
}

/* A best is the fastest counted test of its setup among the runs kept
   here, on the same key as the Personal bests panel (engine/
   test-rules.js, testKey): length, word list, extras, rules and
   keyboard layout. A quote's list is not part of it, since its text
   does not come from the list. Practice, a run that set no best (ended
   early, paused, repeated and the rest), a flagged run and a run from
   before setups were kept never hold one. A tie goes to the earlier
   run, as it does everywhere else a best is decided (session-
   recorder.js replaces a best only on a faster run, and sync/merge.js
   says the same): the rows arrive newest first, so the order alone
   would have given it to the later one.

   "Among the runs kept here" is the honest limit. A profile keeps its
   last thousand runs and its bests separately (profile.testBests), so
   a record set further back than that is in the panel and not in this
   table, and the fastest kept run of that setup is marked instead. The
   badge and the filter say so. */
function markBests(rows) {
  const best = new Map();
  for (const r of rows) {
    const key = r.bestKey;
    if (!key) continue;
    const cur = best.get(key);
    if (!cur || r.wpm > cur.wpm || (r.wpm === cur.wpm && r.ts < cur.ts)) best.set(key, r);
  }
  for (const r of best.values()) r.pb = true;
}

/* Stats compares runs by tag (the owner, December 13, 2026): for each
   tag the runs carry, how many, their average and best speed, and their
   average accuracy, beside the runs with no tag. Flagged runs count
   toward nothing and are left out. */
export function byTag(rows, unit = "wpm") {
  const groups = new Map();
  const add = (key, r) => {
    const g = groups.get(key) || { tag: key, runs: 0, sum: 0, best: 0, acc: 0 };
    const v = Number(runWpm(r, unit)) || 0;
    g.runs += 1; g.sum += v; g.best = Math.max(g.best, v); g.acc += Number(r.acc) || 0;
    groups.set(key, g);
  };
  for (const r of rows) {
    if (r.suspect) continue;
    const tags = r.tags || [];
    if (!tags.length) add("", r);
    for (const t of tags) add(t, r);
  }
  const order = [...TAG_IDS.filter((id) => groups.has(id)), ...[...groups.keys()].filter(isOwnTag).sort((a, b) => a.localeCompare(b))];
  if (!order.length) return [];
  if (groups.has("")) order.push("");
  return order.map((k) => {
    const g = groups.get(k);
    return { tag: k, label: k ? tagLabel(k) : "No tag", runs: g.runs, avg: g.sum / g.runs, best: g.best, acc: g.acc / g.runs };
  });
}
function paintByTag(box, body, rows, unit) {
  if (!box || !body) return;
  const list = byTag(rows, unit);
  box.hidden = !list.length;
  body.innerHTML = list.map((g) => `<tr data-bytag="${htmlEscape(g.tag)}"><td class="l history__bytag-name">${htmlEscape(g.label)}</td><td class="r">${g.runs}</td><td class="r">${speedValue(g.avg, unit)}</td><td class="r">${speedValue(g.best, unit)}</td><td class="r">${wholeAccuracy(g.acc)}%</td></tr>`).join("");
}

export function applyFilter(rows, f) {
  const q = { ...EMPTY_FILTER, ...(f || {}) };
  return rows.filter((r) => {
    if (q.mode && r.mode !== q.mode) return false;
    if (q.lang && r.lang !== q.lang) return false;
    if (q.len && r.len !== q.len) return false;
    if (q.from && r.day < q.from) return false;
    if (q.to && r.day > q.to) return false;
    if (q.pb && !r.pb) return false;
    if (q.tag && !(r.tags || []).includes(q.tag)) return false;
    if (q.note && !r.noted) return false;
    return true;
  });
}

/* Sorting. Two columns need more than a plain comparison:

     Length holds keys like "d:120" and "w:25". Compared as text, 120
     seconds came before 15 and 100 words before 25, and the dropdown
     above the table (which uses lenOrder) disagreed with the column.
     It sorts as the dropdown does: seconds before words, by number.
     c / i / e / m sums the three kinds of mistake. A run recorded
     before the counts were kept has none, and sorting those as -1 put
     every old run first, ahead of the cleanest real ones.

   A row with no value for the column (no length, no counts) goes last
   whichever way the column is sorted, because "nothing" is not
   smaller or larger than a number; it is just not a candidate. */
export function sortRows(rows, key, dir) {
  const sign = dir === "asc" ? 1 : -1;
  const k = key === "at" ? "ts" : key === "cs" ? "csSum" : key;
  const val = (r) => {
    if (k === "csSum") return r.cs ? r.cs[1] + r.cs[2] + r.cs[3] : null;
    if (k === "pb") return r.pb ? 1 : 0;
    if (k === "len") return r.len || null;
    if (k === "setup") return r.setup || null;
    return r[k];
  };
  return rows.slice().sort((a, b) => {
    const x = val(a), y = val(b);
    if (x === y) return (b.ts - a.ts);
    if (x === null || y === null) return x === null ? 1 : -1;
    if (k === "len") return sign * lenOrder(x, y) || (b.ts - a.ts);
    if (typeof x === "string" || typeof y === "string") return sign * String(x).localeCompare(String(y));
    return sign * (x - y);
  });
}

/* RFC 4180, by hand: a field with a comma, a quote or a line break is
   quoted, and a quote inside it is doubled.

   And one rule RFC 4180 does not have: a TEXT cell that starts with
   =, +, -, @, a tab or a carriage return gets a leading apostrophe,
   because Excel, LibreOffice and Sheets read such a cell as a formula
   and run it, quoted or not. The strings here are not all ours: a
   word list or mode arrives from a link's query (practice-boot allows
   a leading hyphen, so "-a1" became the formula =-A1), and a backup
   file imported in Settings can carry any string at all, including a
   =HYPERLINK that sends the row to somebody's server. Numbers are
   left alone, so a negative number stays a number. */
/* `unit` (util/speed-unit.js): the speed and raw columns are in it, and
   their headers say so: "wpm" and "raw" as they always were, or "cpm"
   and "raw_cpm", and so on. Converted from the run's wpm to a few more
   places than the page shows, since a sheet may add them up. */
const CSV_DECIMALS = { wpm: 1, cpm: 1, wps: 3, cps: 3, wph: 0 };
export function csvSpeed(wpm, unit) {
  const u = speedUnitOf(unit);
  const k = Math.pow(10, CSV_DECIMALS[u]);
  return Math.round(toUnit(wpm, u) * k) / k;
}
export function toCsv(rows, unit = "wpm") {
  const u = speedUnitOf(unit);
  const head = ["id", "at", "day", "mode", "list", "layout", "length", "elapsed_ms", u, u === "wpm" ? "raw" : `raw_${u}`, "accuracy", "consistency", "keystrokes", "correct_keystrokes", "errors", "correct", "incorrect", "extra", "missed", "personal_best", "flagged", "tags", "punctuation", "numbers", "rules", "no_best"];
  const cell = (v) => {
    if (v === null || v === undefined) return "";
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
  };
  const lines = [head.join(",")];
  for (const r of rows) {
    lines.push([
      r.id, r.at, r.day, r.mode, r.lang, r.layout, r.lenLabel, r.ms || "",
      u === "wpm" ? r.wpm : csvSpeed(runWpm(r, u), u), u === "wpm" ? r.raw : csvSpeed(runRaw(r, u), u),
      r.acc, r.cons == null ? "" : r.cons, r.chars, r.correctChars, r.errors,
      r.cs ? r.cs[0] : "", r.cs ? r.cs[1] : "", r.cs ? r.cs[2] : "", r.cs ? r.cs[3] : "",
      r.pb ? 1 : 0, r.suspect ? 1 : 0,
      // The tags by their words, separated by semicolons: a tag of your
      // own may hold spaces (engine/social.js).
      (r.tags || []).map(tagLabel).join("; "),
      // The setup, where the run kept it: 1 or 0 for a timed or word
      // run's extras, the rule level, and why it set no best.
      r.extras == null ? "" : r.extras.includes("p") ? 1 : 0,
      r.extras == null ? "" : r.extras.includes("n") ? 1 : 0,
      r.rule || "", r.noBest || "",
    ].map(cell).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

/* Buckets of a width that gives the histogram between six and
   fifteen bars: 5 wpm for a narrow spread, 10 for most people, 20 for
   a profile that ranges from 20 to 200, and wider still (50, 100, ...)
   when that would be more than fifteen.

   Flagged runs (over FLAG_WPM, engine/limits.js) are left out and counted in `flagged`,
   the same way they never hold a best. One of them, and a very short
   run can report thousands, stretched the axis to fifty bars with the
   real runs squeezed into two at the left. */
/* In the person's speed unit (util/speed-unit.js), with round widths
   of that unit: 5 wpm is 25 cpm, but a tenth of a word per second. */
const BAR_WIDTHS = {
  wpm: [5, 10, 20, 50, 100, 200, 500, 1000],
  cpm: [25, 50, 100, 250, 500, 1000, 2500, 5000],
  wps: [0.1, 0.2, 0.5, 1, 2, 5, 10, 20],
  cps: [0.5, 1, 2, 5, 10, 20, 50, 100],
  wph: [300, 600, 1200, 3000, 6000, 12000, 30000, 60000],
};
export function histogram(allRows, unit = "wpm") {
  const u = speedUnitOf(unit);
  const widths = BAR_WIDTHS[u];
  const k = toUnit(1, u);
  const val = (r) => toUnit(r.wpm, u);
  const fix = (v) => Math.round(v * 1000) / 1000;
  const rows = allRows.filter((r) => !r.suspect);
  const flagged = allRows.length - rows.length;
  if (!rows.length) return { width: widths[1], bins: [], flagged, unit: u };
  let lo = Infinity, hi = -Infinity;
  for (const r of rows) { const v = val(r); if (v < lo) lo = v; if (v > hi) hi = v; }
  const span = Math.max(k, hi - lo);
  let width = span <= 40 * k ? widths[0] : span <= 150 * k ? widths[1] : widths[2];
  const barsAt = (w) => Math.floor(hi / w) - Math.floor(lo / w) + 1;
  for (const w of widths) { if (w >= width && barsAt(w) <= 15) { width = w; break; } }
  let start = fix(Math.floor(lo / width) * width);
  let end = fix(Math.floor(hi / width) * width);
  /* A profile with one run, or a filter that leaves a tight cluster,
     would otherwise be one bar the full width of the chart. Six bars
     at least, the data in the middle, so a single run reads as a
     single run. */
  while (Math.round((end - start) / width) + 1 < 6) {
    if (start >= width) start = fix(start - width);
    if (Math.round((end - start) / width) + 1 < 6) end = fix(end + width);
  }
  const bins = [];
  const count = Math.round((end - start) / width) + 1;
  for (let i = 0; i < count; i++) bins.push({ from: fix(start + i * width), to: fix(start + (i + 1) * width), n: 0 });
  for (const r of rows) {
    const i = Math.max(0, Math.min(bins.length - 1, Math.floor(fix((val(r) - start) / width))));
    bins[i].n++;
  }
  return { width, bins, flagged, unit: u };
}

export function mountHistory(root, sessions, opts = {}) {
  if (!root) return null;
  const rows = buildRows(sessions);
  /* Speeds in the person's unit (util/speed-unit.js), rounded as the
     results card rounds them. */
  const unit = speedUnitOf(opts.unit || speedUnit());
  const state = {
    /* `opts.tag`: opened on the runs of one tag (Run log on a results card). */
    filter: { ...EMPTY_FILTER, tag: cleanTags([opts.tag])[0] || "" },
    sort: { key: "at", dir: "desc" },
    page: 0,
    presets: normalisePresets(opts.presets),
  };
  const distinct = (k) => [...new Set(rows.map((r) => r[k]).filter(Boolean))].sort();
  const modes = distinct("mode");
  const langs = distinct("lang");
  const lens = [...new Set(rows.map((r) => r.len).filter(Boolean))].sort(lenOrder);
  // The tags any kept run carries: the fixed list's order, then your own.
  const usedTags = new Set(rows.flatMap((r) => r.tags));
  const tags = [...TAG_IDS.filter((id) => usedTags.has(id)), ...[...usedTags].filter(isOwnTag).sort((a, b) => a.localeCompare(b))];

  root.innerHTML = `
    <form class="history__filters" data-history-filters aria-label="Filter history">
      <label class="history__field"><span>Mode</span><select name="mode" data-filter="mode"><option value="">all</option>${modes.map((m) => `<option value="${htmlEscape(m)}">${htmlEscape(modeName(m))}</option>`).join("")}</select></label>
      <label class="history__field"><span>List</span><select name="lang" data-filter="lang"><option value="">all</option>${langs.map((m) => `<option value="${htmlEscape(m)}">${htmlEscape(listWords(m))}</option>`).join("")}</select></label>
      <label class="history__field"><span>Length</span><select name="len" data-filter="len"><option value="">any</option>${lens.map((l) => `<option value="${htmlEscape(l)}">${htmlEscape(lenLabel(l))}</option>`).join("")}</select></label>
      <label class="history__field"><span>From</span><input type="date" name="from" data-filter="from"></label>
      <label class="history__field"><span>To</span><input type="date" name="to" data-filter="to"></label>
      <label class="history__field"><span>Tag</span><select name="tag" data-filter="tag"><option value="">any</option>${tags.map((t) => `<option value="${htmlEscape(t)}">${htmlEscape(tagLabel(t))}</option>`).join("")}</select></label>
      <label class="history__field history__field--check" data-tip="The fastest test of each setup among the runs kept here. A best set more than a thousand runs ago is in Personal bests above, not in this table."><input type="checkbox" name="pb" data-filter="pb"><span>Personal bests only</span></label>
      <label class="history__field history__field--check"><input type="checkbox" name="note" data-filter="note"><span>With a note</span></label>
      <button type="button" class="btn btn--small btn--ghost" data-history-clear>Clear</button>
    </form>
    <div class="history__presets" data-history-presets>
      <label class="history__field"><span>Preset</span><select data-preset-pick aria-label="Saved filter presets"><option value="">none</option></select></label>
      <label class="history__field"><span>Save as</span><input type="text" data-preset-name maxlength="40" placeholder="name this filter"></label>
      <button type="button" class="btn btn--small" data-preset-save>Save preset</button>
      <button type="button" class="btn btn--small btn--ghost" data-preset-delete disabled>Delete preset</button>
      <span class="muted" data-preset-note></span>
    </div>
    <div class="history__summary">
      <span data-history-count aria-live="polite"></span>
      <button type="button" class="btn btn--small" data-history-csv data-tip="Download the rows that match the current filter, every page of them, as a CSV file.">Export CSV</button>
    </div>
    <figure class="history__histogram">
      <figcaption class="chart__title"><span>${unit} distribution</span><span data-histogram-note></span></figcaption>
      <svg class="chart__svg" data-histogram role="img" aria-label="Histogram of ${unit} across the filtered runs"></svg>
      <ul class="visually-hidden" data-histogram-list></ul>
    </figure>
    <section class="history__bytag" data-history-bytag hidden aria-labelledby="history-bytag-title">
      <h3 class="chart__title" id="history-bytag-title">By tag</h3>
      <p class="muted history__bytag-note">The runs that match the filter above, grouped by their tags. A run with two tags counts under each. Flagged runs are left out.</p>
      <div class="history__table-wrap">
        <table class="sessions-table history__bytag-table">
          <thead><tr><th class="l" scope="col">Tag</th><th class="r" scope="col">Runs</th><th class="r" scope="col">Average ${htmlEscape(unit)}</th><th class="r" scope="col">Best ${htmlEscape(unit)}</th><th class="r" scope="col">Average accuracy</th></tr></thead>
          <tbody data-bytag-body></tbody>
        </table>
      </div>
    </section>
    <div class="history__table-wrap">
      <table class="sessions-table history__table" data-history-table>
        <thead><tr>${COLUMNS.map(([k, label, align]) => `<th class="${align}" aria-sort="${k === "at" ? "descending" : "none"}" data-col="${k}"><button type="button" class="history__sort" data-sort="${k}">${htmlEscape(k === "wpm" ? unit : label)}</button></th>`).join("")}<th class="l history__tags-col" scope="col">Tags</th><th class="l history__share-col" scope="col">Share</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <nav class="history__pager" aria-label="History pages">
      <button type="button" class="btn btn--small" data-page-prev>Previous</button>
      <span data-page-info role="status"></span>
      <button type="button" class="btn btn--small" data-page-next>Next</button>
    </nav>
  `;

  const $ = (sel) => root.querySelector(sel);
  const tbody = $("[data-history-table] tbody");
  let shown = [];

  const readFilter = () => {
    const f = { ...EMPTY_FILTER };
    for (const el of root.querySelectorAll("[data-filter]")) {
      const k = el.dataset.filter;
      f[k] = el.type === "checkbox" ? el.checked : el.value;
    }
    return f;
  };
  /* A saved preset can name a mode, list or length that no kept run has
     any more (its runs aged out of the thousand, or the preset synced
     in from a device that has them). Setting a select to a value it has
     no option for leaves it blank, which reads as "all" while the table
     is filtered to nothing, and the next change of any other filter
     then read the blank back and dropped the condition without a word.
     So such a value gets an option of its own, marked as having no
     sessions; it goes again when the select is set to something else. */
  const writeFilter = (f) => {
    for (const el of root.querySelectorAll("[data-filter]")) {
      const k = el.dataset.filter;
      if (el.type === "checkbox") { el.checked = !!f[k]; continue; }
      const v = f[k] || "";
      if (el.tagName === "SELECT") {
        for (const o of [...el.querySelectorAll("option[data-missing]")]) if (o.value !== v) o.remove();
        if (v && ![...el.options].some((o) => o.value === v)) {
          const o = document.createElement("option");
          o.value = v;
          o.dataset.missing = "";
          o.textContent = `${k === "len" ? lenLabel(v) : k === "mode" ? modeName(v) : v} (no runs)`;
          el.appendChild(o);
        }
      }
      el.value = v;
    }
  };

  function render() {
    shown = sortRows(applyFilter(rows, state.filter), state.sort.key, state.sort.dir);
    const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    if (state.page >= pages) state.page = pages - 1;
    if (state.page < 0) state.page = 0;
    const start = state.page * PAGE_SIZE;
    const page = shown.slice(start, start + PAGE_SIZE);
    tbody.innerHTML = page.length
      ? page.map(rowHtml).join("")
      : `<tr><td colspan="${COLUMNS.length + 2}" class="muted">No runs match this filter.</td></tr>`;
    $("[data-history-count]").textContent = shown.length === rows.length
      ? `${rows.length} ${rows.length === 1 ? "run" : "runs"}`
      : `${shown.length} of ${rows.length} runs`;
    $("[data-page-info]").textContent = shown.length
      ? `${start + 1} to ${Math.min(shown.length, start + PAGE_SIZE)} of ${shown.length}`
      : "0 of 0";
    $("[data-page-prev]").disabled = state.page <= 0;
    $("[data-page-next]").disabled = state.page >= pages - 1;
    for (const th of root.querySelectorAll("th[data-col]")) {
      th.setAttribute("aria-sort", th.dataset.col === state.sort.key ? (state.sort.dir === "asc" ? "ascending" : "descending") : "none");
    }
    drawHistogram($("[data-histogram]"), $("[data-histogram-note]"), shown, $("[data-histogram-list]"), unit);
    paintByTag($("[data-history-bytag]"), $("[data-bytag-body]"), applyFilter(rows, { ...state.filter, tag: "" }), unit);
    /* The page hangs a Share button in each row's last cell (pages/
       stats-boot.js), after every drawing: a sort, a filter or a page. */
    if (typeof opts.onRows === "function") {
      try { opts.onRows(tbody); } catch (err) { console.warn("[stats] history rows", err); }
    }
  }

  /* `data-history-id` names the run for the table's own use, and
     `data-session-id` is the hook the page hangs a run's Share button
     on (pages/stats-boot.js, wireRowShare), in the cell that says
     data-share-slot. Recent runs carried the Share buttons until it
     became part of this table (release 255). */
  function rowHtml(r) {
    const when = new Date(r.at);
    const csText = r.cs ? r.cs.join(" / ") : '<span class="muted">not kept</span>';
    return `<tr data-history-id="${htmlEscape(r.id)}" data-session-id="${htmlEscape(r.id)}"${r.pb ? " data-pb" : ""}>
      <td><time datetime="${htmlEscape(r.at)}">${htmlEscape(when.toLocaleDateString())} ${htmlEscape(when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</time></td>
      <td>${r.long && r.id ? `<a class="history__long" href="/long-run/?id=${encodeURIComponent(r.id)}">Endurance</a>` : r.story && storyName(r.story) ? `${htmlEscape(storyName(r.story))}<span class="history__of">${htmlEscape(modeName(r.mode))}</span>` : htmlEscape(modeName(r.mode))}</td>
      <td>${htmlEscape(listWords(r.lang))}</td>
      <td>${htmlEscape(r.lenLabel)}</td>
      <td class="r history__wpm">${speedValue(runWpm(r, unit), unit)}${r.suspect ? ` <span title="flagged: over ${ruleText(FLAG_WPM, unit)}">⚠</span>` : ""}</td>
      <td class="r">${speedValue(runRaw(r, unit), unit)}</td>
      <td class="r">${wholeAccuracy(r.acc)}%</td>
      <td class="r">${consistencyHtml(r.cons, false)}</td>
      <td class="r">${r.chars}</td>
      <td class="r history__cs" data-tip="correct / incorrect / extra / missed, as the text stood when the run ended. A run recorded before these were kept says not kept.">${csText}</td>
      <td>${r.pb ? '<span class="history__pb" data-tip="Your fastest test with this setup (length, word list, extras, rules and keyboard layout) among the runs kept here.">best</span>' : ""}</td>
      <td class="history__setup">${r.setup ? htmlEscape(r.setup) : '<span class="muted" data-tip="This run was recorded before its extras and rules were kept.">not kept</span>'}</td>
      <td class="r">${htmlEscape(r.timeLabel)}</td>
      <td class="history__tags">${(r.tags || []).map((t) => `<span class="history__tag">${htmlEscape(tagLabel(t))}</span>`).join(" ")}</td>
      <td class="history__share" data-share-slot>${r.noted ? `<a class="history__note" href="/stats/?run=${encodeURIComponent(r.id)}">Note</a>` : ""}</td>
    </tr>`;
  }

  // Filters
  root.addEventListener("change", (ev) => {
    if (!ev.target.matches("[data-filter]")) return;
    state.filter = readFilter();
    state.page = 0;
    render();
  });
  $("[data-history-clear]").addEventListener("click", () => {
    state.filter = { ...EMPTY_FILTER };
    writeFilter(state.filter);
    state.page = 0;
    $("[data-preset-pick]").value = "";
    $("[data-preset-delete]").disabled = true;
    render();
  });

  // Sorting
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sort]");
    if (!b) return;
    const key = b.dataset.sort;
    if (state.sort.key === key) state.sort.dir = state.sort.dir === "asc" ? "desc" : "asc";
    else state.sort = { key, dir: key === "at" || key === "wpm" || key === "raw" || key === "acc" || key === "cons" || key === "chars" || key === "pb" || key === "time" ? "desc" : "asc" };
    state.page = 0;
    render();
  });

  /* Paging. The button that was pressed is disabled by render() when
     it reaches the first or last page, and a disabled button drops the
     keyboard focus to the page body, so a keyboard or screen-reader
     user lost their place on the last press. Focus moves to the other
     button instead. The page range is a status region, so the new range
     is read out. */
  const prevBtn = $("[data-page-prev]"), nextBtn = $("[data-page-next]");
  const turn = (delta, pressed, other) => () => {
    state.page += delta;
    render();
    if (pressed.disabled && !other.disabled) other.focus();
  };
  prevBtn.addEventListener("click", turn(-1, prevBtn, nextBtn));
  nextBtn.addEventListener("click", turn(1, nextBtn, prevBtn));

  // CSV
  $("[data-history-csv]").addEventListener("click", () => {
    const csv = toCsv(shown, unit);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guerillatype-history-${localDayIso()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  if (state.filter.tag) writeFilter(state.filter);

  // Presets
  const pick = $("[data-preset-pick]");
  const note = $("[data-preset-note]");
  const delBtn = $("[data-preset-delete]");
  function paintPresets() {
    pick.innerHTML = `<option value="">none</option>` + state.presets.map((p, i) => `<option value="${i}">${htmlEscape(p.name)}</option>`).join("");
    note.textContent = state.presets.length ? `${state.presets.length} of ${PRESETS_MAX} saved` : "";
  }
  /* Saving and deleting send the CHANGE, not the list. The list in
     `state` was read when the page loaded; writing it back whole
     overwrote a preset saved since in another tab (or brought in by an
     import or a sync), and its fresh timestamp then won the sync merge
     too. `opts.onPresetChange(op)` applies { type: "save", name, f } or
     { type: "delete", name } to the list as it is stored now and
     returns the list it saved, which is what is painted. Without that
     callback (a page that keeps no presets) the change applies here
     only. */
  function apply(op) {
    if (typeof opts.onPresetChange === "function") {
      const saved = opts.onPresetChange(op);
      if (Array.isArray(saved)) { state.presets = normalisePresets(saved); return true; }
      if (saved === null) return false;
    }
    state.presets = applyPresetChange(state.presets, op);
    return true;
  }
  /* "none" is the empty value, and Number("") is 0: picking it used to
     apply the FIRST preset and arm Delete against it. */
  const picked = () => (pick.value === "" ? null : state.presets[Number(pick.value)] || null);
  pick.addEventListener("change", () => {
    const p = picked();
    delBtn.disabled = !p;
    if (!p) return;
    state.filter = { ...EMPTY_FILTER, ...p.f };
    writeFilter(state.filter);
    state.page = 0;
    render();
  });
  $("[data-preset-save]").addEventListener("click", () => {
    const input = $("[data-preset-name]");
    const name = String(input.value || "").trim().slice(0, 40);
    if (!name) { input.focus(); return; }
    const f = readFilter();
    if (!state.presets.some((p) => p.name === name) && state.presets.length >= PRESETS_MAX) { note.textContent = `Up to ${PRESETS_MAX} presets; delete one first.`; return; }
    if (!apply({ type: "save", name, f })) { note.textContent = "Not saved: this browser has no room left for it."; return; }
    input.value = "";
    paintPresets();
    const i = state.presets.findIndex((p) => p.name === name);
    pick.value = i >= 0 ? String(i) : "";
    delBtn.disabled = i < 0;
  });
  delBtn.addEventListener("click", async () => {
    const p = picked();
    if (!p) return;
    const { confirmModal } = await import("../util/modal.js");
    const ok = await confirmModal({
      title: `Delete the filter preset "${p.name}"?`,
      message: "The runs it shows stay in your stats.",
      confirmLabel: "Delete preset",
      danger: true,
      typed: "delete",
    });
    if (!ok || picked() !== p) return;
    if (!apply({ type: "delete", name: p.name })) { note.textContent = "Not deleted: this browser has no room left to save the change."; return; }
    paintPresets();
    pick.value = "";
    delBtn.disabled = true;
    pick.focus();
  });

  paintPresets();
  render();
  return { rows, render, state };
}

export function normalisePresets(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && typeof p.name === "string" && p.name.trim())
    .slice(0, PRESETS_MAX)
    .map((p) => ({ name: p.name.trim().slice(0, 40), f: { ...EMPTY_FILTER, ...(p.f && typeof p.f === "object" ? p.f : {}) } }));
}

/* One preset change applied to a list: save replaces a preset of the
   same name or adds one (never past PRESETS_MAX), delete removes by
   name. Pure, so the stats page can apply it to the list as stored at
   the moment of saving (stats-boot.js) and a node test can check it. */
export function applyPresetChange(list, op) {
  const cur = normalisePresets(list);
  if (!op || typeof op.name !== "string") return cur;
  const name = op.name.trim().slice(0, 40);
  if (op.type === "delete") return cur.filter((p) => p.name !== name);
  if (op.type !== "save" || !name) return cur;
  const f = { ...EMPTY_FILTER, ...(op.f && typeof op.f === "object" ? op.f : {}) };
  const i = cur.findIndex((p) => p.name === name);
  if (i >= 0) { cur[i] = { name, f }; return cur; }
  if (cur.length >= PRESETS_MAX) return cur;
  return [...cur, { name, f }];
}

function lenLabel(l) {
  if (l.startsWith("d:")) return `${l.slice(2)} seconds`;
  if (l.startsWith("w:")) return `${l.slice(2)} words`;
  if (l.startsWith("q:")) return `${l.slice(2).replace("-", " ")} quotes`;
  return l;
}
const QUOTE_ORDER = ["short", "medium", "long", "very-long"];
function lenOrder(a, b) {
  const kind = (s) => (s.startsWith("d:") ? 0 : s.startsWith("w:") ? 1 : 2);
  const size = (s) => (s.startsWith("q:") ? QUOTE_ORDER.indexOf(s.slice(2)) : Number(s.slice(2)));
  return kind(a) - kind(b) || size(a) - size(b);
}

/* The histogram. d3 when it is there, for the scales and the ticks;
   the same bars from a two-line scale when it is not. Drawn at the
   width the box has when it is drawn, so the labels are never
   stretched; a filter change redraws it anyway, and a resize is rare
   enough on this page to leave alone. */
async function drawHistogram(svg, noteEl, rows, listEl, unit = "wpm") {
  if (!svg) return;
  const { width, bins, flagged } = histogram(rows, unit);
  const v = (n) => tickText(n);
  if (noteEl) {
    const bits = bins.length ? [`${v(width)} ${unit} per bar`] : [];
    if (flagged) bits.push(`${flagged} flagged ${flagged === 1 ? "run" : "runs"} left out`);
    noteEl.textContent = bits.join(" · ");
  }
  /* The bars as words, for anybody who cannot see them: the figure's
     name says what it shows for the rows on screen, and a visually
     hidden list beside it gives every bar. A bar's <title> only ever
     reached somebody hovering with a mouse. */
  const counted = bins.reduce((n, b) => n + b.n, 0);
  svg.setAttribute("aria-label", bins.length
    ? `${unit} distribution of ${counted} ${counted === 1 ? "run" : "runs"}, ${v(width)} ${unit} per bar, listed below.`
    : `${unit} distribution: no runs to show.`);
  if (listEl) listEl.innerHTML = bins.filter((b) => b.n).map((b) => `<li>${v(b.from)} to ${v(b.to)} ${unit}: ${b.n}</li>`).join("");
  if (!bins.length) { svg.innerHTML = ""; return; }
  const d3 = await loadD3();
  const box = svg.getBoundingClientRect();
  const W = Math.max(300, Math.round(box.width) || 640), H = Math.max(120, Math.round(box.height) || 160);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const PL = 34, PR = 10, PT = 10, PB = 24;
  const maxN = Math.max(1, ...bins.map((b) => b.n));
  const y = d3 ? d3.scaleLinear().domain([0, maxN]).range([H - PB, PT]) : (v) => (H - PB) - (v / maxN) * (H - PB - PT);
  const ticks = d3 ? y.ticks(3).filter(Number.isInteger) : [0, Math.ceil(maxN / 2), maxN];
  const slot = (W - PL - PR) / bins.length;
  /* Label every bar that has room for a three-digit number (about 30
     px), else every second, third, ... so labels never touch. */
  const every = Math.max(1, Math.ceil(30 / Math.max(1, slot)));
  const parts = [];
  for (const t of ticks) {
    parts.push(`<line class="chart__axis" x1="${PL}" x2="${W - PR}" y1="${y(t)}" y2="${y(t)}" stroke-dasharray="2,4" stroke-opacity=".3"></line>`);
    parts.push(`<text class="chart__tick" x="${PL - 6}" y="${y(t) + 3}" text-anchor="end">${t}</text>`);
  }
  bins.forEach((b, i) => {
    const x0 = PL + i * slot + 2;
    const h = (H - PB) - y(b.n);
    parts.push(`<rect class="chart__bar" x="${x0}" y="${y(b.n)}" width="${Math.max(1, slot - 4)}" height="${h}"><title>${v(b.from)} to ${v(b.to)} ${unit}: ${b.n}</title></rect>`);
    if (i % every === 0) parts.push(`<text class="chart__tick" x="${x0 + (slot - 4) / 2}" y="${H - 8}" text-anchor="middle">${v(b.from)}</text>`);
  });
  parts.push(`<line class="chart__axis" x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}"></line>`);
  svg.innerHTML = parts.join("");
}
