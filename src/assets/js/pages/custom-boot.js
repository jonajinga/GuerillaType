/* Your texts: adding one (paste, drop or choose a file, with a live
   preview of exactly what will be typed), and the list of saved texts
   with their segment and chapter pickers.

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

import {
  saveText, listSaved, deleteSaved, togglePinAsLesson,
  getSegments, segCountOf, migrateInlineToIdb, ocrNoiseReport,
  getChapters, chapCountOf, renameSaved, planEviction, LIMITS, typedParagraphs,
  getSaved, normalizePlay, compileWordFilter, buildPlayText, setPlayConfig,
  notKept, countWords, fillWordCounts, sweepOwnerless,
} from "../engine/custom-text.js";
import { idbSupported, keepStorage } from "../engine/custom-store.js";
import { exportText, exportAll, backupKind, restoreBackup } from "../engine/texts-backup.js";
import { saveFile } from "../util/save-file.js";
import { ensureSample, sampleOffer } from "../engine/custom-sample.js";
import { cleanFilenameTitle, readPdfPages, FORMAT_NAME } from "../engine/import-parsers.js";
import { sniffFormat, notTextMessage, fileTooLarge } from "../engine/import-formats.js";
import { titleFromText } from "../engine/import-prep.js";
import { reflowText } from "../engine/reflow.js";
import { PARAS_PER_PAGE } from "../engine/chapter-detect.js";
import { bookStructureSig, customBookSlug } from "../engine/book-structure.js";
import { getActive } from "../profiles.js";
import { speedNow } from "../util/time-fill.js";
import { typeTime } from "../util/time-text.js";
import { bookPlace } from "../engine/resume-spot.js";
import { chapterParas, placeInChapter } from "../reader/doc.js";
import { $, toast, htmlEscape } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { deviceOnlyTexts } from "../sync/keep-marks.js";
/* Your word lists, the section above the saved texts. */
import "./word-lists-ui.js";

const upload = $("#uploader");
const file = $("#uploader-file");
const browse = $("#uploader-browse");
const titleEl = $("#paste-title");
const textEl = $("#paste-text");
const notice = $("#paste-notice");
const saveBtn = $("#paste-save");
const clearBtn = $("#import-clear");
const list = $("#saved-list");
const ocrPanel = $("#ocr-panel");
const ocrSummary = $("#ocr-summary");
const ocrChanges = $("#ocr-changes");
const ocrClean = $("#ocr-clean");
const ocrHint = $(".ocr-panel__hint");
const chapterNotice = $("#chapter-notice");
const statusEl = $("#import-status");
const statusText = $("#import-status-text");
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

const nf = new Intl.NumberFormat();
const plural = (n, one, many = one + "s") => `${nf.format(n)} ${n === 1 ? one : many}`;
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
function setStatus(msg, { kind = "", progress = null } = {}) {
  statusText.textContent = msg || "";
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
    ? `Found ${nf.format(n)} chapters. You can read this by chapter as well as by segment; merge or rename them under Chapters.`
    : "No chapters found, so the chapter view reads it as one text.";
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

function renderOcrPanel(report, source) {
  if (!ocrPanel || !ocrSummary || !ocrChanges) return;
  if (!report.total) { hideOcrPanel(); return; }
  const copy = PANEL_COPY[source] || PANEL_COPY.file;
  ocrSummary.textContent = copy.lead(report.total);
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
  const report = text.trim()
    ? ocrNoiseReport(reflowText(text).text)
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
  const base = { clean: cleanChoice, plan: planOut(), perText: perText(), paste: true };
  if (fileRef && textEl.value === shownValue) return { ...base, ref: fileRef.ref, variant: cleanChoice ? "cleaned" : "text" };
  return { ...base, raw: textEl.value };
}
const hasText = (input) => !!(input.ref || (input.raw && input.raw.trim()));
const inputLength = (input) => (input.ref ? (input.variant === "text" ? fileRef.length : fileRef.cleanedLength) : input.raw.length);

const sameInput = (a, b) => !!a && !!b && a.raw === b.raw && a.ref === b.ref && a.variant === b.variant && a.clean === b.clean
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
    if (long) setStatus("");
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
    plural(stats.segments, "segment"),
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
  const n = previewBy === "chapter" ? record.chapCount : record.segCount;
  if (previewIx >= n) previewIx = 0;
  const want = previewBy + ":" + n + ":" + (previewBy === "chapter" ? record.chapters.map((c) => c.title).join("\u0001") : "");
  if (pickEl.dataset.for !== want) {
    pickEl.dataset.for = want;
    const opts = [];
    if (previewBy === "chapter") {
      record.chapters.forEach((c, i) => opts.push(`<option value="${i}">${htmlEscape(`${i + 1}. ${c.title}`.slice(0, 90))}</option>`));
    } else {
      for (let i = 0; i < n; i++) opts.push(`<option value="${i}">Segment ${nf.format(i + 1)} of ${nf.format(n)}</option>`);
    }
    pickEl.innerHTML = opts.join("");
  }
  pickEl.value = String(previewIx);
  pickEl.disabled = n < 2;
}

