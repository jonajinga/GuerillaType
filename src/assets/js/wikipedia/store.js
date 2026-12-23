/* The Wikipedia articles a person opened (notes/reading-features-plan.md,
   A5): what the profile remembers, and the copy this device keeps.

   In the profile, profile.wikipedia, keyed "<lang>:<pageId>":

     { at, title, key, rev, paras }

     at     when it was last opened (an ISO time)
     title  its title, for Recent articles and the reader's way back
     key    its name in Wikipedia's addresses ("Albert_Einstein")
     rev    the revision this person reads and types: the one they
            started on, until they choose a newer one
     paras  how many paragraphs each of its pages (its sections) has
            in that revision, so Recent articles can say how far the
            person has typed ("page 3 of 12, 41% typed") on any device,
            before the article itself is here. Counts, never text.

   Small, and in the profile like a book's place, so it goes to the
   person's account with the rest of the profile when accounts are on
   (sync/merge.js folds it per article by `at`, and a Delete leaves a
   reset note, "wiki:<lang>:<pageId>", so the article stays deleted on
   their other devices). The most recent RECENT_KEPT are kept.

   On this device only, in IndexedDB (gt-wikipedia, by "<lang>:<rev>"):
   the cleaned text of each revision opened, with its picture's credit,
   so an article opens offline and the text never changes under the
   person's place. It never enters the profile, the backup file or sync. */

import { dbName } from "../room.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { WIKI_BOOK_PREFIX as WIKI_PREFIX } from "../engine/book-structure.js";

export const RECENT_KEPT = 50;

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
export const articleKey = (lang, id) => `${lang}:${id}`;
/* The slug the practice page and the typed marks use, as a text of your
   own uses "custom:<id>": ?book=wiki:en:736. */
export const wikiSlug = (lang, id) => `${WIKI_PREFIX}${lang}:${id}`;
export function parseWikiSlug(slug) {
  const m = /^wiki:([a-z]{2,3}):([1-9]\d{0,11})$/.exec(String(slug || ""));
  return m ? { lang: m[1], id: Number(m[2]) } : null;
}
export const parseArticleKey = (k) => parseWikiSlug(WIKI_PREFIX + String(k || ""));

/* An article's title as Wikipedia's addresses spell it ("Fox_terrier").
   Copies kept on this device before 8 November 2026 had it overwritten
   with their storage label, "en:1286721688", which Wikipedia reads as a
   language prefix and a page that does not exist; links built from it
   led there. No title can look like that (a language code before a colon
   is reserved), so such a key is replaced by the title's own spelling. */
const STORAGE_LABEL = /^[a-z]{2,3}:\d+$/;
export function titleKey(key, title) {
  const k = String(key || "");
  if (k && !STORAGE_LABEL.test(k)) return k;
  return String(title || "").trim().replace(/ /g, "_");
}

/* A record's paragraph counts, page by page, or null. */
const MAX_PAGES = 500;
export function cleanCounts(v) {
  if (!Array.isArray(v) || !v.length || v.length > MAX_PAGES) return null;
  return v.every((n) => Number.isInteger(n) && n >= 0 && n <= 100000) ? v.slice() : null;
}

/* The articles opened, newest first: [{ lang, id, title, key, rev, at, paras }]. */
export function recentArticles(profile) {
  const map = obj((profile || getActive() || {}).wikipedia);
  const out = [];
  for (const [k, r] of Object.entries(map)) {
    const a = parseArticleKey(k);
    if (!a || !r || typeof r.at !== "string") continue;
    out.push({ ...a, title: String(r.title || ""), key: titleKey(r.key, r.title), rev: Number(r.rev) || null, at: r.at, paras: cleanCounts(r.paras), chars: cleanChars(r.chars) });
  }
  return out.sort((x, y) => (x.at < y.at ? 1 : x.at > y.at ? -1 : 0));
}
export function recentRecord(profile, lang, id) {
  const r = obj((profile || getActive() || {}).wikipedia)[articleKey(lang, id)];
  return r && typeof r.at === "string" ? r : null;
}

/* An article's length in characters, as a record keeps it for its typing
   time on /wikipedia/ (util/time-fill.js), or null. */
