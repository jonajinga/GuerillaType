/* The reader page, /read/ (src/read.njk; the owner's request of 2
   November 2026). The address names the text: ?quote=, ?idiom=,
   ?parable= or ?poem= with its id, or ?book=<slug> with &ch= for the
   chapter; &p= opens at a paragraph, and &view=paragraph shows that
   paragraph alone. Without &p= the reader opens where it was left
   (engine/reading.js). The address follows the reader: the chapter, the
   paragraph and the view, so a reload comes back to them.

   An item comes from its kind's file in /data/, the one its page and the
   practice page read. A book comes a chapter at a time: its outline,
   then the part of the book that holds the chapter
   (scripts/lib/book-parts.mjs), as the practice page loads it.

   Type this book, in More, goes to the practice page with the spot in
   the address (&at=, practice-boot.js resumeAt): the page types the text
   from the paragraph being read.

   The reader page marks where typing stopped in the text, and a book's
   typed paragraphs (reader.js, `typing`); without &p= it opens there when
   typing is newer than reading (the owner's request of 8 November 2026:
   a person's place kept to the character).

   A Wikipedia article (?wiki=<lang>:<pageId>, the owner's answers of 7
   November 2026) is read as a book whose chapters are its sections, and
   called its pages (the owner's request of 8 November 2026): the
   revision this person reads, from this device's copy or through the
   site's relay (wikipedia/client.js), with its picture when its license
   allows, Wikipedia's attribution under it, and a note when a newer
   version exists. */

import { isShared, poemHref, poemById, poemNow, poemMovedTo, gonePoem } from "../engine/poem-store.js";
import { loadLinks, linkText, authorLinksHtml } from "../util/work-links.js";
import { workName } from "../engine/piece-target.js";
import { mountReader, menuRow } from "../reader/reader.js";
import { icon } from "../util/icons.js";
import { getActive } from "../profiles.js";
import { itemDoc, practiceHref, KIND_INFO } from "../reader/doc.js";
import { bookStructureSig } from "../engine/book-structure.js";
import { bookPlace, typedShare } from "../engine/resume-spot.js";
import { siblingsOf } from "../reader/siblings.js";
import { dataUrl } from "../engine/data-url.js";

const q = new URLSearchParams(location.search);
const host = document.getElementById("reader-host");
const backLabel = document.getElementById("reader-back-label");
/* A quote has no page of its own: its way back is the page it came from, or the list (release 284). */
if (new URLSearchParams(location.search).get("quote")) import("../util/back-trail.js").then((m) => m.applyBackTrail(document.getElementById("reader-back"), backLabel, "quotes")).catch(() => {});
const SITE = document.title.replace(/^.*\|\s*/, "");

function say(html) {
  host.innerHTML = `<p class="reader__status">${html}</p>`;
}
async function json(url) {
  const r = await fetch(url, { cache: "default" });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}
/* &zen=1, from Read on a book's page (or a poem's, a parable's or an
   idiom's), opens the text in Zen (the owner's request of 22 November
   2026). The way back stays where the page drew it, and the reader's
   row of tools rises into its line, More at the right (reader.css). */
const mount = (h, opts) => mountReader(h, { zen: q.get("zen") === "1", ...opts });

/* The address follows the reader's place and view. */
function follow({ ch, para, view }) {
  const u = new URL(location.href);
  if (u.searchParams.has("book") || u.searchParams.has("wiki") || u.searchParams.has("song") || u.searchParams.has("eb") || u.searchParams.has("rhyme") || u.searchParams.has("twister")) u.searchParams.set("ch", String(ch || 0));
  u.searchParams.set("p", String(para || 0));
  if (view === "paragraph") u.searchParams.set("view", "paragraph"); else u.searchParams.delete("view");
  try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
}
const VIEW = q.get("view") === "paragraph" ? "paragraph" : "chapter";
/* &hl= names a highlight to show (the highlights page's Go to and Find
   it again; highlights/reader-hl.js). */
const HL = /^h_[a-z0-9]{6,24}$/.test(q.get("hl") || "") ? q.get("hl") : null;
const whole = (v) => { const n = parseInt(v, 10); return Number.isInteger(n) && n >= 0 ? n : null; };
const SLUG = /^[a-z0-9-]{1,120}$/;
const ID = /^[A-Za-z0-9._-]{1,120}$/;

/* The names and works in the reader's bylines as links to their pages
   here (util/work-links.js; the owner's request of 9 November 2026),
   once /data/links.json is here: `names` and `works` as linkText takes
   them. `title`: the heading names a person (a self-talk line's
   writer), linked as well. */
function linkBylines(spec, title) {
  loadLinks().then((L) => {
    if (!L) return;
    const plain = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    host.querySelectorAll(".reader__byline").forEach((el) => {
      if (el.querySelector("a")) return;
      const html = linkText(L, el.textContent, spec);
      if (html !== plain(el.textContent)) el.innerHTML = html;
    });
    const h = title && host.querySelector(".reader__title");
    if (h && h.textContent === title && !h.querySelector("a")) {
      const html = authorLinksHtml(L, title);
      if (html !== plain(title)) h.innerHTML = html;
    }
  }).catch(() => {});
}

