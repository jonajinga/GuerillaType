/* Your texts (/texts/): the texts you have saved, as a list. It opens on
   Where you left off, with one button to go on, then one row for each
   text: its title, how long it is, and one fact about it (the percent
   typed, New, or a check). A row is one link, and it opens the text's
   own page (pages/text-page.js, /texts/text/#<id>), where everything
   that can be done with a text is: Continue, its numbers, its contents,
   Save as lesson, and More (Start over, Word test, Rename, Export,
   Delete). Adding a text is a page of its own (pages/texts-add-boot.js,
   /texts/add/); your word lists are the other view of this page
   (pages/word-lists-ui.js).

   A text has one place (release 486): where the reader stopped, which
   the practice page keeps in the profile. Where you left off goes
   there, and a part is one paragraph. */

import {
  listSaved, migrateInlineToIdb, getChapters,
  getSaved, countWords, fillWordCounts, sweepOwnerless,
  listRemoved, restoreSaved, deleteSaved, purgeRemoved, notKept,
} from "../engine/custom-text.js";
import { REMOVED_KEEP_DAYS } from "../engine/limits.js";
import { confirmModal } from "../util/modal.js";
import { keepStorage } from "../engine/custom-store.js";
import { exportAll } from "../engine/texts-backup.js";
import { recoverList, moveAll } from "../engine/texts-move.js";
import { saveFile } from "../util/save-file.js";
import { ensureSample, sampleOffer } from "../engine/custom-sample.js";
import { speedNow } from "../util/time-fill.js";
import { typeTime } from "../util/time-text.js";
import { $, toast, htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { deviceOnlyTexts } from "../sync/keep-marks.js";
/* Your word lists, the other view of this page. */
import "./word-lists-ui.js";
import { nf, plural, placeUrl, textUrl, ADD_URL, TEXTS_URL, takeRemoval, dateWords } from "./texts-shared.js";
import { infoOf as placeInfo, whereText } from "./text-place.js";
import {
  listFolders, findFolder, folderOf, folderCounts, renameFolder, deleteFolder, cleanFolderName,
} from "../engine/text-folders.js";
import {
  FIND_FROM, ORDERS, orderTexts, savedOrder, saveOrder, makeIndex, foldQuery, fold,
} from "./texts-find.js";
import { textsPopup } from "./texts-menus.js";
import { kindOf, typedChapters } from "../engine/text-kind.js";

const list = $("#saved-list");
const leftOff = $("#left-off");
/* The page has one black button (December 23, 2026): Continue while Where
   you left off is there, and Add when it is not. */
function showLeftOff(on) {
  if (!leftOff) return;
  leftOff.hidden = !on;
  $("#texts-add").classList.toggle("btn--primary", !on);
}
const exportAllBtn = $("#export-all");

/* ── Texts and Word lists ───────────────────────────────────────────
   Two views of one page, one at a time. The address says which: the
   word lists are #word-lists (and the older #word-lists-title and
   #wl-form still land there); choosing a view writes it without adding
   a step to the history. Done here, before anything is drawn, so the
   word lists' own script finds its form on screen. */
const viewTexts = $("#view-texts");
const viewLists = $("#word-lists");
const viewRemoved = $("#view-removed");
const viewsBar = $("#texts-views");
const viewRadios = [...document.querySelectorAll('input[name="texts-view"]')];
const WORD_LISTS_HASH = /^#(word-lists|word-lists-title|wl-[\w-]*)$/;
/* Removed texts (release 488) is a third view, reached by its link under
   the list, at #removed. */
const REMOVED_HASH = /^#removed$/;
const viewOfHash = () => (REMOVED_HASH.test(location.hash || "") ? "removed" : WORD_LISTS_HASH.test(location.hash || "") ? "word-lists" : "texts");
function showView(which, { writeHash = false } = {}) {
  const lists = which === "word-lists";
  const gone = which === "removed";
  if (viewTexts) viewTexts.hidden = lists || gone;
  if (viewLists) viewLists.hidden = !lists;
  if (viewRemoved) viewRemoved.hidden = !gone;
  if (viewsBar) viewsBar.hidden = gone;
  for (const r of viewRadios) r.checked = r.value === which;
  if (gone) paintRemoved();
  if (writeHash) {
    try { history.replaceState(history.state, "", location.pathname + location.search + (lists ? "#word-lists" : "")); } catch {}
  }
}
for (const r of viewRadios) r.addEventListener("change", () => { if (r.checked) showView(r.value, { writeHash: true }); });
if (!oldHashGoes()) showView(viewOfHash());
window.addEventListener("hashchange", () => {
  if (oldHashGoes()) return;
  const which = viewOfHash();
  showView(which);
  /* A link to #word-lists from this very page lands on the form, as a
     load of the address does (pages/word-lists-ui.js). */
  const first = location.hash === "#word-lists" ? $("#wl-name") : null;
  if (first) first.focus({ preventScroll: true });
  /* Opened by its link: focus is on the view's heading, so the next key
     press reads it. */
  if (which === "removed") { const h = $("#removed-title"); if (h) h.focus(); }
});


/* ── What a row says ────────────────────────────────────────────
   A text has one place: where the reader stopped (engine/resume-spot.js,
   bookPlace), and what is typed of it is the reader's marks
   (typedShare). A row's button, Where you left off and the pickers all
   go by that one place. The chapters are read back from the database a
   moment after the list is drawn (refineText); until then the row tells
   its place from what the profile keeps, and the rows are put right. */

/* The chapters of a text, once read back from storage (a row needs them
   for the percent typed and for the page Continue opens). */
const chapterCache = new Map();   // id -> chapters
const infoOf = (it) => placeInfo(it, chapterCache.get(it.id) || null);

/* The one fact at the right of a row. */
function factHtml(inf) {
  if (!inf.has) return '<span class="saved-item__fact" data-fact="new">New</span>';
  if (inf.done) return `<span class="saved-item__fact" data-fact="done">${icon("check")}<span class="visually-hidden">Finished</span></span>`;
  return `<span class="saved-item__fact" data-fact="percent">${inf.pct}%<span class="visually-hidden"> typed</span></span>`;
}

/* How long what is left takes to type at the person's recent speed
   ("about 2 hours left"). */
function leftText(it, inf) {
  const chars = Number(it.bytes) || 0;
  if (!chars) return "";
  return typeTime(chars, speedNow().wpm, Math.round(chars * (1 - inf.frac)));
}

/* How much there is of a text, in the unit a reader has: its words.
   (Its chapters are on the line under the title.) It was a count of
   characters divided by 1,024 and called KB, which is no file's size
   and nothing a person needs. Empty until the words are counted (a
   text saved before the count was kept; see countPending). */
function sizeText(words) {
  return typeof words === "number" ? plural(words, "word") : "";
}

/* Count the words of the texts that have no count yet, and fill their
   rows in as each answer comes. One pass at a time. */
let counting = false;
async function countPending() {
  if (counting) return;
  counting = true;
  try {
    const counts = await fillWordCounts();
    for (const [id, n] of Object.entries(counts)) {
      const el = list.querySelector(`#text-${CSS.escape(id)} .saved-item__size`);
      if (el) el.textContent = sizeText(n);
    }
  } catch {} finally {
    counting = false;
  }
}

/* One saved text, as a row: one link to the text's page. Who it is, on
   the left: the title, wrapping like prose, and under it one quiet line
   (its words, its chapters, the badges); at the right, one fact. No
   button is in a row (plans/your-texts.md, "Your texts"). */
function savedItemHtml(it, here, { showFolder = false, hit = null } = {}) {
  const inf = infoOf(it);
  const title = htmlEscape(it.title);
  const chCount = inf.chCount;
  const folder = showFolder ? folderOf(it) : "";
  return `
    <article class="saved-item saved-row${it.forLesson ? " is-pinned" : ""}" id="text-${it.id}"${chCount ? ` data-chap-count="${chCount}"` : ""}>
      <a class="saved-item__main saved-item__link" href="${textUrl(it.id)}">
        <span class="saved-item__head">
          <h3 class="saved-item__title" dir="auto">${title}</h3>${
          folder ? `<span class="saved-item__folder"><span class="visually-hidden">Folder: </span><bdi>${htmlEscape(folder)}</bdi></span>` : ""
        }
          <span class="saved-item__tags"><span class="saved-item__size">${sizeText(it.words)}</span><span class="saved-item__chapmeta">${chCount > 1 ? ` · ${nf.format(chCount)} chapters` : ""}</span>${
          it.forLesson ? '<span class="saved-item__pin">Saved as lesson</span>' : ""
        }${it.sample ? '<span class="saved-item__sample">Sample</span>' : ""}${
          here && here.has(it.id) ? '<span class="saved-item__here">On this device only</span>' : ""
        }</span>${
          /* Where a search found its words: the place, then the whole sentence. */
          hit ? `\n          <span class="saved-item__found"><span class="saved-item__where">${htmlEscape(hit.where)}</span> <span class="saved-item__sentence" dir="auto">${htmlEscape(hit.before)}<mark class="saved-item__mark">${htmlEscape(hit.hit)}</mark>${htmlEscape(hit.after)}</span></span>` : ""
        }
        </span>
        <span class="saved-item__side">${factHtml(inf)}</span>
      </a>${
        it.sample ? '\n      <p class="saved-item__note">A sample so you can try this out. Open it to type it by page or by part. Remove it and it is not added again.</p>' : ""
      }${
        /* This browser had no database to keep the chapter structure in
           and the text was too long to carry it in the index record, so
           what the contents show is derived from the old cut of the words: one long
           chapter, not the document's own. Say it here rather than let
           the list quietly disagree with the file. */
        it.chaptersUnavailable
          ? `\n      <p class="saved-item__hint" data-hint="chapters-unavailable">This browser has no database for the site, so a text this long could not keep its chapters, and it is read as one text.</p>`
          : ""
      }
    </article>
  `;
}

/* Put a row right once the text's chapters are read back: the percent,
   and the chapter count a text added before chapters existed only learns
   now (getChapters derives and stores one). Only what changed is
   touched. */
function paintRow(it) {
  const card = document.getElementById("text-" + it.id);
  if (!card) return;
  const inf = infoOf(it);
  const fact = card.querySelector(".saved-item__fact");
  if (fact) fact.outerHTML = factHtml(inf);
  const chap = card.querySelector(".saved-item__chapmeta");
  if (chap && inf.chCount > 1 && !chap.textContent) chap.textContent = ` · ${nf.format(inf.chCount)} chapters`;
}

async function refineText(id) {
  const it = getSaved(id);
  if (!it || !infoOf(it).has) return;
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length) return;
  chapterCache.set(id, typedChapters(chapters, kindOf(it)));
  const now = getSaved(id);
  if (now) { paintRow(now); paintLeftOff(); }
}

