/* /authors/ (src/authors.njk; lib/authors.js). The list of every author
   runs on the list controls every list page shares; with ?a=<slug> the
   page is one author's page instead: their life and the note on them,
   their books as covers, their short stories, poems and speeches, each
   linked to its page, and their quotes and the rest, each linked to its
   list chosen by them. The page comes from
   /data/authors/<n>.json (src/authors-shards.njk), a sixteenth of the
   authors, so a phone reads a few kilobytes. */

import { mountListControls } from "../util/list-controls.js";
import { authorShardOf } from "../util/author-names.js";
import { getActive } from "../profiles.js";

const root = document.documentElement;
const view = document.getElementById("author-view");
const index = document.getElementById("author-index");
const title = document.getElementById("authors-title");
const SITE = (document.title.split(" | ").pop() || "GuerillaType").trim();

mountListControls({ root: document.querySelector('[data-lc="authors"]'), results: document.querySelector("[data-lc-results]") });

const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const num = (n) => Number(n).toLocaleString("en-US");

/* An author's page, the Apple way (plans/apple-sitewide.md, phase 1;
   the owner's notes in TODO.md, "Author pages, best in class"): the
   name very large, their life in one plain line and the note on them as
   prose (src/_data/authorIndex.js); their books as a row of covers, each
   with its year and how much of it this device has typed; then each
   other kind under a heading of its own. A count is said once: a
   heading names the kind, and a number shows only where some are not
   on the page (Show all 24 poems, All 120 quotes). */
const LISTED = [["story", "Short stories", "part", "short stories"], ["poem", "Poems", "part", "poems"], ["speech", "Speeches", "part", "speeches"]];
const COUNTED = [["selftalk", "Self-talk", "self-talk line", "self-talk lines"], ["song", "Songs", "song", "songs"], ["rhyme", "Rhymes", "rhyme", "rhymes"], ["twister", "Tongue twisters", "tongue twister", "tongue twisters"], ["parable", "Fables", "fable", "fables"]];
const SHOWN = 12;

function titleHtml(t, how) {
  return how === "work" ? `<cite class="work">${esc(t)}</cite>` : `<cite class="work work--part">“${esc(t)}”</cite>`;
}
const yearText = (year) => (year == null ? "" : year < 0 ? `${num(-year)} BCE` : String(year));
const head = (id, label) => `<h2 class="author-works__head" id="${id}">${label}</h2>`;
const moreBtn = (id, n, many) => (n > SHOWN ? `<button type="button" class="author-works__more" aria-controls="${id}-list">Show all ${num(n)} ${many}</button>` : "");

/* The share of a book this device has typed, from the profile, as the
   book's own page counts it (book-reader.njk, totalProgress). */
function typedShare(slug, paras) {
  let p = null;
  try { p = getActive(); } catch { return 0; }
  const bp = p && p.bookProgress && p.bookProgress[slug];
  const n = bp && bp.typed ? Object.keys(bp.typed).length : 0;
  return paras > 0 && n > 0 ? Math.max(1, Math.min(100, Math.round((n / paras) * 100))) : 0;
}
function bookLine(year, slug, paras) {
  const pct = typedShare(slug, paras);
  return [yearText(year), pct ? `${pct}% typed` : ""].filter(Boolean).join(", ");
}

function books(items) {
  const id = "author-book";
  const cards = items.map(([t, href, year, cover, paras], i) => {
    const slug = (href.match(/^\/library\/([^/]+)\/$/) || [])[1] || "";
    const art = cover ? `<img src="${esc(cover)}" alt="" width="140" height="210" loading="lazy" decoding="async" onerror="this.remove()">` : `<span class="author-book__blank">${esc(t)}</span>`;
    return `<li${i >= SHOWN ? " hidden" : ""}><a class="author-book" href="${esc(href)}"><span class="author-book__cover" aria-hidden="true">${art}</span><span class="author-book__title">${titleHtml(t, "work")}</span><span class="author-book__line" data-book-line="${esc(slug)}" data-year="${year == null ? "" : year}" data-paras="${paras || 0}">${esc(bookLine(year, slug, paras))}</span></a></li>`;
  }).join("");
  return `<section class="author-works author-works--books" aria-labelledby="${id}">${head(id, "Books")}<ul class="author-books" id="${id}-list">${cards}</ul>${moreBtn(id, items.length, "books")}</section>`;
}

function section(kind, label, how, many, items) {
  const id = `author-${kind}`;
  const rows = items.map(([t, href, year], i) => `<li${i >= SHOWN ? " hidden" : ""}><a href="${esc(href)}">${titleHtml(t, how)}</a>${year != null ? `<span class="author-works__year">${yearText(year)}</span>` : ""}</li>`).join("");
  return `<section class="author-works" aria-labelledby="${id}">${head(id, label)}<ul class="author-works__list" id="${id}-list">${rows}</ul>${moreBtn(id, items.length, many)}</section>`;
}

