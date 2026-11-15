/* Books typed together (release 39; plans/boards.md, F10): the line on
   a book's page, the list a book is chosen from, and the chapter this
   profile has typed to, sent after a run of the book.

   Loaded only in builds with accounts and only signed in: main.js for
   the line on a book's page, social/feed-share.js after a run of a
   book, pages/together-page.js on Books together, pages/groups-page.js
   for Type a book together in a group. Which books are typed together
   is kept in this browser as the account service last said (the mark),
   so a run of any other book sends nothing; a run of a book with no
   mark here, or one older than FRESH_MS, asks the account service
   first. A chapter is sent only when it differs from what the account
   service holds. Chapters are counted from 0 in the profile and shown
   from 1. */

import { readSession } from "../auth/session.js";
import { getActive } from "../profiles.js";

const KEY = "gt:together";
/* How long the mark stands after a run before it is asked for again: a
   book together begun on another device is known here within this. */
const FRESH_MS = 15 * 60 * 1000;
let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

const uidNow = () => { const s = readSession(); return (s && s.user && s.user.id) || null; };
function mark() {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {}
}
const listOf = (box) => (box && Array.isArray(box.books) ? box.books : []);

/* What the account service said: the books, and the chapter it holds
   for this person in each. A book whose pairs do not all hold the same
   chapter (a new pair holds none yet) has none here, so it is sent
   again. With no books, the mark still says when it was asked. */
export function rememberBooks(books) {
  const uid = uidNow();
  if (!uid) { setMark(null); return; }
  const ids = [...new Set((books || []).map((b) => b.book))];
  const sent = {};
  for (const id of ids) {
    const held = (books || []).filter((b) => b.book === id).map((b) => b.me);
    if (Number.isInteger(held[0]) && held.every((ch) => ch === held[0])) sent[id] = held[0];
  }
  setMark({ uid, books: ids, sent, at: Date.now() });
}

/* The chapter this profile has typed to in a book, or null when it has
   typed none of it. Read from the typed marks a run of the book writes
   (pages/practice-boot.js: bookProgress[slug], with `lastChapter` and a
   mark "<chapter>:<paragraph>" for each paragraph typed past), so a run
   that counted but stopped partway through the first paragraph still
   counts: chapter 0, shown as chapter 1. The furthest chapter wins. The
   reader's place (engine/reading.js) is reading, not typing, and was
   all this read before 41d, so typing alone never showed. */
export function chapterOf(book, profile = getActive()) {
  const bp = profile && profile.bookProgress && profile.bookProgress[book];
  if (!bp || typeof bp !== "object") return null;
  let ch = Number.isInteger(bp.lastChapter) && bp.lastChapter >= 0 ? bp.lastChapter : 0;
  for (const k of Object.keys(bp.typed || {})) {
    const m = /^(\d+):/.exec(k);
    if (m) ch = Math.max(ch, Number(m[1]));
  }
  return ch;
}

/* Each book typed together whose chapter differs from what the account
   service holds: after a run of a book, and on Books together and a
   book's page once they have the books. */
export async function sendProgress() {
  const uid = uidNow();
  if (!uid) return;
  let m = mark();
  if (!m || m.uid !== uid || !Array.isArray(m.books) || !(Date.now() - (Number(m.at) || 0) < FRESH_MS)) {
    try { rememberBooks(listOf(await (await loadApi()).getTogether())); } catch { return; }
    m = mark();
    if (!m) return;
  }
  m.sent = m.sent || {};
  for (const book of m.books) {
    const ch = chapterOf(book);
    if (ch == null || m.sent[book] === ch) continue;
    try {
      await (await loadApi()).putTogetherProgress(book, ch);
      m.sent[book] = ch;
      setMark(m);
    } catch { return; }
  }
}

/* The books with this person's chapter as the account service now holds
   it: what this browser has just sent counts. */
export function withSent(books) {
  const m = mark();
  const sent = (m && m.uid === uidNow() && m.sent) || {};
  return (books || []).map((b) => (Number.isInteger(sent[b.book]) ? { ...b, me: sent[b.book] } : b));
}

/* The library's books, { slug, title, author }, in the list's order,
   from its list, fetched once (none on failure). */
let lib = null;
export const libraryBooks = () => (lib ||= fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((j) => ((j && Array.isArray(j.books)) ? j.books : []).map((b) => ({ slug: String(b[0]), title: String(b[1]), author: String(b[2] || "") }))));

/* The library's titles by slug. For Books together and the Groups page. */
export const libraryTitles = () => libraryBooks().then((books) => new Map(books.map((b) => [b.slug, b.title])));

/* The books this profile has typed in, latest first, that the library
   still has (`known` has the library's slugs). */
export function typedBooks(known, n = 12) {
  const p = getActive();
  const progress = (p && p.bookProgress && typeof p.bookProgress === "object") ? p.bookProgress : {};
  const last = (bp) => Object.values((bp && bp.typed) || {}).reduce((t, r) => (r && typeof r.at === "string" && r.at > t ? r.at : t), "");
  return Object.entries(progress)
    .filter(([slug, bp]) => bp && typeof bp === "object" && known.has(slug))
    .map(([slug, bp]) => [slug, last(bp)])
    .sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0))
    .slice(0, n)
    .map(([slug]) => slug);
}

/* Fill a select with every book of the library (the owner, 15 November
   2026: a book is chosen from a dropdown, with no need to have typed in
   it first): the books this profile has typed in, latest first, then
   every other book by title, each "Title, Author" as Favorites on Your
   public page names them. A native select, so a phone opens its own
   picker, a screen reader reads one control with its label and its
   groups, and typing a title's first letters moves to it. The first
   book is chosen. Returns how many books it holds: none when the
   library's list did not load. */
export async function fillBookPick(select) {
  const books = await libraryBooks();
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  const mine = typedBooks(bySlug);
  const first = new Set(mine);
  const rest = books.filter((b) => !first.has(b.slug)).sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
  const group = (label, list) => {
    const g = document.createElement("optgroup");
    g.label = label;
    for (const b of list) g.append(new Option(b.author ? `${b.title}, ${b.author}` : b.title, b.slug));
    return g;
  };
  const parts = [];
  if (mine.length) parts.push(group("Books you have typed in", mine.map((s) => bySlug.get(s))));
  if (rest.length) parts.push(group(mine.length ? "Other books" : "All books", rest));
  select.replaceChildren(...parts);
  select.selectedIndex = books.length ? 0 : -1;
  return books.length;
}

/* What the sheet says when the library's list did not load. */
export const LIST_FAILED = "The list of books did not load. Check your connection, then try again.";

/* The words for one book together, for this page or Books together. */
export function togetherText(b) {
  const them = b.them != null ? `${b.with} is on chapter ${b.them + 1}` : `${b.with} has not started`;
  const me = b.me != null ? `you are on chapter ${b.me + 1}` : "you have not started";
  return `${them}, and ${me}.`;
}

/* The line on a book's page: each friend typing it with you. What this
   profile has typed of it is sent first, and the line says what was
   sent. */
export async function mountBookLine(el) {
  const book = el && el.dataset.bookTogether;
  if (!book || !uidNow()) return;
  let box;
  try { box = await (await loadApi()).getTogether(); } catch { return; }
  const books = listOf(box);
  rememberBooks(books);
  await sendProgress();
  const here = withSent(books).filter((b) => b.book === book && b.joined);
  if (!here.length) return;
  el.textContent = here.map((b) => `Typing this together with ${b.with}: ${togetherText(b)}`).join(" ");
  el.hidden = false;
}