/* ── Where you left off ─────────────────────────────────────────
   The text typed most recently. A text without a time (typed before
   the time was kept) still counts as typed, after those that have one. */
function paintLeftOff() {
  if (!leftOff) return;
  let best = null;
  listSaved().forEach((it, order) => {
    const inf = infoOf(it);
    if (!inf.has) return;
    const t = it.typedAt ? Date.parse(it.typedAt) : NaN;
    const key = Number.isNaN(t) ? -1 : t;
    if (!best || key > best.key) best = { it, inf, key, order };
  });
  showLeftOff(!!best);
  if (!best) return;
  const { it, inf } = best;
  leftOff.dataset.id = it.id;
  const titleLink = $("#left-off-title-link");
  titleLink.textContent = it.title;
  titleLink.setAttribute("href", textUrl(it.id));
  const bar = $("#left-off-bar");
  bar.setAttribute("aria-valuenow", String(inf.pct));
  bar.setAttribute("aria-valuetext", inf.done ? "Finished" : `${inf.pct}% typed`);
  bar.setAttribute("aria-label", `Progress in ${it.title}`);
  bar.firstElementChild.style.width = `${inf.pct}%`;
  /* Where the place is, in the unit the text is typed in ("Page 2/5",
     "Chapter 4/15" or "Part 12/481"): the one answer a text's page gives
     (pages/text-place.js, whereOf). */
  const place = whereText(inf.where, (n) => nf.format(n));
  const left = inf.done ? "finished" : leftText(it, inf);
  $("#left-off-line").textContent = [place, left].filter(Boolean).join(" · ");
  const go = $("#left-off-go");
  go.setAttribute("href", inf.url);
  go.setAttribute("aria-label", `Continue ${it.title}`);
}