async function openBook(slug) {
  /* A book withdrawn from the library says so (engine/gone-books.js). */
  const { GONE_BOOK, goneBook } = await import("../engine/gone-books.js");
  if (goneBook(slug)) { say(`${GONE_BOOK} Choose another in the <a href="/library/">library</a>.`); return; }
  const base = `/data/books/${encodeURIComponent(slug)}/`;
  let index;
  try {
    index = await json(dataUrl(base + "index.json"));
  } catch {
    say(`This book did not load. Check your connection and reload the page, or choose a book in the <a href="/library/">library</a>.`);
    return;
  }
  const chapters = (index.chapters || []).map((c) => ({ title: c.title || "", n: c.n || 0, part: c.part }));
  if (!chapters.length) { say(`This book has no chapters to read. Choose another in the <a href="/library/">library</a>.`); return; }
  const parts = new Map();
  const load = async (ch) => {
    const c = chapters[ch];
    if (!c) return [];
    /* A book in one part carries it in its outline (book-parts.mjs). */
    if (!parts.has(c.part) && c.part === 0 && index.text && Array.isArray(index.text.chapters)) parts.set(0, Promise.resolve(index.text));
    if (!parts.has(c.part)) parts.set(c.part, json(dataUrl(`${base}${c.part}.json`)).catch((e) => { parts.delete(c.part); throw e; }));
    const part = await parts.get(c.part);
    const raw = part.chapters[ch - part.first] || [];
    return raw.map((x) => (typeof x === "string" ? x : String((x && x.text) || "")));
  };
  /* A bare title ("Poetry") stands alone here and in the tab, so it
     carries its author (`alone`, lib/book-title.js). */
  const alone = index.alone || index.title;
  if (backLabel && index.title) backLabel.textContent = `Back to ${alone}`;
  /* A short story's, a speech's or a play's outline names its page
     (src/_data/stories.js, speeches.js, plays.js); the link the page drew before
     this loaded points at /library/. */
  const backA = document.getElementById("reader-back");
  if (backA && typeof index.home === "string" && /^\/(stories|speeches|plays)\/[a-z0-9-]+\/$/.test(index.home)) backA.href = index.home;
  document.title = `${alone} (reader) | ${SITE}`;
  const sig = bookStructureSig(chapters.map((c) => ({ title: c.title, paragraphs: { length: c.n } })));
  const ch = whole(q.get("ch"));
  const para = whole(q.get("p"));
  mount(host, {
    kind: "book",
    id: slug,
    heading: 1,
    book: { slug, title: index.title, author: index.author, chapters, sig, load },
    open: ch != null ? { ch: Math.min(ch, chapters.length - 1), para } : null,
    view: VIEW,
    typing: true,
    hrefFor: (s) => practiceHref("book", slug, s.at, { ch: s.ch, page: s.page }),
    onChapter: (c) => {
      const u = new URL(location.href);
      u.searchParams.set("ch", String(c));
      try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    },
    onPlace: follow,
    findHighlight: HL,
  });
  linkBylines({ names: [index.author] });
  soundButton();
}

async function openItem(kind, id) {
  const info = KIND_INFO[kind];
  if (kind === "poem" && gonePoem(id)) { location.replace(poemMovedTo(id)); return; }
  if (kind === "poem" && poemNow(id) !== id) {
    q.set(kind, poemNow(id));
    try { history.replaceState(history.state, "", `/read/?${q}`); } catch {}
    return openItem(kind, poemNow(id));
  }
  let all;
  try {
    all = kind === "poem" && isShared(id) ? [await poemById(id)] : await json(info.file);
  } catch {
    say(`This ${info.one} did not load. Check your connection and reload the page.`);
    return;
  }
  const item = Array.isArray(all) ? all.find((x) => x && x.id === id) : null;
  /* A poem that was listed twice opens as the one that was kept. */
  const kept = !item && Array.isArray(all) ? all.find((x) => x && Array.isArray(x.was) && x.was.includes(id)) : null;
  if (kept) {
    q.set(kind, kept.id);
    try { history.replaceState(history.state, "", `/read/?${q}`); } catch {}
    return openItem(kind, kept.id);
  }
  /* A quote taken off the site says so (engine/gone-quotes.js). */
  if (!item && kind === "quote") {
    const { goneQuoteIds, GONE_MESSAGE } = await import("../engine/gone-quotes.js");
    if ((await goneQuoteIds()).has(id)) { say(`${GONE_MESSAGE} Pick another from the <a href="/quotes/">quotes</a>.`); return; }
  }
  if (!item) {
    say(`There is no such ${info.one} in the library. Find one in <a href="/${info.list}/">${info.list === "poetry" ? "poetry" : "the " + info.list}</a>.`);
    return;
  }
  const doc = itemDoc(kind, item);
  const name = kind === "quote" ? `A quote by ${item.author || "an unknown author"}` : kind === "idiom" ? `The idiom ${item.text}` : item.title;
  document.title = `${kind === "quote" || kind === "idiom" ? name : item.title} (reader) | ${SITE}`;
  const para = whole(q.get("p"));
  /* The quotes (poems, idioms, parables) either side, in their list's
     order, as the item's own page goes from one to the next. */
  const items = all.filter((x) => x && x.id && x.text);
  const titles = new Map(items.map((x) => [x.id, x.title || (x.text.length > 60 ? x.text.slice(0, 59).trimEnd() + "…" : x.text)]));
  const siblings = siblingsOf(kind, id, items.map((x) => x.id), (x) => `/read/?${kind}=${encodeURIComponent(x)}`, (x) => titles.get(x));
  mount(host, {
    kind,
    id,
    heading: 1,
    doc,
    siblings,
    srTitle: name,
    open: para != null ? { para } : null,
    view: VIEW,
    typing: true,
    hrefFor: (s) => practiceHref(kind, id, s.at),
    onPlace: follow,
    findHighlight: HL,
    more: itemMore(kind, item),
  });
  /* A quote's or a poem's author and work; a fable's work, whose
     author is Aesop (lib/authors.js). */
  linkBylines({ names: kind === "parable" ? [] : [item.author], works: item.source ? [[item.source, kind === "parable" ? "Aesop" : item.author || "", `${kind}:${id}`, workName(item.source)]] : [] });
  soundButton();
}

/* What a quote, an idiom, a poem or a parable adds to the reader's More
   (plans/quiet.md, answer 7, as on the item's own page,
   partials/corpus/detail-actions.njk): Save to my texts, Share, and a
   quote's favorite and rating (marks-ui.js). No quote has a page of its
   own (notes/quotes.md), so the reader is where those two are kept, as
   well as on a quote's results card. */
