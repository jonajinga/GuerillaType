/* Sync for what the account keeps beside its profiles (release 41c,
   "Accounts keep more"; plans/boards.md). Run by sync/engine.js at the
   end of each cycle, so it is loaded only for somebody signed in.

   What, and the owner's rules for each:

   - WORD LISTS (engine/own-lists.js) and the KEYS THAT DELETE SHORT
     LINKS (share/short-link.js) sync, for the account as a whole, as
     they belong to the browser as a whole and not to one profile.
   - A PERSON'S OWN TEXTS (engine/custom-text.js) sync up to
     TEXT_MAX_CHARS characters a text and ACCOUNT_TEXT_CHARS an account
     (sync/keep-marks.js: 2,000,000 and 20,000,000 since release 493);
     the server holds the same caps (workers/api/src/sync/keep.ts) and
     states them in its manifest, and this page uses the smaller of its
     own and the service's, and the old 100,000 and 1,000,000 where the
     service states none (an older service). A text past either stays on
     its device and Your texts marks it "On this device only", and says
     nothing more (41c.2). A text the service itself refuses is not sent
     again until something about it, or the account, changes. The account
     fits the oldest texts first, so a new text never pushes an older one
     out. A text that grows past the cap after it synced stops syncing, is
     marked so, and its words in the account are deleted (41c.3); a device
     that holds a copy of it keeps that copy, on that device only, and
     sends it again as soon as it fits the caps and could only have left
     because of the old ones. The site's bundled sample is the site's, not
     the person's, and does not sync.

     What goes with a text (release 493): its record carries its title,
     settings, folder and, for a removed one, when it was removed; the
     later record wins. The list of folders, empty ones and deleted ones
     included, is folded between devices. A removed text stays in the
     account for its 30 days, marked removed, so the other devices move it
     to their Removed texts and Put back anywhere takes it back
     everywhere; deleting it for good, or the end of the 30 days, takes its
     words out of the account and leaves the usual record of a delete. A
     device on an older page ignores the mark and keeps the text on its
     list: it loses nothing. The place is the profile's (bookProgress and
     resume, which sync with the profile), a text's numbers are the
     profile's too (engine/text-stats.js), and hard words stay on the
     device. The order Your texts is shown in does not travel.
   - The KEYS OF PROGRESS LINKS (social/progress-keys.js, release 249)
     sync for each profile in the account, so any device can update or
     withdraw a link made on another. Per profile the later record wins.
   - The REPLAY OF EACH PERSONAL BEST (engine/replay-store.js) syncs, per
     profile; when a best is beaten its old replay in the account is
     deleted.

   How. The same shape as the profiles' sync (sync/engine.js): the
   server holds bytes and merges nothing. Each device uploads one copy of
   the account's things as THIS device sees them, lists, link keys and
   the list of texts with their titles, every record with the time it
   last changed, deletions as records of their own; a device folds the
   others' copies in, the later record winning, as highlights are folded
   (highlights/fold.js). The words of each text are one object, written
   once and shared by every device, so an account holds each text once.

   A record of something deleted is kept a year (a short link's until it
   would have expired), so a device that missed the delete cannot bring
   it back. A thing in another account (somebody else signed in on this
   browser before) is never sent here, as another person's profile is
   never sent (sync/reconcile.js).

   Nothing is written across an await that a page could have changed in
   the meantime: each step reads the stores as they are at that moment.

   A Worker from before this release lists none of it (no `keep` in the
   manifest), and then nothing here runs: the things stay on the device,
   as they always did. */

import { apiFetch, apiRaw, ApiError } from "../net/api.js";
import { pack, unpack, isGzip } from "./bytes.js";
import { readKeep, writeKeep, keepCaps, folderKeyOf, LEGACY_TEXT_CHARS, GONE_KEEP_MS } from "./keep-marks.js";
import { read as readStore, write as writeStore, remove as removeStore, KEY_CUSTOM, KEY_CUSTOM_REMOVED, KEY_CUSTOM_FOLDERS } from "../storage.js";
import { putRecord as putTextRecord } from "../engine/texts-db.js";
import { cleanFolderName, FOLDERS_MAX } from "../engine/text-folders.js";
import { getSegments as idbSegments, getChapters as idbChapters, putSegments as idbPut, putWords, deleteSegments as idbDelete, idbSupported } from "../engine/texts-io.js";
import { list as listReplays, get as getReplay, saveBest, markBests } from "../engine/replay-store.js";
import { linesUp } from "../share/codec.js";
import { progressView, foldProgress } from "../social/progress-keys.js";

/* A short link's code and deletion token, as lib/og/short-run.js has
   them (copied to /assets/js/og/ only at build, so not imported here:
   the gates run this file in Node, straight from src/). */
const CODE_RE = /^[0-9A-Za-z]{10}$/;
const TOKEN_RE = /^[0-9A-Za-z]{24}$/;

const LISTS_KEY = "tt:word-lists";
const LINKS_KEY = "tt:short-links";
const LINKS_CHANGED = "tt:short-links";
const LIST_RE = /^own-[a-z0-9]{4,16}$/;
const TEXT_RE = /^c_[a-z0-9]{4,24}$/;
const RUN_RE = /^[A-Za-z0-9_-]{3,64}$/;
/* Words and replays sent or fetched in one cycle, at most. The account
   allows 60 sync requests a minute (workers/api/wrangler.jsonc); the
   rest go in the next cycle, which the engine runs shortly. */
const BODIES_PER_CYCLE = 8;
/* A text the service refused is asked again after this long even if nothing
   about it changed, in case the service's own limits have. */
const REFUSED_RETRY_MS = 24 * 3600 * 1000;

const enc = encodeURIComponent;
const str = (v) => (typeof v === "string" ? v : "");
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const iso = (v) => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));
const nowIso = () => new Date().toISOString();

/* The later of two records; between equal times the larger as JSON, so
   the answer never depends on which side is which. */
function later(x, y) {
  if (!x) return y;
  if (!y) return x;
  if (str(y.at) > str(x.at)) return y;
  if (str(y.at) < str(x.at)) return x;
  /* A text's record with the mark that it was removed beats the same
     record without it: a device on an older page does not know the mark,
     and sends the record back as it took it, minus the mark. */
  if (!x.deleted && !y.deleted && !x.left && !y.left) {
    const known = (r) => (r.removedAt ? 1 : 0) + (r.folder ? 1 : 0);
    if (known(x) !== known(y)) return known(x) > known(y) ? x : y;
  }
  return JSON.stringify(y) > JSON.stringify(x) ? y : x;
}

