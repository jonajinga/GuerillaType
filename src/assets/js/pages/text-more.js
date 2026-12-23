/* What More holds on a text's page (pages/text-page.js): Start over, Edit,
   Duplicate, Move to folder, Rename, Export, Send as a file and Remove. (The word test is
   a row of Ways to type since release 491.) They were the buttons of a row's More
   menu on Your texts until release 487, and keep their behavior, their
   words, their confirmations, their focus and their checked-write
   messages: a write the browser refuses is said, and the page is left as
   stored.

   The panels they open (the rename box, the two export formats, the word
   test's form) are in the page's markup (src/texts-text.njk), under the
   title: #tp-rename, #tp-export and #tp-play. More's own button is
   #tp-more, where focus comes back to. */

import {
  removeSaved, startOver, getSegments, getSaved, listSaved, renameSaved,
  normalizePlay, compileWordFilter, buildPlayText, setPlayConfig, notKept,
} from "../engine/custom-text.js";
import { exportText, sendText } from "../engine/texts-backup.js";
import { listFolders, folderOf, addFolder, setFolder, cleanFolderName, FOLDERS_MAX } from "../engine/text-folders.js";
import { saveFile } from "../util/save-file.js";
import { toast, htmlEscape } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { duplicateText } from "../engine/text-edit.js";
import { TEXTS_URL, rememberRemoval, rememberSaid, editUrl, textUrl } from "./texts-shared.js";

const $ = (id) => document.getElementById(id);
const moreButton = () => $("tp-more");
const focusMore = () => { const b = moreButton(); if (b) b.focus(); };

/* The menu's rows, in this order: Start over (only when a text is
   begun), Edit and Duplicate, then what is done to the text itself
   (folder, title, export, remove). */
export function menuItemsHtml(it, has, here = {}) {
  const id = it.id;
  const b = (action, label, extra = "") =>
    `<button type="button" class="more-menu__item" data-id="${id}" data-action="${action}"${extra}><span class="more-menu__label">${label}</span></button>`;
  const rows = [];
  if (has) rows.push(b("start-over", "Start over"));
  rows.push(b("edit", "Edit"));
  rows.push(b("duplicate", "Duplicate"));
  rows.push(b("folder", "Move to folder", ` aria-expanded="${here.folder ? "true" : "false"}" aria-controls="tp-move"`));
  rows.push(b("rename", "Rename"));
  rows.push(b("export", "Export", ` aria-expanded="${here.export ? "true" : "false"}" aria-controls="tp-export"`));
  rows.push(b("send", "Send as a file", ' aria-haspopup="dialog"'));
  rows.push(b("remove", "Remove"));
  return rows.join("\n");
}

/* What is open, so a menu drawn again says so. */
export const openStateOf = () => ({
  export: !!$("tp-export") && !$("tp-export").hidden,
  folder: !!$("tp-move") && !$("tp-move").hidden,
});

/* Close every panel (the page was drawn for another text). */
export function closePanels() {
  for (const id of ["tp-rename", "tp-export", "tp-play", "tp-move"]) { const el = $(id); if (el) el.hidden = true; }
}

/* ── Word test ──────────────────────────────────────────────────────
   Use a saved text as a word list (repeat, random or shuffle), with a
   limit and an optional filter ("Only words that match"). Typing the text
   by page, chapter or part is untouched; this is another way in. It is a
   row of Ways to type (release 491), and the form opens under the rows.
   The settings are remembered on the saved text itself (setPlayConfig),
   and the practice link carries only "&cm=1". */
