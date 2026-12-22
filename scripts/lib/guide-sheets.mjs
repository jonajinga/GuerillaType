/* The information sheets (release 41a, "Help in place"; plans/boards.md,
   41a.1 and 41a.2, the owner's answers of 15 November 2026).

   Every information button (components/info-button.css) is a link to
   its place in the guide, an article's address, /guide/<article>/ or
   /guide/<article>/#<id> (src/_data/guideWiki.js, idMap), so it goes
   there with scripts off. With
   scripts on it opens a sheet on the page instead (util/opens.js): a
   bottom sheet on a phone, the site's dialog on a wider screen. The
   sheet holds the section's title, its opening paragraph, More in the
   guide (the same link, in the same tab) and Close.

   The opening paragraph is taken from the built guide when the site is
   built, so the guide stays the one source of the words. A button's
   address is turned back into the id of the heading it names (the
   reverse of idMap, `idOf` below), and the words are those of that
   heading on the whole guide on one page, /guide/all/, where every
   heading is. The build (eleventy.config.js, eleventy.after) reads
   _site/guide/all/index.html and,
   in every page it wrote that has an information button, gives each
   button the sheet it opens, written at the end of the page's <main>
   (so the copy of Settings or Stats that opens over another page,
   panels.js, carries its sheets with it). A page that writes a sheet of
   its own (the You pages' terms, a word list's About) names it on its
   button with data-opens, and is left alone.

   What counts as a section's opening: the first thing after its heading
   (or, for a closed section, <details id>, after its <summary>) must be
   a paragraph, with at most a closed section's own <summary> on the way,
   as under each game's heading. That paragraph is the sheet's words,
   with its links made plain text (the sheet's one way on is More in the
   guide) and its ids left out (they belong to the guide). It must be one
   to three sentences. A section that opens any other way (a list, a
   table, a paragraph of four sentences) fails the build, naming the
   section: write a short paragraph at its top, in the guide.

   The markup is written here once, by sheet(), for the build and for
   the {% infoSheet %} shortcode the templates use; scripts/check-info-
   sheets.mjs holds both to it.

   The pages are this site's own markup, minified (optional end tags
   such as </p> left out, attributes unquoted where they can be), so a
   small reader of tags is enough. */

/* A start tag, an end tag or a comment, with the attributes kept whole
   even where a quoted value holds a ">". */
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;

/* A start tag of one of these ends an open paragraph, as in a browser. */
const BLOCK = new Set(["address", "article", "aside", "blockquote", "details", "dialog", "div", "dl", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "menu", "nav", "ol", "p", "pre", "section", "summary", "table", "ul"]);
/* End tags that may sit inside a paragraph; any other ends it. */
const INLINE = new Set(["a", "abbr", "b", "bdi", "bdo", "cite", "code", "data", "dfn", "em", "i", "kbd", "label", "mark", "q", "s", "samp", "small", "span", "strong", "sub", "sup", "time", "u", "var"]);

export const MAX_SENTENCES = 3;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
const idPattern = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const plain = (html) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

/* The sentences of a paragraph's words: each ends with a period, a
   question mark or an exclamation mark, before a space or the end. */
