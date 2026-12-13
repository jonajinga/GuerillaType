/* Add a text (/texts/add/): paste, drop or choose a file, with a live
   preview of exactly what will be typed, and save it. The list of saved
   texts is its own page (pages/custom-boot.js, /texts/).

   Reads plain text, Markdown, Word (.docx), OpenDocument (.odt), RTF,
   web pages, EPUB and PDF. Whole books are the expected case: the bodies
   go to IndexedDB, so a 600-page PDF is imported in full instead of
   being cut off at the old 512k-character localStorage ceiling.

   The heavy work -- reading a file, putting its paragraphs back, the
   scanner check, finding chapters, cutting segments -- runs in a Web
   Worker (workers/import-worker.js), so the page keeps moving and can
   say how far it has got. A PDF is read by pdf.js, which has a worker
   of its own; only its pages' lines are joined here. Where a module
   worker cannot start, the same functions run here, with the progress
   line still drawn between steps. Nothing a person imports leaves this
   browser. */

import { saveText, planEviction, removedRoomNote, removedTakeRoom, listRemoved, LIMITS } from "../engine/custom-text.js";
import { openForEdit, saveEdit as saveEditedText, saveChapterEdit, chapterSig } from "../engine/text-edit.js";
import { chaptersToBox, EDIT_BOX_MAX, CHAPTER_CHOICE_MIN, boxLength, fits } from "../engine/text-box.js";
import { customBookSlug } from "../engine/book-structure.js";
import { getProfiles, getActiveId } from "../profiles.js";
import { idbSupported, keepStorage } from "../engine/custom-store.js";
import { backupKind, restoreBackup } from "../engine/texts-backup.js";
import { holdOnce, ONCE_ADDRESS } from "../engine/text-once.js";
import { takeShare, dropOldShare, readShare, SHARE_SAYS } from "../engine/text-share.js";
import { cleanFilenameTitle, readPdfPages, FORMAT_NAME } from "../engine/import-parsers.js";
import { sniffFormat, notTextMessage, fileTooLarge } from "../engine/import-formats.js";
import { titleFromText, isMarkup, scanReport } from "../engine/import-prep.js";
import { $, toast, htmlEscape } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { nf, plural, chapterUrl, TEXTS_URL, textUrl, rememberSaid, EDIT_PREFIX, editUrl, editChapterUrl } from "./texts-shared.js";
import { textsPopup } from "./texts-menus.js";
import { KINDS, KIND_LABEL, kindOf, hasChapters } from "../engine/text-kind.js";

const upload = $("#uploader");
const file = $("#uploader-file");
const browse = $("#uploader-browse");
const titleEl = $("#paste-title");
const textEl = $("#paste-text");
const notice = $("#paste-notice");
const saveBtn = $("#paste-save");
const onceBtn = $("#paste-once");
const clearBtn = $("#import-clear");
const ocrPanel = $("#ocr-panel");
const ocrSummary = $("#ocr-summary");
const ocrChanges = $("#ocr-changes");
const ocrClean = $("#ocr-clean");
const ocrHint = $(".ocr-panel__hint");
const chapterNotice = $("#chapter-notice");
const statusEl = $("#import-status");
const statusText = $("#import-status-text");
const statusLink = $("#import-status-link");
const progressEl = $("#import-progress");
const previewEl = $("#import-preview");
const statsEl = $("#preview-stats");
const pickEl = $("#preview-pick");
const previewText = $("#preview-text");
const previewMore = $("#preview-more");
const adjustEl = $("#chapter-adjust");
const adjustSummary = $("#chapter-adjust-summary");
const chapterListEl = $("#chapter-list");
const noneEl = $("#chapters-none");
const frontOption = $("#front-option");
const frontEl = $("#chapters-skip-front");
const frontLabel = $("#front-label");
const changesEl = $("#preview-changes");
const changesSummary = $("#preview-changes-summary");
const changeList = $("#preview-change-list");
const doneEl = $("#import-done");
const kindHost = $("#preview-kind-host");
const kindNote = $("#preview-kind-note");
const scanAsk = $("#scan-ask");
const scanText = $("#scan-ask-text");
const scanBar = $("#scan-progress");
const scanRead = $("#scan-read");
const scanStopBtn = $("#scan-stop");
const scanCancel = $("#scan-cancel");
const scanNote = $("#scan-note");

/* Edit (release 8): /texts/add/#edit-<id> opens this page on a text that is
   saved. The box holds its words with its chapters (engine/text-box.js),
   Save changes replaces them (engine/text-edit.js, which carries the
   place), and the ways of adding a file are left out: an edit replaces
   the words of this one text. The id is after the #, so no server sees it. */
const EDIT_HASH = new RegExp(`^#${EDIT_PREFIX}(c_[a-z0-9]{4,24})(?:-chapter-([0-9]{1,6}))?$`).exec(location.hash || "");
const EDIT = EDIT_HASH ? EDIT_HASH[1] : "";
/* #edit-<id>-chapter-<n> edits chapter n alone (release 11c). */
const EDIT_CHAPTER = EDIT_HASH && EDIT_HASH[2] ? Number(EDIT_HASH[2]) : 0;
/* The box and the title as they were opened, to tell a change from none. */
let editBase = null;
let editClean = true;
let editLeaving = false;
/* The chapter being edited (release 11c): its number from 1, the stored
   chapters, the chapter as it was opened (checked again when saving), and
   the sentence that says why the whole text is not offered. */
let editChapter = 0;
let editChapters = [];
let editOpened = null;
let editNote = "";

/* A textarea holding two million characters is a browser that stutters
   on every keypress. Show a readable head, keep the whole thing in the
   import worker, and save the whole thing.

   `fileRef` names the file the worker holds ({ ref, length,
   cleanedLength }); while the box still shows what the file put there,
   the preview and the save use the whole file through it. pendingFull
   says the box shows only the head of it. */
const PREVIEW_CHARS = 50000;
let fileRef = null;
let pendingFull = false;
let pendingPreview = null;

/* Both readings of the imported file, each held in full: the cleaned
   one and the one that came out of the parser. The checkbox swaps
   which is on screen, and swapping has to move pendingFull and
   pendingPreview with it -- they are what the save button actually
   reads. Leaving them pointing at the other variant is how a 600-page
   book would silently save as its first 50,000 characters.

   Set on the FILE path only. A pasted text has no second reading --
   the box holds the original and stays holding it -- so `variants`
   staying null is how the checkbox handler below knows not to rewrite
   what someone is typing into. */
let variants = null;
let cleanChoice = true;
/* The chapter divisions the file itself marks (an EPUB's spine, Word's
   headings, Markdown's #), held from the import until the save. They
   are better than anything detection can recover from the joined text,
   so they travel with the file rather than being re-derived.

   Dropped the moment the text in the box is edited by hand: chapter
   boundaries are offsets into the text that was parsed, and the text
   that is about to be saved is no longer that text. The preview then
   finds chapters in what is actually in the box. */
let pendingChapters = null;
/* What the person changed about the chapters in the preview: none (one
   text), merged (indexes joined to the chapter before), titles
   (renames) and skipFront (leave out what comes before chapter one).
   Indexes are into the list the preview showed, so the plan is cleared
   whenever that list changes. */
let plan = { none: false, merged: new Set(), titles: {}, skipFront: false };
let planListSig = "";
/* The last value this file put into the textarea. The input listener
   below treats any other value as a deliberate edit by the user, so
   every programmatic write has to update this.

   null, not "", and it goes back to null after a save. "" is a value a
   user can produce -- select all, delete -- and while this held "" the
   listener read that edit as its own write and returned early, so
   emptying the box left the preview panel on screen describing text
   that was no longer there. A sentinel no user input can equal cannot
   collide with one. */
let shownValue = null;
/* Whether the title was typed by the person. A title they typed is
   never replaced by one taken from the text. */
let titleTouched = false;
/* What the box holds came from a file (its format), or null for a paste. */
let fileFormat = null;

/* A paste is an import too. The file path above shows what the cleanup
   would do before anything is saved; text pasted or typed into the box
   used to get the same cleanup with no panel and no way to refuse it.

   The textarea's "input" event is the only signal there is -- there is
   no event for "text was dropped into the box", and someone can type
   the same characters a scanner produced -- so it drives the scan.
   Debounced, because the cleaner walks the whole string and a paste of
   a whole book arrives as one input event followed by however many
   keystrokes the user adds next. A text longer than PASTE_SCAN_MAX is
   scanned in the worker with the preview instead: on the page a
   300,000-character paste held it still for three and a half seconds. */
const PASTE_SCAN_MS = 400;
const PASTE_SCAN_MAX = 100000;
let pasteTimer = null;

const perText = () => (idbSupported() ? LIMITS.perText : LIMITS.fallbackPerText);

/* ── the worker ─────────────────────────────────────────────────── */

let worker = null;
let workerBroken = false;
let workerAlive = false;
let reqSeq = 0;
const pending = new Map();   // id -> { resolve, reject, onProgress }

function getWorker() {
  if (worker || workerBroken) return worker;
  try {
    /* The worker's own address carries this module's build version, so
       a deploy never pairs this page with an older worker. */
    const url = new URL("../workers/import-worker.js", import.meta.url);
    url.search = new URL(import.meta.url).search;
    worker = new Worker(url, { type: "module" });
    worker.onmessage = (e) => {
      workerAlive = true;
      const { id, progress, result, error } = e.data || {};
      const p = pending.get(id);
      if (!p) return;
      if (progress) { if (p.onProgress) p.onProgress(progress); return; }
      pending.delete(id);
      if (error) p.reject(new Error(error)); else p.resolve(result);
    };
    worker.onerror = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      /* An error after the worker has answered once is one request's
         (a refused database write throws inside its own handler, and
         the request is still answered when its transaction aborts).
         Before that, it is a worker that could not load its modules:
         every request still waiting is answered on the page instead. */
      if (workerAlive) return;
      workerBroken = true;
      worker = null;
      for (const [id, p] of pending) { pending.delete(id); p.retry(); }
    };
  } catch {
    workerBroken = true;
    worker = null;
  }
  return worker;
}

