/* The list at /rhymes/ or /tongue-twisters/ (notes/rhymes.md), on the
   list controls every list page shares (util/list-controls.js), as the
   songs' list is: how far you are in each item, from the active
   profile's bookProgress ("rhyme:<id>", "twister:<id>"), and the read
   mark once it was read to its end in the reader; the search reads the
   words too once they have loaded; and Random opens one of the items
   shown in the reader. */

import { getActive } from "../profiles.js";
import { readIds } from "../engine/reading.js";
import { mountListControls } from "../util/list-controls.js";
import { SETS, loadAll } from "./data.js";

export function mountRhymeList(kind, icons) {
  const set = SETS[kind];
  const root = document.querySelector(`[data-lc="${set.dir}"]`);
  const listEl = document.getElementById(`${set.dir}-list`);
  if (!root || !listEl) return null;
  const READ = `<span class="library-row__read" role="img" aria-label="Read" data-tip="You read this ${set.noun} to its end">${icons.read}</span>`;
  const list = mountListControls({
    root,
    results: document.querySelector("[data-lc-results]"),
    progress() {
      const active = getActive();
      const progMap = active.bookProgress || {};
      const read = readIds(active, kind);
      const out = new Map();
      listEl.querySelectorAll(".library-row__progress").forEach((el) => {
        const slug = el.dataset.slug;
        const id = slug.slice(kind.length + 1);
        const prog = progMap[slug];
        const total = parseInt(el.dataset.total, 10) || 0;
        const typed = prog && prog.typed ? Object.values(prog.typed) : [];
        const done = typed.length;
        const mark = read.has(id) ? READ : "";
        const recent = typed.reduce((m, t) => Math.max(m, Date.parse(t && t.at) || 0), 0) || null;
        const status = [done && total && done >= total ? "done" : done ? "started" : "", done >= total && total ? "" : "todo", read.has(id) ? "read" : ""].filter(Boolean);
        out.set(id, { status, best: null, recent });
        el.classList.remove("is-done");
        if (!done || !total) { el.innerHTML = mark; return; }
        if (done >= total) {
          el.innerHTML = mark + icons.check + "<span>Typed</span>";
          el.classList.add("is-done");
        } else {
          const pct = Math.max(1, Math.floor((done / total) * 100));
          el.innerHTML = `${mark}<span role="img" aria-label="${pct}% typed">${pct}%</span>`;
        }
      });
      return out;
    },
  });
  /* The words join what the search reads on the first sign that a
     search is wanted. A riddle's answer never does: it is not in the
     words. */
  const box = document.getElementById(`${set.dir}-search`);
  let words = null;
  function loadWords() {
    if (words || !list) return;
    words = loadAll(kind).then((all) => {
      for (const r of list.rows) {
        const s = all[r.id];
        if (!s) continue;
        const text = s.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join(" ");
        r.el.dataset.more = `${r.el.dataset.more || ""} ${text}`;
        r.hay = null;
      }
      list.redraw();
    });
  }
  if (box) {
    box.addEventListener("focus", loadWords, { once: true });
    box.addEventListener("input", loadWords, { once: true });
    if (box.value) loadWords();
  }
  const rnd = document.getElementById(`${set.dir}-random`);
  if (rnd && list) rnd.addEventListener("click", () => {
    const pool = list.matched().length ? list.matched() : list.rows;
    const r = pool[Math.floor(Math.random() * pool.length)];
    if (r) location.href = r.el.querySelector(".lib-item__title").href;
  });
  return list;
}