export function togglePlayForm(id, btn) {
  const host = $("tp-play");
  if (!host) return;
  if (!host.hidden) { host.hidden = true; if (btn) btn.setAttribute("aria-expanded", "false"); return; }
  const cur = normalizePlay((getSaved(id) || {}).play);
  const opt = (v, label, sel) => `<option value="${v}"${v === sel ? " selected" : ""}>${label}</option>`;
  host.innerHTML = `
    <form class="play-form" data-play-form novalidate>
      <div class="field"><label for="play-mode-${id}">Order</label>
        <select id="play-mode-${id}" data-play="mode">
          ${opt("repeat", "Repeat: in order, looping", cur.mode)}
          ${opt("random", "Random: words drawn at random", cur.mode)}
          ${opt("shuffle", "Shuffle: every word once, shuffled", cur.mode)}
        </select></div>
      <div class="field"><label for="play-kind-${id}">Limit by</label>
        <select id="play-kind-${id}" data-play="kind">
          ${opt("words", "Words", cur.limit.kind)}
          ${opt("time", "Time (seconds)", cur.limit.kind)}
          ${opt("sections", "Parts (paragraphs of this text)", cur.limit.kind)}
        </select></div>
      <div class="field"><label for="play-n-${id}">How many</label>
        <input id="play-n-${id}" data-play="n" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${cur.limit.n}"></div>
      <div class="field"><label for="play-filter-${id}">Only words that match</label>
        <input id="play-filter-${id}" data-play="filter" type="text" maxlength="200" autocomplete="off" spellcheck="false" value="${htmlEscape(cur.filter)}" placeholder="For example, ing or ^un" aria-describedby="play-help-${id}">
        <span class="field__hint" id="play-help-${id}">Leave it empty to use every word. <code>ing</code> keeps words that hold "ing". A pattern such as <code>^un</code> keeps words that start with "un".</span></div>
      <p class="tp-panel__hint" data-play="error" role="alert" hidden></p>
      <button class="btn btn--small btn--primary" type="submit" data-play="start" data-start-key>Start word test</button>
    </form>`;
  host.hidden = false;
  if (btn) btn.setAttribute("aria-expanded", "true");
  const form = host.querySelector("form");
  const first = form.querySelector("select");
  if (first) first.focus();
  const q = (k) => form.querySelector(`[data-play="${k}"]`);
  const errEl = q("error");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const play = normalizePlay({ mode: q("mode").value, limit: { kind: q("kind").value, n: q("n").value }, filter: q("filter").value });
    let problem = compileWordFilter(play.filter).error;
    if (!problem) {
      const built = buildPlayText(await getSegments(id), play);
      if (!built.words) problem = play.filter ? "No words in this text match that pattern." : "This text has no words to draw from.";
    }
    if (problem) { errEl.textContent = problem; errEl.hidden = false; return; }
    errEl.hidden = true;
    /* The practice page reads the setup from the text's record. Not
       kept, the test would start with the old one, so say so and stay. */
    if (setPlayConfig(id, play) === false) { errEl.textContent = notKept("The word test's setup"); errEl.hidden = false; return; }
    location.href = `/practice/?mode=custom&custom=${encodeURIComponent(id)}&cm=1`;
  });
}

/* ── Rename, inline ─────────────────────────────────────────────────
   window.prompt() would have been three lines. It is also modal to the
   whole browser, is blocked outright in some embedded contexts, cannot
   be styled to match either theme, and gives a screen-reader user a
   dialog with no relationship to the page it came from. An input on the
   page can be reached by Tab, is labelled, and takes Enter and Escape,
   which is what someone renaming a file expects of any text field.

   openRename() re-reads the stored title rather than scraping the
   heading: the record is the truth. */
export function openRename(id) {
  const box = $("tp-rename");
  const field = $("tp-rename-field");
  if (!box || !field) return;
  const rec = listSaved().find((x) => x.id === id);
  field.value = rec ? rec.title : field.value;
  box.hidden = false;
  field.focus();
  field.select();
}
export function closeRename(focusBack) {
  const box = $("tp-rename");
  if (box) box.hidden = true;
  if (focusBack) focusMore();
}
/* `onDone` draws the page again when the title changed. */
export function commitRename(id, onDone) {
  const field = $("tp-rename-field");
  if (!field) return;
  const before = (listSaved().find((x) => x.id === id) || {}).title;
  const rec = renameSaved(id, field.value);
  if (rec === false) {
    toast(notKept("The new title"), "bad");
    field.focus();
    return;
  }
  // Blank or whitespace-only: leave the title alone and say nothing
  // was changed, rather than silently saving "" or "Untitled".
  if (!rec) {
    toast("A text needs a title.", "bad");
    field.focus();
    return;
  }
  closeRename(false);
  toast(rec.title === before ? "The title is unchanged." : `Renamed to "${rec.title}".`);
  /* A full draw is right here: the title is in the heading, in the
     rename field's own label and in the confirm dialog, and patching
     three places by hand is how one of them goes stale. */
  if (onDone) onDone();
}