/* Run one request in the worker, or on the page when there is none. */
function run(op, args, onProgress, transfer = []) {
  return new Promise((resolve, reject) => {
    const local = async () => {
      try {
        const session = await import("../engine/import-session.js");
        resolve(await session.handle(op, args, (done, total, unit) => onProgress && onProgress({ done, total, unit })));
      } catch (err) { reject(err); }
    };
    const w = getWorker();
    if (!w) { local(); return; }
    const id = ++reqSeq;
    pending.set(id, { resolve, reject, onProgress, retry: local });
    try { w.postMessage({ id, op, args }, transfer); }
    catch { pending.delete(id); local(); }
  });
}

/* ── status line ────────────────────────────────────────────────── */

const UNIT = { page: "page", chapter: "chapter" };
function setStatus(msg, { kind = "", progress = null, link = false } = {}) {
  statusText.textContent = msg || "";
  /* A way to the list, beside the line, for a backup that was read: the
     list is not on this page. */
  if (statusLink) statusLink.hidden = !(link && msg);
  statusEl.dataset.kind = kind;
  if (progress == null) { progressEl.hidden = true; progressEl.removeAttribute("value"); }
  else {
    progressEl.hidden = false;
    if (progress < 0) progressEl.removeAttribute("value");     // still working, length unknown
    else progressEl.value = Math.round(progress * 100);
  }
}
function progressMessage(p, what) {
  if (p.unit === "paragraphs") return { msg: `Putting the paragraphs of the ${what} back together…`, progress: -1 };
  if (p.unit === "preview") return { msg: `Finding chapters and preparing the preview…`, progress: -1 };
  if (UNIT[p.unit] && p.total) return { msg: `Reading ${UNIT[p.unit]} ${nf.format(p.done)} of ${nf.format(p.total)}…`, progress: p.done / p.total };
  return { msg: `Reading the ${what}…`, progress: -1 };
}

function setNotice(msg) {
  if (!notice) return;
  notice.textContent = msg || "";
  notice.hidden = !msg;
}

function clearPending() {
  pendingFull = false;
  pendingPreview = null;
  fileRef = null;
  setNotice("");
}

/* Put one variant of the text on screen, long or short, and record
   what we wrote so the edit detector does not mistake it for typing.
   `head` is the start of the variant (all of it when it is short) and
   `length` its whole length. */
function showText(head, length = head.length) {
  if (length > PREVIEW_CHARS) {
    pendingFull = true;
    pendingPreview = head.slice(0, PREVIEW_CHARS);
    textEl.value = pendingPreview;
    setNotice(
      `The box shows the first ${nf.format(PREVIEW_CHARS)} characters of ${nf.format(length)}. ` +
      `The whole text is saved; the box just does not need to hold it all. Edit the box and only what it holds is saved.`
    );
  } else {
    pendingFull = false;
    pendingPreview = null;
    textEl.value = head;
    setNotice("");
  }
  shownValue = textEl.value;
}

function hideOcrPanel() {
  if (!ocrPanel) return;
  ocrPanel.hidden = true;
  // Which import the panel described goes with it, so nothing can read
  // a stale source off a panel that is not on screen.
  delete ocrPanel.dataset.source;
}

/* A fresh file, or a save that finished: forget both variants and go
   back to cleaning by default.

   Cancelling the pending paste scan is load-bearing, not tidiness.
   ingestFile() calls this and then writes the parsed file into the
   textarea; a scan scheduled by the user's last keystroke that fired
   after that would have re-read the box, found the FILE's text in it,
   and replaced the file's report with a paste report -- two code paths
   describing the same panel, with only one of them holding `variants`.
   One timer, cancelled wherever the panel is torn down. */
function resetOcr() {
  clearTimeout(pasteTimer);
  pasteTimer = null;
  variants = null;
  cleanChoice = true;
  if (ocrClean) ocrClean.checked = true;
  hideOcrPanel();
  pendingChapters = null;
  setChapterNotice(null);
}

/* What the import found, in the user's words, before anything is
   saved. Both outcomes are worth saying: "12 chapters" tells them the
   chapter view is worth using, and finding none tells them why the
   chapter view will read as one text instead of leaving them to guess. */
function setChapterNotice(n) {
  if (!chapterNotice) return;
  if (!n) {
    chapterNotice.textContent = "";
    chapterNotice.hidden = true;
    delete chapterNotice.dataset.chapters;
    return;
  }
  chapterNotice.textContent = n > 1
    ? `Found ${nf.format(n)} chapters. Merge or rename them under Chapters.`
    : "No chapters found, so it is read as one text.";
  chapterNotice.dataset.chapters = String(n);
  chapterNotice.hidden = false;
}

/* What the cleanup did (a file: the box already holds the cleaned
   text) or what it is about to do (a paste: the box still holds the
   user's own text and is not touched), in the user's words, with an
   off-switch.

   Nothing is shown when nothing was changed -- a panel saying "0
   changes" is just noise on a clean .txt file, and the same reasoning
   applies letter for letter to a pasted chapter with no scanner marks
   in it. Both paths go through here so they cannot drift apart. */
const PANEL_COPY = {
  file: {
    lead: (n) =>
      `${nf.format(n)} ${n === 1 ? "mark" : "marks"} in this file looked like ` +
      `scanning noise rather than the book, and ${n === 1 ? "was" : "were"} cleaned up:`,
    hint: "Untick to keep the file exactly as it came, here and every time you type it.",
  },
  paste: {
    lead: (n) =>
      `${nf.format(n)} ${n === 1 ? "mark" : "marks"} in this text ${n === 1 ? "looks" : "look"} like ` +
      `scanning noise rather than writing, and will be cleaned up when you save:`,
    hint: "Untick to save the text exactly as you pasted it, here and every time you type it.",
  },
};

/* The lead when lines of page clutter are among the changes: they are
   places in the text, not marks. */
const PANEL_PLACES = {
  file: (n) => `${nf.format(n)} ${n === 1 ? "place" : "places"} in this file looked like scanning leftovers rather than the book, and ${n === 1 ? "was" : "were"} cleaned up:`,
  paste: (n) => `${nf.format(n)} ${n === 1 ? "place" : "places"} in this text ${n === 1 ? "looks" : "look"} like scanning leftovers rather than writing, and will be cleaned up when you save:`,
};

function renderOcrPanel(report, source) {
  if (!ocrPanel || !ocrSummary || !ocrChanges) return;
  if (!report.total) { hideOcrPanel(); return; }
  const copy = PANEL_COPY[source] || PANEL_COPY.file;
  const clutter = report.changes.some((c) => c.clutter);
  ocrSummary.textContent = clutter ? (PANEL_PLACES[source] || PANEL_PLACES.file)(report.total) : copy.lead(report.total);
  ocrChanges.innerHTML = report.changes
    .map((c) => `<li>${htmlEscape(c.label)} <span class="ocr-panel__n">· ${nf.format(c.count)}</span></li>`)
    .join("");
  // "keep the file as it came" is the wrong sentence about a paste.
  if (ocrHint) ocrHint.textContent = copy.hint;
  // Which import the panel is describing. Read by scripts/check-ocr-cleanup.mjs.
  ocrPanel.dataset.source = source === "paste" ? "paste" : "file";
  ocrPanel.hidden = false;
}

function schedulePasteScan() {
  if (EDIT) return;
  clearTimeout(pasteTimer);
  pasteTimer = setTimeout(runPasteScan, PASTE_SCAN_MS);
}

/* What the cleanup would do to whatever is in the box right now.

   This path never writes to the textarea, and that is deliberate. The
   box holds text the user is editing: swapping it for a cleaned copy
   would move their cursor to the end mid-sentence, and for a paste
   longer than PREVIEW_CHARS showText() would stash it as
   pendingFull/pendingPreview -- so the very next keystroke would drop
   the stash and save a 50,000-character fragment of what they pasted.
   The upload path can swap safely because the text there came from a
   file and nobody is typing into it.

   So the panel says what will happen at save time, and the save
   honours cleanChoice. What is in the box IS the original. */
function runPasteScan() {
  // Also called straight from the save button, so cancel the pending
  // timer rather than only forgetting the handle -- a stray timer that
  // fires after a save would scan a box that has already been emptied.
  clearTimeout(pasteTimer);
  pasteTimer = null;
  const text = textEl.value;
  // A long paste is scanned in the worker, with the preview (see
  // applyCompose); scanning it here is what froze the page.
  if (text.length > PASTE_SCAN_MAX) return;
  /* Scanned with its paragraphs put back, as it will be saved: a list
     bullet from Word is formatting, not a scanner's stray mark. */
  const report = text.trim() && shownKind !== "code"
    ? scanReport(text, { kind: shownKind }).ocr
    : { text: "", total: 0, changes: [] };
  applyPasteReport(report);
}

function applyPasteReport(report) {
  if (variants) return;   // the panel is the file's
  if (!report.total) {
    /* Nothing to clean means there is nothing to decide, so there is
       nothing to remember: put the off-switch back to its default.
       Carrying a stale "no" here would write clean:false onto a record
       with no scanner noise in it, and that flag is permanent -- it
       turns the display-side repair off for that text for good.

       While a panel IS on screen the tick is the user's answer and is
       never touched: they can type on with cleanup switched off. */
    cleanChoice = true;
    if (ocrClean) ocrClean.checked = true;
    hideOcrPanel();
    return;
  }
  renderOcrPanel(report, "paste");
}