function itemMore(kind, item) {
  const rows = [];
  const save = menuRow("button", "file-plus", "Save to my texts", "more-menu__item--rule reader__save");
  const title = item.title || (kind === "idiom" ? item.text : kind === "quote" ? `A quote by ${item.author || "an unknown author"}` : item.id);
  save.addEventListener("click", async () => {
    save.disabled = true;
    const [{ saveText }, { toast }] = await Promise.all([import("../engine/custom-text.js"), import("../util/dom.js")]);
    try {
      await saveText({
        title,
        raw: Array.isArray(item.text) ? item.text.join("\n") : item.text,
        meta: {
          kind, sourceId: item.id, title: item.title || null, author: item.author || null,
          year: item.year || null, source: item.source || null, sourceKind: item.sourceKind || null,
          credit: item.credit || null, sourceYear: kind === "parable" ? item.year || null : item.sourceYear || null,
          meaning: item.meaning || null, moral: item.moral || null, moralSource: item.moralSource || null,
        },
      });
      toast(`Saved "${title}" to your texts.`);
    } catch (e) {
      toast((e && e.message) || "That could not be saved to your texts. Try again.", "bad");
    } finally {
      save.disabled = false;
    }
  });
  rows.push(save);
  /* Share: the item's own page, or for a quote this address. */
  const share = menuRow("button", "share-2", "Share", "reader__share");
  const one = String(item.text || "").replace(/\s+/g, " ").trim();
  const cut = one.length > 160 ? one.slice(0, 159).trimEnd() + "…" : one;
  const page = kind === "quote" ? `/read/?quote=${encodeURIComponent(item.id)}` : kind === "poem" ? poemHref(item.id) : `/${KIND_INFO[kind].dir}/${encodeURIComponent(item.id)}/`;
  share.setAttribute("data-share", "");
  share.dataset.shareTitle = kind === "quote" ? `A quote by ${item.author || "an unknown author"}` : kind === "poem" && item.author ? `${item.title} by ${item.author}` : title;
  share.dataset.shareText = kind === "idiom" && item.meaning ? `${one}: ${item.meaning}` : cut;
  share.dataset.shareUrl = location.origin + page;
  share.dataset.shareImage = location.origin + (kind === "quote" ? "/og/quotes.png" : `/og/${kind}s.png`);
  share.dataset.shareKind = kind;
  rows.push(share);
  /* A quote's favorite and rating, and since 14 November 2026 a poem's,
     an idiom's or a parable's (kept apart from the quotes', engine/
     social.js), as their own pages have them in More. */
  if (kind === "quote" || kind === "poem" || kind === "idiom" || kind === "parable") {
    /* Drawn here, so marks-ui.js wires them as they are (its "drawn"
       shape): the favorite as a row that stays open, the five stars under it. */
    const el = document.createElement("div");
    el.className = "reader__quote-marks quote-marks";
    const fav = menuRow("button", "heart", "Favorite", "quote-marks__fav");
    fav.setAttribute("data-quote-fav", "");
    fav.setAttribute("data-keep-open", "");
    fav.setAttribute("aria-pressed", "false");
    const stars = document.createElement("span");
    stars.className = "quote-marks__stars";
    stars.setAttribute("role", "radiogroup");
    stars.setAttribute("aria-label", `Your rating of this ${kind}`);
    stars.innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" class="quote-marks__star" role="radio" data-rate="${n}" aria-checked="false" aria-label="${n} ${n === 1 ? "star" : "stars"}"${n === 1 ? "" : ' tabindex="-1"'}>${icon("star")}</button>`).join("");
    el.append(fav, stars);
    import("../marks-ui.js").then((m) => m.mountQuoteMarks(el, item.id, kind)).catch(() => el.remove());
    rows.push(el);
    /* Add to collection (release 44), under the favorite as on the
       item's own page: More closes, then the sheet of your collections
       opens (collect-ui.js, loaded with the first press). */
    const collect = menuRow("button", "list-plus", "Add to collection", "reader__collect");
    collect.addEventListener("click", () => {
      const more = host.querySelector(".reader__more");
      import("../collect-ui.js").then((m) => m.openCollectSheet({ kind, id: item.id }, more)).catch(() => {});
    });
    rows.push(collect);
  }
  /* A quote's own board (release 37; plans/boards.md, Q1), in a build
     with accounts: hidden until the account service has answered for
     it, so an older service, or a quote with no board, shows nothing. */
  if (kind === "quote" && item.id && document.querySelector('meta[name="gt-api"]')) {
    const board = menuRow("a", "trophy", "See the board", "reader__quote-board");
    board.href = `/leaderboards/?board=${encodeURIComponent(item.id)}`;
    board.hidden = true;
    import("../lb/quote-board.js").then((m) => m.revealWhenAnswered(board, item.id)).catch(() => {});
    rows.push(board);
  }
  /* Suggest to a friend (release 57), for a quote, in a build with
     accounts: signed in only (social/suggest.js; main.js opens it). */
  if (kind === "quote" && /^[a-z0-9][a-z0-9-]{0,119}$/.test(String(item.id || "")) && document.querySelector('meta[name="gt-api"]')) {
    const suggest = menuRow("button", "hand-heart", "Suggest to a friend", "reader__suggest");
    suggest.setAttribute("data-signed-in-only", "");
    suggest.setAttribute("data-suggest", "");
    suggest.dataset.suggestItem = JSON.stringify({ kind: "quote", id: item.id });
    rows.push(suggest);
  }
  return rows;
}

/* The background sound's button (bg-sound-ui.js;
   notes/reading-features-plan.md, part C), only while a sound is chosen,
   and its script loaded only then. In the site's header, as the typing
   test's is, never in the reader's row (the owner's request of 22
   November 2026: sound only ever in the header). */