/* What the list shows, to tell whether a sync changed it. */
let drawnSig = "";
const listSig = (saved, here) => JSON.stringify([saved.map((it) => [it.id, it.title, !!it.forLesson, here.has(it.id), folderOf(it)]), listRemoved().map((it) => it.id), listFolders()]);
/* A sync can bring a text from another device, delete one, or mark one
   as kept here: the list is drawn again. */
window.addEventListener("gt:synced", () => {
  if (listSig(listSaved(), deviceOnlyTexts()) === drawnSig) return;
  render();
  /* A text removed or put back on another device (release 493) changes
     the removed list too, which may be what is on show. */
  if (viewOfHash() === "removed") paintRemoved();
});

/* The sample, shown on a first visit and not stored (release 191, the
   owner's answer F12 of November 24, 2026: a visit stores nothing until
   the person acts). Kept, or opened to type, it becomes the saved text
   it always was (engine/custom-sample.js). Drawn as a row, with its two
   buttons in place of the fact and More. */
let offer = null;

function offerHtml(data) {
  const title = htmlEscape(`${data.title || "Sample"} (sample)`);
  const size = sizeText(countWords(data.text));
  return `
    <article class="saved-item saved-row" id="text-sample-offer">
      <div class="saved-item__main">
        <div class="saved-item__head">
          <h3 class="saved-item__title">${title}</h3>
          <p class="saved-item__tags"><span class="saved-item__size">${size}</span><span class="saved-item__sample">Sample</span></p>
        </div>
        <div class="saved-item__side">
          <button class="btn btn--small" type="button" data-action="sample-type">Type</button>
          <button class="btn btn--small" type="button" data-action="sample-keep">Keep</button>
        </div>
      </div>
      <p class="saved-item__note">A sample so you can try this out. It is not saved until you keep it or start typing it.</p>
    </article>`;
}