/* ── Move to a folder (release 7). A small panel under the title, as
   Rename's: the folders as radio choices, "No folder" first, and New
   folder, a field and Save. Choosing a folder moves the text at once and
   says so; New folder makes the folder and moves the text into it. A
   folder is a name on the text's record (engine/text-folders.js); a write
   the browser refuses is said, and the text stays where it was. */
const folderItem = () => document.querySelector('#tp-menu [data-action="folder"]');
let radioSeq = 0;
export function paintMove(id) {
  const box = $("tp-move-list");
  if (!box) return;
  const it = getSaved(id);
  const cur = folderOf(it);
  const folders = listFolders();
  const choice = (value, label) => {
    const n = `tp-move-${++radioSeq}`;
    return `<label class="tp-move__opt" for="${n}"><input type="radio" id="${n}" name="tp-move" value="${htmlEscape(value)}" data-action="move-to"${value === cur ? " checked" : ""}><span>${htmlEscape(label)}</span></label>`;
  };
  box.innerHTML = [choice("", "No folder"), ...folders.map((f) => choice(f, f))].join("");
}
export function setMoveOpen(id, open, focusBack) {
  const box = $("tp-move");
  if (!box) return;
  if (open) { paintMove(id); const f = $("tp-move-new"); if (f) f.value = ""; const e = $("tp-move-error"); if (e) e.hidden = true; }
  box.hidden = !open;
  const item = folderItem();
  if (item) item.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) { const first = box.querySelector("input:checked") || box.querySelector("input"); if (first) first.focus(); }
  else if (focusBack) focusMore();
}
function moveSaid(name) {
  toast(name ? `Moved to ${name}.` : "Taken out of its folder.");
}
/* `onDone` draws the page again. */
export function moveTo(id, value, onDone) {
  const it = getSaved(id);
  if (!it) return;
  if (folderOf(it) === value) return;
  const out = setFolder(id, value);
  if (out === false) { toast(notKept("The move"), "bad"); paintMove(id); return; }
  if (!out) { toast("That folder is not there. Pick another.", "bad"); paintMove(id); return; }
  moveSaid(out.folder || "");
  if (onDone) onDone();
}
export function moveToNew(id, onDone) {
  const field = $("tp-move-new");
  const err = $("tp-move-error");
  const say = (msg) => { if (err) { err.textContent = msg; err.hidden = false; } toast(msg, "bad"); if (field) field.focus(); };
  if (!getSaved(id) || !field) return;
  if (!cleanFolderName(field.value)) { say("A folder needs a name."); return; }
  const made = addFolder(field.value);
  if (made === false) { say(notKept("The folder")); return; }
  if (made === "full") { say(`You can have up to ${FOLDERS_MAX} folders. Delete one you no longer need, then try again.`); return; }
  const name = made.name;
  const out = setFolder(id, name);
  if (out === false) { say(notKept("The move")); return; }
  if (!out) { say("The text could not be moved. Reload the page and try again."); return; }
  setMoveOpen(id, false, true);
  moveSaid(name);
  if (onDone) onDone();
}

/* ── Export one text, as a file to read or to add somewhere else
   (release 481). The menu's Export opens the two formats under the
   title, as Rename opens its field. */
