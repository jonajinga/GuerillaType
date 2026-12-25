/* The first and last lines of the books (src/book-lines.njk): a row for
   each book, the search and the filters over them all, one at random, and
   the way to the other list. The rows beyond the page's own come from
   /data/first-lines.json or /data/last-lines.json (src/book-lines-data
   .njk), drawn when they are first shown (util/file-list.js, as the quotes
   are). */
import { mountListControls } from "../util/list-controls.js";
import { fileList } from "../util/file-list.js";

const box = document.getElementById("lines-list");
const which = box.dataset.which;
const root = document.querySelector(`[data-lc="${which}-lines"]`);
const results = document.querySelector("[data-lc-results]");
const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
const typeHref = (id, ch, p) => `/practice/?book=${encodeURIComponent(id)}&ch=${ch}&p=${encodeURIComponent(p)}`;

/* A row as the page's HTML has it. */
function rowOf([id, text, title, author, year, genre, n, ch, p]) {
  const when = year ? ` · ${year > 0 ? year : `${-year} BC`}` : "";
  return {
    id,
    facets: { genre: [genre], length: [n < 15 ? "short" : n < 40 ? "medium" : "long"] },
    sv: { length: n, year },
    words: () => `${text} ${title}, ${author}${when}`,
    html: () => `<div class="lib-item__main"><a class="lib-item__title short-row__text" id="ln-${esc(id)}" href="${esc(typeHref(id, ch, p))}">${esc(text)}</a><p class="lib-item__line"><cite>${esc(title)}</cite>, ${esc(author)}${when}</p></div>`,
  };
}

const file = fileList({ root, results, box, url: `/data/${which}-lines.json`, early: window.__linesList, rowsOf: (d) => d.rows.map(rowOf), cls: "short-row" });
file.mounted(mountListControls({ ...file.opts, onRender(matched, shown, { idle }) { file.pager(idle); } }));

document.getElementById("lines-random").addEventListener("click", async () => {
  const pool = await file.pool();
  const all = pool.length ? pool : await file.every().catch(() => []);
  const r = all[Math.floor(Math.random() * all.length)];
  if (r) location.href = (r.el || r.make()).querySelector(".lib-item__title").href;
});

/* The other list keeps the search you typed here. */
for (const a of document.querySelectorAll(".lines-switch a:not([aria-current])")) {
  a.addEventListener("click", () => {
    const q = new URLSearchParams(location.search).get("q");
    if (q) a.href = `${a.pathname}?q=${encodeURIComponent(q)}`;
  });
}
