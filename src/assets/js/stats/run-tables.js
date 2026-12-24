/* The tables on the results card beside its keyboard and its words
   (plans/results-sections.md, section 4). Each is the shared table
   (util/data-table.js) with the run's own figures; the card draws the
   controls, and asks for this file when their section opens.

     mountKeys(row, { boards, keys, choices, keep })
       row     #results-keys-row, whose controls are drawn
       boards  { missed, slow }: the keyboard as HTML for each, or null when
               only one of them has a key to mark
       keys    every key of the run, [{ name, n, missed, ms }]
     mountWords(row, { words, unit, choices, keep })
       words   as engine/metrics.js, analyseRun, has them

   `keep` is told each change, { view, table, sort }. */

import { toUnit, unitValueText } from "../util/speed-unit.js";

/* The table's own code, on the first press of Table. */
const withTable = (host, cfg) => import("../util/data-table.js").then((m) => m.dataTable(host, cfg)).catch((e) => console.warn("[results] table", e));
const count = (n) => Number(n).toLocaleString("en-US");

export function mountKeys(row, { boards, keys, choices, keep }) {
  const st = { ...choices }, table = row.querySelector("[data-keys-table]"), board = row.querySelector("[data-keys-board]"), btn = row.querySelector("[data-keys-as-table]"), opts = [...row.querySelectorAll("[data-keys-view]")];
  let made = false;
  const paint = () => {
    btn.setAttribute("aria-pressed", String(st.table));
    board.hidden = st.table;
    table.hidden = !st.table;
    for (const o of opts) { o.setAttribute("aria-pressed", String(o.dataset.keysView === st.view)); o.parentElement.hidden = st.table; }
    if (!st.table || made) return;
    made = true;
    withTable(table, {
      caption: "Every key in this run", rows: keys, sort: st.sort, onSort: (sort) => { st.sort = sort; keep({ ...st }); },
      columns: [
        { id: "key", name: "Key", text: (k) => k.name, value: (k) => k.name },
        { id: "n", name: "Presses", text: (k) => count(k.n), value: (k) => k.n },
        { id: "missed", name: "Missed", text: (k) => count(k.missed), value: (k) => k.missed },
        { id: "ms", name: "Average", text: (k) => (k.ms ? `${count(k.ms)} ms` : ""), value: (k) => k.ms || 0 },
      ],
    });
  };
  for (const o of opts) o.addEventListener("click", () => {
    if (st.view === o.dataset.keysView) return;
    st.view = o.dataset.keysView;
    board.innerHTML = boards[st.view];
    paint();
    keep({ ...st });
  });
  btn.addEventListener("click", () => { st.table = !st.table; paint(); keep({ ...st }); });
  if (st.table) paint();
}

/* A mistake put right, or left in. A word with none says nothing. */
const fixed = (w) => (!w.errors ? "" : w.typed === w.word ? "Yes" : "No");
export function mountWords(row, { words, unit, choices, keep }) {
  const st = { ...choices }, table = row.querySelector("[data-words-table]"), strip = row.querySelector("[data-words-strip]"), opts = [...row.querySelectorAll("[data-words-as]")];
  let made = false;
  const paint = () => {
    strip.hidden = st.table;
    table.hidden = !st.table;
    for (const o of opts) o.setAttribute("aria-pressed", String((o.dataset.wordsAs === "table") === st.table));
    if (!st.table || made) return;
    made = true;
    withTable(table, {
      caption: `Every word of this run, speed in ${unit}`, rows: words, sort: st.sort, onSort: (sort) => { st.sort = sort; keep({ ...st }); },
      columns: [
        { id: "word", name: "Word", text: (w) => w.word, value: (w) => w.word.toLocaleLowerCase() },
        /* A word with no speed of its own comes after every word that has one. */
        { id: "speed", name: "Speed", text: (w) => (w.burst ? unitValueText(toUnit(w.burst, unit), unit) : ""), value: (w) => w.burst || Infinity },
        { id: "errors", name: "Mistakes", text: (w) => count(w.errors || 0), value: (w) => w.errors || 0 },
        { id: "fixed", name: "Fixed", text: fixed, value: (w) => ["", "No", "Yes"].indexOf(fixed(w)) },
      ],
    });
  };
  for (const o of opts) o.addEventListener("click", () => {
    const want = o.dataset.wordsAs === "table";
    if (want === st.table) return;
    st.table = want;
    paint();
    keep({ ...st });
  });
  if (st.table) paint();
}
