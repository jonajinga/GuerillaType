/* Your texts, out of the browser and back (plans/your-texts.md,
   release 2, finding 15).

   Until this, a saved text had no way out: the profile backup leaves
   texts out, and a cleared browser took every one of them with it.

   Two things are made here, both on the device, and neither is sent
   anywhere:

     ONE TEXT, as plain text or Markdown, with its chapters as
     headings. A file for reading, or for adding somewhere else.

     EVERY TEXT, in one backup file that the Add box reads back whole:
     each text's record (title, place, word test setup, Save as
     lesson), its words exactly as stored, and its place in the chapter
     view.

   The backup's shape. It is ordinary JSON, written so that it can also
   be read a line at a time:

     {"guerillatype":"texts","version":1,"exportedAt":"...","texts":[
     {"record":{...},"segments":[...],"chapters":[...],"place":{...}},
     {"record":{...},...}
     ]}

   One text to a line. A shelf may hold 60 million characters, and
   parsing that as one value needs several times its size in memory,
   which a phone does not have. Read by the line, the most held at once
   is one text. A file that some other tool has laid out differently is
   still JSON, and a small one is read whole.

   Reading a backup never deletes or replaces anything: a text already
   here is left as it is, a text that does not fit is named and left
   out, and nothing is evicted to make room. */

import { read, write, KEY_CUSTOM } from "../storage.js";
import {
  listSaved, getSaved, getSegments, getChapters, segCountOf, newTextId, countWords, LIMITS,
} from "./custom-text.js";
import { idbSupported, putSegments as idbPut, deleteSegments as idbDelete } from "./custom-store.js";
import { customBookSlug } from "./book-structure.js";
import { FULL_TEXT_TITLE, OPENING_TITLE } from "./chapter-detect.js";
import { getActive, updateActive } from "../profiles.js";
import { readKeep, touched } from "../sync/keep-marks.js";
import { localDayIso } from "../util/format.js";

export const BACKUP_MARK = "texts";
export const BACKUP_VERSION = 1;
const TEXT_ID = /^c_[a-z0-9]{4,24}$/;

/* ── one text, as a file to read ────────────────────────────────── */

/* A file name from a title: its letters and digits in any script,
   joined by hyphens, 60 characters at most. */
export function fileStem(title) {
  const s = String(title || "").normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  return s || "text";
}

/* A chapter's heading is written unless it is one the site made up for
   a text with no chapters ("Full text") or for what comes before the
   first one ("Opening"). */
const namedChapter = (c) => !!c && !!c.title && c.title !== FULL_TEXT_TITLE && c.title !== OPENING_TITLE;
const parasOf = (c) => (c && Array.isArray(c.paragraphs) ? c.paragraphs : []).map((p) => String((p && p.text) || "").trim()).filter(Boolean);

export function asPlainText(title, chapters) {
  const out = [String(title || "").trim()];
  for (const c of chapters || []) {
    if (namedChapter(c)) out.push(String(c.title).trim());
    out.push(...parasOf(c));
  }
  return out.filter(Boolean).join("\n\n") + "\n";
}

/* Markdown marks in the words themselves are escaped, so "*" in a text
   stays a "*" when the file is read again, here or anywhere else. */
