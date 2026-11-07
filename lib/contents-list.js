/* The list in a page's contents (partials/contents.njk), made from the
   page itself when it is built, so it cannot fall out of step with the
   page (notes/settings-stats-sections.md).

   An element of the page that belongs in the list carries an id and
   data-contents-level: "1" for a category, "2" for a part of one. Its
   label is the words of the first h2 or h3 inside it, unless it gives a
   shorter one in data-contents-label. The list is nested: each "2" goes
   under the "1" before it. The first entry is marked as the one in view
   and named on the Sections button, as contents.js would mark it, so
   nothing changes when the script arrives.

   It runs on the finished HTML (eleventy.config.js, the "contents-list"
   transform), so what a build leaves out (Settings' Account category
   with accounts off) is left out of the list too. Plain string work on
   markup this site writes: an opening tag that carries the attribute,
   and the heading that follows it. */

const MARK = /<([a-z][a-z0-9]*)\b([^>]*\bdata-contents-level="([12])"[^>]*)>/g;
const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? m[1] : null;
};
/* The words of a heading, without its markup. */
export const words = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/* Every entry the page marks, in page order: { level, id, label }. */
export function contentsEntries(html) {
  const out = [];
  for (const m of html.matchAll(MARK)) {
    const attrs = m[2];
    const id = attr(attrs, "id");
    if (!id) throw new Error(`contents-list: an element marked data-contents-level has no id: <${m[1]}${attrs.slice(0, 120)}>`);
    let label = attr(attrs, "data-contents-label");
    if (!label) {
      const rest = html.slice(m.index + m[0].length);
      const h = rest.match(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/);
      if (!h) throw new Error(`contents-list: #${id} has no h2 or h3 to name it`);
      label = words(h[2]);
    }
    out.push({ level: Number(m[3]), id, label });
  }
  return out;
}

const esc = (s) => s.replace(/&(?![#a-z0-9]+;)/gi, "&amp;").replace(/</g, "&lt;");

/* The nested list's items, as HTML. */
export function contentsListHtml(entries) {
  let html = "";
  let open = false;   // a sub-list is open under the last category
  entries.forEach((e, i) => {
    const current = i === 0 ? ' aria-current="true"' : "";
    if (e.level === 1) {
      if (open) { html += "</ul>"; open = false; }
      if (i > 0) html += "</li>";
      html += `<li><a class="contents__link" href="#${e.id}"${current}>${esc(e.label)}</a>`;
    } else {
      if (!open) { html += '<ul class="contents__sub">'; open = true; }
      html += `<li><a class="contents__link contents__link--sub" href="#${e.id}"${current}>${esc(e.label)}</a></li>`;
    }
  });
  if (open) html += "</ul>";
  if (entries.length) html += "</li>";
  return html;
}

/* Fill the page's contents, if it has one. */
export function fillContents(html) {
  if (!html.includes("data-contents-list")) return html;
  const entries = contentsEntries(html);
  if (!entries.length) throw new Error("contents-list: the page has a contents list and nothing marked for it");
  if (entries[0].level !== 1) throw new Error(`contents-list: the first entry, #${entries[0].id}, is not a category`);
  return html
    .replace(/(<ul\b[^>]*\bdata-contents-list\b[^>]*>)\s*(<\/ul>)/, (m, a, b) => a + contentsListHtml(entries) + b)
    .replace(/(<span\b[^>]*\bdata-contents-now\b[^>]*>)\s*(<\/span>)/, (m, a, b) => a + esc(entries[0].label) + b);
}
