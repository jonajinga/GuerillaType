/* The lists on /idioms/, /parables/ and /poetry/ (partials/corpus/list.njk).

   The rows are in the page's HTML: one per piece, its title linked to its
   own page, one quiet line, a space kept for its marks, and Type.
   This adds a check to the rows this profile has typed and an open book
   to the ones it has read to the end (engine/reading.js), runs the search
   (which hides the rows that do not match, so focus stays where it was),
   picks one at random, and clears the marks. Saving and sharing are on
   the piece's own page, beside Type this. */

import { foldText } from "../util/fold.js";
import { toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { icon } from "../util/icons.js";
import { readIds, clearReadOfKind } from "../engine/reading.js";
import { dropStaleMarks } from "../engine/stale-marks.js";

const NOUN = { idiom: ["idiom", "idioms"], parable: ["parable", "parables"], poem: ["poem", "poems"] };

const root = document.querySelector("[data-corpus-kind]");
if (root) {
  const kind = root.dataset.corpusKind;
  const [one, many] = NOUN[kind] || ["piece", "pieces"];
  const search = document.getElementById("corpus-search");
  const randomBtn = document.getElementById("corpus-random");
  const countEl = document.getElementById("corpus-count");
  const clearBtn = document.getElementById("corpus-clear-marks");
  /* What the search reads: the title, the line under it, and the row's
     data-more (tags, a parable's moral, a poem's source). */
  const rows = [...root.querySelectorAll(".lib-item")].map((el) => ({
    el,
    id: el.dataset.id,
    changed: el.dataset.changed || "",
    marks: el.querySelector(".lib-item__marks"),
    type: el.querySelector(".lib-item__type"),
    hay: foldText(`${el.querySelector(".lib-item__main").textContent} ${el.dataset.more || ""}`.replace(/\s+/g, " ")),
  }));
  let q = "";

  const progress = () => ((getActive().corpusProgress || {})[kind]) || {};
  const TYPED = `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>`;
  const READ = `<span class="lib-item__mark lib-item__mark--read" role="img" aria-label="Read" data-tip="You read this to the end">${icon("book-open-check")}</span>`;
  let read = new Set();

  /* A typed mark made on a text that has changed since goes, quietly
     (engine/stale-marks.js). */
  const changedOf = new Map(rows.filter((r) => r.changed).map((r) => [r.id, r.changed]));

  /* The marks go in the space each row keeps for them, so nothing moves. */
  function mark() {
    if (changedOf.size) dropStaleMarks(kind, (id) => changedOf.get(id));
    const done = progress();
    read = readIds(getActive(), kind);
    for (const r of rows) {
      const on = !!done[r.id];
      r.el.classList.toggle("is-done", on);
      r.marks.innerHTML = (on ? TYPED : "") + (read.has(r.id) ? READ : "");
    }
    filter();
  }

  /* Hide the rows the search rules out, and say how many are left. */
  function filter() {
    const done = progress();
    let shown = 0, typed = 0, wasRead = 0;
    for (const r of rows) {
      const ok = !q || r.hay.includes(q);
      r.el.hidden = !ok;
      if (ok) { shown++; if (done[r.id]) typed++; if (read.has(r.id)) wasRead++; }
    }
    const said = search.value.trim();
    const n = `${shown} ${shown === 1 ? one : many}`;
    const tally = (typed ? ` · ${typed} typed` : "") + (wasRead ? ` · ${wasRead} read` : "");
    countEl.textContent = !q ? n + tally
      : shown ? `${n} ${shown === 1 ? "matches" : "match"} "${said}"` + tally
      : `No ${many} match "${said}". Try fewer letters, or clear the search.`;
    clearBtn.hidden = Object.keys(done).length === 0 && read.size === 0;
  }

  search.addEventListener("input", () => { q = foldText(search.value.trim()); filter(); });

  randomBtn.addEventListener("click", () => {
    const shown = rows.filter((r) => !r.el.hidden);
    if (!shown.length) return;
    window.location.href = shown[Math.floor(Math.random() * shown.length)].type.href;
  });

  /* Clear all marks: the typed marks and the read marks both, and the
     places kept in each piece, typing and reading. The message says so. */
  clearBtn.addEventListener("click", async () => {
    const total = Object.keys(progress()).length;
    const readSet = readIds(getActive(), kind);
    const reads = readSet.size;
    const pieces = new Set([...Object.keys(progress()), ...readSet]).size;
    if (!pieces) return;
    const n = (k, what) => `${k} ${what} ${k === 1 ? one : many}`;
    const marks = [total ? `the typed mark off ${n(total, "typed")}` : "", reads ? `the read mark off ${n(reads, "read")}` : ""].filter(Boolean).join(" and ");
    const ok = await confirmModal({
      title: `Clear your marks on every ${one}?`,
      message: `This takes ${marks}, and forgets your place in each. It cannot be undone.`,
      confirmLabel: "Clear marks",
      danger: true,
    });
    if (!ok) return;
    updateActive((p) => {
      if (p.corpusProgress && p.corpusProgress[kind]) p.corpusProgress[kind] = {};
      // And where a poem or parable was left, so it starts from the top.
      if (p.resume) for (const k of Object.keys(p.resume)) if (k.startsWith(`${kind}:`)) delete p.resume[k];
      // The read marks and reading places, with their own note.
      clearReadOfKind(p, kind);
      // So they stay off on the person's other devices too.
      return markReset(p, `corpus:${kind}`);
    });
    toast(`Cleared your marks on ${pieces} ${pieces === 1 ? one : many}.`);
    mark();
  });

  /* Back to this page from a piece or a test: the browser may show it
     from memory, so draw the marks again. A search the browser kept in
     the field is applied too. */
  window.addEventListener("pageshow", (e) => { if (e.persisted) mark(); });
  q = foldText(search.value.trim());
  mark();
}
