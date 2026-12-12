/* An article page's body, made from the rendered text of a guide part
   (src/guide-article.md; plans/guide-wiki.md, section 2).

   The part is the text /guide/ shows for one section, as Nunjucks left
   it (still Markdown, with HTML where the part writes HTML). Two things
   change on the way to the article:

   1. The first heading is taken off, because the page's title says it,
      and every heading under it moves up so that the article's own
      sections are h2: a part that opens with an h2 has its h3 become h2
      (and an h4 an h3); a part that opens with an h3 has its h4 become
      h2. Said once: a heading of level L moves to max(2, L - (first - 1)).
      Both forms are handled, "## words" and <h3 id="...">. Ids are not
      touched here: an explicit id stays, and an implicit one is made
      from the words when the page is built, as it is on /guide/
      (eleventy.config.js, "heading-ids"), so every heading keeps the id
      it has on /guide/.

   2. A link to another place in the guide is written "#some-id" in the
      part, which works on /guide/ where every id is on the page. Here it
      is rewritten to the address that id now also lives at
      (src/_data/guideWiki.js, idMap). A link whose target is on this
      page stays. One that is nowhere stops the build, naming the part
      and the id.

   3. An article that names a way in (`open` in its entry of the map,
      scripts/lib/guide/map/) has it shown as a grouped list of links
      straight after its opening paragraph, here and not by hand in the
      part, so /guide/all/, which does not use this filter, never has it. It is
      marked data-help-skip, so Ask the guide's index leaves it out. A part
      that does not open with a paragraph stops the build. */

const HEADING = /^(#{1,6})[ \t]+\S|^<h([1-6])\b/;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* The way in, as the site's grouped list: a label and a chevron to a row.
   No blank line inside it, so Markdown keeps it as one block of HTML. */
export function openList(open, chevron) {
  const rows = open.map((o) => `<li><a class="glist__row" href="${esc(o.href)}"><span class="glist__label">${esc(o.label)}</span><span class="glist__chevron" aria-hidden="true">${chevron}</span></a></li>`);
  return `<div class="glist guide-goto" data-help-skip><div class="glist__group"><ul class="glist__rows">\n${rows.join("\n")}\n</ul></div></div>`;
}

/* Where the opening paragraph ends in the lines of a part whose title is
   already off: the index of its last line, or -1 when the part does not
   open with a paragraph. */
function endOfOpening(lines, from) {
  let i = from;
  while (i < lines.length && !lines[i].trim()) i++;
  const start = i;
  if (start >= lines.length) return -1;
  const first = lines[start].trim();
  if (/^(<(?!p[\s>])|#|\||>|[-*+] |\d+[.)] |!|\{|`{3}|~{3})/.test(first) || /^ {4}/.test(lines[start])) return -1;
  while (i < lines.length && lines[i].trim()) i++;
  if (/^<p[\s>]/.test(first) && !lines.slice(start, i).some((l) => /<\/p>/.test(l))) return -1;
  return i - 1;
}

export function articleBody(raw, article, idMap, chevron = "") {
  const lines = String(raw).split("\n");
  const at = lines.findIndex((l) => HEADING.test(l));
  if (at < 0) throw new Error(`guide article "${article.slug}" (${article.part}): the part has no heading`);
  const levelOf = (l) => { const m = HEADING.exec(l); return m[1] ? m[1].length : Number(m[2]); };
  const first = levelOf(lines[at]);
  if (first < 2 || first > 3) throw new Error(`guide article "${article.slug}" (${article.part}): the part opens with an h${first}; an article's part opens with an h2 or an h3`);
  const shift = first - 1;
  const move = (n) => Math.max(2, n - shift);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (i < at) { out.push(lines[i]); continue; }
    if (i === at) continue;   // the page's title says it
    let l = lines[i];
    if (HEADING.test(l)) {
      l = l.replace(/^(#{1,6})([ \t])/, (_, h, sp) => "#".repeat(move(h.length)) + sp);
      l = l.replace(/<(\/?)h([1-6])\b/g, (_, slash, n) => `<${slash}h${move(Number(n))}`);
    }
    out.push(l);
  }
  if (article.open && article.open.length) {
    const end = endOfOpening(out, at);
    if (end < 0) throw new Error(`guide article "${article.slug}" (${article.part}): it has a way in (\`open\`), which goes after its opening paragraph, but the part does not open with a paragraph`);
    out.splice(end + 1, 0, "", openList(article.open, String(chevron || "")));
  }
  const text = out.join("\n");
  const here = new Set(article.ids);
  for (const m of text.matchAll(/\bid="([^"]+)"/g)) here.add(m[1]);
  /* An implicit heading id is made at build, so the part's own headings
     are the ones article.ids already names. */
  const fix = (id) => {
    if (here.has(id)) return null;
    const to = idMap[id];
    if (!to) throw new Error(`guide article "${article.slug}" (${article.part}): a link to #${id}, which is no heading of the guide and not on this page`);
    return to;
  };
  return text
    .replace(/\]\(#([^)\s]+)\)/g, (m, id) => { const to = fix(id); return to ? `](${to})` : m; })
    .replace(/\bhref="#([^"]+)"/g, (m, id) => { const to = fix(id); return to ? `href="${to}"` : m; })
    .replace(/\bhref='#([^']+)'/g, (m, id) => { const to = fix(id); return to ? `href="${to}"` : m; });
}