const exportItem = () => document.querySelector('#tp-menu [data-action="export"]');
export function setExportOpen(open, focusBack) {
  const box = $("tp-export");
  if (!box) return;
  box.hidden = !open;
  const item = exportItem();
  if (item) item.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) box.querySelector("button").focus();
  else if (focusBack) focusMore();
}
export async function exportOne(id, format) {
  let out = null;
  try { out = await exportText(id, format); } catch {}
  if (!out) { toast("This text could not be read back from this browser, so there is nothing to export. Reload the page and try again.", "bad"); return; }
  saveFile(out.blob, out.name);
  setExportOpen(false, true);
  toast(`Exported as ${out.name}.`);
}

/* ── Send as a file (release 12). A question first, because this is the
   one place a text leaves the person's hands: the dialog says what the
   file holds, that the person passes it on themselves, and that the site
   keeps no copy and has no link to a text. The file is made on the
   device (engine/texts-backup.js, sendText) and saved as Export saves
   one. Every sentence is true with accounts on and off: a signed-in
   person's texts are kept in their own account, which is not sending. */
export const SEND_TITLE = "Send this text as a file";
export const SEND_LINES = [
  "This saves a file with the text: its title, its words and its chapters. Your place, your numbers, your notes and your folder are not in it.",
  "Pass the file on yourself, any way you like. Sending does not go through the site, which keeps no copy for anyone else and has no link to a text. Anyone with the file can read it.",
  "Send only a text you may share.",
];
export async function sendOne(id) {
  if (!getSaved(id)) return;
  const ok = await confirmModal({ title: SEND_TITLE, message: SEND_LINES, confirmLabel: "Save the file", cancelLabel: "Cancel" });
  if (!ok) { focusMore(); return; }
  let out = null;
  try { out = await sendText(id); } catch {}
  if (!out) { toast("This text could not be read back from this browser, so there is no file to send. Reload the page and try again.", "bad"); focusMore(); return; }
  saveFile(out.blob, out.name);
  toast(`Saved ${out.name}. Pass it on yourself.`);
  focusMore();
}

/* ── Remove (release 488). No question and no typed word: the text
   leaves the list at once and the page goes to Your texts, where a
   message with Undo stays until the next action, and Removed texts keeps
   it for 30 days (engine/custom-text.js, removeSaved). Its place and its
   numbers are not touched; only Delete for good, in Removed texts, takes
   them. A browser that would not keep the change is told so, and the text
   stays where it was. */
export function removeText(id) {
  const it = getSaved(id);
  if (!it) return;
  if (!removeSaved(id)) {
    toast(`The text is still on your list. ${notKept("The removal")}`, "bad");
    focusMore();
    return;
  }
  rememberRemoval(id);
  location.replace(TEXTS_URL);
}

/* ── Start a text over: its place and its typed marks are cleared, so it
   opens at the beginning with nothing typed. The text, its title, its
   word test and its numbers stay. Asked first, since the marks do not
   come back. */
export async function startOverText(id, onDone) {
  const it = getSaved(id);
  if (!it) return;
  const ok = await confirmModal({
    title: `Start “${it.title}” over?`,
    message: `Your place in “${it.title}” goes back to the beginning, and its typed marks are cleared. The text itself stays.`,
    confirmLabel: "Start over",
    danger: true,
  });
  if (!ok) return;
  if (!startOver(id)) {
    toast(notKept("Starting over"), "bad");
    return;
  }
  toast(`“${it.title}” starts from the beginning.`);
  if (onDone) onDone();
}

/* ── Edit and Duplicate (release 8) ─────────────────────────────────
   Edit opens the text in Add a text, in its box with its chapters; the
   id rides after the #, so it reaches no server, and no title is ever
   put in an address. Duplicate makes a second text and opens its page. */
export function editText(id) {
  if (!getSaved(id)) return;
  location.href = editUrl(id);
}

let duplicating = false;
export async function duplicate(id) {
  if (duplicating || !getSaved(id)) return;
  duplicating = true;
  try {
    const made = await duplicateText(id);
    rememberSaid("Made a copy.");
    location.href = textUrl(made.id);
  } catch (e) {
    toast((e && e.message) || notKept("The copy"), "bad");
    focusMore();
  } finally {
    duplicating = false;
  }
}
