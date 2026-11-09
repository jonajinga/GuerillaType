/* Names and sources as links, in the browser (the owner's request of 9
   November 2026). lib/authors.js matches every source and name at build
   time and writes what it found to /data/links.json; this only looks
   those up, by the exact words the data has, and never guesses. A name
   or a source the file does not have stays plain text. The build's
   filters (eleventy.config.js: authorLinks, workLink) write the same
   links into the pages it makes.

   loadLinks()               the file, once (null when it did not load)
   linksNow()                the file if it has loaded, else null
   authorLinksHtml(L, name)  a credit, escaped, each person in it with an
                             entry on /authors/ a link there
   sourceHref(L, title, author, id)   the page of a source's work, or ""
   workLinkHtml(L, html, title, author, id, hash)   `html` (a work's
                             title as shown) wrapped in that link
   linkText(L, text, { names, works })   a line of plain text, escaped,
                             with the given names and works linked where
                             it says them word for word */

import { splitAuthors } from "./author-names.js";

let asked = null;
let links = null;
export function loadLinks() {
  if (!asked) {
    asked = fetch("/data/links.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (links = j && typeof j === "object" ? j : null))
      .catch(() => { asked = null; return null; });
  }
  return asked;
}
export const linksNow = () => links;

const esc = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

export const authorHref = (slug) => `/authors/?a=${encodeURIComponent(slug)}`;

/* The links themselves, the same wherever they are made. */
export function authorAnchor(slug, n) {
  return `<a class="src-link" href="${authorHref(slug)}" aria-label="${esc(n)}, everything by this author here" data-tip="Everything by ${esc(n)} here" data-tip-quiet>${esc(n)}</a>`;
}
export function workAnchor(href, html, inWork, hash) {
  const shown = String(html).replace(/<[^>]*>/g, "");
  const label = inWork ? `${shown}, in ${esc(inWork)} here` : `${shown}, its page here`;
  const tip = inWork ? `Open ${esc(inWork)}, the work it is in` : "Open its page here";
  return `<a class="src-link" href="${esc(href + (hash || ""))}" aria-label="${label}" data-tip="${tip}" data-tip-quiet>${html}</a>`;
}

function oneAuthor(L, n) {
  return L && own(L.a, n) ? authorAnchor(L.a[n], n) : esc(n);
}

export function authorLinksHtml(L, name) {
  const s = String(name || "");
  if (!s) return "";
  if (!L || own(L.a, s)) return oneAuthor(L, s);
  const parts = splitAuthors(s);
  if (parts.length < 2) return esc(s);
  let out = "", at = 0;
  for (const p of parts) {
    const i = s.indexOf(p, at);
    if (i < 0) return esc(s);
    out += esc(s.slice(at, i)) + oneAuthor(L, p);
    at = i + p.length;
  }
  return out + esc(s.slice(at));
}

export function sourceHref(L, title, author, id) {
  if (!L || !title) return "";
  if (id && own(L.i, id)) return L.i[id];
  const k = `${title}\n${author || ""}`;
  return own(L.w, k) ? L.w[k] : "";
}

/* `hash` is a place in the work's page ("#ch=3&page=0"), added only by a
   caller that knows it from the item's own record. */
export function workLinkHtml(L, html, title, author, id, hash) {
  const href = sourceHref(L, title, author, id);
  return href ? workAnchor(href, html, own(L.t, href) ? L.t[href] : "", hash) : html;
}

/* A byline the app joins from several facts ("Words by Robert Burns ·
   1794"): escaped, with each name in `names` that has an entry linked,
   and each work in `works` ([title, author, id, shown]) that has a page
   linked in italics, the first place each is said (`shown`, the words
   the line has for it, when they are shorter than its title). */
export function linkText(L, text, { names = [], works = [] } = {}) {
  const s = String(text || "");
  if (!L || !s) return esc(s);
  const spans = [];
  const free = (i, n) => spans.every(([a, b]) => i + n <= a || i >= b);
  for (const [title, author, id, shown = title] of works) {
    if (!title || !shown || !sourceHref(L, title, author, id)) continue;
    const i = s.indexOf(shown);
    if (i >= 0 && free(i, shown.length)) spans.push([i, i + shown.length, workLinkHtml(L, `<cite class="work">${esc(shown)}</cite>`, title, author, id)]);
  }
  for (const n of names) {
    if (!n) continue;
    for (const p of splitAuthors(n)) {
      if (!own(L.a, p)) continue;
      const i = s.indexOf(p);
      if (i >= 0 && free(i, p.length)) spans.push([i, i + p.length, oneAuthor(L, p)]);
    }
  }
  spans.sort((a, b) => a[0] - b[0]);
  let out = "", at = 0;
  for (const [a, b, html] of spans) { out += esc(s.slice(at, a)) + html; at = b; }
  return out + esc(s.slice(at));
}