/* A short string standing for a copy, to tell whether it changed. */
function hashOf(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + ":" + s.length;
}

/* ---------------- the records, cleaned ---------------- */

function cleanList(r) {
  if (!r || !LIST_RE.test(str(r.id)) || !iso(r.at)) return null;
  if (r.deleted === true) return { id: r.id, at: r.at, deleted: true };
  if (typeof r.raw !== "string" || r.raw.length > 200000) return null;
  return {
    id: r.id, name: str(r.name).slice(0, 60), raw: r.raw,
    split: ["words", "lines", "pipe"].includes(r.split) ? r.split : "words",
    order: ["shuffle", "random", "order"].includes(r.order) ? r.order : "shuffle",
    at: r.at,
  };
}
function cleanLink(r) {
  if (!r || !CODE_RE.test(str(r.c)) || !Number.isFinite(r.e)) return null;
  if (r.deleted === true) return { c: r.c, e: r.e, at: iso(r.at) ? r.at : nowIso(), deleted: true };
  if (!TOKEN_RE.test(str(r.k))) return null;
  const out = { c: r.c, k: r.k, e: r.e };
  if (typeof r.r === "string" && r.r.length <= 80) out.r = r.r;
  if (typeof r.h === "string" && /^[0-9a-f]{14}$/.test(r.h)) out.h = r.h;
  return out;
}
/* A text's record: what the list of Your texts needs, never its words. */
const TEXT_FIELDS = ["title", "createdAt", "bytes", "segCount", "chapCount", "meta", "clean", "play", "forLesson", "chaptersUnavailable", "wordsAt", "kind", "folder", "removedAt"];
function cleanText(r) {
  if (!r || !TEXT_RE.test(str(r.id)) || !iso(r.at)) return null;
  if (r.deleted === true) return { id: r.id, at: r.at, deleted: true };
  if (r.left === true) return { id: r.id, at: r.at, left: true };
  const out = { id: r.id, at: r.at };
  out.title = str(r.title).slice(0, 80) || "Untitled";
  out.createdAt = iso(r.createdAt) ? r.createdAt : r.at;
  out.bytes = Number.isFinite(r.bytes) && r.bytes >= 0 ? r.bytes : 0;
  out.segCount = Number.isFinite(r.segCount) && r.segCount >= 0 ? r.segCount : 0;
  if (Number.isFinite(r.chapCount) && r.chapCount > 0) out.chapCount = r.chapCount;
  if (r.meta && typeof r.meta === "object" && !Array.isArray(r.meta)) {
    const m = {};
    for (const [k, v] of Object.entries(r.meta)) if (typeof v === "string" && k.length <= 40) m[k] = v.slice(0, 300);
    out.meta = m;
  } else out.meta = null;
  if (r.clean === false) out.clean = false;
  if (r.play && typeof r.play === "object") out.play = r.play;
  if (r.forLesson === true) out.forLesson = true;
  if (r.chaptersUnavailable === true) out.chaptersUnavailable = true;
  /* How the text is typed (release 10): verse, code or a list; prose is
     kept as nothing. */
  if (r.kind === "verse" || r.kind === "code" || r.kind === "list") out.kind = r.kind;
  /* When the words last changed (an edit, release 8). Two devices that
     differ in it have different words, whatever their length. */
  if (iso(r.wordsAt)) out.wordsAt = r.wordsAt;
  /* The folder it is in (release 493), and, for a removed text, when it was
     removed: it is kept in the account its 30 days. */
  if (typeof r.folder === "string" && cleanFolderName(r.folder)) out.folder = cleanFolderName(r.folder);
  if (iso(r.removedAt)) out.removedAt = r.removedAt;
  return out;
}
/* A folder's record: its key (its name, lowercase), its name and the time
   it last changed, or that it was deleted then. */
const FOLDER_OLD = "2000-01-01T00:00:00.000Z";
function cleanFolder(r) {
  if (!r || typeof r.k !== "string" || !iso(r.at)) return null;
  const k = folderKeyOf(r.k);
  if (!k || k !== r.k) return null;
  if (r.deleted === true) return { k, at: r.at, deleted: true };
  const name = cleanFolderName(r.name);
  if (!name || folderKeyOf(name) !== k) return null;
  return { k, name, at: r.at };
}
/* Remote wins over local when it is later, or at the same time and a
   delete. */
const folderWins = (mine, r) => !mine || r.at > mine.at || (r.at === mine.at && !!r.deleted && !mine.deleted);
/* A local index record as its account record. */
function textRecordOf(item) {
  const out = { id: item.id, at: iso(item.at) ? item.at : (iso(item.createdAt) ? item.createdAt : nowIso()) };
  for (const f of TEXT_FIELDS) if (item[f] !== undefined) out[f] = item[f];
  return cleanText(out);
}

/* ---------------- the stores, read and written ---------------- */

function readLists() {
  try { const v = JSON.parse(localStorage.getItem(LISTS_KEY) || "[]"); return Array.isArray(v) ? v.filter((l) => l && LIST_RE.test(str(l.id))) : []; }
  catch { return []; }
}
function writeLists(lists) {
  try { localStorage.setItem(LISTS_KEY, JSON.stringify(lists)); return true; } catch { return false; }
}
function readLinks() {
  try {
    const v = JSON.parse(localStorage.getItem(LINKS_KEY) || "null");
    return v && Array.isArray(v.links) ? v.links.filter((l) => l && CODE_RE.test(str(l.c))) : [];
  } catch { return []; }
}
function writeLinks(links) {
  const now = Date.now();
  const keep = links.filter((l) => l.e > now).slice(-200);
  try {
    if (keep.length) localStorage.setItem(LINKS_KEY, JSON.stringify({ v: 1, links: keep }));
    else localStorage.removeItem(LINKS_KEY);
  } catch { return false; }
  try { document.dispatchEvent(new CustomEvent(LINKS_CHANGED)); } catch {}
  return true;
}
const readTexts = () => arr(readStore(KEY_CUSTOM, []));
const readRemoved = () => arr(readStore(KEY_CUSTOM_REMOVED, [])).filter((t) => t && typeof t.id === "string");
const writeRemoved = (list) => { if (!list.length) { removeStore(KEY_CUSTOM_REMOVED); return true; } return writeStore(KEY_CUSTOM_REMOVED, list); };
const readFolders = () => { const v = readStore(KEY_CUSTOM_FOLDERS, []); return Array.isArray(v) ? v.filter((n) => typeof n === "string" && n) : []; };
const writeFolders = (names) => { if (!names.length) { removeStore(KEY_CUSTOM_FOLDERS); return true; } return writeStore(KEY_CUSTOM_FOLDERS, names); };

