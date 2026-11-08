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

   Type this book goes to the practice page with the spot in the address
   (&at=, practice-boot.js resumeAt): the page types the text from the
   paragraph being read. */

import { mountReader } from "../reader/reader.js";
import { itemDoc, practiceHref, KIND_INFO } from "../reader/doc.js";
import { bookStructureSig } from "../engine/book-structure.js";
import { getActive } from "../profiles.js";

const q = new URLSearchParams(location.search);
const host = document.getElementById("reader-host");
const backLabel = document.getElementById("reader-back-label");
const SITE = document.title.replace(/^.*\|\s*/, "");

function say(html) {
  host.innerHTML = `<p class="reader__status">${html}</p>`;
}
async function json(url) {
  const r = await fetch(url, { cache: "default" });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}
/* The address follows the reader's place and view. */
function follow({ ch, para, view }) {
  const u = new URL(location.href);
  if (u.searchParams.has("book")) u.searchParams.set("ch", String(ch || 0));
  u.searchParams.set("p", String(para || 0));
  if (view === "paragraph") u.searchParams.set("view", "paragraph"); else u.searchParams.delete("view");
  try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
}
const VIEW = q.get("view") === "paragraph" ? "paragraph" : "chapter";
const whole = (v) => { const n = parseInt(v, 10); return Number.isInteger(n) && n >= 0 ? n : null; };
const SLUG = /^[a-z0-9-]{1,120}$/;
const ID = /^[A-Za-z0-9._-]{1,120}$/;

async function openBook(slug) {
  const base = `/data/books/${encodeURIComponent(slug)}/`;
  let index;
  try {
    index = await json(base + "index.json");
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
    if (!parts.has(c.part)) parts.set(c.part, json(`${base}${c.part}.json`).catch((e) => { parts.delete(c.part); throw e; }));
    const part = await parts.get(c.part);
    const raw = part.chapters[ch - part.first] || [];
    return raw.map((x) => (typeof x === "string" ? x : String((x && x.text) || "")));
  };
  /* A bare title ("Poetry") stands alone here and in the tab, so it
     carries its author (`alone`, lib/book-title.js). */
  const alone = index.alone || index.title;
  if (backLabel && index.title) backLabel.textContent = `Back to ${alone}`;
  /* A short story's outline names its page (src/_data/stories.js); the
     link the page drew before this loaded points at /library/. */
  const backA = document.getElementById("reader-back");
  if (backA && typeof index.home === "string" && /^\/stories\/[a-z0-9-]+\/$/.test(index.home)) backA.href = index.home;
  document.title = `${alone} (reader) | ${SITE}`;
  const sig = bookStructureSig(chapters.map((c) => ({ title: c.title, paragraphs: { length: c.n } })));
  const ch = whole(q.get("ch"));
  const para = whole(q.get("p"));
  mountReader(host, {
    kind: "book",
    id: slug,
    heading: 1,
    book: { slug, title: index.title, author: index.author, chapters, sig, load },
    open: ch != null ? { ch: Math.min(ch, chapters.length - 1), para: para || 0 } : null,
    view: VIEW,
    hrefFor: (s) => practiceHref("book", slug, s.at, { ch: s.ch, page: s.page }),
    onChapter: (c) => {
      const u = new URL(location.href);
      u.searchParams.set("ch", String(c));
      try { history.replaceState(history.state, "", u.pathname + u.search); } catch {}
    },
    onPlace: follow,
  });
  soundButton();
}

async function openItem(kind, id) {
  const info = KIND_INFO[kind];
  let all;
  try {
    all = await json(info.file);
  } catch {
    say(`This ${info.one} did not load. Check your connection and reload the page.`);
    return;
  }
  const item = Array.isArray(all) ? all.find((x) => x && x.id === id) : null;
  if (!item) {
    say(`There is no such ${info.one} in the library. Find one in <a href="/${info.list}/">${info.list === "poetry" ? "poetry" : "the " + info.list}</a>.`);
    return;
  }
  const doc = itemDoc(kind, item);
  const name = kind === "quote" ? `A quote by ${item.author || "an unknown author"}` : kind === "idiom" ? `The idiom ${item.text}` : item.title;
  document.title = `${kind === "quote" || kind === "idiom" ? name : item.title} (reader) | ${SITE}`;
  const para = whole(q.get("p"));
  mountReader(host, {
    kind,
    id,
    heading: 1,
    doc,
    srTitle: name,
    open: para != null ? { para } : null,
    view: VIEW,
    hrefFor: (s) => practiceHref(kind, id, s.at),
    onPlace: follow,
  });
  soundButton();
}

/* The background sound's button in the reader's bar, before Zen
   (bg-sound-ui.js; notes/reading-features-plan.md, part C), only while a
   sound is chosen, and its script loaded only then. */
function soundButton() {
  const chosen = ((getActive() || {}).preferences || {}).bgSound;
  if (!chosen || chosen === "off") { document.documentElement.removeAttribute("data-bg-sound"); try { localStorage.removeItem("tt:bg"); } catch {} return; }
  const tools = host.querySelector(".reader__tools");
  import("../bg-sound-ui.js").then((m) => m.mountReaderBg(tools, tools && tools.querySelector(".reader__zen"))).catch(() => {});
}

const slug = q.get("book");
const want = Object.keys(KIND_INFO).map((k) => [k, q.get(k)]).find(([, v]) => v);
if (slug && SLUG.test(slug)) openBook(slug);
else if (want && ID.test(want[1])) openItem(want[0], want[1]);
else say(`This address names no text to read. Choose one in the <a href="/library/">library</a>, <a href="/quotes/">quotes</a>, <a href="/poetry/">poetry</a>, <a href="/idioms/">idioms</a> or <a href="/parables/">parables</a>.`);