/* The paragraphs exactly as the practice page will ask for them: by
   chapter, the reader's first page of the chosen chapter; by segment,
   the segment as practice-boot.js's textToParagraphs() splits it.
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
    paras = typedParagraphs(got.text);
    more = "About 500 characters at a time, cut at the end of a sentence.";
  }
  previewText.innerHTML = paras.map((p) => `<p dir="auto">${htmlEscape(p)}</p>`).join("");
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

pickEl.addEventListener("change", () => {
  previewIx = Number(pickEl.value) || 0;
  if (latest) renderPreviewText(latest.result.record);
});
for (const r of document.querySelectorAll('input[name="preview-by"]')) {
  r.addEventListener("change", () => {
    if (!r.checked) return;
    previewBy = r.value;
    previewIx = 0;
    if (latest) { renderPick(latest.result.record); renderPreviewText(latest.result.record); }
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

browse.addEventListener("click", () => file.click());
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
      if (cleanChoice) showText(variants.cleaned, variants.cleanedLength);
      else showText(variants.original, variants.length);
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
  clearPending();
  resetOcr();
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
  if (r.room.length) said.push(`${r.room.length === 1 ? "One text" : `${nf.format(r.room.length)} texts`} did not fit under this browser's limit for your texts: ${names(r.room)}. Delete a text you no longer need, then add the backup again.`);
  if (r.failed.length) said.push(`This browser would not store ${r.failed.length === 1 ? "one text" : `${nf.format(r.failed.length)} texts`}: ${names(r.failed)}. Free some space on the device, then add the backup again.`);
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
    render();
    const msg = backupSaid(r);
    const bad = r.room.length || r.failed.length;
    setStatus(msg, { kind: bad ? "bad" : "ok" });
    toast(msg, bad ? "bad" : undefined);
    if (r.added.length) keepStorage();
  } catch (err) {
    render();
    const msg = err && err.message === "not-lines"
      ? "This backup was changed by another app and is too large to read that way. Use Export all again in the browser that has the texts, and add that file."
      : "This backup could not be read to the end; it may be damaged. The texts read before that were added. Use Export all again in the browser that has the texts.";
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
  } finally {
    upload.dataset.busy = "false";
  }
}

async function ingestFile(f) {
  if (isJsonFile(f)) { await ingestBackup(f); return; }
  /* Too large to hold a text that fits: refused here, by the size the
     browser already knows, before any of it is read into memory. The
     form is left as it was. */
  const tooLarge = fileTooLarge(f.name, f.type, f.size);
  if (tooLarge) {
    setStatus(tooLarge, { kind: "bad" });
    toast(tooLarge, "bad");
    return;
  }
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
      const pdf = await readPdfPages(bytes, (done, total, unit) => onProgress({ done, total, unit }));
      args = { name: f.name, pdf, clean: true, perText: perText(), head: PREVIEW_CHARS };
    } else if (fmt === "empty" || fmt === "image" || fmt === "doc" || fmt === "binary" || /^other:/.test(fmt)) {
      throw new Error(notTextMessage(fmt));
    } else {
      args = { name: f.name, bytes, clean: true, perText: perText(), head: PREVIEW_CHARS };
      transfer = [bytes.buffer];
    }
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
    variants = { cleaned: cleanedHead, original: x.textHead, cleanedLength: x.cleanedLength, length: x.length };
    cleanChoice = true;
    if (ocrClean) ocrClean.checked = true;
    fileRef = { ref: x.ref, length: x.length, cleanedLength: x.cleanedLength };
    showText(cleanedHead, x.cleanedLength);
    renderOcrPanel(x.ocr, "file");
    const input = currentInput();
    latest = { input, result: c };
    applyCompose(c, input);
    setStatus(`Read ${FORMAT_NAME[x.format] || "the file"} “${f.name}”: ${plural(c.stats.words, "word")}. Check the preview, then save it.`, { kind: "ok" });
  } catch (err) {
    setStatus(err.message || "This file could not be read. It may be damaged: save it again from the app that made it, or paste the text instead.", { kind: "bad" });
    toast(err.message || "This file could not be read.", "bad");
  } finally {
    upload.dataset.busy = "false";
    textEl.removeAttribute("aria-busy");
  }
}

saveBtn.addEventListener("click", async () => {
  /* Saving within PASTE_SCAN_MS of the last keystroke would otherwise
     save against a choice the panel had not caught up with. Run the
     pending scan now so what is saved is what the panel says. */
  if (pasteTimer) runPasteScan();
  const input = currentInput();
  if (!hasText(input)) {
    setStatus("Paste a text, or choose a file, first.", { kind: "bad" });
    toast("Paste a text, or choose a file, first.", "bad");
    textEl.focus();
    return;
  }
  saveBtn.disabled = true;
  try {
    // What the preview showed, or the same work done now.
    let result = latest && sameInput(latest.input, input) ? latest.result : null;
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
    const evict = planEviction(rec.bodyLength);
    if (evict.length) {
      const ok = await confirmModal({
        title: "Delete older texts to make room?",
        message: `This browser keeps up to ${nf.format(LIMITS.total)} characters of your texts. To save this one, ${evict.length === 1 ? "the oldest text" : `the ${nf.format(evict.length)} oldest texts`} would be deleted: ${evict.join(", ")}.`,
        confirmLabel: evict.length === 1 ? "Delete it and save" : "Delete them and save",
        danger: true,
        typed: "delete",
      });
      if (!ok) { setStatus("Nothing was saved, and nothing was deleted. Delete a saved text you no longer need, then save again.", { kind: "warn" }); return; }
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
      title, raw: input.raw || "", clean: input.clean,
      prepared: { ...rec, remote: {
        store: (id) => run("store", { token, id }),
        fallback: (chars) => run("fallback", { token, chars }),
      } },
    });
    // Truncation and eviction used to happen in silence. If someone's
    // 900 KB book became 512 KB, they need to hear it now rather than
    // discover it two hours of typing later.
    let said;
    if (item.truncatedFrom) {
      const kept = nf.format(item.bytes);
      const orig = nf.format(item.truncatedFrom);
      const why = item.fallbackReason === "refused"
        ? "this browser refused to store it in its database, usually meaning it is out of room"
        : "this browser does not give the site a database";
      said = `Saved “${item.title}” in ${plural(item.segCount, "segment")}, but only ${kept} of its ${orig} characters: ${why}, so it had to fit the smaller space this browser allows.`;
      toast(said, "bad");
    } else {
      said = `Saved “${item.title}”: ${plural(item.segCount, "segment")}${item.chapCount > 1 ? `, ${plural(item.chapCount, "chapter")}` : ""}.`;
      toast(said);
    }
    if (item.evicted && item.evicted.length) {
      toast(`Deleted ${item.evicted.length} older saved text${item.evicted.length === 1 ? "" : "s"} to make room: ${item.evicted.join(", ")}.`, "bad");
    }
    resetForm();
    render();
    showDone(item, said);
    /* A text is saved, so ask the browser to keep the site's storage
       when the device runs low (engine/custom-store.js). */
    keepStorage();
  } catch (e) {
    const msg = e.message || "The text could not be saved. Try again; if it fails again, delete a saved text to make room.";
    setStatus(msg, { kind: "bad" });
    toast(msg, "bad");
  } finally {
    saveBtn.disabled = false;
  }
});