/* Whose a thing is, for this account: "mine", "other" (another account's,
   left alone), or "none" (in no account yet: it joins this one). */
function ownerOf(state, key, acct) {
  const a = state.own[key];
  return !a ? "none" : a === acct ? "mine" : "other";
}

/* ---------------- this device's copy ---------------- */

/* The copy this device uploads, built from the stores as they are now:
   what is this account's, or in no account yet (it joins now), and the
   records of deletes made here. A text is in it only once its words are
   in the account: a text kept on this device only sends nothing, not
   even its title. */
function viewOf(state, acct, mine = []) {
  const now = Date.now();
  const lists = new Map(), links = new Map(), texts = new Map(), folders = new Map();
  for (const l of readLists()) {
    if (ownerOf(state, "l:" + l.id, acct) === "other") continue;
    // A list saved before lists had a time is as old as can be.
    const r = cleanList(l.at ? l : { ...l, at: "2000-01-01T00:00:00.000Z" });
    if (r) lists.set(r.id, r);
  }
  for (const l of readLinks()) {
    if (l.e <= now || ownerOf(state, "s:" + l.c, acct) === "other") continue;
    const r = cleanLink(l);
    if (r) links.set(r.c, r);
  }
  const away = obj(state.away[acct]);
  /* The texts on the list, and the removed ones: a removed text is kept in
     the account its 30 days (release 493), and its record says so. */
  for (const t of [...readTexts(), ...readRemoved()]) {
    const sent = state.texts[t && t.id];
    if (!t || !sent || sent.a !== acct || away[t.id] || texts.has(t.id)) continue;
    const r = textRecordOf(t);
    if (r) texts.set(r.id, r);
  }
  for (const name of readFolders()) {
    const k = folderKeyOf(name);
    if (!k || ownerOf(state, "f:" + k, acct) === "other") continue;
    const r = cleanFolder({ k, name: cleanFolderName(name), at: str(state.fat[k]) || FOLDER_OLD });
    if (r) folders.set(k, r);
  }
  for (const [k, g] of Object.entries(state.gone)) {
    if (!g || g.a !== acct) continue;
    const [kind, id] = [k.slice(0, 1), k.slice(2)];
    if (kind === "l") lists.set(id, later(lists.get(id), { id, at: g.at, deleted: true }));
    else if (kind === "s") links.set(id, { c: id, e: Number(g.e) || now, at: g.at, deleted: true });
    else if (kind === "t") texts.set(id, later(texts.get(id), g.left ? { id, at: g.at, left: true } : { id, at: g.at, deleted: true }));
    else if (kind === "f" && iso(g.at)) {
      const d = { k: id, at: g.at, deleted: true };
      const had = folders.get(id);
      if (!had || folderWins(had, d)) folders.set(id, d);
    }
  }
  const sorted = (m, key) => [...m.values()].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
  /* The keys of progress links, per profile in this account (release
     249, social/progress-keys.js). */
  return { v: 1, lists: sorted(lists, "id"), links: sorted(links, "c"), texts: sorted(texts, "id"), folders: sorted(folders, "k"), progress: progressView(mine) };
}

/* ---------------- folding the other devices' copies ---------------- */

/* Synchronous: read the stores now, fold every remote record in, write
   what changed. Returns the texts whose words must be fetched. */
