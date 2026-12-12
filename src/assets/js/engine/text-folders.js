/* The folders of Your texts (plans/your-texts.md, release 7, "Find and
   file"). One level deep: a text is in one folder or in none, and a
   folder holds texts only.

   The list of folders is a list of names under one key
   (KEY_CUSTOM_FOLDERS), kept in the order they were made, so a folder
   with no text in it exists. Which folder a text is in is one field on
   its record, `folder`, the folder's name. A name is 1 to 40
   characters, its spaces trimmed and collapsed, and no two names are the
   same ignoring case.

   Folders go with the account (release 490). The record's `folder` is one
   of the fields the account takes (sync/keep.js, TEXT_FIELDS), so a
   change of folder sets the record's time (`at`) and tells the account;
   the later record wins, as a title does. The list of folders is folded
   between the devices too, empty ones and deleted ones included
   (sync/keep-marks.js, noteFolder and noteFolderGone). The order Your
   texts is shown in (KEY_CUSTOM_ORDER) is a preference of the device and
   stays on it.

   Every write is checked, as the rest of the texts' writes are: a
   browser that refuses one gets `false`, and what was written before it
   is put back, so nothing is half done. A removed text keeps its
   folder; putting it back (custom-text.js, restoreSaved) returns it to
   its folder, or to none when the folder is gone by then. */

import { read, write, remove, KEY_CUSTOM, KEY_CUSTOM_REMOVED, KEY_CUSTOM_FOLDERS } from "../storage.js";
import { touched, noteFolder, noteFolderGone } from "../sync/keep-marks.js";

export const FOLDER_NAME_MAX = 40;
export const FOLDERS_MAX = 100;

/* A name as it will be kept: spaces collapsed and trimmed, at most 40
   characters. Empty when nothing is left. */
export function cleanFolderName(raw) {
  return String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, FOLDER_NAME_MAX).trim();
}

/* The key two names are compared by: the same ignoring case (and the
   two ways a letter with a mark can be written). */
export const folderKey = (name) => cleanFolderName(name).normalize("NFC").toLocaleLowerCase();

/* The folders, in the order they were made. A list that is not one, a
   name that is not text and a repeat are left out. */
export function listFolders() {
  const raw = read(KEY_CUSTOM_FOLDERS, []);
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const v of raw) {
    if (typeof v !== "string") continue;
    const name = cleanFolderName(v);
    const key = folderKey(name);
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

/* The folder in the list that a name is, ignoring case, or "". */
export function findFolder(name, folders = listFolders()) {
  const key = folderKey(name);
  if (!key) return "";
  return folders.find((f) => folderKey(f) === key) || "";
}

const writeFolders = (names) => (names.length ? write(KEY_CUSTOM_FOLDERS, names) : (remove(KEY_CUSTOM_FOLDERS), true));

/* The folder a text is in, "" for none. */
export const folderOf = (item) => (item && typeof item.folder === "string" ? item.folder : "");

/* How many of the texts are in each folder, by name, from the list
   given. */
export function folderCounts(items) {
  const out = new Map();
  for (const it of items || []) {
    const f = folderOf(it);
    if (f) out.set(f, (out.get(f) || 0) + 1);
  }
  return out;
}

/* Make a folder. Resolves to { name } (made, or already there under that
   name ignoring case, with `existed` true then), null for a blank name,
   "full" when there are as many as there may be, and false when the
   browser would not keep it. */
export function addFolder(raw) {
  const name = cleanFolderName(raw);
  if (!name) return null;
  const folders = listFolders();
  const have = findFolder(name, folders);
  if (have) return { name: have, existed: true };
  if (folders.length >= FOLDERS_MAX) return "full";
  if (!writeFolders([...folders, name])) return false;
  noteFolder(name);
  return { name };
}

/* Put a text in a folder, or in none (an empty name). The folder must
   exist. Resolves to the record, null for a text or folder that is not
   there, or false when the browser would not keep it. The record's time
   is set, so the account takes the change. */
export function setFolder(id, raw) {
  const list = read(KEY_CUSTOM, []);
  if (!Array.isArray(list)) return null;
  const i = list.findIndex((x) => x && x.id === id);
  if (i < 0) return null;
  const want = cleanFolderName(raw);
  const name = want ? findFolder(want) : "";
  if (want && !name) return null;
  const next = { ...list[i] };
  if (name) next.folder = name; else delete next.folder;
  next.at = new Date().toISOString();
  const copy = list.slice();
  copy[i] = next;
  if (!write(KEY_CUSTOM, copy)) return false;
  touched();
  return next;
}

/* Change the folder a list of records says, name `from` to `to` (or to
   none, when `to` is ""). Returns the new list and whether anything
   changed. */
function remap(items, from, to) {
  let changed = false;
  const at = new Date().toISOString();
  const out = (items || []).map((x) => {
    if (!x || typeof x !== "object" || folderKey(x.folder) !== folderKey(from) || !x.folder) return x;
    changed = true;
    const next = { ...x, at };
    if (to) next.folder = to; else delete next.folder;
    return next;
  });
  return { out, changed };
}

/* Put the stored copies of the three lists back as they were. */
function restore(saved) {
  for (const [key, raw] of saved) {
    try { if (raw === null) localStorage.removeItem(key); else localStorage.setItem(key, raw); } catch {}
  }
}
const rawOf = (key) => { try { return localStorage.getItem(key); } catch { return null; } };

/* Rename a folder, and every text in it, the removed ones too. Resolves
   to the new name, null for a blank name or a folder that is not there,
   "exists" when another folder has that name (ignoring case), and false
   when the browser would not keep it (nothing is then changed). */
export function renameFolder(from, raw) {
  const folders = listFolders();
  const old = findFolder(from, folders);
  const name = cleanFolderName(raw);
  if (!old || !name) return null;
  const clash = findFolder(name, folders);
  if (clash && folderKey(clash) !== folderKey(old)) return "exists";
  const before = [KEY_CUSTOM, KEY_CUSTOM_REMOVED, KEY_CUSTOM_FOLDERS].map((k) => [k, rawOf(k)]);
  const live = remap(read(KEY_CUSTOM, []), old, name);
  const gone = remap(read(KEY_CUSTOM_REMOVED, []), old, name);
  if (live.changed && !write(KEY_CUSTOM, live.out)) { restore(before); return false; }
  if (gone.changed && !write(KEY_CUSTOM_REMOVED, gone.out)) { restore(before); return false; }
  if (!writeFolders(folders.map((f) => (f === old ? name : f)))) { restore(before); return false; }
  if (folderKey(old) !== folderKey(name)) noteFolderGone(old);
  noteFolder(name);
  touched();
  return name;
}

/* Delete a folder. The texts in it are not deleted: they stay on the
   list, in no folder. (A removed text keeps its folder's name and goes
   to none when it is put back, unless there is a folder of that name
   by then.) Resolves to true, null for a folder that is not there, or
   false when the browser would not keep it (nothing is then changed). */
export function deleteFolder(from) {
  const folders = listFolders();
  const old = findFolder(from, folders);
  if (!old) return null;
  const before = [KEY_CUSTOM, KEY_CUSTOM_FOLDERS].map((k) => [k, rawOf(k)]);
  const live = remap(read(KEY_CUSTOM, []), old, "");
  if (live.changed && !write(KEY_CUSTOM, live.out)) { restore(before); return false; }
  if (!writeFolders(folders.filter((f) => f !== old))) { restore(before); return false; }
  noteFolderGone(old);
  touched();
  return true;
}