function wireOffer() {
  const keep = async (go) => {
    const rec = await ensureSample({ keep: true });
    offer = null;
    if (go && rec) { location.href = placeUrl(rec.id); return; }
    render();
    if (!rec) toast("The sample could not be kept. Try again in a moment.");
    else keepStorage();
  };
  list.querySelector('[data-action="sample-type"]').addEventListener("click", () => keep(true));
  list.querySelector('[data-action="sample-keep"]').addEventListener("click", () => keep(false));
}

/* Export all: every text in one file (engine/texts-backup.js). */
if (exportAllBtn) exportAllBtn.addEventListener("click", async () => {
  exportAllBtn.disabled = true;
  try {
    const out = await exportAll();
    if (!out.count) { toast("None of your texts could be read back from this browser, so no backup was made. Reload the page and try again.", "bad"); return; }
    saveFile(out.blob, out.name);
    const left = out.missing.length
      ? ` ${out.missing.length === 1 ? "One text" : `${nf.format(out.missing.length)} texts`} could not be read back and ${out.missing.length === 1 ? "is" : "are"} not in it: ${out.missing.join(", ")}.`
      : "";
    toast(`Exported ${plural(out.count, "text")} as ${out.name}.${left}`, left ? "bad" : undefined);
  } catch {
    toast("The backup could not be made. Reload the page and try again.", "bad");
  } finally {
    exportAllBtn.disabled = false;
  }
});

/* ── Removed texts (release 488) ────────────────────────────────
   A text removed from its page is kept 30 days in this browser
   (engine/custom-text.js, removeSaved). The view lists each with its
   words and two dates, and two buttons: Put back, and Delete, which asks
   with the site's confirmation (no typed word) and then deletes the text
   for good, with its place and its numbers. */
const noteHost = $("#removed-note");
const removedLinkRow = $("#removed-link-row");

function paintRemovedLink() {
  if (removedLinkRow) removedLinkRow.hidden = !listRemoved().length;
}

/* "Removed December 12, 2026. Kept until January 11, 2027." */
function keptWords(iso) {
  const from = new Date(iso);
  const until = new Date(from);
  until.setDate(until.getDate() + REMOVED_KEEP_DAYS);
  return `Removed ${dateWords(from)}. Kept until ${dateWords(until)}.`;
}

function removedRowHtml(it) {
  const title = htmlEscape(it.title);
  const words = sizeText(it.words);
  const label = htmlEscape(`“${it.title}”`);
  return `
    <article class="saved-item removed-row" id="removed-${htmlEscape(it.id)}" data-id="${htmlEscape(it.id)}">
      <div class="saved-item__head">
        <h3 class="saved-item__title">${title}</h3>
        ${words ? `<p class="saved-item__tags"><span class="saved-item__size">${words}</span></p>` : ""}
      </div>
      <p class="removed-row__when">${keptWords(it.removedAt)}</p>
      <div class="removed-row__ways">
        <button type="button" class="btn btn--small" data-action="put-back" aria-label="Put back ${label}">Put back</button>
        <button type="button" class="btn btn--small" data-action="delete-for-good" aria-label="Delete ${label} for good">Delete</button>
      </div>
    </article>`;
}

function paintRemoved() {
  const host = $("#removed-list");
  const lead = $("#removed-lead");
  if (!host) return;
  const items = listRemoved();
  if (lead) lead.textContent = items.length ? `A removed text is kept ${REMOVED_KEEP_DAYS} days in this browser, then deleted for good.` : "";
  host.innerHTML = items.length
    ? items.map(removedRowHtml).join("")
    : `<p class="removed-empty" id="removed-empty">No removed texts. <a href="${TEXTS_URL}" data-action="to-list">Back to your texts</a>.</p>`;
}