/* ── the kind (release 10) ──────────────────────────────────────── */

/* Prose, verse, code or a list (engine/text-kind.js). "auto" until the
   person chooses: the preview then says the kind guessed from the words
   as they are in the box, and follows them as they change. A choice
   stays until the form is cleared. An edit opens in the text's own kind. */
let kindChoice = "auto";
let shownKind = "prose";
const KIND_NOTE = {
  prose: "Typed as paragraphs.",
  verse: "Every line is kept, and stanzas stay apart. A line's indentation is shown, and not typed.",
  code: "Every line is kept, with its indentation, which is shown and not typed. A tab counts as 4 spaces.",
  list: "Each line is its own part. Markers such as - and 1. are kept, and typed.",
};
/* The hint under the box of an edit: what a line and a blank line mean in this kind. */
const EDIT_CHAPTER_HINT_KIND = {
  prose: "This is one chapter of the text. The first line starting with ## is its title, and another ## line splits it into two chapters. A blank line starts a paragraph.",
  verse: "This is one chapter of the text. The first line starting with ## is its title, and another ## line splits it into two chapters. Every line is kept, and a blank line starts a stanza.",
};
const EDIT_HINT_KIND = {
  prose: "A line starting with ## is a chapter's title. A blank line starts a paragraph.",
  verse: "A line starting with ## is a chapter's title. Every line is kept, and a blank line starts a stanza.",
  code: "Every line is kept, with its indentation. A blank line is a break.",
  list: "Each line is an item.",
};
const kindPop = textsPopup({ name: "Kind", className: "texts-pop--kind" });
kindHost.append(kindPop.el);

function paintKind(kind, guessed) {
  const changed = kind !== shownKind;
  shownKind = kind;
  kindPop.paint({
    buttonText: `Kind: ${KIND_LABEL[kind]}`,
    buttonLabel: `Kind: ${KIND_LABEL[kind]}${guessed ? ", chosen for you" : ""}`,
    groups: [{ id: "kind", label: "", choices: KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] })), value: kind, onChoose: chooseKind, actions: [] }],
  });
  /* Plain paragraphs, asked for, need no line: the kind's name says it. */
  kindNote.hidden = kind === "prose" && !guessed;
  kindNote.textContent = KIND_NOTE[kind] + (guessed ? " Chosen for you from the text." : "");
  if (EDIT) $("#uploader-hint").textContent = editChapter ? EDIT_CHAPTER_HINT_KIND[kind] || EDIT_CHAPTER_HINT_KIND.prose : EDIT_HINT_KIND[kind];
  /* Code is not a scanned book, so no scanner marks are looked for in it. */
  if (changed && !EDIT && !variants) runPasteScan();
}
function chooseKind(value) {
  kindChoice = value;
  paintKind(value, false);
  fileBoxFor(value);
  schedulePreview(0);
}
/* A file as verse, code or a list is made from its own lines, so while the
   box still shows what the file put there it shows those; as prose it shows
   the paragraphs put back. */
let shownVariant = "cleaned";
function fileBoxFor(kind) {
  if (EDIT || !variants || !fileRef || textEl.value !== shownValue) return;
  const want = kind !== "prose" ? "plain" : cleanChoice ? "cleaned" : "original";
  if (want === shownVariant) return;
  shownVariant = want;
  if (want === "plain") showText(variants.plain, variants.plainLength);
  else if (want === "cleaned") showText(variants.cleaned, variants.cleanedLength);
  else showText(variants.original, variants.length);
}

/* ── the preview ────────────────────────────────────────────────── */

/* The latest preview: its inputs and its result. The save button uses
   the result when its inputs are still the box's, so what was shown is
   what is saved. */
let latest = null;          // { input, result }
let composeTimer = null;
let composeSeq = 0;
let previewBy = "chapter";
let previewIx = 0;
let changesSeenFor = null;  // the input the change list was last opened for

function planOut() {
  return { none: plan.none, merged: [...plan.merged], titles: { ...plan.titles }, skipFront: plan.skipFront };
}

/* The preview's request for what the box holds now: the file the
   worker holds, while the box still shows what the file put there, or
   else the box's own text. */
function currentInput() {
  if (EDIT) return { edit: true, clean: editClean, perText: perText(), raw: textEl.value, kind: kindChoice, chapterTitle: editChapter ? editOpened.title : null };
  const base = { clean: cleanChoice, plan: planOut(), perText: perText(), paste: true, kind: kindChoice, markup: isMarkup(fileFormat) };
  if (fileRef && textEl.value === shownValue) return { ...base, ref: fileRef.ref, variant: cleanChoice ? "cleaned" : "text" };
  return { ...base, raw: textEl.value };
}
const hasText = (input) => !!(input.ref || (input.raw && input.raw.trim()));
const inputLength = (input) => (input.ref ? (input.variant === "text" ? fileRef.length : fileRef.cleanedLength) : input.raw.length);

const sameInput = (a, b) => !!a && !!b && a.raw === b.raw && a.ref === b.ref && a.variant === b.variant && a.clean === b.clean && a.kind === b.kind && a.markup === b.markup
  && JSON.stringify(a.plan) === JSON.stringify(b.plan) && a.perText === b.perText;

function schedulePreview(ms = 250) {
  clearTimeout(composeTimer);
  composeTimer = setTimeout(refreshPreview, ms);
}

/* Draw the preview for what the box holds now. Answers that arrive out
   of order are dropped: only the newest request is drawn. */
async function refreshPreview() {
  clearTimeout(composeTimer);
  composeTimer = null;
  const input = currentInput();
  if (!hasText(input)) { hidePreview(); return null; }
  if (latest && sameInput(latest.input, input)) return latest.result;
  const seq = ++composeSeq;
  const long = inputLength(input) > PASTE_SCAN_MAX;
  if (long) setStatus("Preparing the preview…", { progress: -1 });
  try {
    const result = await run("compose", input);
    if (seq !== composeSeq) return result;
    latest = { input, result };
    applyCompose(result, input);
    if (long) setStatus(editNote);
    return result;
  } catch (err) {
    if (seq === composeSeq) setStatus(err.message || "The preview could not be drawn. Edit the text or try again.", { kind: "bad" });
    return null;
  }
}

function hidePreview() {
  latest = null;
  previewEl.hidden = true;
  clearBtn.hidden = !textEl.value;
  setChapterNotice(null);
}

function applyCompose(result, input) {
  const { record, stats } = result;
  previewEl.hidden = false;
  paintKind(result.kind || "prose", !!result.guessed && kindChoice === "auto");
  if (!EDIT) fileBoxFor(result.kind || "prose");
  if (EDIT) {
    /* An edit has no chapter finder to adjust: the headings are in the box. */
    adjustEl.hidden = true;
    setChapterNotice(null);
    statsEl.textContent = [plural(stats.words, "word"), plural(stats.chapters, "chapter"), plural(stats.paragraphs, "part")].join(" · ");
    renderPick(record);
    renderPreviewText(record);
    renderChanges(result, input);
    return;
  }
  clearBtn.hidden = false;
  // The list the person can adjust. A different list clears the plan.
  const sig = result.chapters.map((c) => c.title).join("\u0001");
  if (sig !== planListSig) {
    const hadPlan = plan.merged.size || Object.keys(plan.titles).length;
    planListSig = sig;
    plan.merged = new Set();
    plan.titles = {};
    if (hadPlan && latest) { latest = null; schedulePreview(0); }
    renderChapterAdjust(result);
  } else {
    syncChapterAdjust(result);
  }
  setChapterNotice(record.chapCount);
  statsEl.textContent = [
    plural(stats.words, "word"),
    plural(stats.chapters, "chapter"),
    plural(stats.paragraphs, "part"),
  ].join(" · ");
  renderPick(record);
  renderPreviewText(record);
  renderChanges(result, input);
  // A long paste's scanner report comes from here (see runPasteScan).
  if (!variants && !input.ref && input.raw.length > PASTE_SCAN_MAX) applyPasteReport(result.ocr);
  // A title for a paste, from its first line, unless one was typed.
  if (!fileFormat && !titleTouched && !titleEl.value.trim()) {
    titleEl.value = titleFromText(record.head);
    titleEl.dataset.auto = "true";
  }
}

function renderPick(record) {
  const n = previewBy === "chapter" ? record.chapCount : record.partCount;
  if (previewIx >= n) previewIx = 0;
  const want = previewBy + ":" + n + ":" + (previewBy === "chapter" ? record.chapters.map((c) => c.title).join("\u0001") : "");
  if (pickEl.dataset.for !== want) {
    pickEl.dataset.for = want;
    const opts = [];
    if (previewBy === "chapter") {
      record.chapters.forEach((c, i) => opts.push(`<option value="${i}">${htmlEscape(`${i + 1}. ${c.title}`)}</option>`));
    } else {
      for (let i = 0; i < n; i++) opts.push(`<option value="${i}">Part ${nf.format(i + 1)} of ${nf.format(n)}</option>`);
    }
    pickEl.innerHTML = opts.join("");
  }
  pickEl.value = String(previewIx);
  pickEl.disabled = n < 2;
}

/* The paragraphs exactly as the practice page will ask for them: by
   chapter, the reader's first page of the chosen chapter; by part, the
   paragraph the reader types as a part.
   The first of each comes with the preview; any other is asked of the
   worker, which holds the text. */
