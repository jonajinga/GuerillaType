/* Ask the guide (plans/live-help.md, L1): the passage index, made from
   the built pages, so it holds exactly what a visitor of this build can
   read. scripts/guide-index.mjs writes it after Eleventy; check-guide
   reads the same functions to test it.

   A page's <main> is cut at each h2 and h3. A section becomes passages
   of about 60 to 150 words, cut at the ends of sentences. Each passage
   keeps its page's title, its heading and an address that lands on the
   heading: the heading's own id, or, on a page whose contents list
   gives headings their ids (auto-toc.js), the id that list makes.

   Three things are done for an article of the guide (plans/guide-wiki.md,
   4.1): a tab's panel is read as passages of its own, under the heading
   and the tab's name in lower case ("Open the Supply Depot, on a phone"),
   without the name repeated in the text; a table's body row is written with
   its headers ("Grade: Rare. Price: 150."), when the table has a header row;
   and the words a person types for it (`asks`, and the other words of
   src/_data/searchSynonyms.js) are added as terms with Settings' keywords'
   weight (addKeys).

   The terms table is a plain keyword index: for each term (terms.js),
   the passages it is in, with a weight that is higher for a word in the
   page's title or the heading. Flat pairs, [passage, weight, passage,
   weight, ...], to keep the file small. */
import { parse } from "./command-index.mjs";
import { termsOf, slugify, termFile, TERM_FILES } from "../../src/assets/js/help/terms.js";
import { helpShows } from "./help-switch.mjs";

const SKIP_TAGS = new Set(["script", "style", "noscript", "template", "svg", "button", "nav", "form", "select", "input", "textarea", "dialog", "aside", "figure", "img", "video", "audio", "iframe", "kbd-hint"]);
const BLOCK = new Set(["p", "li", "dt", "dd", "td", "th", "tr", "blockquote", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "div", "section", "details", "summary", "ul", "ol", "dl", "table", "br", "hr"]);
const MIN_WORDS = 60;
const MAX_WORDS = 150;

const hasClass = (n, c) => (" " + (n.attrs.class || "") + " ").includes(" " + c + " ");
const words = (n) => n.kids.map((k) => (typeof k === "string" ? k : SKIP_TAGS.has(k.tag) ? "" : words(k))).join("");
const clean = (s) => s.replace(/\s+/g, " ").trim();
const hiddenNode = (n) => "hidden" in n.attrs || n.attrs["aria-hidden"] === "true" || hasClass(n, "visually-hidden") || hasClass(n, "print-only") || "data-help-skip" in n.attrs;

function* inside(node) {
  for (const k of node.kids) if (typeof k !== "string") { yield k; yield* inside(k); }
}

/* A table with a header row as one line for each body row, each cell
   after its header: "Grade: Rare. Price: 150." Null for a table with no
   header row, which is read as it stands. */
function tableRows(table, visible) {
  const trs = [...inside(table)].filter((n) => n.tag === "tr" && !hiddenNode(n));
  const cellsOf = (tr) => tr.kids.filter((c) => typeof c !== "string" && (c.tag === "td" || c.tag === "th"));
  const head = trs.find((tr) => { const c = cellsOf(tr); return c.length && c.every((x) => x.tag === "th" && x.attrs.scope !== "row"); });
  if (!head) return null;
  const names = cellsOf(head).map((c) => clean(visible(c)));
  if (!names.some(Boolean)) return null;
  const rows = [];
  for (const tr of trs) {
    if (tr === head) continue;
    const cells = cellsOf(tr).map((c) => clean(visible(c)).replace(/[.!?:]+$/, ""));
    if (!cells.some(Boolean)) continue;
    rows.push(cells.map((c, i) => (names[i] && c ? `${names[i].replace(/[.!?:]+$/, "")}: ${c}` : c)).filter(Boolean).join(". ") + ".");
  }
  return rows;
}

/* The sections of a page: [{ id, heading, text }], in order. Text before
   the first heading belongs to the page itself (no id). */
