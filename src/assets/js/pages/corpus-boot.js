/* The lists on /idioms/, /parables/, /poetry/, /proverbs/, /riddles/,
   /correspondence/, /myths/ and /recipes/
   (partials/corpus/list.njk).

   The rows are in the page's HTML: one per piece, its title linked to its
   own page, one quiet line, a space kept for its marks, and Type.
   This runs the list controls every list page shares
   (util/list-controls.js: the search, the filters, the sort), adds a
   check to the rows this profile has typed, an open book to the ones
   it has read to the end (engine/reading.js) and a heart to its
   favorites (engine/social.js, itemFavoritesOf), picks one at random from
   the ones shown, and clears the marks. Saving and sharing are on the
   piece's own page, beside Type this. */

import { toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { icon } from "../util/icons.js";
import { readIds, clearReadOfKind } from "../engine/reading.js";
import { mountListControls } from "../util/list-controls.js";
import { dropStaleMarks } from "../engine/stale-marks.js";
import { itemFavoritesOf, itemRatingOf } from "../engine/social.js";

const NOUN = { idiom: ["idiom", "idioms"], parable: ["parable", "parables"], poem: ["poem", "poems"], proverb: ["proverb", "proverbs"], riddle: ["riddle", "riddles"], correspondence: ["letter", "letters"], myth: ["myth", "myths"], recipe: ["recipe", "recipes"] };

const host = document.querySelector("[data-corpus-kind]");
if (host) {
  const kind = host.dataset.corpusKind;
  const [one, many] = NOUN[kind] || ["piece", "pieces"];
  const randomBtn = document.getElementById("corpus-random");
  const clearBtn = document.getElementById("corpus-clear-marks");

  const progress = () => ((getActive().corpusProgress || {})[kind]) || {};
  const TYPED = `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>`;
  const READ = `<span class="lib-item__mark lib-item__mark--read" role="img" aria-label="Read" data-tip="You read this to the end">${icon("book-open-check")}</span>`;
  /* The heart the quotes list draws (pages/quotes-boot.js): the same
     mark, name and words, for a piece favorited in More on its page
     (the owner's answer of 14 November 2026). A mark, not a control:
     the list has no favorites filter of its own. */
  const FAV = (rating) => `<span class="lib-item__mark lib-item__mark--fav" role="img" aria-label="Favorite" data-tip="In your favorites${rating ? `, rated ${rating} of 5` : ""}">${icon("heart")}</span>`;

  /* A typed mark made on a text that has changed since goes, quietly
     (engine/stale-marks.js), before the marks are drawn. */
  /* A myth's old parts (release 392): what this profile kept against a
     part moves to the whole myth before the marks are drawn
     (engine/myth-moved.js). */
  if (kind === "myth") await import("../engine/myth-moved.js").then((m) => m.moveMythParts()).catch(() => 0);

  const changedOf = new Map([...host.querySelectorAll(".lib-item[data-changed]")].map((el) => [el.dataset.id, el.dataset.changed]));

  const list = mountListControls({
    root: document.querySelector(`[data-lc="${kind}"]`),
    results: host,
    /* The reader's Previous and Next follow this list (reader/siblings.js). */
    keepOrder: true,
    /* The marks go in the space each row keeps for them, so nothing
       moves; the "Your marks" filter and the "Recently typed" sort read
       the same record. */
    progress() {
      if (changedOf.size) dropStaleMarks(kind, (id) => changedOf.get(id));
      const done = progress();
      const p = getActive();
      const read = readIds(p, kind);
      const favs = new Set(itemFavoritesOf(p).filter((f) => f.id.startsWith(kind + ":")).map((f) => f.id.slice(kind.length + 1)));
      const out = new Map();
      for (const el of host.querySelectorAll(".lib-item[data-id]")) {
        const id = el.dataset.id;
        const d = done[id];
        const marks = el.querySelector(".lib-item__marks");
        if (marks) marks.innerHTML = (d ? TYPED : "") + (read.has(id) ? READ : "") + (favs.has(id) ? FAV(itemRatingOf(p, kind, id)) : "");
        el.classList.toggle("is-done", !!d);
        if (d || read.has(id)) out.set(id, { status: [d ? "done" : "todo", ...(read.has(id) ? ["read"] : [])], best: d ? d.wpm : null, recent: d ? Date.parse(d.at) || null : null });
      }
      clearBtn.hidden = Object.keys(done).length === 0 && read.size === 0;
      return out;
    },
    tally(matched) {
      const typed = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
      const read = matched.filter((r) => r.prog && r.prog.status.includes("read")).length;
      return (typed ? ` · ${typed} typed` : "") + (read ? ` · ${read} read` : "");
    },
  });

  /* A riddle's answer (release 215): hidden until Show the answer, and
     hidden again on Hide the answer. */
  host.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-show-answer]");
    if (!b) return;
    const a = document.getElementById(b.getAttribute("aria-controls"));
    if (!a) return;
    const open = a.hidden;
    a.hidden = !open;
    b.setAttribute("aria-expanded", String(open));
    b.textContent = open ? "Hide the answer" : "Show the answer";
  });

  randomBtn.addEventListener("click", () => {
    const shown = list ? list.matched() : [];
    if (!shown.length) return;
    const pick = shown[Math.floor(Math.random() * shown.length)];
    window.location.href = pick.el.querySelector(".lib-item__title").href;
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
      typed: "clear",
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
    if (list) list.refresh();
  });
}