let partSeq = 0;
async function renderPreviewText(record) {
  const kind = previewBy, index = previewIx;
  let got = index === 0 ? record.first[kind] : null;
  if (!got && index > 0) {
    const mine = ++partSeq;
    try { got = await run("part", { token: record.token, kind, index }); } catch { got = null; }
    if (mine !== partSeq || previewBy !== kind || previewIx !== index) return;
  }
  let paras = [];
  let more = "";
  if (got && kind === "chapter") {
    paras = got.texts;
    more = got.pages > 1 ? `Page 1 of ${nf.format(got.pages)} of this chapter.` : "The whole chapter.";
  } else if (got) {
    paras = [got.text];
    more = "One paragraph, typed as one run.";
  }
  previewText.innerHTML = paras.map((p) => `<p dir="auto">${htmlEscape(p)}</p>`).join("");
  previewText.dataset.kind = shownKind;
  previewText.dataset.view = kind;
  previewText.dataset.index = String(index);
  previewMore.textContent = more;
}

function renderChapterAdjust(result) {
  const chs = result.chapters;
  chapterListEl.innerHTML = chs.map((c, i) => `
    <li class="preview__chapter">
      <input type="checkbox" id="ch-start-${i}" data-ch="${i}" ${i === 0 ? "checked disabled" : "checked"} aria-label="${i === 0 ? "The first chapter" : `Chapter ${i + 1} starts here`}">
      <label class="visually-hidden" for="ch-title-${i}">Title of chapter ${i + 1}</label>
      <input type="text" class="preview__chapter-title" id="ch-title-${i}" data-ch="${i}" maxlength="120" value="${htmlEscape(c.title)}">
      <span class="preview__chapter-meta">${plural(c.chars, "character")}</span>
    </li>`).join("");
  syncChapterAdjust(result);
}

function syncChapterAdjust(result) {
  const chs = result.chapters;
  adjustEl.hidden = !chs.length && !result.front;
  const kept = chs.length - plan.merged.size;
  adjustSummary.textContent = chs.length
    ? (plan.none ? `Chapters: none, read as one text` : `Chapters: ${plural(kept, "chapter")}${chs.length !== kept ? ` (${plural(chs.length, "heading")} found)` : ""}. Adjust`)
    : "Chapters: none found";
  noneEl.checked = plan.none;
  chapterListEl.hidden = plan.none || !chs.length;
  if (result.front) {
    frontOption.hidden = false;
    frontLabel.textContent = `Leave out what comes before the first chapter (${plural(result.front.length, "character")}: “${result.front.sample}”)`;
    frontEl.checked = plan.skipFront;
  } else {
    frontOption.hidden = true;
    frontEl.checked = false;
  }
}

/* Every change made to the text before it is typed, with why. Opened
   by itself when something was taken out (emoji, unreadable
   characters) or the text was cut short; otherwise a closed line that
   says how many kinds of change there are. */
const OPEN_FOR = new Set(["emoji", "undecodable", "unknown", "truncated", "controls"]);
function renderChanges(result, input) {
  const rows = [...(fileNotes || []), ...result.notes];
  changesEl.hidden = !rows.length;
  if (!rows.length) return;
  changesSummary.textContent = `Changed before you type: ${plural(rows.length, "kind of change", "kinds of change")}`;
  changeList.innerHTML = rows.map((n) => `<li${n.warn ? ' class="is-warn"' : ""}>${htmlEscape(n.label)}${n.count ? ` <span class="preview__n">· ${nf.format(n.count)}</span>` : ""}${n.example ? ` <span class="preview__eg">(${htmlEscape(n.example)})</span>` : ""}</li>`).join("");
  const key = inputLength(input) + ":" + (fileFormat || "paste");
  if (changesSeenFor !== key) {
    changesSeenFor = key;
    changesEl.open = rows.some((n) => OPEN_FOR.has(n.id) || n.warn);
  }
}
let fileNotes = null;

/* The record the preview is drawn from: the text sent as a file, or the last compose. */
const shownRecord = () => (sent ? sent.record : latest ? latest.result.record : null);
pickEl.addEventListener("change", () => {
  previewIx = Number(pickEl.value) || 0;
  const rec = shownRecord();
  if (rec) renderPreviewText(rec);
});
for (const r of document.querySelectorAll('input[name="preview-by"]')) {
  r.addEventListener("change", () => {
    if (!r.checked) return;
    previewBy = r.value;
    previewIx = 0;
    const rec = shownRecord();
    if (rec) { renderPick(rec); renderPreviewText(rec); }
  });
}
noneEl.addEventListener("change", () => { plan.none = noneEl.checked; schedulePreview(0); });
frontEl.addEventListener("change", () => { plan.skipFront = frontEl.checked; schedulePreview(0); });
chapterListEl.addEventListener("change", (e) => {
  const t = e.target;
  const i = Number(t.dataset.ch);
  if (t.type === "checkbox") {
    if (t.checked) plan.merged.delete(i); else plan.merged.add(i);
    const title = document.getElementById("ch-title-" + i);
    if (title) title.disabled = !t.checked;
  } else if (t.type === "text") {
    const v = t.value.replace(/\s+/g, " ").trim();
    if (v) plan.titles[i] = v; else { delete plan.titles[i]; t.value = latest ? latest.result.chapters[i].title : t.value; }
  }
  schedulePreview(0);
});
chapterListEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.type === "text") { e.preventDefault(); e.target.blur(); e.target.focus(); }
});

/* ── ways in ────────────────────────────────────────────────────── */

browse.addEventListener("click", () => { if (!EDIT) file.click(); });
/* The whole box takes a dropped file. A drag over the page shows where
   it can go; a file dropped elsewhere on the page is not opened by the
   browser in place of the page. */
let dragDepth = 0;
const hasFiles = (e) => !!(e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files"));
upload.addEventListener("dragenter", (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth++; upload.dataset.drag = "true"; });
upload.addEventListener("dragover", (e) => { if (!hasFiles(e) && !(e.dataTransfer && e.dataTransfer.files.length)) return; e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = "copy"; upload.dataset.drag = "true"; });
upload.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) upload.dataset.drag = "false"; });
upload.addEventListener("drop", async (e) => {
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  dragDepth = 0;
  upload.dataset.drag = "false";
  if (!f) return;   // dropped text goes into the box as usual
  e.preventDefault();
  if (EDIT) { setStatus("A file cannot be added while you edit a text. Use Add a text for that.", { kind: "warn" }); return; }
  if (e.dataTransfer.files.length > 1) setStatus("Only the first file was read. Add the others one at a time.", { kind: "warn" });
  await ingestFile(f);
});
window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
window.addEventListener("drop", (e) => { if (hasFiles(e) && !upload.contains(e.target)) e.preventDefault(); });
file.addEventListener("change", async (e) => {
  const f = e.target.files[0];
  e.target.value = "";   // so choosing the same file again reads it again
  if (f) await ingestFile(f);
});

/* A paste from Word, Google Docs or a web page carries an HTML copy as
   well as plain text, and the HTML knows where each paragraph ends. The
   plain text from Word and Docs has one line break between paragraphs,
   which is also what a wrapped line looks like. When the box is empty
   (a fresh paste, not an edit) and the HTML has paragraphs, the text is
   taken from it, a blank line between paragraphs. */
textEl.addEventListener("paste", (e) => {
  const cd = e.clipboardData;
  if (!cd || textEl.value.trim()) return;
  const html = cd.getData("text/html");
  const plain = cd.getData("text/plain");
  if (!html || !plain || /\n[ \t]*\n/.test(plain)) return;
  if ((html.match(/<(p|div|li|h[1-6]|tr|br)\b/gi) || []).length < 2) return;
  let text = "";
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const el of doc.querySelectorAll("style,script,meta,title")) el.remove();
    const blocks = [];
    const walk = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) { cur += n.nodeValue; continue; }
        if (n.nodeType !== 1) continue;
        const tag = n.tagName.toLowerCase();
        if (tag === "br") { cur += "\u0001"; continue; }
        const block = /^(p|div|li|h[1-6]|blockquote|pre|tr|section|article|ul|ol|table|dd|dt)$/.test(tag);
        if (block) flush();
        if (tag === "td" || tag === "th") cur += " ";
        walk(n);
        if (block) flush();
      }
    };
    let cur = "";
    // Source line breaks in HTML are spaces; a <br> is a line break.
    const flush = () => { const t = cur.replace(/[ \t\r\n\u00a0]+/g, " ").replace(/ ?\u0001 ?/g, "\n").trim(); if (t) blocks.push(t); cur = ""; };
    walk(doc.body);
    flush();
    text = blocks.join("\n\n");
  } catch { return; }
  if (!text.trim() || text.replace(/\s+/g, "").length < plain.replace(/\s+/g, "").length * 0.9) return;
  e.preventDefault();
  textEl.setRangeText(text, textEl.selectionStart, textEl.selectionEnd, "end");
  textEl.dispatchEvent(new Event("input", { bubbles: true }));
});