/* After a text leaves the view, focus goes to the next one's Put back
   (or the one before it), and with none left to the way back. */
function focusAfter(index) {
  const rows = [...document.querySelectorAll("#removed-list .removed-row")];
  const row = rows[Math.min(index, rows.length - 1)];
  const target = row ? row.querySelector('[data-action="put-back"]') : $("#removed-empty a") || $("#removed-back");
  if (target) target.focus();
}

/* To the list: the view closes without a new load, and focus goes to the
   link that opened it, or to Add when there is none. */
function leaveRemoved() {
  try { history.pushState(history.state, "", location.pathname + location.search); } catch {}
  showView("texts");
  const go = (removedLinkRow && !removedLinkRow.hidden ? $("#removed-link") : null) || $("#texts-add");
  if (go) go.focus();
}

const removedBack = $("#removed-back");
if (removedBack) removedBack.addEventListener("click", (e) => { e.preventDefault(); leaveRemoved(); });

if (viewRemoved) viewRemoved.addEventListener("click", async (e) => {
  const lead = e.target.closest && e.target.closest("a[data-action='to-list']");
  if (lead) { e.preventDefault(); leaveRemoved(); return; }
  const btn = e.target.closest && e.target.closest("button[data-action]");
  const row = btn && btn.closest(".removed-row");
  if (!btn || !row) return;
  const id = row.dataset.id;
  const index = [...document.querySelectorAll("#removed-list .removed-row")].indexOf(row);
  const it = listRemoved().find((x) => x.id === id);
  if (!it) { paintRemoved(); paintRemovedLink(); focusAfter(index); return; }
  if (btn.dataset.action === "put-back") {
    const back = restoreSaved(id);
    if (back === false) { toast(`The text is still in Removed texts. ${notKept("Putting it back")}`, "bad"); btn.focus(); return; }
    paintRemoved(); paintRemovedLink(); render();
    if (back) toast(`Put back “${back.title}”.`);
    focusAfter(index);
    return;
  }
  if (btn.dataset.action === "delete-for-good") {
    const ok = await confirmModal({
      title: `Delete “${it.title}” for good?`,
      message: "It cannot be put back.",
      confirmLabel: "Delete for good",
      danger: true,
    });
    /* The question gave focus back to Delete as it closed; only where it
       could not (focus is on nothing) is it put there, so a Tab pressed
       since then is not undone. */
    if (!ok) { if (!document.activeElement || document.activeElement === document.body) btn.focus(); return; }
    if (deleteSaved(id) === false) {
      toast("The text was not deleted, and is still here. This browser would not save the change. Reload the page and try again.", "bad");
      btn.focus();
      return;
    }
    paintRemoved(); paintRemovedLink();
    toast(`Deleted “${it.title}” for good.`);
    focusAfter(index);
  }
});

/* ── The message after a text is removed ────────────────────────
   One message with Undo, in a polite live region, that stays until the
   next action: a click or a key press anywhere but on it, or leaving the
   page. It wraps like any text. Undo puts the text back as it was and
   focus goes to its row. */
