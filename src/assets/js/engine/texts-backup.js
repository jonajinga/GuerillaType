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

     {"guerillatype":"texts","version":2,"exportedAt":"...","texts":[
     {"record":{...},"chapters":[...],"place":{...}},
     {"record":{...},...}
     ]}

   Version 2 (release 4) keeps a text as it is now stored: its
   paragraphs with their chapter marks. Version 1 files, from before
   texts moved (engine/texts-move.js), carry cut segments too, and are
   still read: the chapters are taken when they are there, and built
   from the segments when they are not.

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
  listSaved, listRemoved, removedChars, dropRemoved, putBackAt, getSaved, getSegments, getChapters, segCountOf, newTextId, countWords, LIMITS,
} from "./custom-text.js";
import { idbSupported } from "./custom-store.js";
import { listFolders, addFolder, cleanFolderName } from "./text-folders.js";
import * as textsDb from "./texts-db.js";
import { movePlace, shapeOk } from "./texts-move.js";
import { buildChapters } from "./chapter-detect.js";
import { customBookSlug } from "./book-structure.js";
import { FULL_TEXT_TITLE, OPENING_TITLE } from "./chapter-detect.js";
import { getActive, updateActive } from "../profiles.js";
import { isSentHead, SENT_MARK, SENT_VERSION } from "./sent-text.js";
import { kindOf } from "./text-kind.js";
import { readKeep, touched } from "../sync/keep-marks.js";
import { localDayIso } from "../util/format.js";