// Editing the preview by hand means the user meant the edit, so drop
// the stashed full text and save exactly what is in the box.
//
// Setting textarea.value from script does not fire "input", but the
// checkbox below rewrites the box and the comparison must survive it
// anyway: shownValue is updated by every programmatic write, so a
// swapped-in variant is never mistaken for typing. Getting that wrong
// drops pendingFull and saves a whole book as its 50,000-character
// preview.
textEl.addEventListener("input", () => {
  doneEl.hidden = true;
  if (textEl.value === shownValue) return;
  /* Typing in the box leaves the text that was sent: the box is the text now. */
  if (sent) { clearSent(); latest = null; }
  // The box no longer shows what the file put there: from here on the
  // preview and the save use what the box holds.
  if (fileRef) clearPending();
  // The file's report described the file, not this edit, and its two
  // full readings are about text that is no longer in the box. Drop
  // both, and take the panel down with them so the upload's counts
  // cannot be read as describing what was just typed. The tick itself
  // survives: it is the user's answer about their own text, and the
  // save below still honours it.
  //
  // A PASTE panel is left up on purpose. It is refreshed by the scan
  // below within PASTE_SCAN_MS, and hiding it on every keystroke would
  // make it strobe while someone types.
  if (variants) { variants = null; hideOcrPanel(); }
  // The parsed chapters described the parsed text; this is no longer it.
  if (pendingChapters) { pendingChapters = null; }
  if (!textEl.value.trim()) { fileFormat = null; fileNotes = null; if (titleEl.dataset.auto === "true") { titleEl.value = ""; delete titleEl.dataset.auto; } }
  schedulePasteScan();
  schedulePreview(textEl.value.length > PASTE_SCAN_MAX ? 500 : 250);
});
titleEl.addEventListener("input", () => { titleTouched = !!titleEl.value.trim(); delete titleEl.dataset.auto; });

if (ocrClean) {
  ocrClean.addEventListener("change", () => {
    cleanChoice = ocrClean.checked;
    /* Only an uploaded file has a second reading to swap in, and
       `variants` is set on that path alone. showText() moves
       pendingFull/pendingPreview with the swap, which is what keeps a
       600-page upload saving in full after the box is toggled.

       A pasted text deliberately has no variants: the box already
       holds the original, and rewriting it here would move the cursor
       and, past PREVIEW_CHARS, stash a preview in place of the whole
       paste. Toggling a paste changes cleanChoice and nothing else. */
    if (variants) {
      if (shownKind !== "prose") shownVariant = "plain";
      else if (cleanChoice) { shownVariant = "cleaned"; showText(variants.cleaned, variants.cleanedLength); }
      else { shownVariant = "original"; showText(variants.original, variants.length); }
    }
    schedulePreview(0);
  });
}

clearBtn.addEventListener("click", () => resetForm({ focus: true }));
$("#import-done-again").addEventListener("click", () => { doneEl.hidden = true; textEl.focus(); });

function resetForm({ focus = false } = {}) {
  titleEl.value = "";
  delete titleEl.dataset.auto;
  titleTouched = false;
  textEl.value = "";
  shownValue = null;
  fileFormat = null;
  fileNotes = null;
  plan = { none: false, merged: new Set(), titles: {}, skipFront: false };
  planListSig = "";
  kindChoice = "auto";
  clearSent();
  clearPending();
  resetOcr();
  endScan();
  hidePreview();
  setStatus("");
  if (focus) textEl.focus();
}

/* A backup of every text, made with Export all (engine/texts-backup.js),
   read back whole: each text is added with its place, a text already
   here is left as it is, and nothing is deleted to make room. A JSON
   file that is something else is named for what it is. */
const isJsonFile = (f) => /\.json$/i.test(f.name || "") || /^application\/json\b/i.test(f.type || "");
function backupSaid(r) {
  const names = (a) => a.join(", ");
  const said = [];
  const n = r.added.length, h = r.here.length;
  if (n) said.push(`Added ${plural(n, "text")} from the backup.`);
  if (h) said.push(n ? `${plural(h, "text")} ${h === 1 ? "was" : "were"} already here.` : (h === 1 ? "The text in this backup is already here." : `All ${nf.format(h)} texts in this backup are already here.`));
  if (r.room.length) said.push(`${r.room.length === 1 ? "One text" : `${nf.format(r.room.length)} texts`} did not fit under this browser's limit for your texts: ${names(r.room)}. Delete a text you no longer need, then add the backup again.${removedRoomNote()}`);
  if (r.failed.length) said.push(`This browser would not store ${r.failed.length === 1 ? "one text" : `${nf.format(r.failed.length)} texts`}: ${names(r.failed)}. Free some space on the device, then add the backup again.`);
  if (r.folders && r.folders.length) said.push(`Made ${plural(r.folders.length, "folder")}: ${names(r.folders)}.`);
  if (!said.length) said.push("This backup holds no texts.");
  return said.join(" ");
}
async function ingestBackup(f) {
  // Said at once, before the first look at the file, so the line never shows the last file's news.
  upload.dataset.busy = "true";
  setStatus("Reading the file…", { progress: -1 });
  let kind = "";
  try { kind = backupKind(await f.slice(0, 4096).text()); } catch {}
  if (kind !== "texts") {
    upload.dataset.busy = "false";
    const msg = kind === "profiles"
      ? "This is a backup of your profiles, not of your texts. Import it in Settings, under Profile and data."
      : "This JSON file is not a backup of your texts. Choose a file saved with Export all, or add a text file.";
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
    return;
  }
  setStatus("Adding the texts from the backup…", { progress: -1 });
  try {
    const r = await restoreBackup(f, (rep) => setStatus(`Adding the texts from the backup: ${nf.format(rep.added.length)} so far…`, { progress: -1 }));
    const msg = backupSaid(r);
    const bad = r.room.length || r.failed.length;
    setStatus(msg, { kind: bad ? "bad" : "ok", link: true });
    toast(msg, bad ? "bad" : undefined);
    if (r.added.length) keepStorage();
  } catch (err) {
    const msg = err && err.message === "not-lines"
      ? "This backup was changed by another app and is too large to read that way. Use Export all again in the browser that has the texts, and add that file."
      : "This backup could not be read to the end; it may be damaged. The texts read before that were added. Use Export all again in the browser that has the texts.";
    setStatus(msg, { kind: "bad", link: true });
    toast(msg, "bad");
  } finally {
    upload.dataset.busy = "false";
  }
}

/* ── a text sent as a file (release 12; engine/sent-text.js) ─────────
   The file is read and checked in the import worker, which holds the text
   as it holds a paste. Nothing is stored until Save to your texts or Type
   once is pressed: the page draws the first lines and two buttons. */
let sent = null;   // { title, kind, onceOk, record }
const sentRow = saveBtn.closest(".custom-form__row");
const SENT_LINE = "This is a text someone sent as a file. Nothing is saved until you choose.";
const SENT_TOO_LONG = "This text is too long to type without saving it. Save it to your texts to type it.";
function clearSent() {
  if (!sent) return;
  sent = null;
  kindHost.hidden = false;
  saveBtn.textContent = "Save text";
  onceBtn.hidden = true;
  if (sentRow) delete sentRow.dataset.sent;
  setNotice("");
}
function showSent() {
  const rec = sent.record;
  previewEl.hidden = false;
  shownKind = sent.kind;
  /* The kind is the sender's: the pop-up that changes it is not offered. */
  kindHost.hidden = true;
  kindNote.hidden = false;
  kindNote.textContent = `${KIND_LABEL[sent.kind]}. ${KIND_NOTE[sent.kind]}`;
  adjustEl.hidden = true;
  changesEl.hidden = true;
  setChapterNotice(null);
  statsEl.textContent = [plural(rec.words, "word"), plural(rec.chapCount, "chapter"), plural(rec.partCount, "part")].join(" · ");
  previewBy = "chapter";
  const by = document.querySelector('input[name="preview-by"][value="chapter"]');
  if (by) by.checked = true;
  previewIx = 0;
  pickEl.dataset.for = "";
  renderPick(rec);
  renderPreviewText(rec);
  clearBtn.hidden = false;
  saveBtn.textContent = "Save to your texts";
  onceBtn.hidden = !sent.onceOk;
  if (sentRow) sentRow.dataset.sent = "true";
  setNotice(sent.onceOk ? SENT_LINE : `${SENT_LINE} ${SENT_TOO_LONG}`);
}
async function ingestSent(f) {
  upload.dataset.busy = "true";
  setStatus("Reading the file…", { progress: -1 });
  try {
    const out = await run("sent", { file: f, perText: perText() });
    resetForm();
    sent = out;
    titleEl.value = out.title;
    titleEl.dataset.auto = "true";
    showSent();
    setStatus(`Read “${out.title}”: ${plural(out.record.words, "word")}. Check the preview, then choose.`, { kind: "ok" });
    setNotice(sent.onceOk ? SENT_LINE : `${SENT_LINE} ${SENT_TOO_LONG}`);
  } catch (err) {
    const msg = (err && err.message) || "This file could not be read. Ask the sender to save it again.";
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
  } finally {
    upload.dataset.busy = "false";
  }
}
onceBtn.addEventListener("click", async () => {
  if (!sent) return;
  onceBtn.disabled = true;
  const say = (m) => { setStatus(m, { kind: "bad" }); toast(m, "bad"); };
  try {
    const { blocks } = await run("once", { token: sent.record.token });
    if (!blocks) { say(SENT_TOO_LONG); return; }
    if (!holdOnce({ title: titleEl.value.trim() || sent.title, kind: sent.kind, blocks })) {
      say("This browser would not hold the text for one run. Save it to your texts to type it.");
      return;
    }
    location.href = ONCE_ADDRESS;
  } catch (err) {
    say((err && err.message) || "The text could not be opened for one run. Save it to your texts to type it.");
  } finally {
    onceBtn.disabled = false;
  }
});

/* A file that has been read to its pages or bytes, taken the rest of the way
   into the preview: the worker extracts, cleans and composes, and the page
   draws what came back. `said` is the line for the status, from the words
   and the file's name; a scanned PDF's own differs (release 513). */
