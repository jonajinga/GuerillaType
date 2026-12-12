/* Sync for what the account keeps beside its profiles (release 41c,
   "Accounts keep more"; plans/boards.md). Run by sync/engine.js at the
   end of each cycle, so it is loaded only for somebody signed in.

   What, and the owner's rules for each:

   - WORD LISTS (engine/own-lists.js) and the KEYS THAT DELETE SHORT
     LINKS (share/short-link.js) sync, for the account as a whole, as
     they belong to the browser as a whole and not to one profile.
   - A PERSON'S OWN TEXTS (engine/custom-text.js) sync up to 100,000
     characters a text and 1,000,000 an account; the server holds the
     same caps (workers/api/src/sync/keep.ts). A text past either stays
     on its device and Your texts marks it "On this device only", and
     says nothing more (41c.2). The account fits the oldest texts first,
     so a new text never pushes an older one out. A text that grows past
     the cap after it synced stops syncing, is marked so, and its words
     in the account are deleted (41c.3); a device that holds a copy of
     it keeps that copy, on that device only. The site's bundled sample
     is the site's, not the person's, and does not sync.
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
import { readKeep, writeKeep, TEXT_MAX_CHARS, ACCOUNT_TEXT_CHARS, GONE_KEEP_MS } from "./keep-marks.js";
import { read as readStore, write as writeStore, KEY_CUSTOM } from "../storage.js";
import { getSegments as idbSegments, getChapters as idbChapters, putSegments as idbPut, putWords, deleteSegments as idbDelete, idbSupported } from "../engine/texts-io.js";
import { list as listReplays, get as getReplay, saveBest, markBests } from "../engine/replay-store.js";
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
const TEXT_FIELDS = ["title", "createdAt", "bytes", "segCount", "chapCount", "meta", "clean", "play", "forLesson", "chaptersUnavailable", "wordsAt", "kind"];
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
  return out;
}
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
  const lists = new Map(), links = new Map(), texts = new Map();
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
  for (const t of readTexts()) {
    const sent = state.texts[t && t.id];
    if (!t || !sent || sent.a !== acct || away[t.id]) continue;
    const r = textRecordOf(t);
    if (r) texts.set(r.id, r);
  }
  for (const [k, g] of Object.entries(state.gone)) {
    if (!g || g.a !== acct) continue;
    const [kind, id] = [k.slice(0, 1), k.slice(2)];
    if (kind === "l") lists.set(id, later(lists.get(id), { id, at: g.at, deleted: true }));
    else if (kind === "s") links.set(id, { c: id, e: Number(g.e) || now, at: g.at, deleted: true });
    else if (kind === "t") texts.set(id, later(texts.get(id), g.left ? { id, at: g.at, left: true } : { id, at: g.at, deleted: true }));
  }
  const sorted = (m, key) => [...m.values()].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
  /* The keys of progress links, per profile in this account (release
     249, social/progress-keys.js). */
  return { v: 1, lists: sorted(lists, "id"), links: sorted(links, "c"), texts: sorted(texts, "id"), progress: progressView(mine) };
}

/* ---------------- folding the other devices' copies ---------------- */

/* Synchronous: read the stores now, fold every remote record in, write
   what changed. Returns the texts whose words must be fetched. */