/* A kind kept in a list of its own (the quotes, the songs, the fables):
   a link to that list chosen by this author, saying how many are there;
   one link for each way the data spells the name, named by it when
   there is more than one. The quotes also show their first few here,
   each a test of it. */
function counted(kind, label, one, many, links, sample) {
  const id = `author-${kind}`;
  const rows = (sample || []).map(([qid, text]) => {
    const flat = String(text).replace(/[ \t]*\n+[ \t]*/g, " / ");
    const cut = flat.length > 140 ? `${flat.slice(0, 140).replace(/\s+\S*$/, "")}…` : flat;
    return `<li><a href="/practice/?mode=quote&amp;quote=id&amp;qid=${encodeURIComponent(qid)}&amp;from=quote">${esc(cut)}</a></li>`;
  }).join("");
  const all = links.map(([href, n, nm]) => `<li><a href="${esc(href)}">${links.length > 1 ? `${num(n)} ${n === 1 ? one : many} as ${esc(nm)}` : n === 1 ? `1 ${one}` : `All ${num(n)} ${many}`}</a></li>`).join("");
  return `<section class="author-works" aria-labelledby="${id}">${head(id, label)}${rows ? `<ul class="author-works__list author-works__list--quotes">${rows}</ul>` : ""}<ul class="author-works__list author-works__list--lists">${all}</ul></section>`;
}

function render(slug, a) {
  title.textContent = a.n;
  document.title = `${a.n} | ${SITE}`;
  const life = document.getElementById("author-life");
  const note = document.getElementById("author-note");
  life.textContent = a.w || "";
  life.hidden = !a.w;
  note.textContent = a.o || "";
  note.hidden = !a.o;
  const parts = [];
  if (a.l && a.l.book && a.l.book.length) parts.push(books(a.l.book));
  for (const [k, label, how, many] of LISTED) if (a.l && a.l[k] && a.l[k].length) parts.push(section(k, label, how, many, a.l[k]));
  if (a.s && a.s.quote) parts.push(counted("quote", "Quotes", "quote", "quotes", a.s.quote, a.q));
  for (const [k, label, one, many] of COUNTED) if (a.s && a.s[k]) parts.push(counted(k, label, one, many, a.s[k]));
  const works = document.getElementById("author-works");
  works.innerHTML = parts.join("");
  works.addEventListener("click", (e) => {
    const b = e.target.closest(".author-works__more");
    if (!b) return;
    const list = document.getElementById(b.getAttribute("aria-controls"));
    const first = list && list.querySelector("li[hidden]");
    if (list) list.querySelectorAll("li[hidden]").forEach((li) => { li.hidden = false; });
    b.remove();
    /* Focus goes to the first title it showed, so the keyboard carries on
       where the list grew. */
    const a1 = first && first.querySelector("a");
    if (a1) a1.focus();
  });
}

/* An address that once named two people of one name at once (release
   283, lib/authors.js, SPLIT_NAMES): a choice between them, each by the
   name and year it now has, with their life in one line. */
function renderSplit(a) {
  title.textContent = a.n;
  document.title = `${a.n} | ${SITE}`;
  const life = document.getElementById("author-life");
  const note = document.getElementById("author-note");
  life.hidden = true;
  note.textContent = `${a.x.length === 2 ? "Two" : num(a.x.length)} writers share this name. Choose one.`;
  note.hidden = false;
  const rows = a.x.map(([n, s, w]) => `<li><a href="/authors/?a=${esc(s)}">${esc(n)}</a>${w ? `<span class="author-works__year">${esc(w)}</span>` : ""}</li>`).join("");
  document.getElementById("author-works").innerHTML = `<section class="author-works" aria-labelledby="author-split">${head("author-split", "Writers")}<ul class="author-works__list">${rows}</ul></section>`;
}

/* Back from a book by the browser's back button, the page is shown from
   its back and forward cache, where nothing runs again: the share typed
   under each cover is read again. */
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  for (const el of document.querySelectorAll("[data-book-line]")) {
    const y = el.dataset.year;
    el.textContent = bookLine(y === "" ? null : Number(y), el.dataset.bookLine, Number(el.dataset.paras));
  }
});

function missing(text) {
  root.removeAttribute("data-author-view");
  view.hidden = false;
  const m = document.getElementById("author-missing");
  m.textContent = text;
  m.hidden = false;
  index.hidden = false;
}

async function open(slug) {
  view.hidden = false;
  let all;
  try {
    const r = await fetch(`/data/authors/${authorShardOf(slug)}.json`, { cache: "default" });
    if (!r.ok) throw new Error(String(r.status));
    all = await r.json();
  } catch {
    missing("This author's page did not load. Check your connection and reload the page, or choose an author from the list below.");
    return;
  }
  const a = all && Object.prototype.hasOwnProperty.call(all, slug) ? all[slug] : null;
  if (!a) { missing("There is no author at this address. Choose one from the list below."); return; }
  if (Array.isArray(a.x)) { renderSplit(a); return; }
  render(slug, a);
}

const slug = new URLSearchParams(location.search).get("a");
if (slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 120) open(slug);
else root.removeAttribute("data-author-view");
