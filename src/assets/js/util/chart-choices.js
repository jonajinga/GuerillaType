/* What a person chose on a chart, kept in the profile's preferences under
   `charts`, one small object for each chart (plans/results-sections.md,
   sections 3 and 9):

     charts = { run: { off: ["raw"], table: true, sort: { by: "speed", dir: "desc" } } }

   `off` is the lines turned off, `table` whether the table stands in the
   chart's place, `sort` how the table is sorted, and `view` what the foot of
   the chart measures: "words", or nothing for the seconds, and `compare` the
   run drawn beside this one: "best" or "last". "usual" among the lines turned
   off is the level line of the usual speed. A part at its default is
   left out, and `charts` itself when nothing is chosen. It syncs and goes
   into the settings file like any setting.

   "run" is the chart of one run (stats/run-detail.js), on the results card,
   in Stats, and on a shared run's page. The three switches under Settings,
   After a run, Results card write the same `off` (util/results-layout.js), so
   Settings and the chart cannot disagree.

   Until December 23, 2026 the lines were part of the card's custom layout
   (cardChart). A person whose card is Custom starts from those until they
   choose again; cardChart's own three values are never changed here, since an
   older copy of the site on another device still reads them. */

import { getActive, updateActive } from "../profiles.js";

export const RUN_LINES = ["speed", "raw", "errors"];
/* The table's columns, and the sort it has when none is kept. */
const RUN_COLUMNS = ["time", "word", ...RUN_LINES, "best", "last"], RUN_VIEWS = ["seconds", "words"], RUN_OTHERS = ["best", "last"];
/* Every line that can be turned off: the three of Settings, and the usual. */
const OFF = [...RUN_LINES, "usual"];
const FIRST = { by: "time", dir: "asc" };

const map = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const prefsNow = () => { try { return map(map(getActive()).preferences); } catch { return {}; } };
/* The lines the older custom layout turned off. */
const olderOff = (prefs) => { const c = map(prefs.cardChart); return RUN_LINES.filter((id) => c[id] === false); };

/* The run chart's choices, read tolerantly: an unknown line, column, or
   direction is dropped. */
export function runChoices(prefs = prefsNow()) {
  const p = map(prefs), run = map(map(p.charts).run), sort = map(run.sort);
  const off = Array.isArray(run.off) ? OFF.filter((id) => run.off.includes(id)) : p.resultsCard === "custom" ? olderOff(p) : [];
  const view = RUN_VIEWS.includes(run.view) ? run.view : RUN_VIEWS[0];
  return {
    off,
    view,
    compare: RUN_OTHERS.includes(run.compare) ? run.compare : "",
    table: run.table === true,
    sort: RUN_COLUMNS.includes(sort.by) ? { by: sort.by, dir: sort.dir === "desc" ? "desc" : "asc" } : { ...FIRST, by: view === "words" ? "word" : "time" },
  };
}

/* The chart of a test's runs, in Against your record: the two level lines that
   can be turned off, Speed or Accuracy, how many runs, and the table. Kept as
   `charts.record`. */
const RECORD = { off: ["usual", "best"], view: ["speed", "accuracy"], runs: ["30", "10", "all"], by: ["run", "speed", "accuracy"] };
const NEWEST = { by: "run", dir: "desc" };
export function recordChoices(prefs = prefsNow()) {
  const c = map(map(map(prefs).charts).record), sort = map(c.sort), one = (k) => (RECORD[k].includes(c[k]) ? c[k] : RECORD[k][0]);
  return { off: Array.isArray(c.off) ? RECORD.off.filter((id) => c.off.includes(id)) : [], view: one("view"), runs: one("runs"), table: c.table === true,
    sort: RECORD.by.includes(sort.by) ? { by: sort.by, dir: sort.dir === "asc" ? "asc" : "desc" } : { ...NEWEST } };
}
export const keepRecordChoices = (next) => !!updateActive((p) => {
  p.preferences = p.preferences || {};
  const charts = { ...map(p.preferences.charts) }, out = {}, off = RECORD.off.filter((id) => (next.off || []).includes(id));
  if (off.length) out.off = off;
  for (const k of ["view", "runs"]) if (RECORD[k].indexOf(next[k]) > 0) out[k] = next[k];
  if (next.table) out.table = true;
  if (next.sort && RECORD.by.includes(next.sort.by) && !(next.sort.by === NEWEST.by && next.sort.dir === NEWEST.dir)) out.sort = { by: next.sort.by, dir: next.sort.dir };
  if (Object.keys(out).length) charts.record = out; else delete charts.record;
  if (Object.keys(charts).length) p.preferences.charts = charts; else delete p.preferences.charts;
  return p;
});

/* Write some of the run chart's choices into a profile's preferences. */
export function putRunChoices(prefs, next) {
  const run = { ...map(map(prefs.charts).run) };
  if (next.off) {
    run.off = OFF.filter((id) => next.off.includes(id));
    /* "Every line on" is kept in words when the older layout says otherwise,
       or that layout would turn the line off again. */
    if (!run.off.length && !olderOff(prefs).length) delete run.off;
  }
  if (typeof next.table === "boolean") { if (next.table) run.table = true; else delete run.table; }
  if (next.view) { if (next.view === RUN_VIEWS[0]) delete run.view; else if (RUN_VIEWS.includes(next.view)) run.view = next.view; }
  if (typeof next.compare === "string") { if (RUN_OTHERS.includes(next.compare)) run.compare = next.compare; else delete run.compare; }
  if ("sort" in next) { if (!next.sort || ((next.sort.by === "time" || next.sort.by === "word") && next.sort.dir === FIRST.dir)) delete run.sort; else run.sort = { by: next.sort.by, dir: next.sort.dir }; }
  const charts = { ...map(prefs.charts) };
  if (Object.keys(run).length) charts.run = run; else delete charts.run;
  if (Object.keys(charts).length) prefs.charts = charts; else delete prefs.charts;
}
export const keepRunChoices = (next) => !!updateActive((p) => {
  p.preferences = p.preferences || {};
  putRunChoices(p.preferences, next);
  return p;
});