async function finishFile(f, args, onProgress, transfer, said) {
  const { extract: x, compose: c } = await run("file", args, onProgress, transfer);
  fileFormat = x.format;
  fileNotes = x.notes;
  // The file's own chapters stay in the worker with its text.
  pendingChapters = x.hasChapters ? true : null;
  plan = { none: false, merged: new Set(), titles: {}, skipFront: false };
  planListSig = "";
  /* parseBytes() already guarantees a non-blank title, so in practice
     the right-hand side does not fire. It stays because this is a
     FILENAME FALLBACK and there must not be a filename fallback in
     this codebase that does its own extension-stripping: that is
     exactly what was here before, a fourth copy of the rule sitting
     outside engine/import-parsers.js where round one's sweep of that
     one file could not see it. An EPUB with a whitespace-only
     <dc:title> stored "My-Book-epub" because of this line. */
  if (!titleTouched) {
    titleEl.value = (x.title || "").trim() || cleanFilenameTitle(f.name);
    titleEl.dataset.auto = "true";
  }
  /* Scanned books arrive full of characters the book never had. Show
     what the cleanup would do before it is saved, and let the user
     turn it off -- their file, their call. */
  const cleanedHead = x.cleanedHead == null ? x.textHead : x.cleanedHead;
  variants = { cleaned: cleanedHead, original: x.textHead, plain: x.plainHead, cleanedLength: x.cleanedLength, length: x.length, plainLength: x.plainLength };
  shownVariant = "cleaned";
  kindChoice = "auto";
  cleanChoice = true;
  if (ocrClean) ocrClean.checked = true;
  fileRef = { ref: x.ref, length: x.length, cleanedLength: x.cleanedLength };
  showText(cleanedHead, x.cleanedLength);
  renderOcrPanel(x.ocr, "file");
  const input = currentInput();
  latest = { input, result: c };
  applyCompose(c, input);
  setStatus(said ? said(c.stats.words) : `Read ${FORMAT_NAME[x.format] || "the file"} “${f.name}”: ${plural(c.stats.words, "word")}. Check the preview, then save it.`, { kind: "ok" });
}

/* ── a PDF of pictures of pages (release 513) ───────────────────── */

/* The text reader (engine/scan-read.js) is fetched and run only when the
   person presses Read the pages. Until then nothing of it is loaded: the
   module is imported when a scanned PDF is chosen, to ask the question,
   and it reaches for none of the reader's files. */
const mbFmt = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const mb = (n) => mbFmt.format(n / 1e6);
const SCAN_NOTE = "This text was read from pictures of pages, so it may hold mistakes. After you save it, Edit under More on its page can fix them.";
let scan = null;   // the job being asked about, fetched for or read

function endScan() {
  if (scan) {
    scan.stop.stopped = true;
    if (scan.abort) scan.abort.abort();
    scan = null;
  }
  scanAsk.hidden = true;
  scanBar.hidden = true;
  scanBar.removeAttribute("value");
  scanStopBtn.hidden = true;
  scanRead.hidden = false;
  scanCancel.hidden = false;
  scanNote.hidden = true;
  scanNote.textContent = "";
}

/* Ask first. Returns true when the question is on the page, false when
   this browser cannot read pictures (the caller then says so). */
async function offerScan(f, err) {
  let sr;
  try { sr = await import("../engine/scan-read.js"); } catch { return false; }
  if (!sr.supported()) return false;
  let sizes = {};
  try { sizes = JSON.parse(scanAsk.dataset.sizes || "{}"); } catch {}
  const simd = sr.hasSimd();
  if (!sr.bytesToFetch(sizes, simd)) return false;
  const have = await sr.keptNames(simd);
  const need = sr.bytesToFetch(sizes, simd, have);
  endScan();
  scan = { sr, f, title: err.title || "", pages: err.scanned, sizes, simd, need, stop: { stopped: false }, abort: null, state: "ask" };
  const lead = "This PDF holds pictures of pages, not text. ";
  const how = "It reads English, on your device, and takes a while: about " + plural(sr.secondsAPage(), "second") + " a page.";
  scanText.textContent = need
    ? `${lead}Reading them needs a text reader of about ${mb(need)}\u00a0MB, ${sr.canKeep() ? "fetched once and kept in this browser" : "fetched now"}. ${how}`
    : `${lead}The text reader is already kept in this browser, so nothing is fetched. ${how}`;
  setStatus("");
  scanAsk.hidden = false;
  scanRead.focus();
  return true;
}

scanCancel.addEventListener("click", () => {
  const was = scan && scan.state;
  endScan();
  setStatus(was === "fetch" ? "Cancelled. The text reader was not kept, and nothing was read." : "Cancelled. Nothing was fetched and nothing was read.");
  file.value = "";
});
scanStopBtn.addEventListener("click", () => {
  if (!scan) return;
  scan.stop.stopped = true;
  scanStopBtn.disabled = true;
  scanText.textContent = "Stopping. The pages read so far are kept.";
});
scanRead.addEventListener("click", async () => {
  const job = scan;
  if (!job || job.state !== "ask") return;
  const { sr, f } = job;
  scanRead.hidden = true;
  setStatus("");
  try {
    if (job.need) {
      job.state = "fetch";
      job.abort = new AbortController();
      let got = 0;
      scanBar.hidden = false;
      scanBar.value = 0;
      scanText.textContent = `Fetching the text reader: 0.0 of ${mb(job.need)} MB.`;
      scanCancel.focus();
      try {
        await sr.keepReader(job.simd, job.sizes, { signal: job.abort.signal, onBytes: (n) => {
          got += n;
          scanText.textContent = `Fetching the text reader: ${mb(Math.min(got, job.need))} of ${mb(job.need)} MB.`;
          scanBar.value = Math.min(100, Math.round((got / job.need) * 100));
        } });
      } catch (e) {
        if (scan !== job) return;
        job.state = "ask";
        job.abort = null;
        scanBar.hidden = true;
        scanRead.hidden = false;
        scanText.textContent = "The text reader did not download. Check your connection and try again.";
        setStatus("The text reader did not download. Check your connection and try again.", { kind: "bad" });
        scanRead.focus();
        return;
      }
      if (scan !== job) return;
    }
    await sr.keepPdfReader();
    if (scan !== job) return;
    job.state = "read";
    scanCancel.hidden = true;
    scanStopBtn.hidden = false;
    scanStopBtn.disabled = false;
    scanStopBtn.focus();
    scanBar.hidden = false;
    scanBar.value = 0;
    scanText.textContent = "Starting the text reader…";
    const times = [];
    let last = performance.now();
    const left = (done, total) => {
      if (done < 2) return "";
      const recent = times.slice(-5);
      const sec = (recent.reduce((a, b) => a + b, 0) / recent.length / 1000) * (total - done);
      return sec < 90 ? " Less than 2 minutes left." : ` About ${plural(Math.round(sec / 60), "minute")} left.`;
    };
    /* The first reading of the file handed its bytes to PDF.js, which keeps
       them; this one is read again from the file. */
    const res = await sr.readPictures(new Uint8Array(await f.arrayBuffer()), {
      simd: job.simd,
      stop: job.stop,
      onStart: () => {
        last = performance.now();
        scanText.textContent = `Reading page 1 of ${nf.format(job.pages)}…`;
      },
      onPage: ({ done, total, failed }) => {
        const now = performance.now();
        times.push(now - last);
        last = now;
        scanBar.value = Math.round((done / total) * 100);
        if (done < total && !job.stop.stopped) {
          scanText.textContent = `Reading page ${nf.format(done + 1)} of ${nf.format(total)}.${failed ? ` ${plural(failed, "page")} could not be read.` : ""}${left(done, total)}`;
        }
      },
    });
    if (scan !== job) return;
    const hasWords = res.pages.some((p) => p.length);
    if (!hasWords) {
      endScan();
      const msg = res.stopped
        ? "You stopped it before any page was read. Nothing was added."
        : "No words could be read from these pictures. Check that the pages are upright and sharp, or turn the PDF into text with a text-recognition (OCR) app, then add the .txt here.";
      setStatus(msg, { kind: res.stopped ? "warn" : "bad" });
      file.value = "";
      return;
    }
    const what = FORMAT_NAME.pdf || "PDF";
    const onProgress = (p) => { const m = progressMessage(p, what); setStatus(m.msg, { progress: m.progress }); };
    scanText.textContent = "Putting the pages together…";
    scanBar.removeAttribute("value");
    scanStopBtn.hidden = true;
    clearPending();
    resetOcr();
    const said = (words) => {
      let m = `Read ${plural(res.read, "page")} of “${f.name}”: ${plural(words, "word")}.`;
      if (res.failed) m += ` ${plural(res.failed, "page")} could not be read and ${res.failed === 1 ? "was" : "were"} left out.`;
      if (res.stopped) m += ` You stopped it after ${plural(res.pages.length, "page")} of ${nf.format(res.total)}.`;
      else if (res.gaveUp) m += ` It stopped after ${plural(res.pages.length, "page")} of ${nf.format(res.total)}, because three pages in a row could not be read.`;
      return m + " Check the preview, then save it.";
    };
    await finishFile(f, { name: f.name, pdf: { pages: res.pages, title: job.title }, clean: true, perText: perText(), head: PREVIEW_CHARS }, onProgress, [], said);
    scanAsk.hidden = true;
    scanBar.hidden = true;
    scanNote.textContent = SCAN_NOTE;
    scanNote.hidden = false;
    scan = null;
  } catch (e) {
    if (scan !== job) return;
    endScan();
    const msg = (e && e.message) || "The pictures could not be read. Try again, or turn the PDF into text with a text-recognition (OCR) app, then add the .txt here.";
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
  }
});