function foldCopies(state, acct, copies, mine = []) {
  let listsChanged = false, linksChanged = false, textsChanged = false, removedChanged = false, foldersChanged = false;
  const lists = readLists();
  const links = readLinks();
  let texts = readTexts();
  const removed = readRemoved();
  const names = readFolders();
  /* The texts deleted for good on another device, whose numbers go too. */
  const deleted = [];
  const pull = { ...obj(state.pull[acct]) };
  const away = { ...obj(state.away[acct]) };

  /* Word lists: the later record wins, a delete included. */
  const listWin = new Map();
  for (const c of copies) for (const raw of arr(c.lists)) {
    const r = cleanList(raw);
    if (r) listWin.set(r.id, later(listWin.get(r.id), r));
  }
  for (const [id, r] of listWin) {
    const key = "l:" + id;
    const i = lists.findIndex((l) => l.id === id);
    if (ownerOf(state, key, acct) === "other") continue;
    const gone = state.gone[key];
    const mine = i >= 0 ? cleanList(lists[i].at ? lists[i] : { ...lists[i], at: "" }) : (gone && gone.a === acct ? { id, at: gone.at, deleted: true } : null);
    if (later(mine, r) !== r || JSON.stringify(mine) === JSON.stringify(r)) continue;
    if (r.deleted) {
      if (i >= 0) { lists.splice(i, 1); listsChanged = true; }
      state.gone[key] = { a: acct, at: r.at };
      delete state.own[key];
    } else {
      const rec = { id: r.id, name: r.name, raw: r.raw, split: r.split, order: r.order, at: r.at };
      if (i >= 0) lists[i] = rec; else lists.push(rec);
      listsChanged = true;
      state.own[key] = acct;
      delete state.gone[key];
    }
  }

  /* Short links: a key is kept until any device deletes the link. */
  const now = Date.now();
  const linkWin = new Map();
  for (const c of copies) for (const raw of arr(c.links)) {
    const r = cleanLink(raw);
    if (!r || r.e <= now) continue;
    const had = linkWin.get(r.c);
    linkWin.set(r.c, !had ? r : had.deleted ? had : r.deleted ? r : had);
  }
  for (const [code, r] of linkWin) {
    const key = "s:" + code;
    if (ownerOf(state, key, acct) === "other") continue;
    const i = links.findIndex((l) => l.c === code);
    if (r.deleted) {
      if (i >= 0) { links.splice(i, 1); linksChanged = true; }
      if (!state.gone[key]) state.gone[key] = { a: acct, at: r.at, e: r.e };
      delete state.own[key];
    } else if (i < 0 && !(state.gone[key] && state.gone[key].a === acct)) {
      links.push({ c: r.c, k: r.k, e: r.e, ...(r.r ? { r: r.r } : {}), ...(r.h ? { h: r.h } : {}) });
      linksChanged = true;
      state.own[key] = acct;
    }
  }

  /* Folders (release 493): the later record wins, a delete included. A
     folder deleted on another device is deleted here, and the texts in it
     are in no folder; one made or renamed there is made here. */
  const folderWin = new Map();
  for (const c of copies) for (const raw of arr(c.folders)) {
    const r = cleanFolder(raw);
    if (r && folderWins(folderWin.get(r.k), r)) folderWin.set(r.k, r);
  }
  const findName = (key) => names.findIndex((n) => folderKeyOf(n) === key);
  for (const [key, r] of folderWin) {
    const fk = "f:" + key;
    if (ownerOf(state, fk, acct) === "other") continue;
    const at = findName(key);
    const g = state.gone[fk];
    const mine = at >= 0 ? { k: key, at: str(state.fat[key]) || FOLDER_OLD } : g && g.a === acct ? { k: key, at: g.at, deleted: true } : null;
    if (mine && !folderWins(mine, r)) continue;
    if (r.deleted) {
      if (at >= 0) {
        names.splice(at, 1); foldersChanged = true;
        for (const list of [texts, removed]) {
          list.forEach((t, i) => {
            if (t && t.folder && folderKeyOf(t.folder) === key) { const next = { ...t }; delete next.folder; list[i] = next; if (list === texts) textsChanged = true; else removedChanged = true; }
          });
        }
      }
      state.gone[fk] = { a: acct, at: r.at };
      delete state.fat[key]; delete state.own[fk];
    } else {
      if (at < 0) { if (names.length < FOLDERS_MAX) { names.push(r.name); foldersChanged = true; } else continue; }
      else if (names[at] !== r.name) { names[at] = r.name; foldersChanged = true; }
      state.fat[key] = r.at;
      state.own[fk] = acct;
      delete state.gone[fk];
    }
  }

  /* Texts: the later record wins. A new one's words are fetched after. */
  const textWin = new Map();
  for (const c of copies) for (const raw of arr(c.texts)) {
    const r = cleanText(raw);
    if (r) textWin.set(r.id, later(textWin.get(r.id), r));
  }
  for (const [id, r] of textWin) {
    const key = "t:" + id;
    if (ownerOf(state, key, acct) === "other") continue;
    const i = texts.findIndex((t) => t && t.id === id);
    const j = i >= 0 ? -1 : removed.findIndex((t) => t && t.id === id);
    const here = i >= 0 ? texts[i] : j >= 0 ? removed[j] : null;
    const sent = state.texts[id];
    const inAccount = !!here && sent && sent.a === acct && !away[id];
    const gone = state.gone[key];
    const mine = inAccount ? textRecordOf(here)
      : gone && gone.a === acct ? (gone.left ? { id, at: gone.at, left: true } : { id, at: gone.at, deleted: true })
      : null;
    if (mine && (later(mine, r) !== r || JSON.stringify(mine) === JSON.stringify(r))) continue;
    if (r.deleted) {
      if (here && ownerOf(state, key, acct) === "mine") {
        if (i >= 0) { texts.splice(i, 1); textsChanged = true; }
        if (j >= 0) { removed.splice(j, 1); removedChanged = true; }
        if (idbSupported()) idbDelete(id).catch(() => {});
        deleted.push(id);
      }
      state.gone[key] = { a: acct, at: r.at };
      delete state.own[key]; delete state.texts[id]; delete away[id]; delete pull[id];
    } else if (r.left) {
      /* Grew past the cap on another device and left the account
         (41c.3). A copy here stays, on this device only. */
      if (here && ownerOf(state, key, acct) === "mine") away[id] = "left";
      state.gone[key] = { a: acct, at: r.at, left: true };
      delete state.texts[id]; delete pull[id];
    } else if (inAccount) {
      const next = { ...here };
      for (const f of ["title", "meta", "play", "forLesson", "clean", "kind", "folder"]) {
        if (r[f] === undefined) delete next[f]; else next[f] = r[f];
      }
      next.at = r.at;
      /* Removed on another device (and the later record says so): it moves
         to Removed texts here, words and all. Put back there: it moves
         back to the list. A device that did not know the mark never sends
         it, and loses nothing. */
      if (r.removedAt && i >= 0) {
        const rec = { ...next, removedAt: r.removedAt, removedFrom: i };
        texts.splice(i, 1); removed.unshift(rec); textsChanged = removedChanged = true;
        if (rec.v === 2 && idbSupported()) putTextRecord(rec).catch(() => {});
      } else if (r.removedAt) {
        removed[j] = { ...next, removedAt: r.removedAt, removedFrom: removed[j].removedFrom }; removedChanged = true;
      } else if (i >= 0) {
        delete next.removedAt; delete next.removedFrom;
        texts[i] = next; textsChanged = true;
      } else {
        const from = removed[j].removedFrom;
        delete next.removedAt; delete next.removedFrom;
        removed.splice(j, 1); removedChanged = true;
        texts.splice(Number.isInteger(from) ? Math.max(0, Math.min(texts.length, from)) : 0, 0, next); textsChanged = true;
        if (next.v === 2 && idbSupported()) putTextRecord(next).catch(() => {});
      }
      /* The words were changed on another device (an edit): they are
         fetched, and the place carried, in the next step. The copy here
         keeps its own `wordsAt` until then. */
      if (r.wordsAt && r.wordsAt > str(here.wordsAt)) pull[id] = { ...r, refresh: true };
    } else if (here && gone && gone.a === acct && gone.left) {
      /* It left the account because it was over the old caps, or another
         device's copy grew; the account has it again, later. Whatever this
         device's words are, they are the account's again: the note is done
         with, and where they differ the account's are fetched. */
      delete state.gone[key]; delete away[id]; state.own[key] = acct;
      const same = here.bytes === r.bytes && str(here.wordsAt) === str(r.wordsAt);
      const next = { ...here };
      for (const f of ["title", "meta", "play", "forLesson", "clean", "kind", "folder"]) {
        if (r[f] === undefined) delete next[f]; else next[f] = r[f];
      }
      next.at = r.at;
      if (i >= 0) texts[i] = next, textsChanged = true; else removed[j] = next, removedChanged = true;
      if (same) state.texts[id] = { a: acct, bytes: r.bytes, w: str(r.wordsAt) };
      else if (r.wordsAt || r.bytes !== here.bytes) pull[id] = { ...r, refresh: true };
    } else if (!here) {
      pull[id] = r;
      /* The account has a record later than this device's note that the
         text was deleted here: it was put back (release 488) or changed
         on another device. The note has done its work; left, it would
         delete the words from the account again as soon as they are
         fetched, and the other device would send them again. */
      if (gone && gone.a === acct) delete state.gone[key];
    }
  }

  /* A text in a folder this device has not heard of makes the folder, as
     a text put in one on another device would; unless that folder was
     deleted after the text last changed, and then it is in none. */
  for (const list of [texts, removed]) {
    list.forEach((t, i) => {
      if (!t || !t.folder) return;
      const key = folderKeyOf(t.folder);
      const at = findName(key);
      if (at >= 0) { if (names[at] !== t.folder && list === texts) { list[i] = { ...t, folder: names[at] }; textsChanged = true; } return; }
      const g = state.gone["f:" + key];
      if (g && g.a === acct && g.at >= str(t.at)) {
        const next = { ...t }; delete next.folder; list[i] = next;
        if (list === texts) textsChanged = true; else removedChanged = true;
      } else if (names.length < FOLDERS_MAX && ownerOf(state, "f:" + key, acct) !== "other") {
        names.push(cleanFolderName(t.folder)); foldersChanged = true;
        state.fat[key] = str(t.at) || FOLDER_OLD; state.own["f:" + key] = acct; delete state.gone["f:" + key];
      }
    });
  }

  state.pull[acct] = pull;
  state.away[acct] = away;
  if (listsChanged) writeLists(lists);
  if (linksChanged) writeLinks(links);
  if (removedChanged) writeRemoved(removed);
  if (textsChanged) writeStore(KEY_CUSTOM, texts);
  if (foldersChanged) writeFolders(names);
  /* Progress links' keys: per profile, the later record (release 249). */
  const progressChanged = foldProgress(copies, mine);
  return { changed: listsChanged || linksChanged || textsChanged || removedChanged || foldersChanged || progressChanged, deleted };
}