function soundButton() {
  const chosen = ((getActive() || {}).preferences || {}).bgSound;
  if (!chosen || chosen === "off") { document.documentElement.removeAttribute("data-bg-sound"); try { localStorage.removeItem("tt:bg"); } catch {} return; }
  const slot = document.getElementById("header-slot");
  if (!slot) return;
  slot.setAttribute("data-sound-only", "");
  import("../bg-sound-ui.js").then((m) => m.mountReaderBg(slot, null)).catch(() => {});
}

/* ── A Wikipedia article ── */
const WIKI = /^([a-z]{2,3}):([1-9]\d{0,11})$/;
async function openWiki(lang, id) {
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = "/wikipedia/";
  if (backLabel) backLabel.textContent = "Back to Wikipedia";
  /* The tab's title does not name the article: the analytics script reads
     the title with every page view. */
  document.title = `A Wikipedia article (reader) | ${SITE}`;
  say("Loading the article.");
  const [client, credit, store] = await Promise.all([import("../wikipedia/client.js"), import("../wikipedia/credit.js"), import("../wikipedia/store.js")]);
  let got;
  try {
    got = await client.loadArticle(lang, id, { rev: Number(q.get("rev")) || null });
  } catch (e) {
    say(client.failureText(e && e.kind));
    return;
  }
  show(got.article, got);

  function show(a, { about, newer }) {
    const key = `${lang}:${id}`;
    store.noteOpened({ lang, id, title: a.title, key: a.key, rev: a.rev, paras: a.chapters.map((x) => x.paragraphs.length), chars: a.chapters.reduce((n, x) => n + x.paragraphs.reduce((m, p) => m + String(p.text || "").length, 0), 0) });
    const sig = bookStructureSig(a.chapters);
    const slug = store.wikiSlug(lang, id);
    const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const c = credit.creditHtml(a);

    /* Above the text: the picture and its credit, the article's short
       description, its length, and the introduction to type alone. */
    const lead = document.createElement("div");
    lead.className = "reader__wiki";
    lead.dataset.wiki = key;
    lead.dataset.rev = String(a.rev);
    let html = "";
    if (newer) {
      html += `<p class="reader__wiki-newer" role="status">A newer version of this article is on Wikipedia. You are reading the version you started on. <button type="button" class="btn btn--small" data-wiki-newer>Get the newer version</button></p>`;
    }
    const pic = a.picture;
    if (pic && pic.width && pic.height) {
      html += `<figure class="reader__wiki-picture"><img src="${esc(client.pictureUrl(lang, id))}" alt="" width="${pic.width}" height="${pic.height}" decoding="async" loading="lazy"><figcaption>${c.picture}</figcaption></figure>`;
    }
    const facts = [];
    if (a.description) facts.push(esc(a.description[0].toUpperCase() + a.description.slice(1)));
    facts.push(`${a.chapters.length === 1 ? "One page" : `${a.chapters.length} pages`}, ${Math.round(a.words).toLocaleString("en-US")} words`);
    html += `<p class="reader__byline reader__wiki-facts">${facts.join(" · ")}</p>`;
    /* How far typing has come, as Recent articles says it, and the way
       back to that very character (the practice page finds it:
       practice-boot.js, continueWiki). */
    const counts = a.chapters.map((x) => x.paragraphs.length);
    const place = bookPlace(null, slug, sig);
    const share = typedShare(null, slug, counts, sig);
    /* Continue typing, Type the introduction and Read it on Wikipedia
       are rows of the reader's More. */
    const more = [];
    if (place || share.done) {
      let pg = place && place.ch < counts.length ? place.ch : 0;
      if (place && place.kind === "after" && place.para + 1 >= counts[pg] && pg + 1 < counts.length) pg++;
      /* "Page 2/9 · 40% typed" to see, the words for a screen reader (the card rules of 9 December 2026). */
      html += `<p class="reader__byline reader__wiki-progress" data-wiki-progress><span aria-hidden="true">Page ${pg + 1}/${counts.length} · ${share.pct}% typed</span><span class="visually-hidden" data-wiki-said>Typing: page ${pg + 1} of ${counts.length}, ${share.pct}% typed.</span></p>`;
      if (place) {
        const go = menuRow("a", "keyboard", "Continue typing", "more-menu__item--rule");
        go.href = `/practice/?book=${encodeURIComponent(slug)}`;
        go.setAttribute("data-wiki-continue", "");
        more.push(go);
      }
    }
    const intro = menuRow("a", "keyboard", "Type the introduction", more.length ? "" : "more-menu__item--rule");
    intro.href = `${practiceHref("book", slug, 0, { ch: 0, page: 0 })}&intro=1`;
    intro.setAttribute("data-wiki-intro", "");
    const away = menuRow("a", "book-open-text", "Read it on Wikipedia", "");
    away.href = client.articleUrl(lang, a.key);
    away.rel = "noopener";
    away.setAttribute("data-wiki-link", "");
    more.push(intro, away);
    lead.innerHTML = html;

    /* Under the text: Wikipedia's attribution, for every article. */
    const foot = document.createElement("footer");
    foot.className = "reader__wiki-credit";
    foot.innerHTML = `<p>${c.line}</p>`;

    if (backLabel) backLabel.textContent = "Back to Wikipedia";
    const ch = whole(q.get("ch"));
    const para = whole(q.get("p"));
    const reader = mount(host, {
      kind: "wiki",
      id: key,
      heading: 1,
      source: `wiki:${key}:${a.rev}`,
      lead,
      foot,
      more,
      book: {
        slug,
        title: a.title,
        author: "",
        /* Its sections are called its pages. */
        unit: "page",
        chapters: a.chapters.map((x) => ({ title: x.title, n: x.paragraphs.length })),
        sig,
        load: async (n) => (a.chapters[n] ? a.chapters[n].paragraphs.map((p) => p.text) : []),
        /* For a highlight (highlights/reader-hl.js): the version it was
           made on, and the article's address for its copied quote. The
           highlight itself is filed under the article ("wiki:<lang>:<id>",
           the reader's kind and id), not the version, so it is found
           again in a newer one. */
        rev: a.rev,
        link: client.articleUrl(lang, a.key),
      },
      /* A highlight's link from /highlights/ goes to it here too. */
      findHighlight: HL,
      open: ch != null ? { ch: Math.min(ch, a.chapters.length - 1), para } : null,
      view: VIEW,
      typing: true,
      hrefFor: (spec) => practiceHref("book", slug, spec.at, { ch: spec.ch, page: spec.page }),
      onChapter: (n) => {
        const u = new URL(location.href);
        u.searchParams.set("ch", String(n));
        try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
      },
      onPlace: follow,
    });
    /* A picture that does not come (the relay out of reach) goes, with
       its credit, rather than leave an empty box. */
    const img = lead.querySelector(".reader__wiki-picture img");
    if (img) img.addEventListener("error", () => { const f = img.closest("figure"); if (f) f.remove(); }, { once: true });
    const btn = lead.querySelector("[data-wiki-newer]");
    if (btn) btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Getting the newer version";
      let next;
      try { next = await client.loadRevision(lang, newer, about); } catch (e) {
        btn.disabled = false;
        btn.textContent = "Get the newer version";
        const p = btn.closest("p");
        if (p) p.insertAdjacentHTML("beforeend", ` <span>${client.failureText(e && e.kind)}</span>`);
        return;
      }
      const place = reader.place();
      reader.destroy();
      carryPlace(a, next, place);
      show(next, { about, newer: null });
    });
  }

  /* The place in the version left, found again in the newer one: the
     same paragraph in the chapter of the same name, else the start of
     that chapter, else the start. Saved against the newer one's
     structure, so the reader opens there. */
  function carryPlace(from, to, place) {
    if (!place) return;
    const old = from.chapters[place.ch];
    const at = old ? to.chapters.findIndex((x) => x.title === old.title) : -1;
    if (at < 0) return;
    const text = old.paragraphs[place.para] ? old.paragraphs[place.para].text : "";
    let p = to.chapters[at].paragraphs.findIndex((x) => x.text === text);
    if (p < 0 && text) p = to.chapters[at].paragraphs.findIndex((x) => x.text.slice(0, 60) === text.slice(0, 60));
    import("../engine/reading.js").then(({ saveReadPlace }) => saveReadPlace("wiki", `${lang}:${id}`, { ch: at, para: Math.max(0, p), sig: bookStructureSig(to.chapters) }));
    const u = new URL(location.href);
    u.searchParams.set("ch", String(at));
    u.searchParams.set("p", String(Math.max(0, p)));
    try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    q.set("ch", String(at));
    q.set("p", String(Math.max(0, p)));
  }
}