const mdInline = (s) => String(s).replace(/([\\`*_[\]])/g, "\\$1");
const mdLine = (s) => mdInline(s).replace(/^(\s*)([#>+-])/, "$1\\$2").replace(/^(\s*\d+)\.(\s)/, "$1\\.$2");
export function asMarkdown(title, chapters) {
  const out = ["# " + mdInline(String(title || "").trim() || "Untitled")];
  for (const c of chapters || []) {
    if (namedChapter(c)) out.push("## " + mdInline(String(c.title).trim()));
    out.push(...parasOf(c).map(mdLine));
  }
  return out.join("\n\n") + "\n";
}

/* exportText(id, "txt" | "md") -> { name, blob }, or null when the
   text's words could not be read back. */
export async function exportText(id, format = "txt") {
  const item = getSaved(id);
  if (!item) return null;
  let chapters = await getChapters(id);
  if (!chapters.length) {
    const segs = await getSegments(id);
    if (!segs.length) return null;
    chapters = [{ title: FULL_TEXT_TITLE, paragraphs: segs.join("\n\n").split(/\n[ \t]*\n+/).map((text) => ({ text })) }];
  }
  const md = format === "md";
  const body = md ? asMarkdown(item.title, chapters) : asPlainText(item.title, chapters);
  return {
    name: `${fileStem(item.title)}.${md ? "md" : "txt"}`,
    blob: new Blob([body], { type: md ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" }),
  };
}

/* ── every text, as a backup ────────────────────────────────────── */

/* What of a record goes into the file: what the person made and where
   they are. Not `at` (this browser's stamp for the account) and
   nothing about which device holds what. */
const RECORD_FIELDS = ["id", "title", "createdAt", "bytes", "segCount", "chapCount", "lastSeg", "meta", "clean", "play", "forLesson", "words", "sample", "sampleVersion", "chaptersUnavailable"];
function recordForFile(item) {
  const out = {};
  for (const f of RECORD_FIELDS) if (item[f] !== undefined) out[f] = item[f];
  return out;
}

/* The place in the chapter view, which lives on the profile
   (bookProgress["custom:<id>"], as a library book's does). */
function chapterPlace(id) {
  try {
    const p = getActive();
    const bp = p && p.bookProgress && p.bookProgress[customBookSlug(id)];
    return bp && typeof bp === "object" ? bp : null;
  } catch { return null; }
}

/* exportAll() -> { name, blob, count, missing }

   `missing` names the texts whose words could not be read back; they
   are left out of the file rather than written empty, and the page
   says which. Each text becomes its own Blob as it is read, so the
   browser may keep it on disk and the page never holds the shelf as
   one string. */
export async function exportAll(now = new Date()) {
  const parts = [`{"guerillatype":${JSON.stringify(BACKUP_MARK)},"version":${BACKUP_VERSION},"exportedAt":${JSON.stringify(now.toISOString())},"texts":[\n`];
  const missing = [];
  let count = 0;
  for (const item of listSaved()) {
    if (!item || !item.id) continue;
    const segments = await getSegments(item.id);
    if (!segments.length) { missing.push(item.title || "Untitled"); continue; }
    let chapters = [];
    try { chapters = await getChapters(item.id); } catch {}
    const entry = { record: recordForFile(item), segments };
    if (chapters.length) entry.chapters = chapters;
    const place = chapterPlace(item.id);
    if (place) entry.place = place;
    parts.push(new Blob([(count ? ",\n" : "") + JSON.stringify(entry)]));
    count++;
  }
  parts.push("\n]}\n");
  return {
    name: `guerillatype-texts-${localDayIso(now)}.json`,
    blob: new Blob(parts, { type: "application/json" }),
    count,
    missing,
  };
}

/* ── reading a backup back ──────────────────────────────────────── */

/* What a JSON file is, from its first characters: "texts" for a backup
   made here, "profiles" for the profile backup from Settings (which the
   Add box cannot take, and says where it goes), "" for anything else. */
export function backupKind(head) {
  const s = String(head || "").slice(0, 4096);
  if (/^﻿?\s*\{\s*"guerillatype"\s*:\s*"texts"/.test(s)) return "texts";
  if (/^﻿?\s*\{/.test(s) && /"profiles"\s*:\s*\[/.test(s)) return "profiles";
  return "";
}

/* One entry of the file, checked. A backup is a file, and a file can be
   edited or cut short, so nothing in it is taken on trust: a text is
   its segments, every one a string, and everything else is rebuilt or
   coerced. Returns null for an entry that is not a text. */
export function checkEntry(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw.record && typeof raw.record === "object" && !Array.isArray(raw.record) ? raw.record : null;
  if (!r || !Array.isArray(raw.segments) || !raw.segments.length) return null;
  const segments = [];
  let bytes = 0;
  for (const s of raw.segments) {
    if (typeof s !== "string") return null;
    if (!s) continue;
    segments.push(s);
    bytes += s.length;
  }
  if (!segments.length) return null;
  // What a record's length is everywhere else: the body, its segments joined by one character each.
  bytes += segments.length - 1;

  let chapters = null;
  if (Array.isArray(raw.chapters) && raw.chapters.length) {
    const ok = raw.chapters.every((c) => c && typeof c === "object" && typeof c.title === "string" && Array.isArray(c.paragraphs)
      && c.paragraphs.every((p) => p && typeof p === "object" && typeof p.text === "string"));
    if (ok) {
      chapters = raw.chapters.map((c) => ({
        title: c.title.replace(/\s+/g, " ").trim().slice(0, 120) || FULL_TEXT_TITLE,
        paragraphs: c.paragraphs.map((p, i) => ({ id: typeof p.id === "string" || typeof p.id === "number" ? p.id : i, text: p.text })),
      }));
    }
  }

  const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
  const record = {
    id: TEXT_ID.test(str(r.id, 40)) ? r.id : "",
    title: str(r.title, 200).replace(/\s+/g, " ").trim().slice(0, 80) || "Untitled",
    createdAt: !isNaN(Date.parse(r.createdAt)) ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    bytes: typeof r.bytes === "number" && r.bytes > 0 && r.bytes >= bytes - segments.length && r.bytes <= bytes + segments.length * 8 ? Math.floor(r.bytes) : bytes,
    segCount: segments.length,
    lastSeg: Math.max(0, Math.min(segments.length - 1, r.lastSeg | 0)),
    meta: r.meta && typeof r.meta === "object" && !Array.isArray(r.meta) && JSON.stringify(r.meta).length <= 4000 ? r.meta : null,
  };
  if (chapters) record.chapCount = chapters.length;
  if (r.clean === false) record.clean = false;
  if (r.forLesson === true) record.forLesson = true;
  if (r.play && typeof r.play === "object" && !Array.isArray(r.play) && JSON.stringify(r.play).length <= 1000) record.play = r.play;
  if (r.sample === true) { record.sample = true; if (typeof r.sampleVersion === "string") record.sampleVersion = r.sampleVersion.slice(0, 40); }
  let words = 0;
  for (const s of segments) words += countWords(s);
  record.words = words;

  const place = raw.place && typeof raw.place === "object" && !Array.isArray(raw.place) && JSON.stringify(raw.place).length <= 20000 ? raw.place : null;
  return { record, segments, chapters, place };
}

/* Is this very text here already? The same id, cut into as many
   parts. A text here under the id with another count is another text,
   or this one changed since, and the one from the file is added beside
   it. */
function alreadyHere(record) {
  if (!record.id) return false;
  const mine = getSaved(record.id);
  return !!mine && segCountOf(mine) === record.segCount;
}

/* Add one checked entry. Resolves to "added", "here" (already saved),
   "room" (it does not fit under the limits) or "failed" (the browser
   would not store it). */
export async function restoreEntry(entry) {
  const { record, segments, chapters, place } = entry;
  if (alreadyHere(record)) return "here";
  const useIdb = idbSupported();
  const perText = useIdb ? LIMITS.perText : LIMITS.fallbackPerText;
  const perTotal = useIdb ? LIMITS.total : LIMITS.fallbackTotal;
  const list = listSaved();
  const total = list.reduce((n, x) => n + ((x && x.bytes) || 0), 0);
  if (record.bytes > perText || total + record.bytes > perTotal) return "room";

  /* The id it had, so that what the profile keeps under it (its place
     by chapter, its bests as a lesson) still belongs to it. A new one
     when that id is taken by another text, when the file gave none, or
     when this account has a note that the id was deleted: the note
     would delete the text again on the next sync. */
  let id = record.id;
  let gone = false;
  try { gone = !!(readKeep().gone || {})["t:" + id]; } catch {}
  if (!id || gone || list.some((x) => x && x.id === id)) id = newTextId();

  const item = { ...record, id };
  if (useIdb) {
    try { await idbPut(id, segments, chapters || undefined); }
    catch { return "failed"; }
  } else {
    item.segments = segments;
    if (chapters && record.bytes <= 64 * 1024) item.chapters = chapters;
    else { delete item.chapCount; }
  }
  // After the texts already here, in the file's own order. Read again: the body took a moment.
  const fresh = read(KEY_CUSTOM, []) || [];
  if (fresh.some((x) => x && x.id === id) || !write(KEY_CUSTOM, [...fresh, item])) {
    if (useIdb) idbDelete(id).catch(() => {});
    return "failed";
  }
  if (place) {
    try {
      const slug = customBookSlug(id);
      updateActive((p) => {
        if (p && !(p.bookProgress && p.bookProgress[slug])) p.bookProgress = { ...(p.bookProgress || {}), [slug]: place };
        return p;
      });
    } catch {}
  }
  touched();
  return "added";
}

/* The entries of a backup, one at a time, from a File. Yields each
   text's parsed JSON, or null for a line that is not one. Throws
   "not-backup" when the file is not a backup of texts at all. */
const WHOLE_FILE_MAX = 50 * 1000 * 1000;
export async function* backupEntries(file) {
  const head = await file.slice(0, 4096).text();
  if (backupKind(head) !== "texts") throw new Error("not-backup");
  const firstLine = head.split("\n")[0];
  const byLine = /"texts"\s*:\s*\[\s*$/.test(firstLine) && typeof file.stream === "function" && typeof TextDecoderStream === "function";
  if (!byLine) {
    // Laid out some other way. Small enough, it is read as one value.
    if (file.size > WHOLE_FILE_MAX) throw new Error("not-lines");
    let data = null;
    try { data = JSON.parse(await file.text()); } catch { throw new Error("not-backup"); }
    if (!data || !Array.isArray(data.texts)) throw new Error("not-backup");
    for (const t of data.texts) yield t;
    return;
  }
  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  let first = true;
  const lineToEntry = (line) => {
    const s = line.trim().replace(/,$/, "");
    if (!s || s === "]}" || s === "]" || s === "}") return undefined;
    try { return JSON.parse(s); } catch { return null; }
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buf += value;
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl);
      buf = buf.slice(nl + 1);
      if (first) { first = false; continue; }
      const e = lineToEntry(line);
      if (e !== undefined) yield e;
    }
    if (done) break;
  }
  if (!first && buf.trim()) {
    const e = lineToEntry(buf);
    if (e !== undefined) yield e;
  }
}

/* restoreBackup(file, onStep) -> { added, here, room, failed, unread }

   Each is a list of titles, but `unread`, which counts the entries
   that were not texts. `onStep(report)` is called after each text, for
   the page's progress line. */
export async function restoreBackup(file, onStep = null) {
  const report = { added: [], here: [], room: [], failed: [], unread: 0 };
  for await (const raw of backupEntries(file)) {
    const entry = checkEntry(raw);
    if (!entry) { report.unread++; continue; }
    const how = await restoreEntry(entry);
    report[how].push(entry.record.title);
    if (onStep) onStep(report);
  }
  return report;
}