let noteOff = null;
function clearNote() {
  if (noteHost) noteHost.textContent = "";
  if (noteOff) { noteOff(); noteOff = null; }
}
function showNote(rec) {
  if (!noteHost) return;
  clearNote();
  const box = document.createElement("div");
  box.className = "removed-note";
  const words = document.createElement("p");
  words.className = "removed-note__text";
  words.textContent = `Removed “${rec.title}”.`;
  const undo = document.createElement("button");
  undo.type = "button";
  undo.className = "btn btn--small";
  undo.id = "removed-undo";
  undo.textContent = "Undo";
  undo.dataset.id = rec.id;
  box.append(words, undo);
  noteHost.append(box);
  undo.addEventListener("click", () => {
    const back = restoreSaved(rec.id);
    if (back === false) { toast(`The text is still removed. ${notKept("Putting it back")}`, "bad"); undo.focus(); return; }
    clearNote();
    render();
    paintRemovedLink();
    if (back) {
      toast(`Put back “${back.title}”.`);
      const link = document.querySelector(`#text-${CSS.escape(back.id)} .saved-item__link`);
      if (link) link.focus();
    }
  });
  const away = (e) => {
    if (noteHost.contains(e.target)) return;
    if (e.type === "keydown" && ["Tab", "Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) return;
    clearNote();
  };
  document.addEventListener("click", away, true);
  document.addEventListener("keydown", away, true);
  noteOff = () => { document.removeEventListener("click", away, true); document.removeEventListener("keydown", away, true); };
  undo.focus({ preventScroll: true });
}

/* ── Find and file (release 7) ───────────────────────────────────
   From four texts on, the line of controls has Search and the order; with
   at least one folder it has the folder too. With fewer texts and no
   folder the page is as quiet as it was, and the list is in the Recent
   order. Where you left off is never filtered or put in another order.

   The order is kept on this device. The folder chosen is kept for this
   tab's session only. What is typed in the search field is kept nowhere:
   not stored, not in the address, not sent (pages/texts-find.js). */
const bar = $("#texts-bar");
const findBox = $("#texts-find");
const searchField = $("#texts-search");
const foundEl = $("#texts-found");
const clearBtn = $("#texts-clear");
const renameBox = $("#folder-rename");
const renameField = $("#folder-rename-field");

let order = savedOrder();
const FOLDER_VIEW_KEY = "tt:texts-folder";
let folderView = "";
try { folderView = sessionStorage.getItem(FOLDER_VIEW_KEY) || ""; } catch {}
let query = "";
/* What the last search found: { title: Set of ids, body: Map of id to the
   place its words were found }. Null with no search. */
let found = null;
let searchToken = 0;
let indexTimer = 0;
const index = makeIndex({
  onProgress: (done) => {
    if (!query.trim()) return;
    /* Redone as the words are read, a few times a second, and once more at the end. */
    if (done) { clearTimeout(indexTimer); indexTimer = 0; runSearch(); return; }
    if (!indexTimer) indexTimer = setTimeout(() => { indexTimer = 0; runSearch(); }, 300);
  },
});

const orderPop = bar ? textsPopup({ name: "Order", className: "texts-pop--order" }) : null;
const folderPop = bar ? textsPopup({ name: "Folder", className: "texts-pop--folder" }) : null;
if (bar && orderPop && folderPop) {
  const add = $("#texts-add");
  bar.insertBefore(folderPop.el, add);
  bar.insertBefore(orderPop.el, add);
  orderPop.el.hidden = true;
  folderPop.el.hidden = true;
}

const sayOrder = () => (ORDERS.find((o) => o.value === order) || ORDERS[0]).label;
function chooseOrder(value) {
  if (!saveOrder(value)) { toast(notKept("The order"), "bad"); return; }
  order = value;
  paintControls();
  drawRows();
}
function chooseFolder(value) {
  folderView = value;
  try { if (value) sessionStorage.setItem(FOLDER_VIEW_KEY, value); else sessionStorage.removeItem(FOLDER_VIEW_KEY); } catch {}
  closeRename();
  paintControls();
  if (query.trim()) runSearch(); else { drawRows(); paintStatus(); }
}

/* Rename folder, as a small field under the line. */
let renameFrom = null;
function openRename(pop) {
  renameFrom = pop;
  renameField.value = folderView;
  renameBox.hidden = false;
  renameField.focus();
  renameField.select();
}
function closeRename(focusBack = false) {
  if (!renameBox || renameBox.hidden) return;
  renameBox.hidden = true;
  if (focusBack && renameFrom) renameFrom.button.focus();
}
function commitRename() {
  const from = folderView;
  const out = renameFolder(from, renameField.value);
  if (out === false) { toast(notKept("The new name"), "bad"); renameField.focus(); return; }
  if (out === "exists") { toast(`There is already a folder called “${cleanFolderName(renameField.value)}”.`, "bad"); renameField.focus(); return; }
  if (!out) { toast("A folder needs a name.", "bad"); renameField.focus(); return; }
  const same = out === from;
  folderView = out;
  try { sessionStorage.setItem(FOLDER_VIEW_KEY, out); } catch {}
  closeRename(true);
  render();
  toast(same ? "The name is unchanged." : `Renamed the folder to “${out}”.`);
}
if (renameBox) {
  $("#folder-rename-save").addEventListener("click", commitRename);
  $("#folder-rename-cancel").addEventListener("click", () => closeRename(true));
  renameField.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); commitRename(); }
    else if (e.key === "Escape") { e.preventDefault(); closeRename(true); }
  });
}

async function askDelete(pop) {
  const name = folderView;
  if (!name) return;
  const ok = await confirmModal({
    title: `Delete the folder “${name}”?`,
    message: "Its texts stay on your list, in no folder.",
    confirmLabel: "Delete folder",
    danger: true,
  });
  if (!ok) { pop.button.focus(); return; }
  const out = deleteFolder(name);
  if (out === false) { toast(`The folder is still there. ${notKept("The change")}`, "bad"); pop.button.focus(); return; }
  folderView = "";
  try { sessionStorage.removeItem(FOLDER_VIEW_KEY); } catch {}
  render();
  toast(`Deleted the folder “${name}”. Its texts are on your list, in no folder.`);
  const target = [folderPop, orderPop].map((x) => x.button).find((b) => b.getClientRects().length);
  if (target) target.focus();
}

