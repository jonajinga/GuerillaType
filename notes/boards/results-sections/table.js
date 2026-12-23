/* The shared table of plans/results-sections.md, as a model.

   table(host, { caption, columns, rows, sort, fold, onSort })
     columns  [{ id, name, text(row), value(row) }]; the first is the row's
              name and is set left, the rest are figures and are set right.
     rows     plain objects; one with `now: true` is set bold.
     sort     { by, dir } to start with ("asc" or "desc").
     fold     show this many rows, with a button for the rest.
     onSort   told each new sort, so a caller can keep it.

   A header is a real button, and its column says how it is sorted
   (aria-sort). Nothing is cut: a long cell wraps. */

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function table(host, { caption = "", columns, rows, sort = null, fold = 12, onSort = null }) {
  let by = sort && sort.by, dir = (sort && sort.dir) || "desc", open = false;
  const draw = () => {
    const col = columns.find((c) => c.id === by);
    const list = rows.slice();
    if (col) list.sort((a, b) => { const x = col.value(a), y = col.value(b); return (x < y ? -1 : x > y ? 1 : 0) * (dir === "asc" ? 1 : -1); });
    const shown = open || list.length <= fold + 2 ? list : list.slice(0, fold);
    host.innerHTML = `<table class="tbl">${caption ? `<caption>${esc(caption)}</caption>` : ""}<thead><tr>${columns.map((c) => `<th scope="col"${c.id === by ? ` aria-sort="${dir === "asc" ? "ascending" : "descending"}"` : ""}><button type="button" data-sort="${c.id}">${esc(c.name)}</button></th>`).join("")}</tr></thead><tbody>${shown.map((r) => `<tr${r.now ? " data-now" : ""}>${columns.map((c, i) => (i ? `<td>${esc(c.text(r))}</td>` : `<th scope="row">${esc(c.text(r))}</th>`)).join("")}</tr>`).join("")}</tbody></table>${shown.length < list.length ? `<button type="button" class="btn tbl__more" data-all>All ${list.length.toLocaleString("en-US")} rows</button>` : ""}`;
  };
  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sort]"), all = e.target.closest("[data-all]");
    if (all) { open = true; draw(); host.querySelector("tbody tr:last-child th").scrollIntoView({ block: "nearest" }); return; }
    if (!b) return;
    const id = b.dataset.sort;
    /* A first press sorts a figure from the largest and a name from A. */
    if (id === by) dir = dir === "asc" ? "desc" : "asc"; else { by = id; dir = id === columns[0].id ? "asc" : "desc"; }
    draw();
    host.querySelector(`[data-sort="${id}"]`).focus();
    if (onSort) onSort({ by, dir });
  });
  draw();
  return { redraw: (next) => { rows = next; draw(); } };
}