/* ── A song (notes/songs.md) ──
   It has no page of its own: its words come from the songs' files
   (songs/data.js), and it is read as a book of one chapter, or of a few
   parts for a long ballad. Its source is not shown where it is read (the
   owner's rule: no credit where people read or type); the results card's
   Details names it after a run, and /license/ lists every collection. */
async function openSong(id) {
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = "/songs/";
  if (backLabel) backLabel.textContent = "Back to songs";
  say("Loading the song.");
  const m = await import("../songs/data.js");
  let s;
  try { s = await m.loadSong(id); } catch {
    say(`This song did not load. Check your connection and reload the page, or choose another from the <a href="/songs/">songs</a>.`);
    return;
  }
  if (!s) {
    say(`There is no song at this address. Choose one from the <a href="/songs/">songs</a>.`);
    return;
  }
  document.title = `${s.title} (reader) | ${SITE}`;
  const slug = `song:${id}`;
  const chapters = s.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs }));
  const sig = bookStructureSig(chapters);
  const ch = whole(q.get("ch"));
  const para = whole(q.get("p"));
  /* The songs either side, in the list's order (/data/songs.json, the
     list's own order). */
  const siblings = json("/data/songs.json").then((rows) => {
    const list = Array.isArray(rows) ? rows.filter((r) => r && r.id) : [];
    const titles = new Map(list.map((r) => [r.id, r.title || ""]));
    return siblingsOf("song", id, list.map((r) => r.id), (x) => m.songReadUrl(x), (x) => titles.get(x));
  });
  mount(host, {
    kind: "song",
    siblings,
    id,
    heading: 1,
    book: {
      slug,
      title: s.title,
      author: m.songByline(s),
      unit: "part",
      single: chapters.length === 1,
      chapters: chapters.map((c) => ({ title: chapters.length > 1 ? c.title : "", n: c.paragraphs.length })),
      sig,
      load: async (n) => (chapters[n] ? chapters[n].paragraphs.map((p) => p.text) : []),
    },
    findHighlight: HL,
    open: ch != null || para != null ? { ch: Math.min(ch || 0, chapters.length - 1), para } : null,
    view: VIEW,
    typing: true,
    hrefFor: (spec) => practiceHref("book", slug, spec.at, { ch: spec.ch, page: spec.page }),
    onChapter: (n) => {
      const u = new URL(location.href);
      u.searchParams.set("ch", String(n));
      try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    },
    onPlace: follow,
  });
  linkBylines({ names: [s.writer, s.music] });
  soundButton();
}

/* ── An article of the 1911 encyclopedia (release 264; notes/eb1911.md) ──
   Opened as a song is: no page of its own, its words from the
   encyclopedia's files (eb1911/data.js), read as a book whose chapters
   are its sections. This is the article's page: before the text, what
   it is and where it was printed (the encyclopedia credited, as the
   owner asked, with the reminder that it is a reference of 1911), how
   long it takes to type, at the person's own speed or at 40 wpm, how
   much of it is typed, and the two ways to type it: the opening
   paragraph as one test, or the whole article, section by section, from
   where typing stopped. */