/* The way from a saved text to typing it, where the eye already is. */
function showDone(item, said) {
  $("#import-done-lead").textContent = said + " Start typing it now, or find it any time under Saved texts.";
  $("#import-done-chapter").href = chapterUrl(item.id, 0, 0);
  $("#import-done-segment").href = practiceUrl(item.id, 0);
  doneEl.hidden = false;
  doneEl.focus({ preventScroll: true });
  doneEl.scrollIntoView({ block: "nearest" });
}

/* ── Segment picker ─────────────────────────────────────────────
   A 600-page PDF becomes thousands of segments. "Start at the top and
   press next" is not a way to find chapter 14, and hand-editing ?seg=
   in the URL was the only alternative. One open picker at a time; the
   bodies are fetched from IndexedDB only when it opens. */

const PICKER_PAGE = 40;
const pickers = new Map(); // id -> { segments, page, query, host }

function segPreview(s, q) {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  if (t.length <= 140) return t;
  // A search hit deeper than 140 characters into a segment was invisible
  // in its own row -- the row matched, the preview did not show why.
  if (q) {
    const at = t.toLowerCase().indexOf(q.toLowerCase());
    if (at > 40) {
      const from = Math.max(0, at - 40);
      return "…" + t.slice(from, from + 140) + (from + 140 < t.length ? "…" : "");
    }
  }
  return t.slice(0, 140) + "…";
}

function practiceUrl(id, seg) {
  return `/practice/?mode=custom&custom=${encodeURIComponent(id)}&seg=${seg}`;
}

function renderPicker(id) {
  const st = pickers.get(id);
  if (!st) return;
  const item = listSaved().find((x) => x.id === id);
  const bookmark = item ? (item.lastSeg | 0) : 0;

  const q = st.query.trim().toLowerCase();
  // Keep original indices — a filtered list that renumbers would send
  // the user to the wrong part of the book.
  const matches = [];
  for (let i = 0; i < st.segments.length; i++) {
    if (!q || st.segments[i].toLowerCase().includes(q)) matches.push(i);
  }
  const pageCount = Math.max(1, Math.ceil(matches.length / PICKER_PAGE));
  if (st.page >= pageCount) st.page = pageCount - 1;
  const start = st.page * PICKER_PAGE;
  const shown = matches.slice(start, start + PICKER_PAGE);

  const rows = shown.map((i) => `
    <li>
      <a class="seg-picker__item${i === bookmark ? " is-current" : ""}" href="${practiceUrl(id, i)}" data-seg="${i}">
        <span class="seg-picker__n">${nf.format(i + 1)}</span>
        <span class="seg-picker__preview">${htmlEscape(segPreview(st.segments[i], q))}</span>
      </a>
    </li>`).join("");

  st.host.innerHTML = `
    <div class="seg-picker__bar">
      <input type="search" class="seg-picker__filter" id="segq-${id}" placeholder="Search this text…" value="${htmlEscape(st.query)}" aria-label="Search segments">
      <label class="seg-picker__jump">Go to
        <input type="number" class="seg-picker__jumpnum" min="1" max="${st.segments.length}" placeholder="1" aria-label="Segment number">
      </label>
      <button type="button" class="btn btn--small" data-picker="jump">Go</button>
    </div>
    <p class="seg-picker__count">${
      matches.length
        ? `Showing ${nf.format(start + 1)}–${nf.format(start + shown.length)} of ${nf.format(matches.length)}${q ? " matching" : ""} segment${matches.length === 1 ? "" : "s"}`
        : "No segment contains that."
    }</p>
    <ol class="seg-picker__list">${rows}</ol>
    <div class="seg-picker__pager">
      <button type="button" class="btn btn--small" data-picker="prev"${st.page === 0 ? " disabled" : ""}>← Previous</button>
      <span class="seg-picker__page">Page ${nf.format(st.page + 1)} of ${nf.format(pageCount)}</span>
      <button type="button" class="btn btn--small" data-picker="next"${st.page >= pageCount - 1 ? " disabled" : ""}>Next</button>
    </div>`;

  const filter = st.host.querySelector(".seg-picker__filter");
  let debounce;
  filter.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      st.query = filter.value;
      st.page = 0;
      renderPicker(id);
      const again = st.host.querySelector(".seg-picker__filter");
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    }, 180);
  });

  const jumpTo = () => {
    const numEl = st.host.querySelector(".seg-picker__jumpnum");
    const n = parseInt(numEl.value, 10);
    if (!n || n < 1 || n > st.segments.length) {
      toast(`Choose a segment between 1 and ${nf.format(st.segments.length)}.`, "bad");
      return;
    }
    window.location.href = practiceUrl(id, n - 1);
  };
  st.host.querySelector('[data-picker="jump"]').addEventListener("click", jumpTo);
  st.host.querySelector(".seg-picker__jumpnum").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); jumpTo(); }
  });
  const prev = st.host.querySelector('[data-picker="prev"]');
  const next = st.host.querySelector('[data-picker="next"]');
  prev.addEventListener("click", () => { st.page = Math.max(0, st.page - 1); renderPicker(id); });
  next.addEventListener("click", () => { st.page = Math.min(pageCount - 1, st.page + 1); renderPicker(id); });
}

