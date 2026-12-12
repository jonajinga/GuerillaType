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

   A text has one place (release 483): where the reader stopped, which
   the practice page keeps in the profile. Where you left off goes
   there, and a part is one paragraph. */

import {
  listSaved, migrateInlineToIdb, getChapters,
  getSaved, countWords, fillWordCounts, sweepOwnerless,
} from "../engine/custom-text.js";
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
import { nf, plural, placeUrl, textUrl, ADD_URL } from "./texts-shared.js";
import { infoOf as placeInfo } from "./text-place.js";

const list = $("#saved-list");
const leftOff = $("#left-off");
const exportAllBtn = $("#export-all");

/* ── Texts and Word lists ───────────────────────────────────────────
   Two views of one page, one at a time. The address says which: the
   word lists are #word-lists (and the older #word-lists-title and
   #wl-form still land there); choosing a view writes it without adding
   a step to the history. Done here, before anything is drawn, so the
   word lists' own script finds its form on screen. */
const viewTexts = $("#view-texts");
const viewLists = $("#word-lists");
const viewRadios = [...document.querySelectorAll('input[name="texts-view"]')];
const WORD_LISTS_HASH = /^#(word-lists|word-lists-title|wl-[\w-]*)$/;
const viewOfHash = () => (WORD_LISTS_HASH.test(location.hash || "") ? "word-lists" : "texts");
function showView(which, { writeHash = false } = {}) {
  const lists = which === "word-lists";
  if (viewTexts) viewTexts.hidden = lists;
  if (viewLists) viewLists.hidden = !lists;
  for (const r of viewRadios) r.checked = r.value === which;
  if (writeHash) {
    try { history.replaceState(history.state, "", location.pathname + location.search + (lists ? "#word-lists" : "")); } catch {}
  }
}
for (const r of viewRadios) r.addEventListener("change", () => { if (r.checked) showView(r.value, { writeHash: true }); });
if (!oldHashGoes()) showView(viewOfHash());
window.addEventListener("hashchange", () => {
  if (oldHashGoes()) return;
  showView(viewOfHash());
  /* A link to #word-lists from this very page lands on the form, as a
     load of the address does (pages/word-lists-ui.js). */
  const first = location.hash === "#word-lists" ? $("#wl-name") : null;
  if (first) first.focus({ preventScroll: true });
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
function savedItemHtml(it, here) {
  const inf = infoOf(it);
  const title = htmlEscape(it.title);
  const chCount = inf.chCount;
  return `
    <article class="saved-item saved-row${it.forLesson ? " is-pinned" : ""}" id="text-${it.id}"${chCount ? ` data-chap-count="${chCount}"` : ""}>
      <a class="saved-item__main saved-item__link" href="${textUrl(it.id)}">
        <span class="saved-item__head">
          <h3 class="saved-item__title">${title}</h3>
          <span class="saved-item__tags"><span class="saved-item__size">${sizeText(it.words)}</span><span class="saved-item__chapmeta">${chCount > 1 ? ` · ${nf.format(chCount)} chapters` : ""}</span>${
          it.forLesson ? '<span class="saved-item__pin">Saved as lesson</span>' : ""
        }${it.sample ? '<span class="saved-item__sample">Sample</span>' : ""}${
          here && here.has(it.id) ? '<span class="saved-item__here">On this device only</span>' : ""
        }</span>
        </span>
        <span class="saved-item__side">${factHtml(inf)}</span>
      </a>${
        it.sample ? '\n      <p class="saved-item__note">A sample so you can try this out. Open it to type it by page or by part. Delete it and it stays gone.</p>' : ""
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
  chapterCache.set(id, chapters);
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
  leftOff.hidden = !best;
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
  /* The chapter for a text of more than one; the part for a text of one,
     where a chapter says nothing. */
  const place = inf.chCount > 1
    ? `Chapter ${nf.format(inf.resume.ch + 1)}/${nf.format(inf.chCount)}`
    : `Part ${nf.format(inf.partNo)}/${nf.format(inf.count)}`;
  const left = inf.done ? "finished" : leftText(it, inf);
  $("#left-off-line").textContent = [place, left].filter(Boolean).join(" · ");
  const go = $("#left-off-go");
  go.setAttribute("href", inf.url);
  go.setAttribute("aria-label", `Continue ${it.title}`);
}

/* What the list shows, to tell whether a sync changed it. */
let drawnSig = "";
const listSig = (saved, here) => JSON.stringify(saved.map((it) => [it.id, it.title, !!it.forLesson, here.has(it.id)]));
/* A sync can bring a text from another device, delete one, or mark one
   as kept here: the list is drawn again. */
window.addEventListener("gt:synced", () => {
  if (listSig(listSaved(), deviceOnlyTexts()) === drawnSig) return;
  render();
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
          <button class="btn btn--small btn--primary" type="button" data-action="sample-type">Type</button>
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

function render() {
  const saved = listSaved();
  /* Export all is shown when there is a text to save. */
  if (exportAllBtn) exportAllBtn.hidden = !saved.length;
  if (!saved.length) {
    if (leftOff) leftOff.hidden = true;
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
  list.innerHTML = saved.map((it) => savedItemHtml(it, here)).join("");
  paintLeftOff();
  saved.forEach((it) => { refineText(it.id); });
  if (saved.some((it) => typeof it.words !== "number")) countPending();
}

/* The old addresses of a text's pickers, /texts/#chapters-<id> and
   /texts/#pick-<id> (the practice page's links back to this page before
   release 484, and any a person kept), go on to the text's page, where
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
  /* Texts saved before release 483 move to where texts are kept now, one
     after another behind the list; the list is drawn once more if any
     moved, for the counts a part is. */
  try {
    if ((await moveAll()) > 0) render();
  } catch {}
})();