async function ingestFile(f) {
  if (isJsonFile(f)) {
    let kind = "";
    try { kind = backupKind(await f.slice(0, 4096).text()); } catch {}
    if (kind === "text") await ingestSent(f); else await ingestBackup(f);
    return;
  }
  /* Too large to hold a text that fits: refused here, by the size the
     browser already knows, before any of it is read into memory. The
     form is left as it was. */
  const tooLarge = fileTooLarge(f.name, f.type, f.size);
  if (tooLarge) {
    setStatus(tooLarge, { kind: "bad" });
    toast(tooLarge, "bad");
    return;
  }
  endScan();
  clearPending();
  resetOcr();
  doneEl.hidden = true;
  upload.dataset.busy = "true";
  textEl.setAttribute("aria-busy", "true");
  let fmt = "";
  try {
    const bytes = new Uint8Array(await f.arrayBuffer());
    fmt = sniffFormat(f.name, bytes);
    const what = FORMAT_NAME[fmt] || "file";
    setStatus(`Reading the ${what}…`, { progress: -1 });
    const onProgress = (p) => { const m = progressMessage(p, what); setStatus(m.msg, { progress: m.progress }); };
    let args;
    let transfer = [];
    if (fmt === "pdf") {
      // pdf.js reads on the page with a worker of its own; the lines it
      // gives back are joined and prepared in ours.
      let pdf;
      try {
        pdf = await readPdfPages(bytes, (done, total, unit) => onProgress({ done, total, unit }));
      } catch (e) {
        /* Pictures and no text: ask whether to read them (release 513). */
        if (e && e.scanned != null && await offerScan(f, e)) return;
        throw e;
      }
      args = { name: f.name, pdf, clean: true, perText: perText(), head: PREVIEW_CHARS };
    } else if (fmt === "empty" || fmt === "image" || fmt === "doc" || fmt === "binary" || /^other:/.test(fmt)) {
      throw new Error(notTextMessage(fmt));
    } else {
      args = { name: f.name, bytes, clean: true, perText: perText(), head: PREVIEW_CHARS };
      transfer = [bytes.buffer];
    }
    await finishFile(f, args, onProgress, transfer);
  } catch (err) {
    setStatus(err.message || "This file could not be read. It may be damaged: save it again from the app that made it, or paste the text instead.", { kind: "bad" });
    toast(err.message || "This file could not be read.", "bad");
  } finally {
    upload.dataset.busy = "false";
    textEl.removeAttribute("aria-busy");
  }
}

saveBtn.addEventListener("click", async () => {
  if (EDIT) { await saveEditNow(); return; }
  /* Saving within PASTE_SCAN_MS of the last keystroke would otherwise
     save against a choice the panel had not caught up with. Run the
     pending scan now so what is saved is what the panel says. */
  if (pasteTimer) runPasteScan();
  const input = sent ? { raw: "", clean: true, kind: sent.kind } : currentInput();
  if (!sent && !hasText(input)) {
    setStatus("Paste a text, or choose a file, first.", { kind: "bad" });
    toast("Paste a text, or choose a file, first.", "bad");
    textEl.focus();
    return;
  }
  saveBtn.disabled = true;
  try {
    // What the preview showed, or the same work done now.
    let result = sent ? { record: sent.record } : latest && sameInput(latest.input, input) ? latest.result : null;
    if (!result) {
      setStatus("Preparing the text…", { progress: -1 });
      result = await run("compose", input);
      latest = { input, result };
      applyCompose(result, input);
    }
    const rec = result.record;
    if (!rec.bodyLength) throw new Error("There is no text left once the formatting is taken out. Paste or choose a text with words in it.");
    /* Room is made by deleting the oldest saved texts. That used to
       happen first and be reported after; now it is asked. */
    if (removedTakeRoom(rec.bodyLength)) {
      setStatus(`There is no room in this browser for this text, even with the texts on your list deleted.${removedRoomNote()}`, { kind: "bad" });
      return;
    }
    const evict = planEviction(rec.bodyLength);
    if (evict.length) {
      const ok = await confirmModal({
        title: "Delete older texts to make room?",
        message: `This browser keeps up to ${nf.format(LIMITS.total)} characters of your texts. To save this one, ${evict.length === 1 ? "the oldest text" : `the ${nf.format(evict.length)} oldest texts`} would be deleted: ${evict.join(", ")}.${removedRoomNote()}`,
        confirmLabel: evict.length === 1 ? "Delete it and save" : "Delete them and save",
        danger: true,
        typed: "delete",
      });
      if (!ok) { setStatus(`Nothing was saved, and nothing was deleted. Delete a saved text you no longer need, then save again.${removedRoomNote()}`, { kind: "warn" }); return; }
    }
    setStatus("Saving…", { progress: -1 });
    const title = titleEl.value.trim() || titleFromText(rec.head) || "Untitled";
    /* clean travels with the text. saveText writes clean:false onto the
       index record, and the practice page reads it back -- without
       that, cleanup on the display path would quietly undo the answer
       the user just gave here. */
    /* The bodies are written to IndexedDB by the worker that holds
       them; this page writes the index record. See saveText(). */
    const token = rec.token;
    const item = await saveText({
      title, raw: input.raw || "", clean: input.clean, kind: rec.kind,
      prepared: { ...rec, remote: {
        store: (id) => run("store", { token, id }),
        fallback: (chars) => run("fallback", { token, chars }),
      } },
    });
    // Truncation and eviction used to happen in silence. If someone's
    // 900 KB book became 512 KB, they need to hear it now rather than
    // discover it two hours of typing later.
    let said;
    /* A part is a paragraph. A browser with no database keeps the old cut
       of the words, whose count is not parts, so it is told from the
       preview. */
    const parts = item.v === 2 ? item.segCount : (rec.partCount || item.segCount);
    if (item.truncatedFrom) {
      const kept = nf.format(item.bytes);
      const orig = nf.format(item.truncatedFrom);
      const why = item.fallbackReason === "refused"
        ? "this browser refused to store it in its database, usually meaning it is out of room"
        : "this browser does not give the site a database";
      said = `Saved “${item.title}” in ${plural(parts, "part")}, but only ${kept} of its ${orig} characters: ${why}, so it had to fit the smaller space this browser allows.`;
      toast(said, "bad");
    } else {
      said = `Saved “${item.title}”: ${plural(parts, "part")}${item.chapCount > 1 ? `, ${plural(item.chapCount, "chapter")}` : ""}.`;
      toast(said);
    }
    if (item.evicted && item.evicted.length) {
      toast(`Deleted ${item.evicted.length} older saved text${item.evicted.length === 1 ? "" : "s"} to make room: ${item.evicted.join(", ")}.`, "bad");
    }
    resetForm();
    showDone(item, said);
    /* A text is saved, so ask the browser to keep the site's storage
       when the device runs low (engine/custom-store.js). */
    keepStorage();
  } catch (e) {
    const msg = e.message || `The text could not be saved. Try again; if it fails again, delete a saved text to make room.${removedRoomNote()}`;
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
  } finally {
    saveBtn.disabled = false;
  }
});

/* The way from a saved text to typing it, where the eye already is. */
function showDone(item, said) {
  /* Said in full, with the way to the list as a link: it is true on
     every build and on every visit. */
  const lead = $("#import-done-lead");
  lead.textContent = said + " Start typing it now, or find it any time in ";
  const a = document.createElement("a");
  a.href = TEXTS_URL;
  a.textContent = "Your texts";
  lead.append(a, ".");
  $("#import-done-chapter").href = chapterUrl(item.id, 0, 0);
  doneEl.hidden = false;
  doneEl.focus({ preventScroll: true });
  doneEl.scrollIntoView({ block: "nearest" });
}

/* The page is wired: a paste, a drop or a file is read from here on. */
upload.dataset.ready = "true";

/* ── Edit ───────────────────────────────────────────────────────── */

const EDIT_HINT = "A line starting with ## is a chapter's title. A blank line starts a paragraph.";
const WHY = {
  "no-database": "This browser keeps your texts without a database, so a text cannot be edited here.",
  unreadable: "This text could not be read back from this browser, so it cannot be edited. Reload the page and try again.",
  unwritable: "This text has paragraphs or chapter titles that the box cannot hold as they are, so it cannot be edited here yet. Nothing was changed.",
};

function refuseEdit(msg) {
  setStatus(msg, { kind: "bad", link: true });
  textEl.disabled = true;
  titleEl.disabled = true;
  saveBtn.disabled = true;
  upload.dataset.ready = "true";
}

/* ── one chapter at a time (release 11c) ── */

const chapterName = (c, i) => `${i + 1}. ${String((c && c.title) || "").replace(/\s+/g, " ").trim()}`;
const chooserEl = $("#edit-chapter");
const chooserWrap = $("#edit-which");
const chooserTitle = $("#edit-chapter-title");

/* The chapter the person is at in the active profile, or the first. */
function placeChapter(id, chapters) {
  try {
    const ps = getProfiles();
    const p = ps.find((x) => x && x.id === getActiveId(ps)) || ps[0];
    const bp = p && p.bookProgress && p.bookProgress[customBookSlug(id)];
    if (bp && Number.isInteger(bp.lastChapter) && bp.lastChapter >= 0 && bp.lastChapter < chapters.length) return bp.lastChapter + 1;
  } catch {}
  return 1;
}

/* The width of the chosen label against the control: when the closed
   select cannot show a whole title, the title is told in full beneath it. */
let measureCanvas = null;
function paintChooserTitle() {
  const opt = chooserEl.selectedOptions[0];
  const text = opt ? opt.textContent : "";
  let wide = false;
  /* A browser that draws the closed select with the site's own button wraps the label; the line is for the others. */
  try { if (CSS.supports("appearance", "base-select")) { chooserTitle.hidden = true; chooserTitle.textContent = ""; return; } } catch {}
  try {
    measureCanvas = measureCanvas || document.createElement("canvas");
    const ctx = measureCanvas.getContext("2d");
    const cs = getComputedStyle(chooserEl);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const room = chooserEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 40;
    wide = ctx.measureText(text).width > room;
  } catch { wide = text.length > 28; }
  chooserTitle.hidden = !(editChapter && wide);
  chooserTitle.textContent = chooserTitle.hidden ? "" : text;
}

