/* Highlights and notes as records, and how two devices' copies are
   folded together (notes/reading-features-plan.md, B5; the owner's
   answers of 7 November 2026). No DOM and no storage: the store
   (highlights/store.js), the sync engine (sync/engine.js) and the gate
   (scripts/check-highlights.mjs) all use these.

   Two kinds of record, one per id, each with `at`, when it last changed:

     a highlight   { id: "h_…", text, ch, start, end, exact, prefix,
                     suffix, len?, sig, rev?, style, note?, made, at,
                     title?, by?, where?, lost? }
     a text's note { id: "n:" + text, text, note, made, at, title?, by? }

   and the record a delete leaves: { id, text, at, deleted: true }, kept
   for DELETED_KEEP_MS so a device that missed the delete cannot bring the
   highlight back, as a deleted profile is kept on the server.

   `text` names the text: "<kind>:<id>", as reading places do
   (engine/reading.js): "book:a-christmas-carol", "poem:<id>", and any
   kind a text source adds (highlights/sources.js), such as Wikipedia's.
   A person's own texts are kind "own" or "own-seg". Their highlights go
   to the account only while the text itself is there (release 41c,
   reversing the owner's answer 6): forSync() is told which of the
   person's texts those are, and leaves out the rest, among them every
   text kept "On this device only".

   The fold, per id: the later `at` wins, and between equal times the
   larger record as JSON, so the answer never depends on which side is
   which (sync/merge.js, laterRecord). That is idempotent, commutative
   and convergent, the three laws check-sync-merge holds every fold to. */

export const DELETED_KEEP_MS = 365 * 24 * 3600 * 1000;
export const STYLES = [1, 2, 3, 4];
/* Not a limit on how many (the owner's answer 8: none beyond the
   browser's storage); only sizes no real note reaches, so a damaged
   record cannot fill a device. */
export const NOTE_MAX = 100000;
export const TEXT_NOTE_MAX = 200000;

/* Kinds whose texts are a person's own (Your texts). */
export const OWN_KINDS = new Set(["own", "own-seg"]);
export const TEXT_KEY = /^([a-z][a-z0-9-]{0,15}):([A-Za-z0-9._:~-]{1,200})$/;
const ID = /^(h_[a-z0-9]{6,24}|n:[a-z][a-z0-9-]{0,15}:[A-Za-z0-9._:~-]{1,200})$/;

const str = (v) => (typeof v === "string" ? v : "");
const iso = (v) => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));
const whole = (v) => Number.isInteger(v) && v >= 0 && v < 1e9;
const clip = (v, n) => str(v).slice(0, n);

export const kindOf = (text) => { const m = TEXT_KEY.exec(str(text)); return m ? m[1] : ""; };
export const isOwnText = (text) => OWN_KINDS.has(kindOf(text));
/* Does a record of this text stay on the device? Only one of the
   person's own texts that is not in the account (`inAccount`, a Set of
   the ids of those that are). */
export function staysHere(text, inAccount) {
  if (!isOwnText(text)) return false;
  const m = TEXT_KEY.exec(str(text));
  return !(inAccount && m && inAccount.has(m[2]));
}
export const noteId = (text) => "n:" + text;
export const isTextNote = (r) => !!r && str(r.id).startsWith("n:");

/* A new highlight's id: random, so two devices never make the same one. */
export function newId() {
  const a = new Uint8Array(9);
  (globalThis.crypto || { getRandomValues: (x) => { for (let i = 0; i < x.length; i++) x[i] = Math.floor(Math.random() * 256); return x; } }).getRandomValues(a);
  return "h_" + Array.from(a, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-4);
}

/* A record as this site writes it, or null. Everything is checked, so a
   damaged blob, an old build or a hand-edited backup cannot put anything
   else into the store. */
export function cleanRecord(r) {
  if (!r || typeof r !== "object" || Array.isArray(r)) return null;
  const id = str(r.id), text = str(r.text);
  if (!ID.test(id) || !TEXT_KEY.test(text) || !iso(r.at)) return null;
  if (id.startsWith("n:") && id !== noteId(text)) return null;
  if (r.deleted === true) return { id, text, at: r.at, deleted: true };
  const meta = (out) => {
    if (str(r.title)) out.title = clip(r.title, 300);
    if (str(r.by)) out.by = clip(r.by, 200);
    if (str(r.where)) out.where = clip(r.where, 300);
    if (iso(r.made)) out.made = r.made;
    return out;
  };
  if (id.startsWith("n:")) {
    const note = clip(r.note, TEXT_NOTE_MAX);
    if (!note.trim()) return null;
    return meta({ id, text, at: r.at, note });
  }
  if (!whole(r.ch) || !whole(r.start) || !whole(r.end) || r.end <= r.start) return null;
  const exact = clip(r.exact, 600);
  if (!exact) return null;
  const out = {
    id, text, at: r.at, ch: r.ch, start: r.start, end: r.end,
    exact, prefix: clip(r.prefix, 64), suffix: clip(r.suffix, 64),
    style: STYLES.includes(r.style) ? r.style : 1,
  };
  if (whole(r.len)) out.len = r.len;
  if (str(r.sig) && r.sig.length <= 16) out.sig = r.sig;
  /* A version: a Wikipedia revision is a number past a billion (the
     English Wikipedia's are about 1.3 billion), as many digits as an
     article's id may have (sync/merge.js, WIKI_KEY). */
  if ((typeof r.rev === "string" && r.rev.length <= 40) || (Number.isInteger(r.rev) && r.rev > 0 && r.rev < 1e12)) out.rev = r.rev;
  const note = clip(r.note, NOTE_MAX);
  if (note.trim()) out.note = note;
  if (iso(r.lost)) out.lost = r.lost;
  return meta(out);
}

/* Later `at` wins; between equals, the larger record as JSON. */
export function later(x, y) {
  if (!x) return y;
  if (!y) return x;
  if (y.at > x.at) return y;
  if (y.at < x.at) return x;
  return JSON.stringify(y) > JSON.stringify(x) ? y : x;
}

/* Fold lists of records into one: one record per id, the later. Deletion
   records older than a year go (`nowMs` for the gate). Sorted by id, so
   two devices that have seen the same records hold the same list. */
export function fold(lists, opts = {}) {
  const now = Number.isFinite(opts.nowMs) ? opts.nowMs : Date.now();
  const byId = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const raw of list) {
      const r = cleanRecord(raw);
      if (!r) continue;
      byId.set(r.id, later(byId.get(r.id), r));
    }
  }
  const out = [];
  for (const r of byId.values()) {
    if (r.deleted && now - Date.parse(r.at) > DELETED_KEEP_MS) continue;
    out.push(r);
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/* What goes to the account: every record, deletion records included,
   apart from those of a person's own texts that are not in the account
   (`opts.inAccount`, the ids of those that are; none without it). */
export function forSync(list, opts = {}) {
  return fold([list], opts).filter((r) => !staysHere(r.text, opts.inAccount));
}

/* Fold other devices' lists into this device's: the local list with
   every remote record that is later. */
export function foldRemote(local, remotes, opts = {}) {
  const mine = fold([local], opts);
  const theirs = fold(remotes.map((l) => (Array.isArray(l) ? l : [])), opts);
  return fold([mine, theirs], opts);
}

/* The live records (no deletion records), for showing. */
export const live = (list) => list.filter((r) => r && !r.deleted);
