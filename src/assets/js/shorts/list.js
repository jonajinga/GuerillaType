/* The lists at /self-talk/ and /facts/ (src/self-talk.njk, src/facts.njk):
   the list controls every list page shares (util/list-controls.js), how
   far you are in each row from the active profile's bookProgress
   ("selftalk:<id>", "fact:<id>"), the read mark when it was read in the
   reader, and the random button, as on the list of songs. */

import { getActive } from "../profiles.js";
import { readIds } from "../engine/reading.js";
import { mountListControls } from "../util/list-controls.js";
import { shortReadUrl } from "./data.js";

export function mountShortList({ kind, key, readIcon, checkIcon, readTip, randomId }) {
  const listEl = document.getElementById(`${key}-list`);
  const READ = `<span class="library-row__read" role="img" aria-label="Read" data-tip="${readTip}">${readIcon}</span>`;
  const list = mountListControls({
    root: document.querySelector(`[data-lc="${key}"]`),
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
        const typed = prog && prog.typed ? Object.values(prog.typed) : [];
        const done = typed.length > 0;
        const recent = typed.reduce((m, t) => Math.max(m, Date.parse(t && t.at) || 0), 0) || null;
        const status = [done ? "done" : "todo", read.has(id) ? "read" : ""].filter(Boolean);
        out.set(id, { status, best: null, recent });
        const mark = read.has(id) ? READ : "";
        el.classList.toggle("is-done", done);
        el.innerHTML = done ? `${mark}${checkIcon}<span>Typed</span>` : mark;
      });
      return out;
    },
  });
  const rnd = document.getElementById(randomId);
  if (rnd && list) rnd.addEventListener("click", () => {
    const pool = list.matched().length ? list.matched() : list.rows;
    const r = pool[Math.floor(Math.random() * pool.length)];
    if (r) location.href = shortReadUrl(kind, r.id);
  });
  return list;
}