function drawChooser(chapters, whole) {
  const opts = [];
  if (whole) opts.push(`<option value="0">The whole text</option>`);
  chapters.forEach((c, i) => opts.push(`<option value="${i + 1}">${htmlEscape(chapterName(c, i))}</option>`));
  chooserEl.innerHTML = opts.join("");
  chooserEl.value = String(editChapter);
  chooserWrap.hidden = false;
  paintChooserTitle();
  window.addEventListener("resize", paintChooserTitle);
}

const editDirty = () => !!editBase && (textEl.value !== editBase.box || titleEl.value !== editBase.title || kindChoice !== editBase.kind);

chooserEl.addEventListener("change", async () => {
  const want = Number(chooserEl.value) || 0;
  if (want === editChapter) return;
  if (editDirty()) {
    const ok = await confirmModal({
      title: "Go to another part of the text?",
      message: `Your changes to ${editChapter ? "this chapter" : "this text"} are lost if you go on. They have not been saved.`,
      confirmLabel: "Go on without saving",
    });
    if (!ok) { chooserEl.value = String(editChapter); paintChooserTitle(); return; }
  }
  editLeaving = true;
  location.hash = (want ? editChapterUrl(EDIT, want) : editUrl(EDIT)).split("#")[1];
});

async function startEdit() {
  upload.dataset.ready = "false";
  document.documentElement.dataset.textEdit = "true";
  $("#add-text").textContent = "Edit text";
  const back = $("#add-back");
  back.href = textUrl(EDIT);
  const cancel = $("#edit-cancel");
  cancel.href = textUrl(EDIT);
  cancel.hidden = false;
  clearBtn.hidden = true;
  browse.hidden = true;
  file.disabled = true;
  document.querySelector(".uploader__label").textContent = "The text";
  $("#uploader-hint").textContent = EDIT_HINT;
  saveBtn.textContent = "Save changes";
  ocrPanel.hidden = true;
  textEl.disabled = true;
  const got = await openForEdit(EDIT);
  if (!got.ok) {
    refuseEdit(got.why === "gone"
      ? (listRemoved().some((x) => x.id === EDIT)
        ? "That text was removed, so it cannot be edited. Put it back from Removed texts on Your texts, then edit it."
        : "That text is not in this browser, so there is nothing to edit.")
      : WHY[got.why] || WHY.unreadable);
    return;
  }
  const item = got.item;
  const kind = kindOf(item);
  back.querySelector("span").textContent = item.title;
  const many = hasChapters(kind) && got.chapters.length >= 2;
  const wholeLength = boxLength(got.chapters);
  const wholeOk = wholeLength <= EDIT_BOX_MAX;
  /* Which part: the chapter the address names; else the whole text when
     the box takes it; else, for a text of chapters, the chapter the person
     is at (or the first), with the reason said. */
  let mode = 0;
  if (many && EDIT_CHAPTER >= 1 && EDIT_CHAPTER <= got.chapters.length) mode = EDIT_CHAPTER;
  else if (!wholeOk) {
    if (!many) {
      refuseEdit(`This text is ${nf.format(wholeLength)} characters, and the box holds up to ${nf.format(EDIT_BOX_MAX)} when you edit. It is too long to edit here yet.`);
      return;
    }
    mode = placeChapter(EDIT, got.chapters);
  }
  if (many && mode !== EDIT_CHAPTER) { try { history.replaceState(null, "", mode ? editChapterUrl(EDIT, mode) : editUrl(EDIT)); } catch {} }
  editChapter = mode;
  if (many) {
    if (!wholeOk) editNote = `This text is ${nf.format(wholeLength)} characters, too long for the box whole, so it is edited one chapter at a time.`;
    /* Drawn only where it is needed: a long text, or a chapter address. */
    if (wholeLength > CHAPTER_CHOICE_MIN || mode) drawChooser(got.chapters, wholeOk);
  }
  editClean = item.clean !== false;
  kindChoice = kind;
  titleEl.value = item.title;
  titleTouched = true;
  if (editNote) setStatus(editNote);

  let box;
  if (mode) {
    const chapter = got.chapters[mode - 1];
    editOpened = chapterSig(chapter);
    document.querySelector(".uploader__label").textContent = "The chapter";
    $("#uploader-hint").textContent = EDIT_CHAPTER_HINT_KIND[kind] || EDIT_CHAPTER_HINT_KIND.prose;
    kindHost.hidden = true;
    const length = boxLength([chapter]);
    if (length > EDIT_BOX_MAX) {
      refuseEdit(`Chapter ${nf.format(mode)} (“${chapterName(chapter, mode - 1).replace(/^\d+\.\s*/, "")}”) is ${nf.format(length)} characters, and the box holds up to ${nf.format(EDIT_BOX_MAX)} when you edit. It is too long to edit here. You can edit the other chapters.`);
      return;
    }
    if (!fits([chapter], 500, kind, true)) { refuseEdit(WHY.unwritable); return; }
    box = chaptersToBox([chapter], kind, true);
  } else {
    box = chaptersToBox(got.chapters, kind);
  }
  textEl.disabled = false;
  textEl.value = box;
  shownValue = box;
  editChapters = got.chapters;
  editBase = { box, title: item.title, kind: kindChoice };
  textEl.focus({ preventScroll: true });
  try { textEl.setSelectionRange(0, 0); } catch {}
  textEl.scrollTop = 0;
  schedulePreview(0);
  upload.dataset.ready = "true";
}

async function saveEditNow() {
  const fail = (msg) => { setStatus(msg, { kind: "bad" }); toast(msg, "bad"); };
  const input = currentInput();
  if (!editChapter && !hasText(input)) { fail("A text needs words. Type or paste some, or choose Cancel."); textEl.focus(); return; }
  if (!titleEl.value.trim()) { fail("A text needs a title."); titleEl.focus(); return; }
  saveBtn.disabled = true;
  try {
    let result = latest && sameInput(latest.input, input) ? latest.result : null;
    if (!result && hasText(input)) {
      setStatus("Preparing the text…", { progress: -1 });
      result = await run("compose", input);
      latest = { input, result };
      applyCompose(result, input);
    }
    const rec = result && result.record;
    if (rec && rec.truncatedFrom) throw new Error(`This text is ${nf.format(rec.truncatedFrom)} characters, and one text can hold up to ${nf.format(perText())}. Shorten it, then save again. Nothing was changed.`);
    const empty = !rec || !rec.bodyLength;
    if (empty && !editChapter) throw new Error("There is no text left once the formatting is taken out. Type or paste a text with words in it.");
    let out;
    if (editChapter) {
      /* An emptied chapter is deleted, once the person says so. */
      if (empty) {
        if (editChapters.length < 2) throw new Error("A text needs words. Type or paste some, or choose Cancel.");
        setStatus(editNote);
        const ok = await confirmModal({
          title: `Delete chapter ${nf.format(editChapter)}?`,
          message: `Chapter ${nf.format(editChapter)} (“${String(editOpened.title).replace(/\s+/g, " ").trim()}”) has no words left. Its words are gone for good. The rest of the text is kept.`,
          confirmLabel: "Delete chapter",
          danger: true,
          typed: "delete",
        });
        if (!ok) return;
      }
      setStatus("Saving…", { progress: -1 });
      const structure = empty ? [] : await run("structure", { token: rec.token });
      out = await saveChapterEdit(EDIT, editChapter - 1, { title: titleEl.value, structure, opened: editOpened });
    } else {
      setStatus("Saving…", { progress: -1 });
      const structure = await run("structure", { token: rec.token });
      out = await saveEditedText(EDIT, { title: titleEl.value, structure, kind: rec.kind });
    }
    editLeaving = true;
    rememberSaid(out.carried ? "Saved. Your place moved with the words." : "Saved.");
    keepStorage();
    location.href = textUrl(EDIT);
  } catch (e) {
    fail((e && e.message) || `The text could not be saved. Nothing was changed.${removedRoomNote()}`);
  } finally {
    saveBtn.disabled = false;
  }
}

if (EDIT) {
  window.addEventListener("beforeunload", (e) => {
    if (!editLeaving && editDirty()) { e.preventDefault(); e.returnValue = ""; }
  });
  window.addEventListener("hashchange", () => location.reload());
  startEdit();
}

/* ── from another app's Share menu (release 512; engine/text-share.js) ──
   The installed app's worker keeps what was shared on this device and sends
   the page here with #shared. It is taken once and treated as the box treats
   its own inputs: a file as a chosen file, words as a paste. Nothing is saved
   until Save text is pressed, and a web address alone is never fetched. */
async function fromShare() {
  const hash = location.hash;
  if (hash !== "#shared" && hash !== "#shared-failed") { dropOldShare(); return; }
  const say = (msg) => setStatus(msg, { kind: "warn" });
  const taken = hash === "#shared" ? readShare(await takeShare()) : { kind: "none" };
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  if (taken.kind === "none") { say(hash === "#shared-failed" ? SHARE_SAYS.failed : SHARE_SAYS.gone); return; }
  if (taken.kind === "address") { say(SHARE_SAYS.address); return; }
  if (taken.kind === "file") {
    await ingestFile(taken.file);
    if (taken.extra) setNotice(SHARE_SAYS.more);
    return;
  }
  titleEl.value = taken.title;
  if (taken.title) titleEl.dataset.auto = "true";
  textEl.value = taken.text;
  textEl.dispatchEvent(new Event("input", { bubbles: true }));
  setStatus(SHARE_SAYS.words, { kind: "ok" });
}
if (!EDIT) fromShare();