async function openEb(id) {
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = `/library/encyclopedia/${/^[a-z]/.test(id) ? id[0] + "/" : ""}#${id}`;
  if (backLabel) backLabel.textContent = "Back to the encyclopedia";
  say("Loading the article.");
  const m = await import("../eb1911/data.js");
  let a;
  try { a = await m.loadArticle(id); } catch {
    say(`This article did not load. Check your connection and reload the page, or choose another from the <a href="/library/encyclopedia/">1911 encyclopedia</a>.`);
    return;
  }
  if (!a) {
    say(`There is no article at this address. Choose one from the <a href="/library/encyclopedia/">1911 encyclopedia</a>.`);
    return;
  }
  document.title = `${a.title} (reader) | ${SITE}`;
  const slug = `eb:${id}`;
  const chapters = a.chapters;
  const sig = bookStructureSig(chapters);
  const ch = whole(q.get("ch"));
  const para = whole(q.get("p"));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const { speedNow } = await import("../util/time-fill.js");
  const sp = speedNow();
  /* What is typed of it: the typed marks of its paragraphs, by their
     characters, so the time left is the time of what is left. */
  const lens = chapters.map((c) => c.paragraphs.map((p) => p.text.length));
  const share = typedShare(null, slug, lens.map((l) => l.length), sig);
  const bp = ((getActive() || {}).bookProgress || {})[slug];
  let doneChars = 0;
  if (bp && bp.typed && (!bp.sig || bp.sig === sig)) {
    for (const k of Object.keys(bp.typed)) {
      const mm = /^(\d+):p(\d+)$/.exec(k);
      if (mm && lens[Number(mm[1])] && lens[Number(mm[1])][Number(mm[2])] != null) doneChars += lens[Number(mm[1])][Number(mm[2])];
    }
  }
  const place = bookPlace(null, slug, sig);
  const lead = document.createElement("div");
  lead.className = "reader__eb";
  const where = [a.volume ? `volume ${a.volume}` : "", a.page ? `page ${a.page}` : ""].filter(Boolean).join(", ");
  const sections = chapters.length > 1 ? `${chapters.length} sections` : "one section";
  const leftChars = Math.max(0, a.chars - doneChars);
  const progress = share.done === 0 ? "Not typed yet."
    : share.done >= share.total ? "Typed to its end."
    : `${share.pct}% typed: ${m.ebLength(leftChars, sp.wpm)} left at ${sp.speed}.`;
  /* The page opens as a book's does: the title with its information
     button, one quiet line of how far it is typed, and the two ways to
     type it, the whole article first. What the article is, where it was
     printed, its length and the time left are one press down, in the
     information sheet. */
  const place0 = share.done === 0 ? "Not typed yet." : share.done >= share.total ? "Typed to its end." : `${share.pct}% typed.`;
  lead.innerHTML = `<p class="reader__eb-place" data-eb-place>${esc(place0)}</p>`
    + `<div class="reader__eb-go ap-pair"><a class="btn btn--primary" data-start-key href="${esc(m.ebPracticeUrl(id))}" data-eb-whole>${place ? "Continue" : "Type the whole article"}</a><a class="btn" href="${esc(m.ebOpeningUrl(id))}" data-eb-opening>Type the opening paragraph</a></div>`;
  const sheetId = "eb-article-about";
  const oldSheet = document.getElementById(sheetId);
  if (oldSheet) oldSheet.remove();
  const sheet = document.createElement("dialog");
  sheet.className = "dialog info-sheet";
  sheet.id = sheetId;
  sheet.dataset.guide = "the-1911-encyclopedia";
  sheet.setAttribute("aria-labelledby", `${sheetId}-title`);
  sheet.innerHTML = `<div class="sheet__grip info-sheet__grip" aria-hidden="true"></div>`
    + `<div class="dialog__head info-sheet__head"><h2 class="dialog__title info-sheet__title" id="${sheetId}-title">About this article</h2>`
    + `<button type="button" class="dialog__close info-sheet__close" data-closes>${icon("x")}<span class="visually-hidden">Close</span></button></div>`
    + `<div class="dialog__body info-sheet__body"><div class="info-sheet__text">`
    + `<p>From the <cite class="work">Encyclopædia Britannica</cite>, eleventh edition (1911)${where ? `, ${where}` : ""}${a.by ? `, by ${esc(a.by)}` : ""}, as printed.</p>`
    + `<p>A reference work of 1911: later knowledge has overtaken it in places.</p>`
    + `<p data-eb-length data-chars="${a.chars}">${a.chars.toLocaleString("en-US")} characters in ${sections}: ${m.ebLength(a.chars, sp.wpm)} to type at ${sp.speed}${sp.own ? ", your recent speed" : ""}.</p>`
    + `<p data-eb-progress data-done="${share.done}" data-total="${share.total}">${esc(progress)}</p>`
    + `</div><p class="info-sheet__more"><a class="info-sheet__link" href="/guide/1911-encyclopedia/">More in the guide</a></p></div>`;
  document.body.appendChild(sheet);
  const foot = document.createElement("p");
  foot.className = "reader__source";
  foot.innerHTML = `From the transcription on <a href="${esc(m.ebSourceUrl(a))}" rel="noopener">Wikisource</a>, in the public domain.`;
  mount(host, {
    kind: "eb",
    id,
    heading: 1,
    lead,
    foot,
    book: {
      slug,
      title: a.title,
      author: m.ebByline(a),
      unit: "section",
      single: chapters.length === 1,
      chapters: chapters.map((c) => ({ title: chapters.length > 1 ? c.title : "", n: c.paragraphs.length })),
      sig,
      load: async (n) => (chapters[n] ? chapters[n].paragraphs.map((p) => p.text) : []),
    },
    findHighlight: HL,
    open: ch != null || para != null ? { ch: Math.min(ch || 0, chapters.length - 1), para } : null,
    view: VIEW,
    typing: true,
    hrefFor: (spec) => practiceHref("book", slug, spec.at, { ch: spec.ch, page: spec.page }),
    onChapter: (n) => {
      const u = new URL(location.href);
      u.searchParams.set("ch", String(n));
      try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    },
    onPlace: follow,
  });
  const ebTitle = host.querySelector(".reader__title");
  if (ebTitle && !ebTitle.parentElement.classList.contains("reader__titlerow")) {
    const row = document.createElement("div");
    row.className = "reader__titlerow";
    ebTitle.replaceWith(row);
    row.appendChild(ebTitle);
    row.insertAdjacentHTML("beforeend", `<a class="info-btn" href="/guide/1911-encyclopedia/" aria-label="About this article" aria-haspopup="dialog" data-opens="${sheetId}" data-tip="About this article">${icon("info")}</a>`);
  }
  soundButton();
}

