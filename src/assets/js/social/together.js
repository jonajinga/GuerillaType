/* Books typed together (release 39; plans/boards.md, F10): the line on
   a book's page, and the chapter this browser has reached, sent after a
   run of the book.

   Loaded only in builds with accounts and only signed in: main.js for
   the line on a book's page, social/feed-share.js after a run of a
   book, pages/together-page.js on Books together, pages/groups-page.js
   for Type a book together in a group. Which books are typed
   together is kept in this browser as the account service last said
   (the mark), so a run of any other book sends nothing. A chapter is
   sent only when it moved. Chapters are counted from 0 in the profile
   and shown from 1. */

import { readSession } from "../auth/session.js";
import { getActive } from "../profiles.js";
import { readRecord } from "../engine/reading.js";

const KEY = "gt:together";
let api = null;
const loadApi = () => (api ||= import("../net/groups-api.js"));

const uidNow = () => { const s = readSession(); return (s && s.user && s.user.id) || null; };
function mark() {
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch {}
}

/* What the account service said: keep the books, and what was sent. */
export function rememberBooks(books) {
  const uid = uidNow();
  const ids = [...new Set((books || []).map((b) => b.book))];
  if (!uid || !ids.length) { setMark(null); return; }
  const prev = mark();
  const sent = prev && prev.uid === uid ? prev.sent || {} : {};
  for (const b of books || []) if (b.me != null && sent[b.book] == null) sent[b.book] = b.me;
  setMark({ uid, books: ids, sent });
}

/* The chapter this profile has reached in a book, or null. */
export function chapterOf(book) {
  const r = readRecord(getActive(), "book", book);
  const ch = r && Number(r.ch);
  return Number.isInteger(ch) && ch >= 0 ? ch : (r ? 0 : null);
}

/* After a run of a book: each book typed together whose chapter moved. */
export async function sendProgress() {
  const m = mark();
  const uid = uidNow();
  if (!m || m.uid !== uid || !Array.isArray(m.books)) return;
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

/* The library's titles by slug, from its list, fetched once (null on
   failure gives an empty map). For Books together and the Groups page. */
let titles = null;
export const libraryTitles = () => (titles ||= fetch("/data/library-list.json").then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((j) => new Map(((j && j.books) || []).map((b) => [b[0], b[1]]))));

/* The books this profile has typed in, latest first, that the library
   still has: what Start a book together offers. */
export function typedBooks(known, n = 12) {
  const p = getActive();
  const reading = (p && p.reading && typeof p.reading === "object") ? p.reading : {};
  return Object.entries(reading)
    .filter(([k, r]) => k.startsWith("book:") && r && typeof r.at === "string" && known.has(k.slice(5)))
    .sort((a, b) => (a[1].at < b[1].at ? 1 : -1))
    .slice(0, n)
    .map(([k]) => k.slice(5));
}

/* The words for one book together, for this page or Books together. */
export function togetherText(b) {
  const them = b.them != null ? `${b.with} is on chapter ${b.them + 1}` : `${b.with} has not started`;
  const me = b.me != null ? `you are on chapter ${b.me + 1}` : "you have not started";
  return `${them}, and ${me}.`;
}

/* The line on a book's page: each friend typing it with you. */
export async function mountBookLine(el) {
  const book = el && el.dataset.bookTogether;
  if (!book || !uidNow()) return;
  let box;
  try { box = await (await loadApi()).getTogether(); } catch { return; }
  const books = (box && Array.isArray(box.books) && box.books) || [];
  rememberBooks(books);
  const here = books.filter((b) => b.book === book && b.joined);
  if (!here.length) return;
  /* What the reader has reached now counts as this browser's word. */
  sendProgress();
  el.textContent = here.map((b) => `Typing this together with ${b.with}: ${togetherText(b)}`).join(" ");
  el.hidden = false;
}