/* ---------------- the words of a text ---------------- */

/* As the server counts them (workers/api/src/sync/keep.ts, textChars):
   the larger of the segments and the chapters' paragraphs. */
export function textChars(doc) {
  let seg = 0, chap = 0;
  for (const s of arr(doc && doc.segments)) seg += str(s).length;
  for (const c of arr(doc && doc.chapters)) for (const p of arr(c && c.paragraphs)) chap += str(p && p.text).length;
  return Math.max(seg, chap);
}

async function bodyOf(item) {
  let segments = Array.isArray(item.segments) ? item.segments : null;
  let chapters = Array.isArray(item.chapters) ? item.chapters : null;
  if (!segments && idbSupported()) segments = await idbSegments(item.id);
  if (!chapters && idbSupported()) { try { chapters = await idbChapters(item.id); } catch { chapters = null; } }
  if (!Array.isArray(segments)) return null;
  const doc = { v: 1, segments: segments.map((s) => String(s)) };
  if (Array.isArray(chapters) && chapters.length) {
    doc.chapters = chapters.map((c) => ({
      title: str(c && c.title).slice(0, 200),
      paragraphs: arr(c && c.paragraphs).map((p) => ({ id: str(p && p.id).slice(0, 40), text: str(p && p.text) })),
    }));
  }
  return doc;
}

/* ---------------- one cycle ---------------- */

/* ctx: { account, deviceId, manifest, profiles, isMine, failedIds, still }
   Returns { more, failed }: more when a later cycle has work left. */
