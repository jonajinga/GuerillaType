/* Against your record, on the results card: a dot for each run of this test,
   this one filled, with the usual and the best as level lines
   (plans/results-sections.md, section 4). It hands the shared chart
   (viz/chart.js) the figures; it draws nothing itself, and nothing here is
   stored but what was chosen on it (util/chart-choices.js, "record").

     recordChart({ runs, usual, best, usualAcc, unit, decimals, choices, onChoice })
       runs     every kept run of the test, oldest first, this one last, each
                { at, wpm, acc }
       usual    the middle of the last ten before this one, in wpm
       best     the best speed of the test, in wpm
       usualAcc the same middle of their accuracy, a percent */

import { toUnit, unitValueText, tickText, speedValue } from "../util/speed-unit.js";
import { shownAccuracy } from "../util/number-look.js";

/* How many of the runs the chart shows, chosen in the Show list. */
export const RUNS_SHOWN = [["10", "Last 10"], ["30", "Last 30"], ["all", "All of them"]];

const date = (at, long) => new Date(at).toLocaleDateString("en-US", long ? { month: "long", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" });
export function recordChart({ runs, usual, best, usualAcc, unit, decimals, choices, onChoice }) {
  const speed = (v) => unitValueText(v, unit), share = (v) => `${shownAccuracy(v, decimals)}%`;
  const views = (shown) => {
    const list = shown === "all" ? runs : runs.slice(-Number(shown)), k = list.length;
    const mine = (i) => (i === k ? ", this run" : "");
    const base = {
      xs: list.map((_, i) => i + 1), xId: "run", xName: "Run", dots: true, now: k - 1,
      sayX: (x) => `${date(list[x - 1].at, true)}${mine(x)}`, nameX: (x) => `${date(list[x - 1].at, false)}${mine(x)}`, tickX: (x) => date(list[x - 1].at, false),
      /* A day's label once, on its first run in view. */
      ticks: (width, from, to) => {
        const each = Math.max(1, Math.ceil((to - from + 1) / Math.max(1, Math.floor(width / 56)))), out = [];
        for (let v = from; v <= to; v += each) if (!out.length || date(list[out.at(-1) - 1].at, false) !== date(list[v - 1].at, false)) out.push(v);
        return out;
      },
    };
    return [
      { ...base, id: "speed", label: "Speed", caption: `Your runs of this test, speed in ${unit}`, tickY: tickText, least: toUnit(10, unit),
        series: [
          { id: "speed", name: "Speed", short: unit, kind: "line", ys: list.map((r) => toUnit(r.wpm, unit)), read: (v) => `${speed(v)} ${unit}`, text: speed },
          ...(usual > 0 ? [{ id: "usual", name: "Usual", short: `usual ${speedValue(usual, unit)}`, kind: "level", value: toUnit(usual, unit) }] : []),
          ...(best > 0 ? [{ id: "best", name: "Best", short: `best ${speedValue(best, unit)}`, kind: "peak", value: toUnit(best, unit) }] : []),
        ] },
      /* Accuracy sits in a narrow band near the top, where a scale from zero
         would draw it flat. */
      { ...base, id: "accuracy", label: "Accuracy", caption: "Your runs of this test, accuracy", tickY: (v) => `${v}%`, top: 100, floor: (vs) => Math.max(0, Math.floor((Math.min(...vs, 99) - 1) / 5) * 5),
        series: [
          { id: "accuracy", name: "Accuracy", short: "accuracy", kind: "line", ys: list.map((r) => r.acc), read: share, text: share },
          ...(usualAcc > 0 ? [{ id: "usual", name: "Usual", short: `usual ${share(usualAcc)}`, kind: "level", value: usualAcc }] : []),
        ] },
    ];
  };
  const now = runs[runs.length - 1], said = [`This run ${speedValue(now.wpm, unit)} ${unit}`, usual > 0 ? `your usual ${speedValue(usual, unit)}` : "", best > 0 ? `your best ${speedValue(best, unit)}` : ""].filter(Boolean).join(", ");
  return {
    label: "Your runs of this test", summary: `${runs.length.toLocaleString("en-US")} runs of this test. ${said}.`, whole: "All shown", viewsName: "What the chart shows", sort: { by: "run", dir: "desc" },
    sets: { name: "Runs shown", options: RUNS_SHOWN.filter(([v]) => v === "all" || v === "10" || runs.length > 10), value: choices.runs, views }, choices, onChoice,
  };
}