/* ── Chapter picker ─────────────────────────────────────────────
   The same text, read the way the library's books are read: by
   chapter, six paragraphs to a page. The reader itself is the
   practice page's book mode -- /practice/?book=custom:<id>&ch=N&page=M
   -- so this list only has to know the titles, how many pages each
   chapter makes, and how much of each has been typed.

   Progress comes from the profile's bookProgress under the same
   "custom:<id>" key the reader writes, keyed "<chapter>:<paragraphId>"
   exactly like a library book. Marks made against a DIFFERENT chapter
   structure (the text was re-imported, or its chapters were derived
   from segments and later recomputed) point at paragraphs that have
   moved, so the structure fingerprint is checked first and stale marks
   are shown as no progress rather than as wrong progress. */

const chapterPickers = new Map(); // id -> host

function chapterUrl(id, ch, page) {
  return `/practice/?book=${encodeURIComponent(customBookSlug(id))}&ch=${ch}&page=${page}`;
}

/* Where Resume by chapter goes on from (the owner's decision of 8
   November 2026): the page and character where typing last stopped, in
   whichever chapter that was, even a later one left part way
   (engine/resume-spot.js, bookPlace). Its address names no page, and the
   practice page finds the very character (practice-boot.js,
   continueBook); this finds the same page the same way, so the label
   names the page Resume opens. With nothing typed yet, the chapter and
   page of the last run (lastChapter, lastPage), as before. `chapters`
   is null until they are read back from storage; until then the page
   is told from the place alone (refineResume puts it right).
   Returns { ch, page, url }. */
function chapterResume(id, bp, chapters) {
  const slug = customBookSlug(id);
  const place = bp ? bookPlace(getActive(), slug, chapters ? bookStructureSig(chapters) : bp.sig) : null;
  if (!place) {
    const ch = bp ? (bp.lastChapter | 0) : 0, page = bp ? (bp.lastPage | 0) : 0;
    return { ch, page, url: chapterUrl(id, ch, page) };
  }
  const url = `/practice/?book=${encodeURIComponent(slug)}`;
  if (chapters) {
    const c = chapters[place.ch];
    const got = c && Array.isArray(c.paragraphs) ? placeInChapter(place, chapterParas(c.paragraphs.map((x) => x.text), slug)) : null;
    if (got && !(got.next && !chapters[got.ch])) return { ch: got.ch, page: got.page, url };
    return { ch: 0, page: 0, url };
  }
  const m = place.kind === "spot" ? /^p(\d+)$/.exec(place.key || "") : null;
  if (m) return { ch: place.ch, page: Number(m[1]), url };
  if (place.kind === "after") return { ch: place.ch, page: Math.floor((place.para + 1) / PARAS_PER_PAGE), url };
  return { ch: place.ch, page: 0, url };
}
const resumeAt = (r) => `chapter ${nf.format(r.ch + 1)}, page ${nf.format(r.page + 1)}`;

/* Once a card is drawn, read its chapters back and put Resume's page
   right where the place alone could not tell it (the paragraph after
   the last one typed may open the next chapter). */
async function refineResume(id) {
  const bp = bookProgressFor(id, null);
  if (!bp || !bookPlace(getActive(), customBookSlug(id), bp.sig)) return;
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length || !bookProgressFor(id, chapters)) return;
  const card = document.getElementById("text-" + id);
  const btn = card && card.querySelector('[data-action="chapter-resume"]');
  if (!btn) return;
  const r = chapterResume(id, bp, chapters);
  btn.setAttribute("aria-label", `Resume at ${resumeAt(r)}`);
  btn.setAttribute("href", r.url);
  const where = card.querySelector(".saved-item__resume-at");
  if (where) where.textContent = resumeAt(r);
}

function pagesIn(chapter) {
  return Math.max(1, Math.ceil(((chapter && chapter.paragraphs) || []).length / PARAS_PER_PAGE));
}

/* The reader's saved position for one text, or null. Never trusted
   across a structure change. */
function bookProgressFor(id, chapters) {
  const prof = getActive();
  const bp = (prof && prof.bookProgress && prof.bookProgress[customBookSlug(id)]) || null;
  if (!bp) return null;
  if (chapters && bp.sig && bp.sig !== bookStructureSig(chapters)) return null;
  return bp;
}

function renderChapterPicker(id, host, chapters) {
  const bp = bookProgressFor(id, chapters) || { typed: {}, lastChapter: 0, lastPage: 0 };
  const typed = bp.typed || {};
  const totalPages = chapters.reduce((n, c) => n + pagesIn(c), 0);
  /* The chapter Resume goes on in is the current one. */
  const resumeCh = chapterResume(id, bookProgressFor(id, chapters), chapters).ch;
  const rows = chapters.map((c, i) => {
    const paras = (c.paragraphs || []).length;
    const done = Object.keys(typed).filter((k) => k.startsWith(`${i}:`)).length;
    const pct = paras ? Math.round((Math.min(done, paras) / paras) * 100) : 0;
    const pages = pagesIn(c);
    const isCurrent = resumeCh === i;
    return `
    <li>
      <a class="seg-picker__item${isCurrent ? " is-current" : ""}" href="${chapterUrl(id, i, 0)}" data-ch="${i}">
        <span class="seg-picker__n">${nf.format(i + 1)}</span>
        <span class="seg-picker__preview">${htmlEscape(c.title || `Chapter ${i + 1}`)}
          <span class="seg-picker__meta">· ${nf.format(pages)} page${pages === 1 ? "" : "s"} · ${pct}% typed</span>
        </span>
      </a>
    </li>`;
  }).join("");
  host.innerHTML = `
    <p class="seg-picker__count">${nf.format(chapters.length)} chapter${chapters.length === 1 ? "" : "s"} · ${nf.format(totalPages)} page${totalPages === 1 ? "" : "s"} · six paragraphs a page</p>
    <ol class="seg-picker__list">${rows}</ol>`;
}