export async function keepCycle(ctx) {
  const { account: acct, deviceId, manifest, still } = ctx;
  const keep = manifest && manifest.keep;
  if (!keep) return { more: false, failed: null };
  let budget = BODIES_PER_CYCLE;
  let more = false;
  const listed = new Map(arr(keep.texts).filter((t) => t && TEXT_RE.test(str(t.id))).map((t) => [t.id, Number(t.chars) || 0]));

  /* 1. The other devices' copies that changed since they were folded. */
  let state = readKeep();
  const seen = { ...obj(state.seen[acct]) };
  const fresh = [];
  for (const d of arr(keep.devices)) {
    if (!d || d.deviceId === deviceId || seen[d.deviceId] === d.updatedAt) continue;
    let res;
    try { res = await apiRaw(`/sync/account/${enc(d.deviceId)}`, { quiet: true }); }
    catch (e) {
      if (e instanceof ApiError && e.status === 404) continue;
      throw e;
    }
    /* A copy this browser cannot read is passed over, and read again next
       time; a later record from it can only be later. */
    try {
      const copy = JSON.parse(await unpack(await res.arrayBuffer()));
      if (copy && typeof copy === "object" && !Array.isArray(copy)) fresh.push({ copy, deviceId: d.deviceId, updatedAt: d.updatedAt });
    } catch {}
  }
  if (!still()) return { more: false, failed: null };

  /* 2. Fold them in: one step, no awaits. */
  state = readKeep();
  /* The profiles of this account on this browser: a progress link's key
     goes to the account, and comes from it, only for one of these. */
  const mine = typeof ctx.profiles === "function" ? arr(ctx.profiles()).filter((p) => p && (typeof ctx.isMine !== "function" || ctx.isMine(p))).map((p) => p.id) : [];
  let folded = null;
  if (fresh.length) folded = foldCopies(state, acct, fresh.map((f) => f.copy), mine);
  {
    const s2 = { ...obj(state.seen[acct]) };
    for (const f of fresh) s2[f.deviceId] = f.updatedAt;
    // Devices no longer listed are forgotten, so a device that comes back is read again.
    const live = new Set(arr(keep.devices).map((d) => d && d.deviceId));
    for (const k of Object.keys(s2)) if (!live.has(k)) delete s2[k];
    state.seen[acct] = s2;
  }
  pruneGone(state);
  writeKeep(state);
  /* A text deleted for good on another device takes its numbers with it
     here, in every profile of this browser. */
  if (folded && folded.deleted.length) await dropTextNumbers(folded.deleted);
  if (!still()) return { more: false, failed: null };

  /* 3. Deletes made here (and on other devices) of words still in the account. */
  for (const [k, g] of Object.entries(state.gone)) {
    if (!k.startsWith("t:") || !g || g.a !== acct) continue;
    const id = k.slice(2);
    if (!listed.has(id)) continue;
    if (budget-- <= 0) { more = true; break; }
    await apiFetch(`/sync/texts/${enc(id)}`, { method: "DELETE", quiet: true });
    listed.delete(id);
  }

  /* 4. Words another device put in the account, fetched here. */
  if (idbSupported()) {
    for (const [id, r] of Object.entries(obj(readKeep().pull[acct]))) {
      if (!listed.has(id)) continue;   // not there yet, or gone: a later cycle
      if (budget-- <= 0) { more = true; break; }
      let doc;
      try {
        const res = await apiRaw(`/sync/texts/${enc(id)}`, { quiet: true });
        doc = JSON.parse(await unpack(await res.arrayBuffer()));
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) continue;
        throw e;
      }
      if (!doc || !Array.isArray(doc.segments)) continue;
      /* A text here whose words were changed on another device: take the
         new words, and carry this device's place across them. */
      if (r && r.refresh) {
        const done = await refreshWords(acct, id, doc);
        if (!still()) return { more: false, failed: null };
        if (done) {
          const s5 = readKeep();
          s5.pull[acct] = { ...obj(s5.pull[acct]) };
          delete s5.pull[acct][id];
          writeKeep(s5);
        }
        continue;
      }
      await idbPut(id, doc.segments.map(String), Array.isArray(doc.chapters) ? doc.chapters : undefined);
      if (!still()) return { more: false, failed: null };
      // Then the record, read and written in one step.
      const s = readKeep();
      s.pull[acct] = { ...obj(s.pull[acct]) };
      const want = s.pull[acct][id];
      const texts = readTexts();
      if (!want || texts.some((t) => t && t.id === id) || readRemoved().some((t) => t.id === id)) { delete s.pull[acct][id]; writeKeep(s); continue; }
      /* No place is written: a text's place is the profile's (bookProgress
         and resume, which sync with it), whichever arrives first, and the
         first read of the words moves nothing of it (engine/texts-move.js,
         movePlace, with no segment place to take). */
      const item = { id, title: want.title, createdAt: want.createdAt, bytes: want.bytes, segCount: doc.segments.length, meta: want.meta || null, at: want.at };
      for (const f of ["clean", "play", "forLesson", "wordsAt", "kind"]) if (want[f] !== undefined) item[f] = want[f];
      if (want.folder) item.folder = want.folder;
      const chapN = Array.isArray(doc.chapters) ? doc.chapters.length : 0;
      if (chapN) item.chapCount = chapN;
      /* A text another device removed arrives in Removed texts. */
      if (want.removedAt) {
        const rem = readRemoved();
        if (!writeRemoved([{ ...item, removedAt: want.removedAt, removedFrom: 0 }, ...rem.filter((t) => t.id !== id)])) { idbDelete(id).catch(() => {}); continue; }
      } else if (!writeStore(KEY_CUSTOM, [item, ...texts])) { idbDelete(id).catch(() => {}); continue; }
      s.own["t:" + id] = acct;
      s.texts[id] = { a: acct, bytes: item.bytes, w: str(item.wordsAt) };
      delete s.pull[acct][id];
      if (item.folder) {
        const key = folderKeyOf(item.folder), have = readFolders();
        if (!have.some((n) => folderKeyOf(n) === key) && have.length < FOLDERS_MAX && writeFolders([...have, item.folder])) {
          s.fat[key] = str(item.at) || FOLDER_OLD; s.own["f:" + key] = acct; delete s.gone["f:" + key];
        }
      }
      writeKeep(s);
    }
  }

  /* 5. This device's texts: those in the account that changed length
     (sent again, or past the cap they leave it, 41c.3), then those not
     in it yet, oldest first, as many as the caps let in. The removed texts
     are texts too, for their 30 days (release 493). */
  {
    /* The caps in force: the smaller of this page's and the service's, and
       the old ones where the service states none. */
    const caps = keepCaps(keep);
    let s = readKeep();
    const away = { ...obj(s.away[acct]) };
    // Recounted every cycle: room can be made, and a text can change.
    for (const [id, why] of Object.entries(away)) if (why !== "left") delete away[id];
    s.away[acct] = away;
    s.caps[acct] = { t: caps.text, a: caps.account };
    writeKeep(s);
    let used = [...listed.values()].reduce((a, b) => a + b, 0);
    /* A text removed before release 493 left a note that it was deleted
       here, and its words are not in the account: it stays on this device
       until it is put back, as it did. */
    const legacyRemoved = (t) => { const g = obj(readKeep().gone)["t:" + t.id]; return !!g && g.a === acct && !g.left && !readKeep().own["t:" + t.id]; };
    const items = [...readTexts().filter((t) => t && !t.sample), ...readRemoved().filter((t) => !legacyRemoved(t))]
      .filter((t) => t && TEXT_RE.test(str(t.id)) && !t.sample)
      .sort((a, b) => str(a.createdAt).localeCompare(str(b.createdAt)));
    /* The record of a text now, wherever it is kept. */
    const current = (id) => readTexts().find((t) => t && t.id === id) || readRemoved().find((t) => t.id === id) || null;
    for (let item of items) {
      s = readKeep();
      const key = "t:" + item.id;
      const who = ownerOf(s, key, acct);
      if (who === "other") continue;
      const bytesNow = Number(item.bytes) || 0;
      if (obj(s.away[acct])[item.id] === "left") {
        /* It left the account because it was past the old cap. Past the old
           cap and within the new, it could only have left for that: it goes
           again, with a record later than the note, and without anyone
           doing anything. One that left for another reason stays. */
        const g = s.gone[key];
        if (!(g && g.left && g.a === acct && bytesNow > LEGACY_TEXT_CHARS && bytesNow <= caps.text)) continue;
        delete s.gone[key]; delete s.away[acct][item.id];
        writeKeep(s);
        stampLater(item.id, g.at);
        item = current(item.id) || item;
      }
      const sent = s.texts[item.id];
      const inAccount = !!(sent && sent.a === acct);
      const bytes = Number(item.bytes) || 0;
      /* The same words are not sent again: the same length, and the words
         last changed at the time the account was last sent them. An edit
         that kept the length has a new `wordsAt` (engine/text-edit.js). */
      const same = inAccount && sent.bytes === bytes && str(sent.w) === str(item.wordsAt) && listed.has(item.id);
      if (same) continue;
      const markAway = (why) => {
        const s3 = readKeep();
        s3.away[acct] = { ...obj(s3.away[acct]), [item.id]: why };
        writeKeep(s3);
      };
      if (bytes > caps.text) {
        if (inAccount) await leave(acct, item.id, listed);
        markAway("cap");
        continue;
      }
      const before = inAccount && listed.has(item.id) ? listed.get(item.id) : 0;
      if (used - before + bytes > caps.account) { markAway("full"); continue; }
      /* A text the service refused is not asked again until it, the caps or
         the room change. */
      const sig = `${bytes}|${str(item.wordsAt)}|${caps.text}|${caps.account}|${used - before}`;
      const refused = obj(obj(s.refused[acct])[item.id]);
      if (refused.sig === sig && Date.now() - (Number(refused.at) || 0) < REFUSED_RETRY_MS) { markAway(refused.why === "cap" ? "cap" : "full"); continue; }
      if (budget-- <= 0) { more = true; break; }
      /* A text not moved to the new database yet has its place on its
         record, where no other device can read it; move it first, so the
         place is the profile's and goes with the profile. */
      if (item.v !== 2 && idbSupported()) {
        try { const { moveText } = await import("../engine/texts-move.js"); await moveText(item.id); item = current(item.id) || item; } catch {}
      }
      const doc = await bodyOf(item);
      if (!doc) continue;
      const chars = textChars(doc);
      if (chars > caps.text) {
        if (inAccount) await leave(acct, item.id, listed);
        markAway("cap");
        continue;
      }
      if (used - before + chars > caps.account) { markAway("full"); continue; }
      const body = await pack(JSON.stringify(doc));
      try {
        await apiRaw(`/sync/texts/${enc(item.id)}`, {
          method: "PUT", body, quiet: true,
          headers: { "Content-Type": isGzip(body) ? "application/gzip" : "application/json" },
        });
      } catch (e) {
        if (e instanceof ApiError && e.status === 413) {
          if (inAccount) await leave(acct, item.id, listed);
          const why = e.code === "text_too_long" ? "cap" : "full";
          const s6 = readKeep();
          s6.refused[acct] = { ...obj(s6.refused[acct]), [item.id]: { sig, why, at: Date.now() } };
          writeKeep(s6);
          markAway(why);
          continue;
        }
        throw e;
      }
      if (!still()) return { more: false, failed: null };
      used += chars - before;
      listed.set(item.id, chars);
      const s4 = readKeep();
      // Deleted while its words were on their way: the delete is sent next time.
      const now = current(item.id);
      if (!now) continue;
      s4.own[key] = acct;
      s4.texts[item.id] = { a: acct, bytes: Number(now.bytes) || bytes, w: str(now.wordsAt) };
      delete s4.gone[key];
      if (s4.refused[acct]) { s4.refused[acct] = { ...s4.refused[acct] }; delete s4.refused[acct][item.id]; }
      writeKeep(s4);
    }
  }

  /* 6. Replays of personal bests, per profile in the account. */
  budget = await replaysCycle(ctx, budget, () => { more = true; });

  /* 7. This device's copy, if it changed. Last, so it lists only texts
     whose words are in the account. */
  {
    const s = readKeep();
    const view = viewOf(s, acct, mine);
    const text = JSON.stringify(view);
    const h = hashOf(text);
    const mineListed = arr(keep.devices).some((d) => d && d.deviceId === deviceId);
    const empty = !view.lists.length && !view.links.length && !view.texts.length && !view.folders.length && !view.progress.length;
    if ((s.sent[acct] !== h || !mineListed) && !(empty && !mineListed)) {
      const dirtyAt = s.dirty;
      const body = await pack(text);
      await apiRaw(`/sync/account?device=${enc(deviceId)}`, {
        method: "PUT", body, quiet: true,
        headers: { "Content-Type": isGzip(body) ? "application/gzip" : "application/json" },
      });
      if (!still()) return { more: false, failed: null };
      const s2 = readKeep();
      s2.sent[acct] = h;
      // What was claimed for this account while it was being sent.
      for (const l of view.lists) if (!l.deleted && !s2.own["l:" + l.id]) s2.own["l:" + l.id] = acct;
      for (const l of view.links) if (!l.deleted && !s2.own["s:" + l.c]) s2.own["s:" + l.c] = acct;
      for (const f of view.folders) if (!f.deleted && !s2.own["f:" + f.k]) s2.own["f:" + f.k] = acct;
      if (s2.dirty === dirtyAt) s2.dirty = 0;
      writeKeep(s2);
    } else if (s.dirty) {
      s.dirty = 0;
      writeKeep(s);
    }
  }
  return { more, failed: null };
}