/* The two pop-ups, drawn from what is stored. */
function paintControls() {
  const saved = listSaved();
  const find = saved.length >= FIND_FROM;
  const folders = listFolders();
  if (folderView && !findFolder(folderView, folders)) folderView = "";
  if (bar) { bar.dataset.find = String(find); bar.dataset.folders = String(folders.length > 0); }
  if (findBox) findBox.hidden = !find;
  if (!find && query) { query = ""; found = null; if (searchField) searchField.value = ""; }
  if (!orderPop) return;
  const counts = folderCounts(saved);
  const folderChoices = [{ value: "", label: "All folders" }, ...folders.map((f) => ({ value: f, label: f, count: counts.get(f) || 0 }))];
  const folderGroup = (labelled, pop) => ({
    id: "folder",
    label: labelled ? "Folder" : "",
    choices: folderChoices,
    value: folderView,
    onChoose: chooseFolder,
    actions: folderView ? [
      { id: "rename-folder", label: "Rename folder", onPress: () => openRename(pop) },
      { id: "delete-folder", label: "Delete folder", onPress: () => askDelete(pop) },
    ] : [],
  });
  folderPop.el.hidden = !folders.length;
  orderPop.el.hidden = !find;
  if (folders.length) {
    folderPop.paint({ buttonText: folderView || "All folders", buttonLabel: `Folder: ${folderView || "All folders"}`, groups: [folderGroup(false, folderPop)] });
  }
  if (find) {
    const groups = [{ id: "order", label: folders.length ? "Order" : "", choices: ORDERS, value: order, onChoose: chooseOrder, actions: [] }];
    if (folders.length) groups.push(folderGroup(true, orderPop));
    orderPop.paint({
      buttonText: sayOrder(),
      buttonLabel: `Order: ${sayOrder()}${folderView ? `. Folder: ${folderView}` : ""}`,
      groups,
    });
  }
  if (!folders.length && renameBox) renameBox.hidden = true;
}

/* The words under the line: how many texts a search found, or which
   folder is chosen. Said politely. The folder alone is for a phone,
   where the folder is in the order's menu and the line shows no name. */
let drawnCount = 0;
function paintStatus() {
  if (!foundEl) return;
  const q = foldQuery(query);
  foundEl.classList.toggle("texts-found--folder", !q);
  clearBtn.hidden = !query;
  if (q) {
    if (!found) { foundEl.textContent = ""; return; }
    if (!index.state.ready) { foundEl.textContent = "Looking inside your texts…"; return; }
    foundEl.textContent = drawnCount ? plural(drawnCount, "text") + (folderView ? ` in ${folderView}` : "") : "No text has those words.";
    return;
  }
  foundEl.textContent = folderView ? `${plural(drawnCount, "text")} in ${folderView}` : "";
}

/* The rows to show: the folder chosen, then the order, then what a
   search found (a title that holds the words first, then a text that
   holds them). */
function rowsToShow(saved) {
  const find = saved.length >= FIND_FROM;
  let items = folderView ? saved.filter((it) => folderOf(it) === folderView) : saved;
  items = orderTexts(items, find ? order : "recent", infoOf);
  if (find && query.trim() && found) {
    const byTitle = items.filter((it) => found.title.has(it.id));
    const byWords = items.filter((it) => !found.title.has(it.id) && found.body.has(it.id));
    return { items: [...byTitle, ...byWords], hits: found.body };
  }
  return { items, hits: null };
}

let rowSig = "";
function drawRows() {
  const saved = listSaved();
  if (!saved.length) return;
  const here = deviceOnlyTexts();
  const { items, hits } = rowsToShow(saved);
  drawnCount = items.length;
  const showFolder = !folderView;
  rowSig = items.map((it) => it.id).join(",");
  list.innerHTML = items.length
    ? items.map((it) => savedItemHtml(it, here, { showFolder, hit: hits ? hits.get(it.id) || null : null })).join("")
    : (query.trim() ? "" : `<div class="stats-empty">No texts in this folder.</div>`);
  paintStatus();
}

/* A search: titles first, then the words inside the texts. The words are
   read on the first search, a text at a time in the background, so the
   rows are drawn with what is read so far and again as more is. */