export function sectionsOf(html, { article = false } = {}) {
  const root = parse(html, { tables: true });
  const all = [...inside(root)];
  const main = all.find((n) => n.tag === "main");
  const titleNode = all.find((n) => n.tag === "h1");
  const title = clean(titleNode ? words(titleNode) : "") || clean(words(all.find((n) => n.tag === "title") || { kids: [] })).replace(/\s*\|\s*GuerillaType$/, "");
  if (!main) return { title, sections: [] };
  /* auto-toc.js gives an id to each heading inside the article's body that
     has none of its own; elsewhere a heading without an id has no address. */
  const tocRoots = [...inside(main)].filter((n) => hasClass(n, "article-body") || "data-toc-root" in n.attrs);
  const inToc = (n) => { for (let x = n; x; x = x.parent) if (tocRoots.includes(x)) return true; return false; };
  const sections = [{ id: "", heading: "", text: [] }];
  const visible = (n) => n.kids.map((k) => (typeof k === "string" ? k : SKIP_TAGS.has(k.tag) || hiddenNode(k) ? "" : visible(k))).join("");
  const walk = (n) => {
    for (const k of n.kids) {
      if (typeof k === "string") { sections[sections.length - 1].text.push(k); continue; }
      if (SKIP_TAGS.has(k.tag) || hiddenNode(k)) continue;
      /* The tab's name is the panel's heading (below), not its text. */
      if (hasClass(k, "gw-tabs__name")) continue;
      /* A panel stands alone: its passages are under the heading it sits
         in, and the tab's name. What comes after it goes on under the
         heading as before. */
      if ("data-gw-tab" in k.attrs) {
        const base = sections[sections.length - 1];
        const under = base.heading || (article ? title : "");
        sections.push({ id: base.id, heading: `${under ? under + ", " : ""}${clean(k.attrs["data-gw-tab"]).toLowerCase()}`, text: [] });
        walk(k);
        sections.push({ id: base.id, heading: base.heading, text: [] });
        continue;
      }
      if (k.tag === "table") {
        const rows = tableRows(k, visible);
        if (rows) { for (const r of rows) sections[sections.length - 1].text.push("\n", r, "\n"); continue; }
      }
      if (k.tag === "h2" || k.tag === "h3") {
        const heading = clean(words(k));
        if (!heading) continue;
        /* Its own id; or, in the article's body, the one its contents list
           gives it; or else the id of the nearest element around it, such
           as an entry of What's new (<li id="release-362">). */
        let id = k.attrs.id || (inToc(k) ? slugify(heading) : "");
        for (let x = k.parent; !id && x && x !== main; x = x.parent) id = x.attrs.id || "";
        sections.push({ id, heading, text: [] });
        continue;
      }
      if (BLOCK.has(k.tag)) sections[sections.length - 1].text.push("\n");
      walk(k);
      if (BLOCK.has(k.tag)) sections[sections.length - 1].text.push("\n");
    }
  };
  walk(main);
  return {
    title,
    sections: sections.map((s) => ({ id: s.id, heading: s.heading, text: s.text.join("").split(/\n+/).map(clean).filter(Boolean).join("\n") }))
      .filter((s) => s.text),
  };
}

/* A section's text in passages of MIN_WORDS to MAX_WORDS words, cut at
   the end of a sentence or a line. */