/* Give a text's record a time after `than`, wherever the record is kept,
   so it is the later one wherever it meets a note. */
function stampLater(id, than) {
  const at = new Date(Math.max(Date.now(), (Date.parse(than) || 0) + 1)).toISOString();
  const list = readTexts();
  const i = list.findIndex((t) => t && t.id === id);
  if (i >= 0) { list[i] = { ...list[i], at }; writeStore(KEY_CUSTOM, list); return; }
  const rem = readRemoved();
  const j = rem.findIndex((t) => t.id === id);
  if (j >= 0) { rem[j] = { ...rem[j], at }; writeRemoved(rem); }
}

/* The numbers of texts that were deleted for good on another device go
   from every profile of this browser. Never stops a sync. */
async function dropTextNumbers(ids) {
  try {
    const { dropText } = await import("../engine/text-stats.js");
    const { getProfiles, updateActive } = await import("../profiles.js");
    for (const p of getProfiles()) {
      if (!p || typeof p.id !== "string") continue;
      try { updateActive((q) => { for (const id of ids) dropText(q, id); return q; }, { id: p.id }); } catch {}
    }
  } catch {}
}

/* The words of a text that another device edited, taken in (release 8).
   The paragraphs of this device's copy and the new ones go to the place
   carrier (engine/text-edit.js), so this device's typed marks follow the
   words as the other device's did; the record takes the new counts and the
   time the words changed. Not done (false) when the account's copy has no
   chapters to carry across, or the words cannot be written here: the next
   cycle looks again. */