export function sentences(html) {
  const words = plain(html).replace(/&[a-z#0-9]+;/gi, "x");
  return (words.match(/[.?!]["”’')]*(?=\s|$)/g) || []).length;
}

/* The element whose id is `id`: where its start tag begins and ends,
   and its name. */
function elementWithId(html, id) {
  const re = new RegExp(`<([a-zA-Z][\\w-]*)\\b((?:[^>"']|"[^"]*"|'[^']*')*?\\sid=(?:"${idPattern(id)}"|'${idPattern(id)}'|${idPattern(id)}(?=[\\s/>]))(?:[^>"']|"[^"]*"|'[^']*')*)>`, "g");
  const m = re.exec(html);
  if (!m) return null;
  return { tag: m[1].toLowerCase(), start: m.index, end: m.index + m[0].length };
}

/* From `at`, the next tag or comment, and whether only white space came
   before it. */
function nextToken(html, at) {
  TOKEN.lastIndex = at;
  const m = TOKEN.exec(html);
  if (!m) return null;
  return {
    start: m.index, end: TOKEN.lastIndex, comment: m[0].startsWith("<!--"),
    close: m[1] === "/", tag: (m[2] || "").toLowerCase(), raw: m[0],
    clear: /^\s*$/.test(html.slice(at, m.index)),
  };
}

/* The end of the element whose start tag ends at `at`: where its end
   tag begins, and where it ends. */
function endOf(html, tag, at) {
  const re = new RegExp(`</${tag}\\s*>`, "gi");
  re.lastIndex = at;
  const m = re.exec(html);
  return m ? { start: m.index, end: re.lastIndex } : null;
}

/* The section of the built whole guide (/guide/all/) with the id `id`: its title and
   the HTML of its opening paragraph, ready for a sheet. Or, where it
   cannot make one, { problem } in words for the build to print. */
export function guideSection(html, id) {
  const el = elementWithId(html, id);
  if (!el) return { problem: `the guide has no element with the id "${id}"` };
  let title, at;
  if (/^h[2-4]$/.test(el.tag)) {
    const end = endOf(html, el.tag, el.end);
    if (!end) return { problem: `the heading #${id} has no end` };
    title = plain(html.slice(el.end, end.start));
    at = end.end;
  } else if (el.tag === "details") {
    const t = nextToken(html, el.end);
    if (!t || !t.clear || t.tag !== "summary" || t.close) return { problem: `the closed section #${id} does not begin with its <summary>` };
    const end = endOf(html, "summary", t.end);
    title = plain(html.slice(t.end, end ? end.start : t.end));
    at = end ? end.end : t.end;
  } else {
    return { problem: `#${id} is a <${el.tag}>, not a heading or a closed section` };
  }
  if (!title) return { problem: `#${id} has no words in its title` };

  /* Up to the paragraph: white space, comments, and a closed section's
     own start and summary (each game's How to play). */
  let start = -1;
  for (let guard = 0; guard < 8; guard++) {
    const t = nextToken(html, at);
    if (!t || !t.clear) return { problem: `#${id} opens with words outside a paragraph` };
    if (t.comment) { at = t.end; continue; }
    if (!t.close && t.tag === "details") {
      const s = nextToken(html, t.end);
      if (!s || !s.clear || s.tag !== "summary" || s.close) return { problem: `a closed section under #${id} has no <summary>` };
      const end = endOf(html, "summary", s.end);
      at = end ? end.end : s.end;
      continue;
    }
    if (!t.close && t.tag === "p") { start = t.end; break; }
    return { problem: `#${id} opens with ${t.close ? "the end of" : "a"} <${t.tag}>, not a paragraph` };
  }
  if (start < 0) return { problem: `#${id} has no opening paragraph` };

  /* The paragraph ends at </p>, or where a browser would end it. */
  let stop = html.length, svg = 0;
  for (let p = start; ;) {
    const t = nextToken(html, p);
    if (!t) break;
    p = t.end;
    if (t.comment) continue;
    if (t.tag === "svg") { svg += t.close ? -1 : (/\/\s*>$/.test(t.raw) ? 0 : 1); continue; }
    if (svg > 0) continue;
    if (t.close ? (t.tag === "p" || !INLINE.has(t.tag)) : BLOCK.has(t.tag)) { stop = t.start; break; }
  }
  const text = html.slice(start, stop).trim()
    /* A link's words stay; the sheet's one way on is More in the guide. */
    .replace(/<\/?a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, "")
    /* Ids belong to the guide, not to the page the sheet is on. */
    .replace(/(<[a-zA-Z][\w-]*\b(?:[^>"']|"[^"]*"|'[^']*')*?)\s+id=(?:"[^"]*"|'[^']*'|[^\s>]+)/g, "$1");
  if (!plain(text)) return { problem: `the opening paragraph of #${id} is empty` };
  if (/:\s*$/.test(plain(text))) return { problem: `the opening paragraph of #${id} leads into a list, so it says too little alone. Write a short paragraph at the top of the section, in the guide` };
  const n = sentences(text);
  if (n > MAX_SENTENCES) return { problem: `the opening paragraph of #${id} has ${n} sentences; a sheet takes one to ${MAX_SENTENCES}. Write a short paragraph at the top of the section, in the guide` };
  return { title, text: `<p>${text}</p>` };
}

/* Lucide's x (src/assets/img/icons/x.svg), drawn as inlineSvg draws it. */
const X = `<svg class="icon icon--x" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
/* One sheet. `id` names the dialog (its title is `${id}-title`),
   `guide` the id of the section the words are from, `href` the address
   More in the guide opens (the button's own),
   `title` and `body` are HTML; `chevron` (the Lucide chevron-right) is
   no longer drawn, since More in the Field Manual is a plain link (the
   board's B1), and is taken so callers need not change. `fromGuide`
   marks the words as the guide's own, which the calm gate counts as
   content, as it does the guide's body (plans/quiet.md, section 5). */
export function sheet({ id, guide, href, title, body, chevron, fromGuide = false }) {
  if (!href) throw new Error(`sheet ${id}: it needs the address More in the guide opens`);
  /* The board's B1 (plans/boards.md, "The Apple way, family B"): the
     grip on a phone, the title large with Close round beside it, the
     words, and More in the Field Manual as a plain link. `chevron` is
     kept for callers; the link is its words alone. */
  void chevron;
  return `<dialog class="dialog info-sheet" id="${esc(id)}" data-guide="${esc(guide)}" aria-labelledby="${esc(id)}-title">`
    + `<div class="sheet__grip info-sheet__grip" aria-hidden="true"></div>`
    + `<div class="dialog__head info-sheet__head">`
    + `<h2 class="dialog__title info-sheet__title" id="${esc(id)}-title">${title}</h2>`
    + `<button type="button" class="dialog__close info-sheet__close" data-closes>${X}<span class="visually-hidden">Close</span></button>`
    + `</div>`
    + `<div class="dialog__body info-sheet__body">`
    + `<div class="info-sheet__text"${fromGuide ? " data-calm-content" : ""}>${body}</div>`
    + `<p class="info-sheet__more"><a class="info-sheet__link" href="${esc(href)}">More in the guide</a></p>`
    + `</div></dialog>`;
}

/* The id of the sheet a page gives the button that leads to the section `guide`. Settings and Stats
   also open over other pages (panels.js), so the page's first folder
   leads the id and two pages never share one. */
export function sheetId(url, guide) {
  const key = String(url || "/").split("/").filter(Boolean)[0] || "home";
  return `${key.replace(/[^\w-]/g, "")}-info-${guide}`;
}

const INFO_LINK = /<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const attr = (attrs, name) => {
  const m = new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`).exec(attrs);
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};
const isInfo = (attrs) => /(?:^|\s)info-btn(?:\s|$)/.test(attr(attrs, "class") || "");

/* A sheet a page writes itself may hold the opening of a section of the
   guide (Settings' i box, release 222: src/_data/settingsCopy.js,
   about): each <span data-guide-opening="id"></span> is filled with that
   section's opening paragraph, as a sheet the build writes is, so the
   guide stays the one source of its words. Its data-note, a group's
   note, follows it unless the opening already says it. Returns { html, filled,
   problems }. */
const OPENING = /<span\b((?:[^>"']|"[^"]*"|'[^']*')*)><\/span>/g;
export function fillOpenings(page, section) {
  const problems = [];
  let filled = 0;
  const html = page.replace(OPENING, (tag, a) => {
    const id = attr(a, "data-guide-opening");
    if (!id) return tag;
    const s = section(id);
    if (s.problem) { problems.push(s.problem); return tag; }
    filled++;
    /* The opening's paragraph, unwrapped: it sits in a line of the box. */
    const text = s.text.trim().replace(/^<p\b[^>]*>/, "").replace(/<\/p>$/, "");
    /* A group's note follows, unless the opening already says it. */
    const note = (attr(a, "data-note") || "").replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const said = (t) => plain(t).toLowerCase().replace(/[.!?]$/, "");
    const tail = note && !said(text).includes(said(note)) ? ` ${note}` : "";
    return `<span data-guide-opening="${esc(id)}">${text}</span>${tail}`;
  });
  return { html, filled, problems };
}

/* An address inside the guide that a button may lead to, /guide/<article>/
   or /guide/<article>/#<id>. The pages of the guide that are lists are
   no article. */
const GUIDE_HREF = /^\/guide\/([\w-]+)\/(?:#([\w-]+))?$/;
const LISTS = new Set(["topics", "a-z", "all"]);
export const isArticleHref = (href) => { const m = GUIDE_HREF.exec(href); return !!m && !LISTS.has(m[1]); };

/* A page's information buttons that lead into the guide and open no
   sheet of the page's own: [{ guide, href }], in page order. `idOf`
   turns a button's address into the id of the heading it names (null
   where the address is no place in the guide). A button whose address
   is an article's but names no heading has `guide: null`. */
export function guideButtons(page, idOf) {
  const out = [];
  for (const m of page.matchAll(INFO_LINK)) {
    const a = m[1];
    if (!isInfo(a) || attr(a, "data-opens")) continue;
    const href = attr(a, "href") || "";
    if (isArticleHref(href)) out.push({ guide: idOf(href), href });
  }
  return out;
}

/* The page with a sheet for each information button that leads into the
   guide: each button names its sheet (data-opens), and the sheets close
   the page's <main>. `section(id)` is guideSection over the built whole
   guide; `idOf` is as for guideButtons. Returns { html, made: [guide
   ids], problems: [words] }. */
export function fillPage(page, url, section, chevron, idOf) {
  const buttons = guideButtons(page, idOf);
  const problems = [];
  for (const b of buttons) if (!b.guide) problems.push(`an information button leads to ${b.href}, which is no heading of the guide`);
  const found = buttons.filter((b) => b.guide);
  const wanted = [...new Set(found.map((b) => b.guide))];
  if (!wanted.length) return { html: page, made: [], problems };
  const sheets = [];
  const done = new Set();
  for (const b of found) {
    if (done.has(b.guide)) continue;
    done.add(b.guide);
    const s = section(b.guide);
    if (s.problem) { problems.push(s.problem); continue; }
    sheets.push(sheet({ id: sheetId(url, b.guide), guide: b.guide, href: b.href, title: s.title, body: s.text, chevron, fromGuide: true }));
  }
  let html = page.replace(INFO_LINK, (tag, a) => {
    if (!isInfo(a) || attr(a, "data-opens")) return tag;
    const href = attr(a, "href") || "";
    const g = isArticleHref(href) ? idOf(href) : null;
    if (!g || !wanted.includes(g)) return tag;
    return `<a${a} data-opens="${sheetId(url, g)}" aria-haspopup="dialog">`;
  });
  const end = html.lastIndexOf("</main>");
  if (end < 0) problems.push("the page has no <main> to hold its sheets");
  else html = html.slice(0, end) + sheets.join("") + html.slice(end);
  return { html, made: wanted, problems };
}