function foldCopies(state, acct, copies, mine = []) {
  let listsChanged = false, linksChanged = false, textsChanged = false;
  const lists = readLists();
  const links = readLinks();
  let texts = readTexts();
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
    const sent = state.texts[id];
    const inAccount = i >= 0 && sent && sent.a === acct && !away[id];
    const gone = state.gone[key];
    const mine = inAccount ? textRecordOf(texts[i])
      : gone && gone.a === acct ? (gone.left ? { id, at: gone.at, left: true } : { id, at: gone.at, deleted: true })
      : null;
    if (mine && (later(mine, r) !== r || JSON.stringify(mine) === JSON.stringify(r))) continue;
    if (r.deleted) {
      if (i >= 0 && ownerOf(state, key, acct) === "mine") {
        texts.splice(i, 1); textsChanged = true;
        if (idbSupported()) idbDelete(id).catch(() => {});
      }
      state.gone[key] = { a: acct, at: r.at };
      delete state.own[key]; delete state.texts[id]; delete away[id]; delete pull[id];
    } else if (r.left) {
      /* Grew past the cap on another device and left the account
         (41c.3). A copy here stays, on this device only. */
      if (i >= 0 && ownerOf(state, key, acct) === "mine") away[id] = "left";
      state.gone[key] = { a: acct, at: r.at, left: true };
      delete state.texts[id]; delete pull[id];
    } else if (inAccount) {
      const next = { ...texts[i] };
      for (const f of ["title", "meta", "play", "forLesson", "clean", "kind"]) {
        if (r[f] === undefined) delete next[f]; else next[f] = r[f];
      }
      next.at = r.at;
      texts[i] = next; textsChanged = true;
      /* The words were changed on another device (an edit): they are
         fetched, and the place carried, in the next step. The copy here
         keeps its own `wordsAt` until then. */
      if (r.wordsAt && r.wordsAt > str(texts[i].wordsAt)) pull[id] = { ...r, refresh: true };
    } else if (i < 0) {
      pull[id] = r;
      /* The account has a record later than this device's note that the
         text was deleted here: it was put back (release 485) or changed
         on another device. The note has done its work; left, it would
         delete the words from the account again as soon as they are
         fetched, and the other device would send them again. */
      if (gone && gone.a === acct) delete state.gone[key];
    }
  }

  state.pull[acct] = pull;
  state.away[acct] = away;
  if (listsChanged) writeLists(lists);
  if (linksChanged) writeLinks(links);
  if (textsChanged) writeStore(KEY_CUSTOM, texts);
  /* Progress links' keys: per profile, the later record (release 249). */
  const progressChanged = foldProgress(copies, mine);
  return { changed: listsChanged || linksChanged || textsChanged || progressChanged };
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
  if (fresh.length) foldCopies(state, acct, fresh.map((f) => f.copy), mine);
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
      if (!want || texts.some((t) => t && t.id === id)) { delete s.pull[acct][id]; writeKeep(s); continue; }
      const item = { id, title: want.title, createdAt: want.createdAt, bytes: want.bytes, segCount: doc.segments.length, lastSeg: 0, meta: want.meta || null, at: want.at };
      for (const f of ["clean", "play", "forLesson", "wordsAt", "kind"]) if (want[f] !== undefined) item[f] = want[f];
      const chapN = Array.isArray(doc.chapters) ? doc.chapters.length : 0;
      if (chapN) item.chapCount = chapN;
      if (!writeStore(KEY_CUSTOM, [item, ...texts])) { idbDelete(id).catch(() => {}); continue; }
      s.own["t:" + id] = acct;
      s.texts[id] = { a: acct, bytes: item.bytes, w: str(item.wordsAt) };
      delete s.pull[acct][id];
      writeKeep(s);
    }
  }

  /* 5. This device's texts: those in the account that changed length
     (sent again, or past the cap they leave it, 41c.3), then those not
     in it yet, oldest first, as many as the caps let in. */
  {
    let s = readKeep();
    const away = { ...obj(s.away[acct]) };
    // Recounted every cycle: room can be made, and a text can change.
    for (const [id, why] of Object.entries(away)) if (why !== "left") delete away[id];
    s.away[acct] = away;
    writeKeep(s);
    let used = [...listed.values()].reduce((a, b) => a + b, 0);
    const items = readTexts().filter((t) => t && TEXT_RE.test(str(t.id)) && !t.sample)
      .sort((a, b) => str(a.createdAt).localeCompare(str(b.createdAt)));
    for (const item of items) {
      s = readKeep();
      const key = "t:" + item.id;
      const who = ownerOf(s, key, acct);
      if (who === "other" || obj(s.away[acct])[item.id] === "left") continue;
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
      if (bytes > TEXT_MAX_CHARS) {
        if (inAccount) await leave(acct, item.id, listed);
        markAway("cap");
        continue;
      }
      const before = inAccount && listed.has(item.id) ? listed.get(item.id) : 0;
      if (used - before + bytes > ACCOUNT_TEXT_CHARS) { markAway("full"); continue; }
      if (budget-- <= 0) { more = true; break; }
      const doc = await bodyOf(item);
      if (!doc) continue;
      const chars = textChars(doc);
      if (chars > TEXT_MAX_CHARS) {
        if (inAccount) await leave(acct, item.id, listed);
        markAway("cap");
        continue;
      }
      if (used - before + chars > ACCOUNT_TEXT_CHARS) { markAway("full"); continue; }
      const body = await pack(JSON.stringify(doc));
      try {
        await apiRaw(`/sync/texts/${enc(item.id)}`, {
          method: "PUT", body, quiet: true,
          headers: { "Content-Type": isGzip(body) ? "application/gzip" : "application/json" },
        });
      } catch (e) {
        if (e instanceof ApiError && e.status === 413) {
          if (inAccount) await leave(acct, item.id, listed);
          markAway(e.code === "text_too_long" ? "cap" : "full");
          continue;
        }
        throw e;
      }
      if (!still()) return { more: false, failed: null };
      used += chars - before;
      listed.set(item.id, chars);
      const s4 = readKeep();
      // Deleted while its words were on their way: the delete is sent next time.
      if (!readTexts().some((t) => t && t.id === item.id)) continue;
      s4.own[key] = acct;
      s4.texts[item.id] = { a: acct, bytes, w: str(item.wordsAt) };
      delete s4.gone[key];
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
    const empty = !view.lists.length && !view.links.length && !view.texts.length && !view.progress.length;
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
      if (s2.dirty === dirtyAt) s2.dirty = 0;
      writeKeep(s2);
    } else if (s.dirty) {
      s.dirty = 0;
      writeKeep(s);
    }
  }
  return { more, failed: null };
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
  const item = readTexts().find((t) => t && t.id === id);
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
  const list = readTexts();
  const i = list.findIndex((t) => t && t.id === id);
  if (i < 0) return false;
  const paras = next.reduce((n, c) => n + arr(c && c.paragraphs).length, 0);
  const rec = { ...list[i], bytes: want.bytes, segCount: paras, chapCount: next.length, wordsAt: str(want.wordsAt) || nowIso(), at: want.at };
  delete rec.words;
  delete rec.chaptersUnavailable;
  list[i] = rec;
  if (!writeStore(KEY_CUSTOM, list)) return false;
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
          if (rec && rec.id === id && await saveBest(rec)) local.add(id);
        } catch (e) {
          if (!(e instanceof ApiError && e.status === 404)) throw e;
        }
      } else if (local.has(id)) {
        const rec = await getReplay(id);
        if (!rec || !Array.isArray(rec.keylog) || !rec.keylog.length) continue;
        if (budget-- <= 0) { needMoreHere(); return budget; }
        const body = await pack(JSON.stringify({ v: 1, id: rec.id, at: rec.at, keylog: rec.keylog, textHash: rec.textHash || null, prefs: rec.prefs || 0, text: rec.text || null }));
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
