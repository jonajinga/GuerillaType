/* More, on a race's results page (release RR5a; plans/race-results.md,
   section 5): what does not fit the row of buttons, in one sheet. The rows
   of the list are not controls, so each racer's own sheet opens from here.

   openRaceMore({ id, rows, say, racers, opener })
     rows    buttons and links already made, each with its own id and
             handler, shown as rows of the site's grouped list
     say     the Say button (live/say.js) or null; it goes back where it was
             when the sheet closes
     racers  [{ handle, pic, rankNo, mark, onOpen }], a row for each; the
             sheet closes before onOpen, so no sheet opens another */
import { setCodename, PROVEN } from "../social/rank-tag.js";
import { discNode } from "../social/person.js";
import { markName, markNode } from "../util/racer-mark.js";
import { icon } from "../util/icons.js";
import { afterClose } from "../util/close-after-fade.js";

const group = (title, rows) => {
  const g = document.createElement("div");
  g.className = "glist glist--inset";
  if (title) { const t = document.createElement("h3"); t.className = "glist__title"; t.textContent = title; g.append(t); }
  const list = document.createElement("div");
  list.className = "glist__rows";
  list.append(...rows);
  g.append(list);
  return g;
};

export function openRaceMore({ id, rows = [], say = null, racers = [], opener = document.activeElement }) {
  document.getElementById(id)?.remove();
  const d = document.createElement("dialog");
  d.className = "dialog racer-sheet race-more";
  d.id = id;
  d.setAttribute("aria-labelledby", `${id}-title`);
  d.innerHTML = `<div class="dialog__head"><h2 class="dialog__title" id="${id}-title">More</h2><button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button></div><div class="dialog__body"></div>`;
  const body = d.querySelector(".dialog__body");
  for (const b of rows) {
    b.className = `glist__row racer-sheet__act${b.dataset.phone !== undefined ? " race-more__phone" : ""}`;
    if (!b.querySelector(".glist__label")) { const l = document.createElement("span"); l.className = "glist__label"; l.append(...b.childNodes); b.append(l); }
    b.addEventListener("click", () => d.close(), { capture: true });
  }
  if (rows.length) body.append(group("", rows));
  if (say) { const s = document.createElement("div"); s.className = "race-more__say"; s.append(say); body.append(s);
    /* A phrase chosen is sent, and shows beside your row on the page. */
    s.addEventListener("click", (e) => { if (e.target.closest('[role="menuitem"]')) d.close(); }); }
  if (racers.length) {
    body.append(group("Racers", racers.map((r, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row racer-sheet__act";
      b.id = `${id}-racer-${k}`;
      const l = document.createElement("span");
      l.className = "glist__label race-more__who";
      const name = document.createElement("span");
      setCodename(name, r.handle, r.rankNo, PROVEN);
      l.append(discNode(r.handle, "race-more__disc", r.pic, r.rankNo, { patch: false, proven: true }));
      if (Number.isInteger(r.mark)) { l.append(markNode(r.mark)); const m = document.createElement("span"); m.className = "visually-hidden"; m.textContent = `, ${markName(r.mark)}`; name.append(m); }
      l.append(name);
      const chev = document.createElement("span");
      chev.className = "glist__chevron";
      chev.innerHTML = icon("chevron-right");
      b.append(l, chev);
      b.addEventListener("click", () => { d.close(); r.onOpen(opener); });
      return b;
    })));
  }
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    afterClose(d, () => d.remove());
    const back = opener && (opener.isConnected ? opener : opener.id && document.getElementById(opener.id));
    try { if (back && !document.querySelector("dialog[open]")) back.focus({ preventScroll: true }); } catch { /* the page keeps its place */ }
  });
  document.body.append(d);
  d.showModal();
  return d;
}
