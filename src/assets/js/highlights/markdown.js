/* A note's Markdown, drawn safely (the owner's answer 4: notes longer,
   with Markdown). Written for this site; no library.

   What it draws: paragraphs and line breaks, # to ### headings (as
   strong lines, so a note never adds to the page's outline), - or *
   lists and 1. lists, > quotes, **bold**, *italic* or _italic_,
   `code`, ``` blocks, --- rules, and links: [words](https://...) and a
   bare https:// address.

   What it never draws: HTML of any kind (every < and & is escaped
   first, so a tag is shown as typed), a picture (![...](...) is shown as
   its words, as a link), a script, a style, or a link that is not
   http, https or mailto. Links open in a new tab with
   rel="noopener noreferrer nofollow ugc", so the page they go to gets
   nothing from this one. No DOM: it returns a string, and the gate runs
   it in node against hostile notes. */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* A link's address, or null when it is not one a note may hold. Checked
   on the raw text, before escaping, and written back escaped. */
function safeHref(raw) {
  const u = String(raw || "").trim();
  if (!u || /[\u0000-\u001f\s<>"'`\\]/.test(u)) return null;
  if (!/^(https?:\/\/[^/]|mailto:[^/])/i.test(u)) return null;
  try {
    const p = new URL(u);
    if (!["http:", "https:", "mailto:"].includes(p.protocol)) return null;
  } catch { return null; }
  return u;
}
const link = (href, words) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer nofollow ugc">${words}</a>`;

/* The inline marks of one line of a note, escaped. Code spans first, so
   nothing inside them is read as a mark. */
function inline(src) {
  const parts = String(src).split(/(`[^`\n]+`)/);
  return parts.map((part, i) => {
    if (i % 2 === 1) return `<code>${esc(part.slice(1, -1))}</code>`;
    let out = "";
    let rest = part;
    /* Links, [words](address), and bare addresses, before any escaping. */
    const re = /(!?)\[([^\]\n]{1,500})\]\(([^()\s]{1,2000})\)|(https?:\/\/[^\s<>"'`)\]]{2,2000})/g;
    let at = 0, m;
    while ((m = re.exec(rest))) {
      out += marks(esc(rest.slice(at, m.index)));
      if (m[4]) {
        /* A bare address: a full stop or comma after it is the sentence's. */
        let u = m[4];
        let tail = "";
        while (/[.,;:!?]$/.test(u)) { tail = u.slice(-1) + tail; u = u.slice(0, -1); }
        const href = safeHref(u);
        out += href ? link(href, esc(u)) : esc(u);
        out += esc(tail);
      } else {
        const words = marks(esc(m[2]));
        const href = safeHref(m[3]);
        /* A picture is never fetched: its words, linked to it. */
        out += href ? link(href, words) : words;
      }
      at = m.index + m[0].length;
    }
    out += marks(esc(rest.slice(at)));
    return out;
  }).join("");
}
/* Bold and italic, on text already escaped. */
function marks(s) {
  return s
    .replace(/\*\*(?=\S)([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(?=\S)([^_]+?)__/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*(?=\S)([^*\n]+?)\*(?!\w)/g, "$1<em>$2</em>")
    .replace(/(^|[^_\w])_(?=\S)([^_\n]+?)_(?!\w)/g, "$1<em>$2</em>");
}

/* The whole note, as HTML. */
export function renderNote(md) {
  const lines = String(md == null ? "" : md).replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let para = [];
  let list = null; // { tag, items }
  let quote = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map((x) => `<li>${inline(x)}</li>`).join("")}</${list.tag}>`); list = null; } };
  const flushQuote = () => { if (quote) { out.push(`<blockquote>${renderNote(quote.join("\n"))}</blockquote>`); quote = null; } };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      flushAll();
      const body = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      out.push(`<pre><code>${esc(body.join("\n"))}</code></pre>`);
      continue;
    }
    const q = /^\s*>\s?(.*)$/.exec(line);
    if (q) { flushPara(); flushList(); (quote || (quote = [])).push(q[1]); continue; }
    flushQuote();
    if (!line.trim()) { flushPara(); flushList(); continue; }
    const h = /^\s*(#{1,3})\s+(.+)$/.exec(line);
    if (h) { flushAll(); out.push(`<p class="note-md__h">${inline(h[2])}</p>`); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flushAll(); out.push("<hr>"); continue; }
    const ul = /^\s*[-*+]\s+(.*)$/.exec(line);
    const ol = /^\s*\d{1,4}[.)]\s+(.*)$/.exec(line);
    if (ul || ol) {
      flushPara();
      const tag = ul ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      if (!list) list = { tag, items: [] };
      list.items.push((ul || ol)[1]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += " " + line.trim(); continue; }
    flushList();
    para.push(line);
  }
  flushAll();
  return out.join("");
}

/* A note as plain words, for a screen reader's name, a list's preview
   and the plain-text export: the marks taken out, links as their words
   and address. */
export function noteText(md) {
  return String(md == null ? "" : md)
    .replace(/\r\n?/g, "\n")
    .replace(/```/g, "")
    .replace(/!?\[([^\]\n]*)\]\(([^()\s]*)\)/g, "$1 ($2)")
    .replace(/^\s*#{1,3}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, "$1$2")
    .replace(/(^|[^*\w])\*([^*\n]+)\*/g, "$1$2")
    .replace(/(^|[^_\w])_([^_\n]+)_/g, "$1$2")
    .replace(/`([^`]*)`/g, "$1")
    .trim();
}