/* ── A self-talk line or a fact (shorts/data.js) ──
   Opened as a song is, by its address, and read as a book of one
   paragraph. A fact's source is linked under it (the owner's decision:
   every fact cites its source), with the list of every source; a line's
   printing is named after a run, in the results card's Details, and on
   /license/, as a song's is. */
async function openShort(kind, id) {
  const m = await import("../shorts/data.js");
  const info = m.SHORTS[kind];
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = info.list;
  if (backLabel) backLabel.textContent = `Back to ${info.listName}`;
  say(`Loading the ${info.one}.`);
  let r;
  try { r = await m.loadShort(kind, id); } catch {
    say(`This ${info.one} did not load. Check your connection and reload the page, or choose another from the <a href="${info.list}">${info.listName}</a>.`);
    return;
  }
  if (!r) {
    say(`There is no ${info.one} at this address. Choose one from the <a href="${info.list}">${info.listName}</a>.`);
    return;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  document.title = `${kind === "fact" ? `A fact about ${m.topicName(r.topic).toLowerCase()}` : `A line by ${r.writer}`} (reader) | ${SITE}`;
  const slug = `${kind}:${id}`;
  const chapters = r.chapters;
  const sig = bookStructureSig(chapters);
  let foot = null;
  if (kind === "fact" && r.source && /^https:\/\//.test(r.source.url)) {
    foot = document.createElement("p");
    foot.className = "reader__source";
    foot.innerHTML = `Source: <a href="${esc(r.source.url)}" rel="noopener">${esc(r.source.title)}</a>, ${esc(r.source.publisher)}, checked ${esc(r.source.checked)}. <a href="/data/fact-sources.json">Every fact's source</a>.`;
  }
  /* The lines or facts either side, in the list's order: a long fact's
     among the long facts (/data/long-facts.json). */
  const siblings = json(`/data/${kind === "fact" && m.isLongId(id) ? m.SHORTS.fact.longDir : info.dir}.json`).then((rows) => {
    const list = Array.isArray(rows) ? rows.filter((x) => x && x.id) : [];
    const short = (t) => { const s = String(t || ""); return s.length > 60 ? `${s.slice(0, 57).replace(/\s+\S*$/, "")}…` : s; };
    const titles = new Map(list.map((x) => [x.id, short(x.text)]));
    return siblingsOf(kind, id, list.map((x) => x.id), (x) => m.shortReadUrl(kind, x), (x) => titles.get(x));
  });
  mount(host, {
    kind,
    siblings,
    id,
    heading: 1,
    foot,
    book: {
      slug,
      title: r.title,
      author: m.shortByline(kind, r),
      unit: "part",
      single: true,
      chapters: [{ title: "", n: 1 }],
      sig,
      load: async () => [r.text],
    },
    findHighlight: HL,
    open: null,
    view: VIEW,
    typing: true,
    hrefFor: (spec) => practiceHref("book", slug, spec.at, { ch: spec.ch, page: spec.page }),
    onPlace: follow,
  });
  if (kind === "selftalk") linkBylines({ works: [[r.work, r.writer, `selftalk:${r.id}`]], names: [r.translator] }, r.title === r.writer ? r.writer : "");
  soundButton();
}

/* ── A rhyme or a tongue twister (notes/rhymes.md) ──
   Opened as a song is: no page of its own, its words from its kind's
   files (rhymes/data.js), read as a book of one chapter. A riddle's
   answer is not in the text: a button after the riddle shows it when
   the reader asks for it. */
async function openRhyme(kind, id) {
  const m = await import("../rhymes/data.js");
  const set = m.SETS[kind];
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = set.list;
  if (backLabel) backLabel.textContent = `Back to ${set.nouns}`;
  say(`Loading the ${set.noun}.`);
  let s;
  try { s = await m.loadItem(kind, id); } catch {
    say(`This ${set.noun} did not load. Check your connection and reload the page, or choose another from the <a href="${set.list}">${set.nouns}</a>.`);
    return;
  }
  if (!s) {
    say(`There is no ${set.noun} at this address. Choose one from the <a href="${set.list}">${set.nouns}</a>.`);
    return;
  }
  document.title = `${s.title} (reader) | ${SITE}`;
  const slug = `${kind}:${id}`;
  const chapters = s.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs }));
  const sig = bookStructureSig(chapters);
  const ch = whole(q.get("ch"));
  const para = whole(q.get("p"));
  /* The items either side, in the list's order (/data/rhymes.json or
     /data/twisters.json, the list's own order), as a song's. */
  const siblings = json(`/data/${set.dir}.json`).then((rows) => {
    const list = Array.isArray(rows) ? rows.filter((r) => r && r.id) : [];
    const titles = new Map(list.map((r) => [r.id, r.title || ""]));
    return siblingsOf(kind, id, list.map((r) => r.id), (x) => m.readUrl(kind, x), (x) => titles.get(x));
  });
  let foot = null;
  if (s.answer) {
    foot = document.createElement("div");
    foot.className = "reader__answer";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--small";
    btn.textContent = "Show the answer";
    btn.setAttribute("aria-expanded", "false");
    const out = document.createElement("p");
    out.className = "reader__answer-text";
    out.hidden = true;
    out.id = "reader-answer";
    btn.setAttribute("aria-controls", out.id);
    btn.addEventListener("click", () => {
      out.textContent = `The answer: ${s.answer}.`;
      out.hidden = false;
      btn.hidden = true;
      btn.setAttribute("aria-expanded", "true");
      out.setAttribute("tabindex", "-1");
      out.focus({ preventScroll: true });
    });
    foot.append(btn, out);
  }
  mount(host, {
    kind,
    siblings,
    id,
    heading: 1,
    book: {
      slug,
      title: s.title,
      author: m.byline(s),
      unit: "part",
      single: chapters.length === 1,
      chapters: chapters.map((c) => ({ title: chapters.length > 1 ? c.title : "", n: c.paragraphs.length })),
      sig,
      load: async (n) => (chapters[n] ? chapters[n].paragraphs.map((p) => p.text) : []),
    },
    findHighlight: HL,
    open: ch != null || para != null ? { ch: Math.min(ch || 0, chapters.length - 1), para } : null,
    view: VIEW,
    typing: true,
    foot,
    hrefFor: (spec) => practiceHref("book", slug, spec.at, { ch: spec.ch, page: spec.page }),
    onChapter: (n) => {
      const u = new URL(location.href);
      u.searchParams.set("ch", String(n));
      try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    },
    onPlace: follow,
  });
  linkBylines({ names: [s.writer] });
  /* The answer straight under the riddle, before the way on. */
  const end = foot && host.querySelector(".reader__end");
  if (end) end.before(foot);
  soundButton();
}