async function runSearch() {
  const token = ++searchToken;
  const q = foldQuery(query);
  if (!q) { found = null; drawRows(); return; }
  const saved = listSaved();
  const scope = folderView ? saved.filter((it) => folderOf(it) === folderView) : saved;
  const title = new Set(scope.filter((it) => fold(it.title).includes(q)).map((it) => it.id));
  index.build(() => listSaved());
  const body = new Map();
  for (const it of scope) {
    if (title.has(it.id) || !index.has(it.id)) continue;
    const hit = await index.look(it.id, q, () => token !== searchToken);
    if (token !== searchToken) return;
    if (hit) body.set(it.id, hit);
  }
  if (token !== searchToken) return;
  found = { title, body };
  drawRows();
}

let typing = 0;
if (searchField) {
  searchField.addEventListener("input", () => {
    query = searchField.value;
    clearBtn.hidden = !query;
    clearTimeout(typing);
    typing = setTimeout(() => { if (query.trim()) runSearch(); else { searchToken++; found = null; drawRows(); } }, 150);
  });
  searchField.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && query) { e.preventDefault(); e.stopPropagation(); clearSearch(); }
  });
}
function clearSearch() {
  clearTimeout(typing);
  searchToken++;
  query = "";
  found = null;
  if (searchField) searchField.value = "";
  drawRows();
  if (searchField && !findBox.hidden) searchField.focus();
}
if (clearBtn) clearBtn.addEventListener("click", clearSearch);

function render() {
  const saved = listSaved();
  paintRemovedLink();
  /* Export all is shown when there is a text to save. */
  if (exportAllBtn) exportAllBtn.hidden = !saved.length;
  if (!saved.length) {
    showLeftOff(false);
    paintControls();
    if (foundEl) foundEl.textContent = "";
    if (offer) {
      list.innerHTML = offerHtml(offer);
      wireOffer();
    } else {
      list.innerHTML = `<div class="stats-empty">No texts yet. Paste one or add a file, and it will be listed here.</div>
<p class="saved-empty__add"><a class="btn btn--small" id="saved-empty-add" href="${ADD_URL}">Add a text</a></p>`;
    }
    return;
  }
  offer = null;
  /* Signed in, a text the account keeps on this device only is marked
     so (release 41c, 41c.2; sync/keep-marks.js). */
  const here = deviceOnlyTexts();
  drawnSig = listSig(saved, here);
  paintControls();
  drawRows();
  paintLeftOff();
  const reading = saved.map((it) => refineText(it.id));
  /* The order Progress needs how far each text is, which is known once
     its chapters are read back: the rows are put in order again then. */
  if (order === "progress" && saved.length >= FIND_FROM) {
    Promise.all(reading).then(() => {
      const next = rowsToShow(listSaved()).items.map((it) => it.id).join(",");
      if (next !== rowSig) drawRows();
    });
  }
  if (query.trim()) runSearch();
  if (saved.some((it) => typeof it.words !== "number")) countPending();
}

/* The old addresses of a text's pickers, /texts/#chapters-<id> and
   /texts/#pick-<id> (the practice page's links back to this page before
   release 487, and any a person kept), go on to the text's page, where
   Contents is. */
function oldHashGoes() {
  const m = /^#(?:pick|chapters)-(.+)$/.exec(location.hash || "");
  if (!m) return false;
  let id = "";
  try { id = decodeURIComponent(m[1]); } catch { return false; }
  location.replace(textUrl(id));
  return true;
}

(async () => {
  /* A browser that cleared the list and left the database: the texts
     come back onto the list first (engine/texts-move.js). */
  try { await recoverList(); } catch {}
  // A text removed more than 30 days ago is deleted for good, silently.
  try { purgeRemoved(); } catch {}
  // Pull any pre-IndexedDB texts out of localStorage first, so the list
  // below reports part counts from one place and the quota comes back.
  try { await migrateInlineToIdb(); } catch {}
  // Bodies that no saved text owns, deleted on the second look (custom-text.js).
  sweepOwnerless();
  // Brings a kept sample up to date. A first visit stores nothing: the
  // sample is shown, and stored when the person keeps it or types it.
  try { await ensureSample(); } catch {}
  try { offer = await sampleOffer(); } catch {}
  render();
  if (viewOfHash() === "removed") paintRemoved();
  /* Sent here by Remove on a text's page: say so, with Undo. */
  const removedId = takeRemoval();
  if (removedId) { const rec = listRemoved().find((x) => x.id === removedId); if (rec) showNote(rec); }
  /* Texts saved before release 486 move to where texts are kept now, one
     after another behind the list; the list is drawn once more if any
     moved, for the counts a part is. */
  try {
    if ((await moveAll()) > 0) render();
  } catch {}
})();