async function toggleChapters(id, host, btn) {
  const card = document.getElementById("text-" + id);
  if (!host.hidden) {
    host.hidden = true;
    if (card) card.dataset.chapterPicking = "false";
    chapterPickers.delete(id);
    if (btn) btn.textContent = "Choose chapter";
    return;
  }
  host.hidden = false;
  if (card) card.dataset.chapterPicking = "true";
  host.innerHTML = '<p class="seg-picker__count">Loading chapters…</p>';
  if (btn) btn.textContent = "Hide chapters";
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length) {
    host.innerHTML = '<p class="seg-picker__count">This text could not be read back from storage. Re-import it above.</p>';
    return;
  }
  chapterPickers.set(id, host);
  renderChapterPicker(id, host, chapters);
  /* The count on the card is written when a text is imported, but a
     text imported before chapters existed only learns it here, on the
     first open (getChapters derives and stores one). Patch the label in
     place -- calling render() would rebuild the list and close the
     picker that was just opened. */
  const label = card && card.querySelector(".saved-item__chapmeta");
  if (label) {
    label.textContent = ` · ${nf.format(chapters.length)} chapter${chapters.length === 1 ? "" : "s"}`;
    card.dataset.chapCount = String(chapters.length);
  }
}

async function togglePicker(id, host, btn) {
  const card = document.getElementById("text-" + id);
  if (!host.hidden) {
    host.hidden = true;
    if (card) card.dataset.picking = "false";
    pickers.delete(id);
    if (btn) btn.textContent = "Choose segment";
    return;
  }
  host.hidden = false;
  if (card) card.dataset.picking = "true";
  host.innerHTML = '<p class="seg-picker__count">Loading segments…</p>';
  if (btn) btn.textContent = "Hide segments";
  const segments = await getSegments(id);
  if (!segments.length) {
    host.innerHTML = '<p class="seg-picker__count">This text could not be read back from storage. Re-import it above.</p>';
    return;
  }
  const item = listSaved().find((x) => x.id === id);
  const bookmark = item ? Math.min(item.lastSeg | 0, segments.length - 1) : 0;
  pickers.set(id, {
    segments,
    // Open on the page holding the bookmark, not on page 1 — resuming
    // a book at segment 3,900 should not mean 98 clicks of "next".
    page: Math.floor(Math.max(0, bookmark) / PICKER_PAGE),
    query: "",
    host,
  });
  renderPicker(id);
}

/* When a text was saved. Month names, not 16/09/2026 or 9/16/2026 --
   those two strings are the same nine characters in a different order
   and mean different days, and the card is read by whoever is holding
   the phone, not by a parser. Still locale-aware: the order of day,
   month and year stays the reader's. */
const SAVED_ON = { day: "numeric", month: "short", year: "numeric" };
function savedOn(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString(undefined, SAVED_ON);
}

/* One saved text, as HTML.

   Three bands, in the order someone reads them:

     1. WHO IT IS -- the title, on its own, wrapping like prose; then a
        meta line carrying the size and any badges. The size used to
        sit inside the <h3> as a flex sibling of the title, which at
        phone width gave "826.8" one line and "KB" the next: a measured
        value broken across lines by a layout that had no idea it was
        one. It is now one nowrap span of its own.
     2. HOW TO READ IT -- two rows, segments and chapters, that are the
        same shape as each other: a small fixed-width label, then the
        button that starts typing, then the rest. Both primaries are
        btn--primary and both start at the same x, so the eye reads the
        rows as a pair of equal choices rather than one offer and one
        afterthought.
     3. WHAT TO DO WITH IT -- pin, rename, delete. These act on the
        whole text, not on either way of reading it, and they used to
        be tacked onto the end of the segment row where they wrapped
        under it and looked like more segment controls. */
/* How long a saved text takes to type at the person's recent speed
   (util/time-fill.js), or the time left from the segment it resumes at:
   " · about 3 hours to type", " · about 2 hours left". */