export function cut(text) {
  const pieces = text.split("\n").flatMap((line) => line.match(/[^.!?]+(?:[.!?]+["')\]]*|$)\s*/g) || [line]).map(clean).filter(Boolean);
  const out = [];
  let cur = [], n = 0;
  for (const p of pieces) {
    const w = p.split(" ").length;
    if (n && n + w > MAX_WORDS) { out.push(cur.join(" ")); cur = []; n = 0; }
    cur.push(p); n += w;
  }
  if (cur.length) {
    if (n < MIN_WORDS / 2 && out.length) out[out.length - 1] += " " + cur.join(" ");
    else out.push(cur.join(" "));
  }
  return out;
}

/* One page's passages. `url` is the page's address, such as /privacy/.
   An article of the guide (`article`) opens with its title and its
   opening paragraph, not under a heading of its own: those passages are
   filed under the article's title as their heading, which is where the
   guide's first section, with the same words for its title, put them. */
export function passagesOf(url, html, { article = false } = {}) {
  const { title, sections } = sectionsOf(html, { article });
  const out = [];
  for (const s of sections) {
    if (article && !s.heading) s.heading = title;
    /* A scrap of a few words, such as a page's own line before its first
       heading, answers nothing. */
    /* A passage that opens with its own heading's words has them once: the
       heading is kept beside the text, and saying it twice only weighs the
       index down (the index's ceiling, check-guide). */
    const lead = (t) => { for (const h of [s.heading, title]) if (h && (t.startsWith(h + " ") || t.startsWith(h + "\n"))) return t.slice(h.length + 1); return t; };
    for (const text of cut(s.text)) if (text.split(" ").length >= 8) out.push({ url: s.id ? `${url}#${s.id}` : url, title, heading: s.heading, text: lead(text) });
  }
  return out;
}

/* Settings' own words, from settings-copy.js: each control's label and
   hint, as a passage that links to the control on the Settings page, and
   its search words from settings-meta.js as terms.
   A control marked for the build with accounts is left out of the other. */
export function settingsPassages(copy, accounts, keywords = {}) {
  const out = [];
  for (const cat of copy.categories) {
    if (cat.accountsOnly && !accounts) continue;
    if (!helpShows(cat, accounts)) continue;   // Ask the guide's own switch, while it is put away (src/_data/site.js, help)
    for (const g of cat.groups || []) {
      if (g.accountsOnly && !accounts) continue;
      if (!helpShows(g, accounts)) continue;
      for (const [id, c] of Object.entries(g.controls || {})) {
        if (c.accountsOnly && !accounts) continue;
        if (!helpShows(c, accounts)) continue;
        if (!c.label || !c.hint) continue;
        const plain = (s) => clean(String(s).replace(/<[^>]+>/g, "").replace(/\{[a-z]+\}/g, "many"));
        const choices = (c.choices || []).filter((o) => accounts || !o.accountsOnly).map((o) => plain(o.label)).filter(Boolean);
        const text = plain(c.hint) + (choices.length ? ` The choices: ${choices.join(", ")}.` : "") + (c.oldNames && c.oldNames.length ? ` Once called ${c.oldNames.map(plain).join(", ")}.` : "");
        /* The other words a person might look for it by (settings-meta.js,
           KEYWORDS), Settings' own search, as terms only. */
        out.push({ url: `/settings/#${id}`, title: "Settings", heading: `${plain(cat.title)}: ${plain(c.label)}`, text, keys: keywords[id] || "" });
      }
    }
  }
  return out;
}

/* The words a person types, as terms of the passages they should find
   (the same weight as Settings' keywords):
     asks      { "/guide/<slug>/": ["how do I get coins", ...] }: every
               passage of that article takes them;
     synonyms  [[typed word, the site's word], ...], as
               src/_data/searchSynonyms.js: a passage that has the site's
               word among its terms takes the typed word's terms, those it
               does not have already.
   The question's own words are what search matches (terms.js), so this
   changes neither rank() nor the account service. */
export function addKeys(passages, { asks = {}, synonyms = [] } = {}) {
  const pairs = synonyms.map(([typed, site]) => ({ typed: [...new Set(termsOf(typed))], site: [...new Set(termsOf(site))] })).filter((p) => p.typed.length && p.site.length);
  for (const p of passages) {
    const keys = [p.keys || "", ...(asks[p.url.split("#")[0]] || [])];
    /* The asks count as the passage's own words here, so a passage that has
       the site's word only through an ask still gets the typed word. */
    const own = new Set([...termsOf(p.text), ...termsOf(p.heading), ...termsOf(p.title), ...keys.flatMap((k) => termsOf(k))]);
    /* What's new is history: its entries keep their own words only, and
       the other words go to the pages that explain how the site works. */
    if (!p.url.startsWith("/changelog/")) for (const pair of pairs) if (pair.site.every((t) => own.has(t))) keys.push(pair.typed.filter((t) => !own.has(t)).join(" "));
    p.keys = keys.filter(Boolean).join(" ");
  }
  return passages;
}

/* The whole index from its passages: ids, and the terms table. */
export function buildIndex(passages, built = new Date().toISOString()) {
  const terms = new Map();
  passages.forEach((p, i) => {
    p.id = i + 1;
    const w = new Map();
    const add = (list, k) => { for (const t of list) w.set(t, (w.get(t) || 0) + k); };
    add(termsOf(p.text), 1);
    add(new Set(termsOf(p.heading)), 4);
    add(new Set(termsOf(p.title)), 1);
    if (p.keys) add(new Set(termsOf(p.keys)), 2);
    for (const [t, n] of w) {
      if (!terms.has(t)) terms.set(t, []);
      terms.get(t).push(i, Math.min(12, n));
    }
  });
  return {
    built,
    /* A passage is known by its place in this list (the terms table says
       the place), so it carries no id of its own: one fewer field in each. */
    passages: passages.map(({ url, title, heading, text }) => ({ url, title, heading, text })),
    terms: Object.fromEntries([...terms].sort((a, b) => (a[0] < b[0] ? -1 : 1))),
  };
}

/* The index in parts (plans/guide-wiki.md, "The index in parts"): the
   passages' texts leave the index for files of their own, PER passages
   to a file, so the index a question reads stays small however long the
   guide grows. The account service reads the files of the passages a
   question chose (workers/api/src/help/index-read.ts, withTexts), and
   still reads an index whose passages carry their texts. */
export const PER = 100;
/* The terms leave it too (W6): TERM_FILES files, a term in the file its
   letters name (help/terms.js, termFile), so the index a question reads
   holds the passages' addresses and headings and nothing else. The
   service reads the files of a question's own terms (withTerms), and
   still reads an index that carries its terms. */
export function splitIndex(index, per = PER, termFiles = TERM_FILES) {
  const parts = [];
  for (let i = 0; i < index.passages.length; i += per) parts.push({ built: index.built, texts: index.passages.slice(i, i + per).map((p) => p.text) });
  const termParts = Array.from({ length: termFiles }, () => ({ built: index.built, terms: {} }));
  for (const [t, list] of Object.entries(index.terms)) termParts[termFile(t, termFiles)].terms[t] = list;
  return {
    index: { built: index.built, per, termFiles, passages: index.passages.map(({ url, title, heading }) => ({ url, title, heading })) },
    parts,
    termParts,
  };
}
/* The whole index again, texts and all, from the index and its parts:
   what the gates read. */
export function joinIndex(index, readPart, readTerms) {
  let whole = index;
  if (index.termFiles && !index.terms) {
    if (!readTerms) throw new Error("guide index: its terms are in files, and no reader was given for them");
    const terms = {};
    for (let n = 0; n < index.termFiles; n++) {
      const part = readTerms(n);
      if (!part || part.built !== index.built || !part.terms) throw new Error(`guide index: the terms file ${n} is missing or of another build`);
      for (const [t, list] of Object.entries(part.terms)) { if (termFile(t, index.termFiles) !== n) throw new Error(`guide index: the term "${t}" is in file ${n}, not its own`); terms[t] = list; }
    }
    whole = { ...index, terms };
  }
  if (!whole.per) return whole;
  const texts = [];
  for (let n = 0; n * whole.per < whole.passages.length; n++) { const part = readPart(n); if (!part || part.built !== whole.built) throw new Error(`guide index: part ${n} is missing or of another build`); texts.push(...part.texts); }
  if (texts.length !== whole.passages.length) throw new Error(`guide index: ${texts.length} texts for ${whole.passages.length} passages`);
  return { ...whole, passages: whole.passages.map((p, i) => ({ ...p, text: texts[i] })) };
}
