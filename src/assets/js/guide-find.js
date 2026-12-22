/* The search on the guide's front page (plans/guide-wiki.md, section 2.7).

   On the first key it fetches /data/guide/find.json (an entry for each
   article and for each heading in one; src/_data/guideWiki.js, finds)
   and the site search's table of other words for the same thing, makes
   an index with the site search's own matcher (search-core.js), and
   shows up to eight results where the topics were. The rows are plain
   links, in the order of the page. A word that matches nothing is set
   right when the matcher can ("caret" and "cursor" are in the table;
   "kyeboard" is a slip). Escape, or an empty field, puts the topics
   back. */
import { pageEntry, makeIndex, answer, WEAK } from "./search-core.js";

const input = document.getElementById("guide-search-input");
const count = document.getElementById("guide-search-count");
const box = document.getElementById("guide-results");
const topics = document.getElementById("guide-topics");
const SHOW = 8;

if (input && count && box && topics) {
  let index = null, sections = new Map(), loading = null, ask = 0;
  const chevron = (document.querySelector(".glist__chevron") || {}).innerHTML || "";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));

  const load = () => loading || (loading = (async () => {
    const [found, other] = await Promise.all([
      fetch("/data/guide/find.json").then((r) => r.json()),
      fetch("/data/search-pages.json").then((r) => r.json()).catch(() => null),
    ]);
    const pages = Array.isArray(found && found.pages) ? found.pages : [];
    sections = new Map(pages.map((p) => [p.url, p.section]));
    index = makeIndex(pages.map(pageEntry), other && Array.isArray(other.synonyms) ? other.synonyms : []);
  })());

  const restore = () => {
    ask++;
    box.hidden = true;
    box.textContent = "";
    topics.hidden = false;
    count.textContent = "";
  };

  const show = (r, said, corrected) => {
    /* Letters found in order inside a long title are no answer when a
       real match is there (search-core.js, WEAK): they show only when
       they are all there is. */
    const found = r.results || [];
    const strong = found.filter((x) => x.score >= WEAK);
    const rows = (strong.length ? strong : found).slice(0, SHOW);
    topics.hidden = true;
    box.hidden = false;
    if (!rows.length) {
      box.innerHTML = `<p class="guide-lede">No results.</p>`;
      count.textContent = "No results.";
      return;
    }
    box.innerHTML = (corrected ? `<p class="guide-lede">Results for "${esc(corrected)}"</p>` : "")
      + `<div class="glist guide-list"><div class="glist__group"><ul class="glist__rows">`
      + rows.map((x) => `<li><a class="glist__row" href="${esc(x.url)}"><span class="glist__label">${esc(x.title)}</span><span class="glist__value">${esc(sections.get(x.url) || "")}</span><span class="glist__chevron" aria-hidden="true">${chevron}</span></a></li>`).join("")
      + `</ul></div></div>`;
    count.textContent = `${rows.length} result${rows.length === 1 ? "" : "s"}${corrected ? ` for ${corrected}` : ""}`;
  };

  const run = async () => {
    const q = input.value.trim();
    if (!q) { restore(); return; }
    const mine = ++ask;
    try { await load(); } catch { loading = null; return; }
    if (mine !== ask) return;
    const r = answer(index, { q, top: SHOW, fix: true });
    show(r, q, r.corrected || "");
  };

  let timer = 0;
  input.addEventListener("input", () => {
    if (!input.value.trim()) { clearTimeout(timer); restore(); return; }
    load().catch(() => { loading = null; });
    clearTimeout(timer);
    timer = setTimeout(run, 60);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && input.value) { input.value = ""; restore(); }
  });
}
