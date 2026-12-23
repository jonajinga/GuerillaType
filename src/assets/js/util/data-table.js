/* A table of figures that sorts (plans/results-sections.md, section 3). It
   knows nothing of what its figures are: the run's chart is its first caller
   (viz/chart.js).

     dataTable(host, { caption, columns, rows, sort, fold, onSort })
       columns  [{ id, name, text(row), value(row) }]. The first is the row's
                own name, set left; the rest are figures, set right.
       rows     plain objects.
       sort     { by, dir }: a column's id, and "asc" or "desc".
       fold     show this many rows, with a button for the rest.
       onSort   told each new sort, so that a caller can keep it.

   A header is a real button, and aria-sort says which column is sorted and
   which way. A cell wraps; nothing is cut and nothing scrolls sideways. */

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function dataTable(host, { caption = "", columns, rows, sort = null, fold = 12, onSort = null }) {
  const first = columns[0].id;
  let by = sort && columns.some((c) => c.id === sort.by) ? sort.by : first;
  let dir = sort && by === sort.by && sort.dir === "desc" ? "desc" : "asc";
  let whole = false;
  const draw = () => {
    const col = columns.find((c) => c.id === by), up = dir === "asc" ? 1 : -1;
    /* Equal figures keep the order the rows came in, either way round. */
    const list = rows.map((r, i) => [col.value(r), i, r]).sort((a, b) => (a[0] < b[0] ? -up : a[0] > b[0] ? up : a[1] - b[1])).map((x) => x[2]);
    /* A button that hides two rows is longer than the rows. */
    const shown = whole || list.length <= fold + 2 ? list : list.slice(0, fold);
    host.innerHTML = `<table class="data-table">${caption ? `<caption>${esc(caption)}</caption>` : ""}
      <thead><tr>${columns.map((c) => `<th scope="col"${c.id === by ? ` aria-sort="${dir === "asc" ? "ascending" : "descending"}"` : ""}><button type="button" class="data-table__sort" data-sort="${esc(c.id)}">${esc(c.name)}</button></th>`).join("")}</tr></thead>
      <tbody>${shown.map((r) => `<tr>${columns.map((c, i) => (i ? `<td>${esc(c.text(r))}</td>` : `<th scope="row">${esc(c.text(r))}</th>`)).join("")}</tr>`).join("")}</tbody></table>${shown.length < list.length ? `<button type="button" class="btn data-table__all" data-all>All ${list.length.toLocaleString("en-US")} rows</button>` : ""}`;
  };
  const press = (e) => {
    const all = e.target.closest("[data-all]"), head = e.target.closest("[data-sort]");
    if (all) {
      const had = host.querySelectorAll("tbody tr").length;
      whole = true;
      draw();
      /* The button is gone, so the first of the new rows takes the focus. */
      const next = host.querySelectorAll("tbody th")[had];
      if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
      return;
    }
    if (!head) return;
    const id = head.dataset.sort;
    /* The first press puts the largest figure first, and a name from its start. */
    if (id === by) dir = dir === "asc" ? "desc" : "asc"; else { by = id; dir = id === first ? "asc" : "desc"; }
    draw();
    const again = [...host.querySelectorAll("[data-sort]")].find((b) => b.dataset.sort === id);
    if (again) again.focus({ preventScroll: true });
    if (onSort) onSort({ by, dir });
  };
  host.addEventListener("click", press);
  draw();
  return { destroy() { host.removeEventListener("click", press); host.textContent = ""; } };
}