export function cleanChars(v) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= 50000000 ? n : null;
}

/* Remember an article as opened now, at this revision, with the
   paragraph count of each of its pages and its length in characters. */
export function noteOpened({ lang, id, title, key, rev, paras, chars }) {
  if (!lang || !id || !rev) return;
  updateActive((p) => {
    const map = { ...obj(p.wikipedia) };
    const rec = { at: new Date().toISOString(), title: String(title || "").slice(0, 200), key: titleKey(key, title).slice(0, 300), rev: Number(rev) };
    const n = cleanCounts(paras);
    if (n) rec.paras = n;
    const c = cleanChars(chars);
    if (c) rec.chars = c;
    map[articleKey(lang, id)] = rec;
    const keys = Object.keys(map).sort((a, b) => (String(map[b].at) > String(map[a].at) ? 1 : -1));
    for (const k of keys.slice(RECENT_KEPT)) delete map[k];
    p.wikipedia = map;
    return p;
  });
}

/* Delete an article: from Recent articles, with its place, its read mark
   and what was typed of it, here and (after a sync) on the person's
   other devices; and its copy on this device. */
export async function forgetArticle(lang, id) {
  const k = articleKey(lang, id);
  const slug = wikiSlug(lang, id);
  let rev = null;
  updateActive((p) => {
    const map = { ...obj(p.wikipedia) };
    rev = map[k] && map[k].rev;
    delete map[k];
    if (Object.keys(map).length) p.wikipedia = map; else delete p.wikipedia;
    const reading = { ...obj(p.reading) };
    delete reading[`wiki:${k}`];
    if (Object.keys(reading).length) p.reading = reading; else delete p.reading;
    if (p.bookProgress) delete p.bookProgress[slug];
    if (p.resume) for (const rk of Object.keys(p.resume)) if (rk.startsWith(`b:${slug}:`)) delete p.resume[rk];
    markReset(p, `wiki:${k}`);
    markReset(p, `read:wiki:${k}`);
    markReset(p, `book:${slug}`);
    return p;
  });
  try { if (rev) await deleteCopy(lang, rev); } catch { /* the copy can stay; nothing lists it */ }
}

/* ---------- the copy on this device ---------- */

const DB_NAME = "gt-wikipedia";
const STORE = "articles";
let _db = null;

function openDb() {
  if (_db) return _db;
  const p = new Promise((resolve, reject) => {
    let req;
    try { req = indexedDB.open(dbName(DB_NAME), 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Could not open the article store."));
    req.onblocked = () => reject(new Error("The article store is blocked by another tab."));
  });
  _db = p;
  p.catch(() => { if (_db === p) _db = null; });
  return p;
}
function tx(mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    let t;
    try { t = db.transaction(STORE, mode); } catch (e) { reject(e); return; }
    let out;
    try { out = fn(t.objectStore(STORE)); } catch (e) { reject(e); return; }
    t.oncomplete = () => resolve(typeof out === "function" ? out() : out);
    t.onabort = t.onerror = () => reject(t.error || new Error("The article store refused the write."));
  }));
}

/* The kept copy of one revision, or null. */
export function getCopy(lang, rev) {
  return tx("readonly", (s) => {
    const req = s.get(`${lang}:${rev}`);
    return () => fromStored(req.result);
  }).catch(() => null);
}
/* The store's keyPath is "key", so the record's key is its storage
   label; the article's own title key is kept beside it as titleKey. */
export function putCopy(article) {
  return tx("readwrite", (s) => { s.put({ ...article, titleKey: titleKey(article.key, article.title), key: `${article.lang}:${article.rev}`, savedAt: new Date().toISOString() }); return true; });
}
function fromStored(r) {
  if (!r) return null;
  const { titleKey: tk, ...rest } = r;
  return { ...rest, key: titleKey(tk, r.title) };
}
export function deleteCopy(lang, rev) {
  return tx("readwrite", (s) => { s.delete(`${lang}:${rev}`); return true; });
}
/* Every copy on this device goes (Settings, delete all data). */
export function clearCopies() {
  return tx("readwrite", (s) => { s.clear(); return true; });
}