/* ── A myth, a recipe or a letter (release 281) ──
   Opened as a song is, by its address: ?myth=<id>, ?recipe=<id> or
   ?correspondence=<id>. Their own pages are the lists, so the way back
   is the list. A myth is read whole, as it is typed (release 392), with
   the myth either side one press away; a recipe shows its ingredients as
   a list, then its method. */
async function openPd(kind, id) {
  const m = await import("../reader/pd-items.js");
  const info = m.PD_INFO[kind];
  const backA = document.getElementById("reader-back");
  if (backA) backA.href = info.list;
  if (backLabel) backLabel.textContent = `Back to ${info.listName}`;
  say(`Loading the ${info.one}.`);
  let got;
  try { got = await m.loadPdItem(kind, id); } catch {
    say(`This ${info.one} did not load. Check your connection and reload the page, or choose another from the <a href="${info.list}">${info.listName}</a>.`);
    return;
  }
  if (!got && kind === "myth") {
    /* An old part of a myth (release 392, each myth whole): the whole
       myth, open at the paragraph the part began with. */
    const w = await import("../engine/myth-moved.js").then((x) => x.wholeAt(id)).catch(() => null);
    if (w) {
      q.set(kind, w.id);
      q.set("p", String(w.para));
      try { history.replaceState(history.state, "", `/read/?${q}`); } catch {}
      return openPd(kind, w.id);
    }
  }
  if (!got) {
    say(`There is no ${info.one} at this address. Choose one from the <a href="${info.list}">${info.listName}</a>.`);
    return;
  }
  /* What was kept against a myth's old parts moves to the whole myth
     before its place is read (engine/myth-moved.js). */
  if (kind === "myth") await import("../engine/myth-moved.js").then((x) => x.moveMythParts()).catch(() => 0);
  const doc = itemDoc(kind, got.item, got.target);
  document.title = `${got.item.title} (reader) | ${SITE}`;
  const para = whole(q.get("p"));
  /* A myth's picture is fetched before the text is drawn, so that it
     takes its place with the text and nothing moves (release 293). */
  const pic = kind === "myth" ? await import("../reader/myth-picture.js").then((m) => m.mythPicture(id)).catch(() => null) : null;
  mount(host, {
    kind,
    id,
    heading: 1,
    doc,
    siblings: siblingsOf(kind, id, got.ids, got.hrefOf, got.titleOf),
    srTitle: got.item.title,
    open: para != null ? { para } : null,
    view: VIEW,
    typing: true,
    hrefFor: (s) => practiceHref(kind, id, s.at),
    onPlace: follow,
    findHighlight: HL,
  });
  /* Inside the text's own article, above its heading, under the reader's row of tools. */
  if (pic) (host.querySelector(".reader__text") || host).prepend(pic);
  soundButton();
}

const slug = q.get("book");
const pd = ["myth", "recipe", "correspondence"].map((k) => [k, q.get(k)]).find(([, v]) => v && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 90);
const want = Object.keys(KIND_INFO).map((k) => [k, q.get(k)]).find(([, v]) => v);
const wiki = WIKI.exec(q.get("wiki") || "");
const song = q.get("song");
const eb = q.get("eb");
const rhyme = ["rhyme", "twister"].map((k) => [k, q.get(k)]).find(([, v]) => v && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 80);
const short = ["selftalk", "fact"].map((k) => [k, q.get(k)]).find(([, v]) => v && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 80);
if (wiki) openWiki(wiki[1], Number(wiki[2]));
else if (song && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(song) && song.length <= 80) openSong(song);
else if (eb && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(eb) && eb.length <= 80) openEb(eb);
else if (rhyme) openRhyme(rhyme[0], rhyme[1]);
else if (short) openShort(short[0], short[1]);
else if (pd) openPd(pd[0], pd[1]);
else if (slug && SLUG.test(slug)) openBook(slug);
else if (want && ID.test(want[1])) openItem(want[0], want[1]);
else say(`This address names no text to read. Choose one in the <a href="/library/">library</a>, <a href="/quotes/">quotes</a>, <a href="/poetry/">poetry</a>, <a href="/myths/">myths</a>, <a href="/recipes/">recipes</a>, <a href="/correspondence/">correspondence</a>, <a href="/songs/">songs</a>, <a href="/rhymes/">rhymes</a>, <a href="/tongue-twisters/">tongue twisters</a>, <a href="/self-talk/">self-talk</a>, <a href="/facts/">facts</a>, <a href="/idioms/">idioms</a> or <a href="/parables/">parables</a>.`);