function timeText(it, count, resuming) {
  const chars = Number(it.bytes) || 0;
  if (!chars) return "";
  const wpm = speedNow().wpm;
  const left = resuming && count > 0 ? Math.round(chars * (1 - Math.min(it.lastSeg | 0, count) / count)) : null;
  return ` · <span class="saved-item__time">${typeTime(chars, wpm, left)}</span>`;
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
   cards in as each answer comes. One pass at a time. */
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

function savedItemHtml(it, here) {
  const count = segCountOf(it);
  const seg = Math.min(it.lastSeg | 0, Math.max(0, count - 1));
  const resuming = (it.lastSeg | 0) > 0 && count > 1;
  /* Where the chapter reader left off. Read straight from the
     profile, so it survives a refresh and agrees with what the
     practice page wrote. Null until the text has been read once by
     chapter, which is why "Resume" only appears then. */
  const bp = bookProgressFor(it.id, null);
  const chCount = chapCountOf(it);
  const resume = chapterResume(it.id, bp, null);
  const title = htmlEscape(it.title);
  const at = resumeAt(resume);
  return `
    <article class="saved-item${it.forLesson ? " is-pinned" : ""}" id="text-${it.id}"${chCount ? ` data-chap-count="${chCount}"` : ""}>
      <div class="saved-item__head">
        <h3 class="saved-item__title">${title}</h3>
        <p class="saved-item__tags"><span class="saved-item__size">${sizeText(it.words)}</span>${
        it.forLesson ? '<span class="saved-item__pin">Saved as lesson</span>' : ""
      }${it.sample ? '<span class="saved-item__sample">Sample</span>' : ""}${
        here && here.has(it.id) ? '<span class="saved-item__here">On this device only</span>' : ""
      }</p>
      </div>
      <div class="saved-item__rename saved-item__export" id="export-${it.id}" hidden>
        <span class="saved-item__exportlabel" id="export-label-${it.id}">Export as</span>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-txt" aria-describedby="export-label-${it.id}">Plain text</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-md" aria-describedby="export-label-${it.id}">Markdown</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-cancel">Cancel</button>
      </div>
      <div class="saved-item__rename" id="rename-${it.id}" hidden>
        <label class="visually-hidden" for="rename-field-${it.id}">New title for ${title}</label>
        <input class="saved-item__renamefield" id="rename-field-${it.id}" type="text" maxlength="80" value="${title}" data-id="${it.id}" data-action="rename-field">
        <button class="btn btn--small btn--primary" type="button" data-id="${it.id}" data-action="rename-save">Save</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="rename-cancel">Cancel</button>
      </div>${
        it.sample ? '\n      <p class="saved-item__note">A sample so you can try this out — read it by chapter or pick any segment. Delete it and it stays gone.</p>' : ""
      }
      <span class="saved-item__meta">${nf.format(count)} segment${count === 1 ? "" : "s"}${
        resuming ? ` · resuming at ${nf.format(Math.min((it.lastSeg | 0) + 1, count))} of ${nf.format(count)}` : ""
      }${timeText(it, count, resuming)}<span class="saved-item__chapmeta">${chCount ? ` · ${nf.format(chCount)} chapter${chCount === 1 ? "" : "s"}` : ""}</span>${
        bp ? ` · reading <span class="saved-item__resume-at">${at}</span>` : ""
      } · Saved <span class="saved-item__when">${savedOn(it.createdAt)}</span></span>
      <div class="saved-item__actions saved-item__actions--segment">
        <span class="saved-item__how">Segments</span>
        <div class="saved-item__ways">
          <a class="btn btn--small btn--primary" aria-label="${resuming ? "Resume" : "Type"} by segment" href="${practiceUrl(it.id, seg)}">${resuming ? "Resume" : "Type"}</a>${
        resuming ? `\n          <a class="btn btn--small" aria-label="Start over by segment" href="${practiceUrl(it.id, 0)}">Start over</a>` : ""
      }${
        count > 1 ? `\n          <button class="btn btn--small" data-id="${it.id}" data-action="segments">Choose segment</button>` : ""
      }
        </div>
      </div>
      <div class="saved-item__actions saved-item__actions--chapter">
        <span class="saved-item__how">Chapters</span>
        <div class="saved-item__ways">${
        bp
          ? `\n          <a class="btn btn--small btn--primary" data-action="chapter-resume" aria-label="Resume at ${at}" href="${resume.url}">Resume</a>` +
            `\n          <a class="btn btn--small" data-action="chapter-start" aria-label="Start over by chapter" href="${chapterUrl(it.id, 0, 0)}">Start over</a>`
          : `\n          <a class="btn btn--small btn--primary" data-action="chapter-start" aria-label="Type by chapter" href="${chapterUrl(it.id, 0, 0)}">Type</a>`
      }
          <button class="btn btn--small" data-id="${it.id}" data-action="chapters">Choose chapter</button>${
        /* This browser had no database to keep the chapter structure in
           and the text was too long to carry it in the index record, so
           what the picker shows is derived from the segments: one long
           chapter, not the document's own. Say it here rather than let
           the list quietly disagree with the file. */
        it.chaptersUnavailable
          ? `\n          <span class="saved-item__hint" data-hint="chapters-unavailable">This browser has no database for the site, so a text this long could not keep its chapters — the chapter view reads it as one text.</span>`
          : ""
      }
        </div>
      </div>
      <div class="saved-item__manage">
        <button class="btn btn--small" data-id="${it.id}" data-action="pin">${it.forLesson ? "Remove from lessons" : "Save as lesson"}</button>
        <button class="btn btn--small" data-id="${it.id}" data-action="rename">Rename</button>
        <button class="btn btn--small" data-id="${it.id}" data-action="export" aria-expanded="false" aria-controls="export-${it.id}">Export</button>
        <button class="btn btn--small" data-id="${it.id}" data-action="delete">Delete</button>
        <button class="btn btn--small" data-id="${it.id}" data-action="play" aria-expanded="false" aria-controls="play-${it.id}">Word test</button>
      </div>
      <div class="seg-picker" id="play-${it.id}" hidden></div>
      <div class="seg-picker" id="pick-${it.id}" hidden></div>
      <div class="seg-picker" id="chapters-${it.id}" hidden></div>
    </article>
  `;
}

/* The word-test form: use a saved text as a word list (repeat, random
   or shuffle), with a limit and an optional filter. Reading by segment
   and by chapter is untouched; this is a third way in. The settings
   are remembered on the saved text itself (setPlayConfig), and the
   practice link carries only "&cm=1". */
function togglePlayForm(id, btn) {
  const host = document.getElementById("play-" + id);
  if (!host) return;
  if (!host.hidden) { host.hidden = true; btn.setAttribute("aria-expanded", "false"); return; }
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
          ${opt("sections", "Sections (segments of this text)", cur.limit.kind)}
        </select></div>
      <div class="field"><label for="play-n-${id}">How many</label>
        <input id="play-n-${id}" data-play="n" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${cur.limit.n}"></div>
      <div class="field"><label for="play-filter-${id}">Word filter (optional)</label>
        <input id="play-filter-${id}" data-play="filter" type="text" maxlength="200" autocomplete="off" spellcheck="false" value="${htmlEscape(cur.filter)}" placeholder="For example, ^th or ing$">
        <span class="field__hint">A regular expression. Only the words it matches are used.</span></div>
      <p class="saved-item__hint" data-play="error" role="alert" hidden></p>
      <button class="btn btn--small btn--primary" type="submit" data-play="start">Start word test</button>
    </form>`;
  host.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  const form = host.querySelector("form");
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

/* What the list shows, to tell whether a sync changed it. */
let drawnSig = "";
const listSig = (saved, here) => JSON.stringify(saved.map((it) => [it.id, it.title, !!it.forLesson, here.has(it.id)]));
/* A sync can bring a text from another device, delete one, or mark one
   as kept here: the list is drawn again, unless a title is being edited. */
window.addEventListener("gt:synced", () => {
  if (listSig(listSaved(), deviceOnlyTexts()) === drawnSig) return;
  if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".saved-item__rename")) return;
  render();
});

/* The sample, shown on a first visit and not stored (release 191, the
   owner's answer F12 of November 24, 2026: a visit stores nothing until
   the person acts). Kept, or opened to type, it becomes the saved text
   it always was (engine/custom-sample.js). */
let offer = null;

function offerHtml(data) {
  const title = htmlEscape(`${data.title || "Sample"} (sample)`);
  const size = sizeText(countWords(data.text));
  return `
    <article class="saved-item" id="text-sample-offer">
      <div class="saved-item__head">
        <h3 class="saved-item__title">${title}</h3>
        <p class="saved-item__tags"><span class="saved-item__size">${size}</span><span class="saved-item__sample">Sample</span></p>
      </div>
      <p class="saved-item__note">A sample so you can try this out. It is not saved until you keep it or start typing it.</p>
      <div class="saved-item__actions saved-item__actions--segment">
        <span class="saved-item__how">Sample</span>
        <div class="saved-item__ways">
          <button class="btn btn--small btn--primary" type="button" data-action="sample-type">Type</button>
          <button class="btn btn--small" type="button" data-action="sample-keep">Keep</button>
        </div>
      </div>
    </article>`;
}

function wireOffer() {
  const keep = async (go) => {
    const rec = await ensureSample({ keep: true });
    offer = null;
    if (go && rec) { location.href = practiceUrl(rec.id, 0); return; }
    render();
    if (!rec) toast("The sample could not be kept. Try again in a moment.");
    else keepStorage();
  };
  list.querySelector('[data-action="sample-type"]').addEventListener("click", () => keep(true));
  list.querySelector('[data-action="sample-keep"]').addEventListener("click", () => keep(false));
}

/* Export all: every text in one file (engine/texts-backup.js). */
const tools = $("#saved-tools");
const exportAllBtn = $("#export-all");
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

function render() {
  const saved = listSaved();
  if (tools) tools.hidden = !saved.length;
  if (!saved.length) {
    if (offer) {
      list.innerHTML = offerHtml(offer);
      wireOffer();
    } else {
      list.innerHTML = '<div class="stats-empty">No saved texts yet.</div>';
    }
    return;
  }
  offer = null;
  /* Signed in, a text the account keeps on this device only is marked
     so (release 41c, 41c.2; sync/keep-marks.js). */
  const here = deviceOnlyTexts();
  drawnSig = listSig(saved, here);
  list.innerHTML = saved.map((it) => savedItemHtml(it, here)).join("");
  saved.forEach((it) => { refineResume(it.id); });
  if (saved.some((it) => typeof it.words !== "number")) countPending();
  list.querySelectorAll('[data-action="delete"]').forEach((b) => {
    b.addEventListener("click", async () => {
      const isSample = (listSaved().find((x) => x.id === b.dataset.id) || {}).sample;
      const ok = await confirmModal({
        title: isSample ? "Delete the sample text?" : "Delete this text?",
        message: isSample
          ? "It will not come back. You can always add a text of your own."
          : "The text is deleted from this browser.",
        confirmLabel: "Delete text",
        danger: true,
        typed: "delete",
      });
      if (!ok) return;
      if (deleteSaved(b.dataset.id) === false) {
        toast("The text was not deleted, and is still here. This browser would not save the change. Reload the page and try again.", "bad");
        return;
      }
      pickers.delete(b.dataset.id);
      render();
    });
  });
  list.querySelectorAll('[data-action="pin"]').forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.id;
      const it = togglePinAsLesson(id);
      if (it === false) { toast(notKept("The change to the lessons page"), "bad"); return; }
      if (it && it.forLesson) toast(`Saved "${it.title}" as a lesson, on the lessons page.`);
      /* Taking it off the lessons page can be undone, in the toast. */
      else toast("Removed from the lessons page.", null, { action: { label: "Undo", run: () => { const back = togglePinAsLesson(id); render(); if (back === false) toast(notKept("The change to the lessons page"), "bad"); else toast("Back on the lessons page."); } } });
      render();
    });
  });
  list.querySelectorAll('[data-action="segments"]').forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.id;
      togglePicker(id, document.getElementById("pick-" + id), b);
    });
  });
  list.querySelectorAll('[data-action="play"]').forEach((b) => {
    b.addEventListener("click", () => togglePlayForm(b.dataset.id, b));
  });
  list.querySelectorAll('[data-action="chapters"]').forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.id;
      toggleChapters(id, document.getElementById("chapters-" + id), b);
    });
  });

  /* Rename, inline.

     window.prompt() would have been three lines. It is also modal to
     the whole browser, is blocked outright in some embedded contexts,
     cannot be styled to match either theme, and gives a screen-reader
     user a dialog with no relationship to the card it came from. An
     input that lives in the card can be reached by Tab, is labelled by
     the title it is about to replace, and takes Enter and Escape --
     which is what someone renaming a file expects of any text field.

     openRename() re-reads the stored title rather than scraping the
     <h3>: the heading is escaped HTML and the record is the truth. */
  function openRename(id) {
    const box = document.getElementById("rename-" + id);
    const field = box && box.querySelector('[data-action="rename-field"]');
    if (!box || !field) return;
    const rec = listSaved().find((x) => x.id === id);
    field.value = rec ? rec.title : field.value;
    box.hidden = false;
    field.focus();
    field.select();
  }
  function closeRename(id, focusBack) {
    const box = document.getElementById("rename-" + id);
    if (box) box.hidden = true;
    if (focusBack) {
      const btn = list.querySelector(`[data-action="rename"][data-id="${CSS.escape(id)}"]`);
      if (btn) btn.focus();
    }
  }
  function commitRename(id) {
    const box = document.getElementById("rename-" + id);
    const field = box && box.querySelector('[data-action="rename-field"]');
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
    closeRename(id, false);
    toast(rec.title === before ? "The title is unchanged." : `Renamed to "${rec.title}".`);
    /* A full re-render is right here even though it closes an open
       picker: the title appears in the card heading, in the rename
       field's own label and in the confirm dialog, and patching three
       places by hand is how one of them goes stale. */
    render();
  }
  list.querySelectorAll('[data-action="rename"]').forEach((b) => {
    b.addEventListener("click", () => openRename(b.dataset.id));
  });

  /* Export one text, as a file to read or to add somewhere else
     (release 481). The button opens the two formats in the card, as
     Rename opens its field. */
  const exportBtn = (id) => list.querySelector(`[data-action="export"][data-id="${CSS.escape(id)}"]`);
  function setExportOpen(id, open, focusBack) {
    const box = document.getElementById("export-" + id);
    const btn = exportBtn(id);
    if (!box || !btn) return;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) box.querySelector("button").focus();
    else if (focusBack) btn.focus();
  }
  async function exportOne(id, format) {
    let out = null;
    try { out = await exportText(id, format); } catch {}
    if (!out) { toast("This text could not be read back from this browser, so there is nothing to export. Reload the page and try again.", "bad"); return; }
    saveFile(out.blob, out.name);
    setExportOpen(id, false, true);
    toast(`Exported as ${out.name}.`);
  }
  list.querySelectorAll('[data-action="export"]').forEach((b) => {
    b.addEventListener("click", () => setExportOpen(b.dataset.id, b.getAttribute("aria-expanded") !== "true", false));
  });
  list.querySelectorAll('[data-action="export-txt"]').forEach((b) => b.addEventListener("click", () => exportOne(b.dataset.id, "txt")));
  list.querySelectorAll('[data-action="export-md"]').forEach((b) => b.addEventListener("click", () => exportOne(b.dataset.id, "md")));
  list.querySelectorAll('[data-action="export-cancel"]').forEach((b) => b.addEventListener("click", () => setExportOpen(b.dataset.id, false, true)));
  list.querySelectorAll(".saved-item__export").forEach((box) => {
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); setExportOpen(box.id.slice("export-".length), false, true); } });
  });
  list.querySelectorAll('[data-action="rename-save"]').forEach((b) => {
    b.addEventListener("click", () => commitRename(b.dataset.id));
  });
  list.querySelectorAll('[data-action="rename-cancel"]').forEach((b) => {
    b.addEventListener("click", () => closeRename(b.dataset.id, true));
  });
  list.querySelectorAll('[data-action="rename-field"]').forEach((f) => {
    f.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commitRename(f.dataset.id); }
      else if (e.key === "Escape") { e.preventDefault(); closeRename(f.dataset.id, true); }
    });
  });
}

/* The results screen links back here as /custom/#pick-<id> so "choose a
   segment" is one click from finishing one, and as /custom/#chapters-<id>
   from the chapter reader's "Back to chapter list". */
function openFromHash() {
  const hash = location.hash || "";
  const seg = hash.match(/^#pick-(.+)$/);
  const chap = hash.match(/^#chapters-(.+)$/);
  const m = seg || chap;
  if (!m) return;
  const id = decodeURIComponent(m[1]);
  const host = document.getElementById((seg ? "pick-" : "chapters-") + id);
  const btn = list.querySelector(`[data-action="${seg ? "segments" : "chapters"}"][data-id="${CSS.escape(id)}"]`);
  const card = document.getElementById("text-" + id);
  if (!host || !btn) return;
  if (seg) togglePicker(id, host, btn);
  else toggleChapters(id, host, btn);
  if (card) card.scrollIntoView({ block: "start" });
}

(async () => {
  // Pull any pre-IndexedDB texts out of localStorage first, so the list
  // below reports segment counts from one place and the quota comes back.
  try { await migrateInlineToIdb(); } catch {}
  // Bodies that no saved text owns, deleted on the second look (custom-text.js).
  sweepOwnerless();
  // Brings a kept sample up to date. A first visit stores nothing: the
  // sample is shown, and stored when the person keeps it or types it.
  try { await ensureSample(); } catch {}
  try { offer = await sampleOffer(); } catch {}
  render();
  openFromHash();
})();