export const BACKUP_MARK = "texts";
export const BACKUP_VERSION = 2;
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
const parasOf = (c) => (c && Array.isArray(c.paragraphs) ? c.paragraphs : []).map((p) => String((p && p.text) || "").replace(/^\n+/, "").trimEnd()).filter((t) => t.trim());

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
const mdInline = (s) => String(s).replace(/([\\`*_[\]])/g, "\\$1").replace(/&(?=#?\w+;)/g, "&amp;");
const mdLine = (s) => mdInline(s).replace(/^(\s*)([#>+-])/, "$1\\$2").replace(/^(\s*\d+)\.(\s)/, "$1\\.$2");
/* The lines of a text of verse or code are each written with a hard line
   break (two spaces) and keep their indentation, so reading the file
   again gives the lines back and not one run-on paragraph. */
export function asMarkdown(title, chapters, kind = "prose") {
  const lined = kind === "verse" || kind === "code";
  const out = ["# " + mdInline(String(title || "").trim() || "Untitled")];
  for (const c of chapters || []) {
    if (namedChapter(c)) out.push("## " + mdInline(String(c.title).trim()));
    out.push(...parasOf(c).map((t) => (lined ? t.split("\n").map((l) => mdLine(l) + "  ").join("\n") : mdLine(t))));
  }
  return out.join("\n\n") + "\n";
}

/* exportText(id, "txt" | "md") -> { name, blob }, or null when the
   text's words could not be read back. */
/* A text's chapters as stored, or built from its old cut; [] when its
   words cannot be read back. */
async function chaptersOf(id) {
  let chapters = await getChapters(id);
  if (!chapters.length) {
    const segs = await getSegments(id);
    if (!segs.length) return [];
    chapters = [{ title: FULL_TEXT_TITLE, paragraphs: segs.join("\n\n").split(/\n[ \t]*\n+/).map((text) => ({ text })) }];
  }
  return chapters;
}

/* ── one text, to pass on (release 12) ──────────────────────────────

   sendText(id) -> { name, blob }, or null when the text's words could
   not be read back. The file holds the title, the kind and the chapters
   with their paragraphs, and nothing else (engine/sent-text.js). It is
   made on the device and goes only where the person puts it: the site
   keeps no copy and has no address for it. Each chapter is its own
   piece of the Blob, so a book is never one string. */
export const SENT_ENDING = ".guerillatype-text.json";
export async function sendText(id) {
  const item = getSaved(id);
  if (!item) return null;
  const chapters = await chaptersOf(id);
  if (!chapters.length) return null;
  const parts = [`{"guerillatype":${JSON.stringify(SENT_MARK)},"version":${SENT_VERSION},"title":${JSON.stringify(String(item.title || ""))},"kind":${JSON.stringify(kindOf(item))},"chapters":[`];
  let n = 0;
  for (const c of chapters) {
    const paragraphs = (c && Array.isArray(c.paragraphs) ? c.paragraphs : []).map((p) => String((p && p.text) || "")).filter(Boolean);
    if (!paragraphs.length) continue;
    parts.push((n ? "," : "") + JSON.stringify({ title: String((c && c.title) || ""), paragraphs }));
    n++;
  }
  if (!n) return null;
  parts.push("]}\n");
  return { name: `${fileStem(item.title)}${SENT_ENDING}`, blob: new Blob(parts, { type: "application/json" }) };
}

export async function exportText(id, format = "txt") {
  const item = getSaved(id);
  if (!item) return null;
  const chapters = await chaptersOf(id);
  if (!chapters.length) return null;
  const md = format === "md";
  const body = md ? asMarkdown(item.title, chapters, item.kind) : asPlainText(item.title, chapters);
  return {
    name: `${fileStem(item.title)}.${md ? "md" : "txt"}`,
    blob: new Blob([body], { type: md ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" }),
  };
}

/* ── every text, as a backup ────────────────────────────────────── */

/* What of a record goes into the file: what the person made and where
   they are. Not `at` (this browser's stamp for the account) and
   nothing about which device holds what. */
const RECORD_FIELDS = ["id", "title", "createdAt", "bytes", "segCount", "chapCount", "lastSeg", "meta", "clean", "play", "forLesson", "words", "sample", "sampleVersion", "typedAt", "typedBy", "folder", "pace", "kind"];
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
  /* The folders, in the order they were made, on the first line with the
     rest of the header; a file without them reads as before. */
  const folders = listFolders();
  const folderPart = folders.length ? `,"folders":${JSON.stringify(folders)}` : "";
  const parts = [`{"guerillatype":${JSON.stringify(BACKUP_MARK)},"version":${BACKUP_VERSION},"exportedAt":${JSON.stringify(now.toISOString())}${folderPart},"texts":[\n`];
  const missing = [];
  let count = 0;
  for (const item of listSaved()) {
    if (!item || !item.id) continue;
    const segments = await getSegments(item.id);
    if (!segments.length) { missing.push(item.title || "Untitled"); continue; }
    let chapters = [];
    try { chapters = await getChapters(item.id); } catch {}
    const entry = { record: recordForFile(item) };
    if (chapters.length) entry.chapters = chapters;
    // A text this browser could not move keeps its old cut as well.
    if (item.v !== 2 || !chapters.length) entry.segments = segments;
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
   made here, "text" for one text sent as a file, "profiles" for the
   profile backup from Settings (which the Add box cannot take, and says
   where it goes), "" for anything else. */
export function backupKind(head) {
  const s = String(head || "").slice(0, 4096);
  if (/^﻿?\s*\{\s*"guerillatype"\s*:\s*"texts"/.test(s)) return "texts";
  /* One text sent as a file (engine/sent-text.js). */
  if (isSentHead(s)) return "text";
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
  if (!r) return null;
  // The old cut, when the file has one: every segment a string.
  let segments = null;
  if (Array.isArray(raw.segments)) {
    if (!raw.segments.every((s) => typeof s === "string")) return null;
    segments = raw.segments.filter(Boolean);
    if (!segments.length) segments = null;
  }
  // The chapters, when the file has them and they are a text. Paragraph
  // ids are positional (p0, p1, ...), which is what the place is kept by.
  let chapters = null;
  if (Array.isArray(raw.chapters) && raw.chapters.length) {
    const ok = raw.chapters.every((c) => c && typeof c === "object" && typeof c.title === "string" && Array.isArray(c.paragraphs)
      && c.paragraphs.every((p) => p && typeof p === "object" && typeof p.text === "string"));
    if (!ok) return null;
    chapters = raw.chapters
      .map((c) => ({
        title: c.title.replace(/\s+/g, " ").trim().slice(0, 120) || FULL_TEXT_TITLE,
        paragraphs: c.paragraphs.filter((p) => p.text).map((p, i) => ({ id: `p${i}`, text: p.text })),
      }))
      .filter((c) => c.paragraphs.length);
    if (!chapters.length) chapters = null;
  }
  if (!chapters && segments) {
    try { chapters = buildChapters(segments.join(" ")); } catch { chapters = null; }
    if (!shapeOk(chapters)) chapters = [{ title: FULL_TEXT_TITLE, paragraphs: segments.map((text, i) => ({ id: `p${i}`, text })) }];
  }
  if (!shapeOk(chapters)) return null;

  let parts = 0, chars = 0, words = 0;
  for (const c of chapters) for (const p of c.paragraphs) { parts++; chars += p.text.length; words += countWords(p.text); }
  const bytes = chars + parts - 1;

  const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
  const record = {
    id: TEXT_ID.test(str(r.id, 40)) ? r.id : "",
    title: str(r.title, 200).replace(/\s+/g, " ").trim().slice(0, 80) || "Untitled",
    createdAt: !isNaN(Date.parse(r.createdAt)) ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    // The length the file gives, when it is near what the words come to (it counted headings too).
    bytes: typeof r.bytes === "number" && r.bytes >= bytes * 0.9 && r.bytes <= bytes * 1.2 + 2000 ? Math.floor(r.bytes) : bytes,
    segCount: parts,
    chapCount: chapters.length,
    meta: r.meta && typeof r.meta === "object" && !Array.isArray(r.meta) && JSON.stringify(r.meta).length <= 4000 ? r.meta : null,
    words,
  };
  if (r.clean === false) record.clean = false;
  if (r.forLesson === true) record.forLesson = true;
  if (r.play && typeof r.play === "object" && !Array.isArray(r.play) && JSON.stringify(r.play).length <= 1000) record.play = r.play;
  if (r.sample === true) { record.sample = true; if (typeof r.sampleVersion === "string") record.sampleVersion = r.sampleVersion.slice(0, 40); }
  if (typeof r.typedAt === "string" && !isNaN(Date.parse(r.typedAt))) record.typedAt = new Date(r.typedAt).toISOString();
  if (r.typedBy === "segment" || r.typedBy === "chapter") record.typedBy = r.typedBy;
  if (typeof r.folder === "string" && cleanFolderName(r.folder)) record.folder = cleanFolderName(r.folder);
  /* How much at a time (release 491); a page, the default, is not kept. */
  if (r.pace === "chapter" || r.pace === "part") record.pace = r.pace;
  /* verse, code or list (release 10); prose is kept as nothing. */
  if (r.kind === "verse" || r.kind === "code" || r.kind === "list") record.kind = r.kind;

  const place = raw.place && typeof raw.place === "object" && !Array.isArray(raw.place) && JSON.stringify(raw.place).length <= 400000 ? raw.place : null;
  /* A version 1 file's place by segment, to be carried to the one
     place a text has now (texts-move.js, movePlace). */
  const oldSeg = segments ? Math.max(0, Math.min(segments.length, r.lastSeg | 0)) : 0;
  return { record, chapters, segments, place, oldSeg };
}

/* Is this very text here already? The same id, made at the same
   moment. A text here under the id that was made at another time is
   another text, and the one from the file is added beside it. */
function alreadyHere(record) {
  if (!record.id) return false;
  const mine = getSaved(record.id);
  return !!mine && String(mine.createdAt || "") === record.createdAt;
}

/* Add one checked entry. Resolves to "added", "here" (already saved),
   "room" (it does not fit under the limits) or "failed" (the browser
   would not store it). */
export async function restoreEntry(entry) {
  const { record, segments, chapters, place, oldSeg } = entry;
  if (alreadyHere(record)) return "here";
  const useIdb = idbSupported();
  const perText = useIdb ? LIMITS.perText : LIMITS.fallbackPerText;
  const perTotal = useIdb ? LIMITS.total : LIMITS.fallbackTotal;
  const list = listSaved();
  /* Removed texts still take room (release 488). The id of one of them
     is the same text: it comes back onto the list, and its entry in
     Removed texts goes. */
  const wasRemoved = !!record.id && listRemoved().some((x) => x.id === record.id);
  const total = list.reduce((n, x) => n + ((x && x.bytes) || 0), 0) + removedChars() - (wasRemoved ? ((listRemoved().find((x) => x.id === record.id) || {}).bytes || 0) : 0);
  if (record.bytes > perText || total + record.bytes > perTotal) return "room";

  /* The id it had, so that what the profile keeps under it (its place
     by chapter, its bests as a lesson) still belongs to it. A new one
     when that id is taken by another text, when the file gave none, or
     when this account has a note that the id was deleted: the note
     would delete the text again on the next sync. */
  let id = record.id;
  let gone = false;
  try { gone = !!(readKeep().gone || {})["t:" + id]; } catch {}
  /* The note that a removed text was deleted here is the one Put back
     handles (engine/custom-text.js, restoreSaved), so it is no reason
     for another id. */
  if (!id || (gone && !wasRemoved) || list.some((x) => x && x.id === id)) id = newTextId();
  else if (wasRemoved) {
    const stamp = putBackAt(id);
    if (stamp) record.at = stamp;
  }

  const item = { ...record, id };
  /* A folder the file names that is not here is made; one that cannot be
     made leaves the text in none. */
  if (item.folder) {
    const made = addFolder(item.folder);
    if (made && made.name) item.folder = made.name; else delete item.folder;
  }
  const removedRec = wasRemoved && id === record.id ? listRemoved().find((x) => x.id === id) : null;
  /* What a refused write puts right: a new text's words go; a removed
     text's stay, with the copy of its record as it was. */
  const undoBody = () => {
    if (!useIdb) return;
    if (removedRec) textsDb.putRecord(removedRec).catch(() => {});
    else textsDb.deleteText(id).catch(() => {});
  };
  if (useIdb) {
    item.v = 2;
    try { await textsDb.putText(id, chapters, item); }
    catch { undoBody(); return "failed"; }
  } else {
    // No database here: the old inline shape, read the old way.
    item.segments = chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
    item.lastSeg = 0;
    if (record.bytes <= 64 * 1024) item.chapters = chapters;
    else { delete item.chapCount; }
  }
  // After the texts already here, in the file's own order. Read again: the body took a moment.
  const fresh = read(KEY_CUSTOM, []) || [];
  if (fresh.some((x) => x && x.id === id) || !write(KEY_CUSTOM, [...fresh, item])) {
    undoBody();
    return "failed";
  }
  // The text is back on the list: its entry in Removed texts is done with. The list has it, so a refusal here leaves a stale entry the page leaves out.
  if (removedRec) dropRemoved(id);
  if (place) {
    try {
      const slug = customBookSlug(id);
      updateActive((p) => {
        if (p && !(p.bookProgress && p.bookProgress[slug])) p.bookProgress = { ...(p.bookProgress || {}), [slug]: place };
        return p;
      });
    } catch {}
  } else if (oldSeg > 0 && segments) {
    try { movePlace(id, { lastSeg: oldSeg, typedBy: record.typedBy }, chapters, segments); } catch {}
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

/* The folders a backup names, from its first line (or, for a file laid
   out some other way and small enough to read whole, from the file). An
   empty list for a file without them. */
export async function backupFolders(file) {
  let names = [];
  try {
    const head = await file.slice(0, 200000).text();
    const first = head.split("\n")[0];
    let data = null;
    if (/"texts"\s*:\s*\[\s*$/.test(first)) data = JSON.parse(first.replace(/"texts"\s*:\s*\[\s*$/, '"texts":[]}'));
    else if (file.size <= WHOLE_FILE_MAX) data = JSON.parse(await file.text());
    if (data && Array.isArray(data.folders)) names = data.folders;
  } catch {}
  return names.filter((n) => typeof n === "string").map(cleanFolderName).filter(Boolean);
}

/* restoreBackup(file, onStep) -> { added, here, room, failed, unread }

   Each is a list of titles, but `unread`, which counts the entries
   that were not texts. `onStep(report)` is called after each text, for
   the page's progress line. */
export async function restoreBackup(file, onStep = null) {
  const report = { added: [], here: [], room: [], failed: [], unread: 0, folders: [] };
  /* Its folders first, so an empty one is made too. */
  for (const name of await backupFolders(file)) {
    const had = listFolders().length;
    const made = addFolder(name);
    if (made && made.name && !made.existed && listFolders().length > had) report.folders.push(made.name);
  }
  for await (const raw of backupEntries(file)) {
    const entry = checkEntry(raw);
    if (!entry) { report.unread++; continue; }
    const how = await restoreEntry(entry);
    report[how].push(entry.record.title);
    if (onStep) onStep(report);
  }
  return report;
}