async function refreshWords(acct, id, doc) {
  const next = Array.isArray(doc.chapters) && doc.chapters.length ? doc.chapters : null;
  if (!next) return false;
  const s = readKeep();
  const want = obj(s.pull[acct])[id];
  /* On the list, or removed (release 493): the words are the same either
     way. */
  const item = readTexts().find((t) => t && t.id === id) || readRemoved().find((t) => t.id === id);
  if (!want || !item) return false;
  let old = null;
  try { old = await idbChapters(id); } catch { old = null; }
  try { await putWords(id, doc.segments.map(String), next); } catch { return false; }
  /* Each profile of this browser carries its own place. A failure of that
     costs a place, never the words: the reader ignores marks made for
     another structure. */
  try {
    if (Array.isArray(old) && old.length) {
      const { carryInProfile } = await import("../engine/text-edit.js");
      const { getProfiles, updateActive } = await import("../profiles.js");
      for (const p of getProfiles()) {
        if (!p || typeof p.id !== "string") continue;
        try { updateActive((q) => { carryInProfile(q, id, old, next, str(want.wordsAt) || nowIso(), { old: item.kind, next: want.kind }); return q; }, { id: p.id }); } catch {}
      }
    }
  } catch {}
  const onList = readTexts().some((t) => t && t.id === id);
  const list = onList ? readTexts() : readRemoved();
  const i = list.findIndex((t) => t && t.id === id);
  if (i < 0) return false;
  const paras = next.reduce((n, c) => n + arr(c && c.paragraphs).length, 0);
  const rec = { ...list[i], bytes: want.bytes, segCount: paras, chapCount: next.length, wordsAt: str(want.wordsAt) || nowIso(), at: want.at };
  delete rec.words;
  delete rec.chaptersUnavailable;
  list[i] = rec;
  if (!(onList ? writeStore(KEY_CUSTOM, list) : writeRemoved(list))) return false;
  const s2 = readKeep();
  s2.texts[id] = { a: acct, bytes: want.bytes, w: str(want.wordsAt) };
  writeKeep(s2);
  return true;
}

/* A text in the account that has grown past the cap (41c.3): its words
   leave the account, and the record that says so goes to the other
   devices with this device's copy. */
async function leave(acct, id, listed) {
  if (listed.has(id)) {
    await apiFetch(`/sync/texts/${enc(id)}`, { method: "DELETE", quiet: true });
    listed.delete(id);
  }
  const s = readKeep();
  delete s.texts[id];
  s.gone["t:" + id] = { a: acct, at: nowIso(), left: true };
  s.own["t:" + id] = acct;
  writeKeep(s);
}

function pruneGone(state) {
  const now = Date.now();
  for (const [k, g] of Object.entries(state.gone)) {
    if (!g || !iso(g.at)) { delete state.gone[k]; continue; }
    if (k.startsWith("s:") ? (Number(g.e) || 0) <= now : now - Date.parse(g.at) > GONE_KEEP_MS) delete state.gone[k];
  }
}

/* ---------------- replays of personal bests ---------------- */

/* What the last replays step saw and finished: the bests of the profiles
   in the account and the replays the account lists. The same again means
   there is nothing to do, and the replay store is not read at all. */
let replaysDone = "";

async function replaysCycle(ctx, budget, needMore) {
  const { manifest, profiles, isMine, failedIds, still, account } = ctx;
  const listedAll = arr(manifest.keep.replays).filter((r) => r && typeof r.profileId === "string" && RUN_RE.test(str(r.id)));
  const sig = JSON.stringify([account, profiles().filter(isMine).map((p) => [p.id, Object.values(obj(p.testBests)).map((b) => b && b.id).sort()]), listedAll]);
  if (sig === replaysDone) return budget;
  let unfinished = false;
  const needMoreHere = () => { unfinished = true; needMore(); };
  let local;
  try { local = new Set((await listReplays()).map((r) => r.id)); } catch { return budget; }
  const bests = new Set();
  for (const p of profiles().filter(isMine)) {
    const mine = new Set();
    for (const b of Object.values(obj(p.testBests))) if (b && RUN_RE.test(str(b.id))) mine.add(b.id);
    for (const id of mine) bests.add(id);
    /* A profile whose other copies could not be read this cycle may not
       know its newest bests: nothing of its is deleted until it does. */
    if (failedIds && failedIds.has(p.id)) continue;
    const listed = new Set(listedAll.filter((r) => r.profileId === p.id).map((r) => r.id));
    for (const id of listed) {
      if (mine.has(id)) continue;
      if (budget-- <= 0) { needMoreHere(); return budget; }
      try { await apiFetch(`/sync/${enc(p.id)}/replays/${enc(id)}`, { method: "DELETE", quiet: true }); }
      catch (e) { if (!(e instanceof ApiError && e.status === 404)) throw e; }
    }
    for (const id of mine) {
      if (listed.has(id) && local.has(id)) continue;
      if (listed.has(id)) {
        if (budget-- <= 0) { needMoreHere(); return budget; }
        try {
          const res = await apiRaw(`/sync/${enc(p.id)}/replays/${enc(id)}`, { quiet: true });
          const rec = JSON.parse(await unpack(await res.arrayBuffer()));
          /* 2: a run that lined up at each space (share/codec.js, MARK_RULE).
             A version this page does not know is left where it is. */
          if (rec && rec.id === id && !(Number(rec.v) > 2) && await saveBest(rec)) local.add(id);
        } catch (e) {
          if (!(e instanceof ApiError && e.status === 404)) throw e;
        }
      } else if (local.has(id)) {
        const rec = await getReplay(id);
        if (!rec || !Array.isArray(rec.keylog) || !rec.keylog.length) continue;
        if (budget-- <= 0) { needMoreHere(); return budget; }
        const body = await pack(JSON.stringify({ v: linesUp(rec.keylog) ? 2 : 1, id: rec.id, at: rec.at, keylog: rec.keylog, textHash: rec.textHash || null, prefs: rec.prefs || 0, text: rec.text || null }));
        try {
          await apiRaw(`/sync/${enc(p.id)}/replays/${enc(id)}`, {
            method: "PUT", body, quiet: true,
            headers: { "Content-Type": isGzip(body) ? "application/gzip" : "application/json" },
          });
        } catch (e) {
          // Deleted elsewhere (409) or over a bound (413): not this cycle's to fix.
          if (e instanceof ApiError && (e.status === 409 || e.status === 413)) continue;
          throw e;
        }
      }
      if (!still()) return budget;
    }
  }
  try { await markBests(new Set([...bests].filter((id) => local.has(id)))); } catch {}
  if (!unfinished && !(failedIds && failedIds.size)) replaysDone = sig;
  return budget;
}
