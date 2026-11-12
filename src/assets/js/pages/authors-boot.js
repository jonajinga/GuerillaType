/* /authors/ (src/authors.njk; lib/authors.js). The list of every author
   runs on the list controls every list page shares; with ?a=<slug> the
   page is one author's entry instead: their books, short stories, poems
   and speeches, each linked to its page, and how many of their songs,
   rhymes, fables, self-talk lines and quotes the other lists hold, each
   linked to that list chosen by them. The entry comes from
   /data/authors/<n>.json (src/authors-shards.njk), a sixteenth of the
   authors, so a phone reads a few kilobytes. */

import { mountListControls } from "../util/list-controls.js";
import { authorShardOf } from "../util/author-names.js";

const root = document.documentElement;
const view = document.getElementById("author-view");
const index = document.getElementById("author-index");
const title = document.getElementById("authors-title");
const SITE = (document.title.split(" | ").pop() || "GuerillaType").trim();

mountListControls({ root: document.querySelector('[data-lc="authors"]'), results: document.querySelector("[data-lc-results]") });

const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const num = (n) => Number(n).toLocaleString("en-US");

/* The kinds listed one by one, with how a title of each is set (plans/
   copy.md, Typography: a book in italics, a part of something larger in
   quotation marks), and the kinds counted. */
const LISTED = [["book", "Books", "work", "book"], ["story", "Short stories", "part", "short story"], ["poem", "Poems", "part", "poem"], ["speech", "Speeches", "part", "speech"]];
const COUNTED = [["quote", "quote", "quotes"], ["selftalk", "self-talk line", "self-talk lines"], ["song", "song", "songs"], ["rhyme", "rhyme", "rhymes"], ["twister", "tongue twister", "tongue twisters"], ["parable", "fable", "fables"]];
const SHOWN = 12;

function titleHtml(t, how) {
  return how === "work" ? `<cite class="work">${esc(t)}</cite>` : `<cite class="work work--part">“${esc(t)}”</cite>`;
}

function section(kind, label, how, items) {
  const id = `author-${kind}`;
  const rows = items.map(([t, href, year], i) => `<li${i >= SHOWN ? " hidden" : ""}><a href="${esc(href)}">${titleHtml(t, how)}</a>${year != null ? `<span class="author-works__year">${year < 0 ? `${num(-year)} BCE` : year}</span>` : ""}</li>`).join("");
  const more = items.length > SHOWN ? `<button type="button" class="btn btn--small author-works__more" aria-controls="${id}-list">Show all ${num(items.length)}</button>` : "";
  return `<section class="author-works" aria-labelledby="${id}"><h2 class="author-works__head" id="${id}">${label} <span class="author-works__count">${num(items.length)}</span></h2><ul class="author-works__list" id="${id}-list">${rows}</ul>${more}</section>`;
}

function render(slug, a) {
  title.textContent = a.n;
  document.title = `${a.n} | ${SITE}`;
  const parts = [];
  for (const [k, label, how] of LISTED) if (a.l && a.l[k] && a.l[k].length) parts.push(section(k, label, how, a.l[k]));
  /* The rest, each to its list chosen by this author. */
  const others = [];
  for (const [k, one, many] of COUNTED) {
    for (const [href, n] of (a.s && a.s[k]) || []) others.push(`<li><a href="${esc(href)}">${num(n)} ${n === 1 ? one : many}</a></li>`);
  }
  if (others.length) parts.push(`<section class="author-works" aria-labelledby="author-lists"><h2 class="author-works__head" id="author-lists">In the other lists</h2><ul class="author-works__list author-works__list--lists">${others.join("")}</ul></section>`);
  document.getElementById("author-works").innerHTML = parts.join("");
  const sum = [];
  for (const [k, label, , one] of LISTED) if (a.c[k]) sum.push(`${num(a.c[k])} ${a.c[k] === 1 ? one : label.toLowerCase()}`);
  for (const [k, one, many] of COUNTED) if (a.c[k]) sum.push(`${num(a.c[k])} ${a.c[k] === 1 ? one : many}`);
  document.getElementById("author-summary").textContent = sum.join(" · ");
  document.getElementById("author-works").addEventListener("click", (e) => {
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

function missing(text) {
  root.removeAttribute("data-author-view");
  view.hidden = false;
  document.getElementById("author-summary").hidden = true;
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
    missing("This author's entry did not load. Check your connection and reload the page, or choose an author from the list below.");
    return;
  }
  const a = all && Object.prototype.hasOwnProperty.call(all, slug) ? all[slug] : null;
  if (!a) { missing("There is no author at this address. Choose one from the list below."); return; }
  render(slug, a);
}

const slug = new URLSearchParams(location.search).get("a");
if (slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 120) open(slug);
else root.removeAttribute("data-author-view");
