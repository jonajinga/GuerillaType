/* A text's page (/texts/text/#<id>; plans/your-texts.md, "A text's page",
   release 5). One built page serves every text of yours: the id rides
   after the #, so no id reaches a server log, and this fills the shell
   (src/texts-text.njk) from what this browser keeps, and follows the
   hash. With no id, or an id this browser does not have, it says so in
   a sentence and links back to Your texts.

   Top to bottom: the title and More (Start over, Edit, Duplicate, Move
   to folder, Rename, Export, Remove: pages/text-more.js); Continue, beside a bar and one
   line ("Chapter 4/15 · 38%"); four numbers (Speed, Accuracy, Typed,
   Left), each with a tooltip that says how it is worked out; Speed by
   chapter; the contents; Ways to type (a passage, Hard words, Dictation, the word
   test) with How much at a time; and Save as lesson, a switch.

   The numbers are the totals of the runs of this text
   (engine/text-stats.js), kept on this device. They are drawn by the
   cards and the chart of a work's page (pages/work-typing.js). Where
   the person is comes from the one place a text has (pages/text-place.js).
   Nothing about a text is sent anywhere, and the document's title stays
   "Your text": an analytics tracker sends it. */

import { getSaved, getChapters, togglePinAsLesson, notKept, listRemoved, setPace, PACES } from "../engine/custom-text.js";
import { REMOVED_KEEP_DAYS, HARD_WORDS_MIN } from "../engine/limits.js";
import { recoverList } from "../engine/texts-move.js";
import { textTotals, hardWords } from "../engine/text-stats.js";
import { PARAS_PER_PAGE } from "../engine/chapter-detect.js";
import { getActive } from "../profiles.js";
import { speedNow } from "../util/time-fill.js";
import { shortDuration, typeMinutes } from "../util/time-text.js";
import { speedUnit, speedValue, speedText } from "../util/speed-unit.js";
import { wholeAccuracy } from "../util/number-look.js";
import { menuButton } from "../util/menu-button.js";
import { toast, htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { countHtml } from "../util/short-count.js";
import { signedInAccount, readKeep, deviceOnlyTexts, capsFor } from "../sync/keep-marks.js";
import { workCard, drawSpeedByChapter, timeWords } from "./work-typing.js";
import { nf, plural, chapterUrl, partUrl, takeSaid } from "./texts-shared.js";
import { infoOf, pagesIn, typedByChapter, runUrl } from "./text-place.js";
import {
  menuItemsHtml, openStateOf, closePanels, togglePlayForm, openRename, closeRename, commitRename,
  setExportOpen, exportOne, sendOne, removeText, startOverText,
  setMoveOpen, moveTo, moveToNew, editText, duplicate,
} from "./text-more.js";
import { folderOf } from "../engine/text-folders.js";
import { kindOf, typedChapters, KIND_LABEL } from "../engine/text-kind.js";

const $ = (id) => document.getElementById(id);
/* Rows of the contents drawn at first, and added by each press of Show more. */
const ROWS_AT_A_TIME = 60;

const idFromHash = () => {
  try { return decodeURIComponent((location.hash || "").slice(1)); } catch { return ""; }
};

/* The reason a text is kept on this device only, in the words the
   account's own notes give (sync/keep-marks.js: `away` says why, `own`
   says whose it is). Empty when it is not marked. */
function deviceOnlyReason(id) {
  if (!deviceOnlyTexts().has(id)) return "";
  const acct = signedInAccount();
  const s = readKeep();
  const why = (s.away[acct] || {})[id];
  /* The caps in force for this account: the smaller of the site's and the
     account service's (sync/keep-marks.js, keepCaps). */
  const caps = capsFor(acct);
  if (why === "cap") return `This text is longer than an account keeps (${nf.format(caps.text)} characters), so it stays in this browser.`;
  if (why === "full") return `Your account has no room left for it (it keeps ${nf.format(caps.account)} characters in all), so this text stays in this browser.`;
  if (why === "left") return "You took it out of your account on another device, so it stays in this browser.";
  return "It belongs to another account, so it stays in this browser.";
}

/* ── The four numbers ───────────────────────────────────────────── */
function numbersHtml(it, inf, chapters, t) {
  const unit = speedUnit();
  const none = (label, tip) => workCard(label, "None yet", "", "", tip);
  const runs = t ? t.runs : 0;
  const nruns = plural(runs, "run");
  const speed = t
    ? workCard("Speed", speedValue(t.wpm, unit), `Best ${speedValue(t.best, unit)} ${unit}`, unit,
        runs === 1 ? "The speed of your 1 run in this text." : `The average of your ${nf.format(runs)} runs in this text.`)
    : none("Speed", "The average speed of your runs in this text.");
  const accuracy = t
    ? workCard("Accuracy", `${wholeAccuracy(t.acc)}%`, plural(t.errors, "mistake"), "",
        runs === 1 ? "The share of keys you typed correctly in your 1 run in this text." : `The share of keys you typed correctly, averaged over your ${nf.format(runs)} runs in this text.`)
    : none("Accuracy", "The share of keys you typed correctly, averaged over your runs in this text.");
  const typed = t
    ? workCard("Typed", timeWords(t.ms), nruns, "", "The time you have spent typing this text.")
    : none("Typed", "The time you have spent typing this text.");

  /* Left: the untyped share, at the speed of this text's runs, and at the
     recent speed until it has any. */
  const own = !!(t && t.wpm > 0);
  const now = speedNow();
  const wpm = own ? t.wpm : now.wpm;
  const chars = Number(it.bytes) || chapters.reduce((n, c) => n + (c.paragraphs || []).reduce((m, p) => m + String(p.text || "").length, 0), 0);
  const leftChars = Math.round(chars * (1 - inf.frac));
  const tip = own
    ? "What is left, at your speed in this text."
    : "What is left, at your recent speed, until you have typed some of this text.";
  const left = inf.done
    ? workCard("Left", "Done", "", "", tip)
    : workCard("Left", shortDuration(typeMinutes(leftChars, wpm)), `At ${speedText(wpm, unit)}`, "", tip);
  return speed + accuracy + typed + left;
}

/* ── Contents ───────────────────────────────────────────────────── */
let rowsShown = { id: null, n: ROWS_AT_A_TIME };
let rowModel = []; // [{ href, label, state, side, current }]

function buildRows(it, inf, chapters, t) {
  const id = it.id;
  const pace = inf.pace;
  const unit = speedUnit();
  const typed = typedByChapter(id, chapters);
  const stat = new Map((t ? t.chapters : []).map((c) => [c.ch, c]));
  const rows = [];
  const doneSide = (extra = "") => `<span class="tp-row__done">${icon("check")}<span class="visually-hidden">Typed</span></span>${extra}`;
  const barSide = (got, paras, label) => {
    const pct = Math.max(1, Math.min(99, Math.floor((got / paras) * 100)));
    return `<span class="tt-textbar tp-row__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-valuetext="${pct}% typed" aria-label="Typed in ${htmlEscape(label)}"><span class="tt-textbar__fill" style="width:${pct}%"></span></span>`;
  };
  if (chapters.length > 1) {
    chapters.forEach((c, i) => {
      const paras = (c.paragraphs || []).length;
      const got = typed.byChapter.get(i) || 0;
      const done = paras > 0 && got >= paras;
      const label = c.title || `Chapter ${i + 1}`;
      let side;
      if (done) {
        const s = stat.get(i);
        side = doneSide(s ? `<span class="tp-row__stat">${htmlEscape(speedValue(s.wpm, unit))} ${htmlEscape(unit)} · ${wholeAccuracy(s.acc)}%</span>` : "");
      } else if (got > 0) {
        side = barSide(got, paras, label);
      } else {
        side = `<span class="tp-row__pages">${htmlEscape(pace === "part" ? plural(paras, "part") : plural(pagesIn(c), "page"))}</span>`;
      }
      rows.push({ n: i + 1, href: runUrl(id, pace, i, chapters), label, side, current: inf.has && inf.resume.ch === i });
    });
  } else if (chapters.length === 1) {
    const c = chapters[0];
    const paras = (c.paragraphs || []).length;
    if (pace === "chapter") {
      /* A text of one chapter, typed a chapter at a time: the one row. */
      const got = typed.byChapter.get(0) || 0;
      const label = c.title || "Chapter 1";
      const side = paras > 0 && got >= paras ? doneSide() : got > 0 ? barSide(got, paras, label) : "";
      rows.push({ n: 1, href: chapterUrl(id, 0, 0), label, side, current: inf.has });
    } else if (pace === "part") {
      for (let k = 0; k < paras; k++) {
        const pid = c.paragraphs[k] && c.paragraphs[k].id != null ? c.paragraphs[k].id : `p${k}`;
        rows.push({ n: k + 1, href: partUrl(id, 0, pid), label: `Part ${nf.format(k + 1)}`, side: typed.has(0, k) ? doneSide() : "", current: inf.has && inf.resume.para === k });
      }
    } else {
      const pages = pagesIn(c);
      for (let k = 0; k < pages; k++) {
        const from = k * PARAS_PER_PAGE, to = Math.min(paras, from + PARAS_PER_PAGE);
        let all = to > from;
        for (let p = from; p < to && all; p++) if (!typed.has(0, p)) all = false;
        rows.push({ n: k + 1, href: chapterUrl(id, 0, k), label: `Page ${nf.format(k + 1)}`, side: all ? doneSide() : "", current: inf.has && inf.resume.page === k });
      }
    }
  }
  return rows;
}

function rowHtml(r) {
  return `<li><a class="tp-row${r.current ? " is-current" : ""}" href="${r.href}"${r.current ? ' aria-current="true"' : ""}>`
    + `<span class="tp-row__n">${nf.format(r.n)}</span><span class="tp-row__name" dir="auto">${htmlEscape(r.label)}</span><span class="tp-row__side">${r.side}</span></a></li>`;
}

function paintRows({ focusFrom = -1 } = {}) {
  const ol = $("tp-rows");
  const more = $("tp-more-rows");
  const shown = Math.min(rowsShown.n, rowModel.length);
  ol.innerHTML = rowModel.slice(0, shown).map(rowHtml).join("");
  const left = rowModel.length - shown;
  more.hidden = left <= 0;
  if (left > 0) $("tp-show-more").textContent = `Show ${nf.format(Math.min(ROWS_AT_A_TIME, left))} more`;
  if (focusFrom >= 0) { const a = ol.querySelectorAll("a.tp-row")[focusFrom]; if (a) a.focus({ preventScroll: false }); }
}

/* ── Ways to type ───────────────────────────────────────────────── */
const PACE_HELP = {
  page: "A page is six paragraphs.",
  chapter: "A chapter is the whole chapter, as one run.",
  part: "A part is one paragraph.",
};
/* The addresses name the text by its id and say how it is typed: nothing
   of its words or its title. The practice page reads the words from this
   browser's own store. */
const dictationUrl = (id) => `/dictation/#text-${encodeURIComponent(id)}`;
const waysUrl = (id, cm) => `/practice/?mode=custom&custom=${encodeURIComponent(id)}&cm=${cm}`;

function drawWays(it, inf) {
  const id = it.id;
  $("tp-way-passage").setAttribute("href", waysUrl(id, "p"));

  const hard = hardWords(getActive(), id);
  const row = $("tp-way-hard");
  const sub = $("tp-way-hard-sub");
  if (hard.length >= HARD_WORDS_MIN) {
    row.setAttribute("href", waysUrl(id, "h"));
    row.removeAttribute("aria-disabled");
    sub.textContent = `${plural(hard.length, "word")} you missed most, as a short drill.`;
  } else {
    row.removeAttribute("href");
    row.setAttribute("aria-disabled", "true");
    sub.textContent = "Miss a few words and they are listed here.";
  }

  /* Dictation (release 505) is offered for prose, verse and a list, not for
     code: a voice cannot say code. The text rides after the # of the
     dictation page, so no server sees it. */
  const dict = $("tp-way-dictation");
  dict.closest("li").hidden = kindOf(it) === "code";
  dict.setAttribute("href", dictationUrl(id));

  /* How much at a time: the radio of the text's pace is the checked one. */
  for (const r of document.querySelectorAll("#tp-pace input[data-pace]")) r.checked = r.value === inf.pace;
  $("tp-pace-help").textContent = PACE_HELP[inf.pace];
}

/* ── Drawing the page ───────────────────────────────────────────── */
let currentId = "";
let drawToken = 0;
let menuBound = false;

/* The sentence for a text this page cannot show. The text may be one
   removed a while ago, which Removed texts still holds (release 488). */
const MISSING_HTML = $("tp-missing") ? $("tp-missing").innerHTML : "";
function showMissing(id) {
  const kept = id && listRemoved().some((x) => x.id === id);
  $("tp-missing").innerHTML = kept
    ? `That text was removed. You can put it back from <a href="/texts/#removed">Removed texts</a>, which keeps a text for ${REMOVED_KEEP_DAYS} days.`
    : MISSING_HTML;
  $("tp-missing").hidden = false;
  $("tp-body").hidden = true;
  $("tp-more-wrap").hidden = true;
  $("tp-title").textContent = "Your text";
  currentId = "";
}

async function render() {
  const token = ++drawToken;
  const id = idFromHash();
  if (id !== currentId) { closePanels(); rowsShown = { id, n: ROWS_AT_A_TIME }; }
  if (!id) { showMissing(); return; }
  let it = getSaved(id);
  if (!it) {
    /* A browser that cleared the list and left the database: the texts
       come back onto the list first (engine/texts-move.js). */
    try { await recoverList(); } catch {}
    if (token !== drawToken) return;
    it = getSaved(id);
  }
  if (!it) { showMissing(id); return; }
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (token !== drawToken) return;
  it = getSaved(id);
  if (!it) { showMissing(id); return; }
  currentId = id;
  /* A place is an offset in the typed words, which leave a line's
     indentation out (engine/text-kind.js). */
  draw(it, typedChapters(chapters, kindOf(it)));
  /* Arriving from Edit or Duplicate: what was done is said, and focus is
     on the title, so a keyboard or a screen reader starts at the top. */
  const said = takeSaid();
  if (said) {
    const h = $("tp-title");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    toast(said);
  }
}

function draw(it, chapters) {
  const id = it.id;
  const inf = infoOf(it, chapters.length ? chapters : null);
  const t = textTotals(getActive(), id);
  $("tp-missing").hidden = true;
  $("tp-body").hidden = false;
  $("tp-title").textContent = it.title;

  /* More */
  $("tp-more-wrap").hidden = false;
  $("tp-menu").innerHTML = menuItemsHtml(it, inf.has, openStateOf());
  if (!menuBound) { menuButton($("tp-more"), $("tp-menu")); menuBound = true; }

  /* The folder it is in, one quiet line under the title */
  const folder = $("tp-folder");
  const inFolder = folderOf(it);
  folder.hidden = !inFolder;
  folder.textContent = "";
  if (inFolder) {
    const k = document.createElement("span");
    k.className = "visually-hidden";
    k.textContent = "Folder: ";
    folder.append(k, document.createTextNode(inFolder));
  }

  /* How it is typed, when it is not prose (release 10): one short fact. */
  const kindEl = $("tp-kind");
  const kind = kindOf(it);
  kindEl.hidden = kind === "prose";
  kindEl.textContent = kind === "prose" ? "" : `Kind: ${KIND_LABEL[kind]}`;

  /* Where the account keeps it */
  const here = $("tp-here");
  const why = deviceOnlyReason(id);
  here.hidden = !why;
  if (why) here.setAttribute("data-tip", why); else here.removeAttribute("data-tip");

  /* Continue, the bar and the line. A finished text is typed again from
     its start; any other goes on from the place. */
  const go = $("tp-continue");
  go.textContent = inf.done ? "Type again" : inf.has ? "Continue" : "Start";
  go.setAttribute("href", inf.done ? runUrl(id, inf.pace, 0, chapters) : inf.url);
  go.setAttribute("aria-label", `${go.textContent} ${it.title}`);
  const bar = $("tp-bar");
  bar.setAttribute("aria-valuenow", String(inf.pct));
  bar.setAttribute("aria-valuetext", inf.done ? "Finished" : `${inf.pct}% typed`);
  bar.setAttribute("aria-label", `Progress in ${it.title}`);
  bar.firstElementChild.style.width = `${inf.pct}%`;
  /* "Chapter 4/15" to the eye, "Chapter 4 of 15" to a screen reader
     (util/short-count.js); "Page 2/5" and "Part 12/481" the same way. The
     unit follows how much is typed at a time (release 491). */
  const w = inf.where;
  $("tp-line").innerHTML = `${w.unit} ${countHtml(w.n, w.total)} · ${inf.pct}%`;

  drawWays(it, inf);

  /* The numbers and Speed by chapter */
  $("tp-typing").querySelector("[data-wt-cards]").innerHTML = numbersHtml(it, inf, chapters, t);
  drawSpeedByChapter($("tp-typing").querySelector("[data-wt-chart]"), t ? t.chapters : [], { total: chapters.length, noun: "chapter" });

  /* Contents */
  const ol = $("tp-rows");
  if (!chapters.length) {
    rowModel = [];
    ol.innerHTML = '<li class="tp-rows__none">This text could not be read back from this browser. Add it again from Add a text.</li>';
    $("tp-more-rows").hidden = true;
  } else {
    rowModel = buildRows(it, inf, chapters, t);
    /* Enough rows to show where the place is. */
    const cur = rowModel.findIndex((r) => r.current);
    if (cur >= 0) rowsShown.n = Math.max(rowsShown.n, cur + 1);
    paintRows();
  }

  /* Save as lesson */
  $("tp-lesson").setAttribute("aria-checked", it.forLesson ? "true" : "false");
}

/* ── What the buttons do ────────────────────────────────────────── */

document.addEventListener("click", (e) => {
  /* Only this page's own controls: the menu in the header and the page's body. */
  const t = e.target.closest && e.target.closest("[data-action], #tp-lesson, #tp-show-more");
  if (!t || !t.closest("#tp, #tp-menu")) return;
  const id = currentId;
  if (t.id === "tp-lesson") { toggleLesson(id); return; }
  if (t.id === "tp-show-more") {
    const before = Math.min(rowsShown.n, rowModel.length);
    rowsShown.n += ROWS_AT_A_TIME;
    paintRows({ focusFrom: before });
    return;
  }
  if (!id) return;
  switch (t.dataset.action) {
    case "start-over": startOverText(id, render); break;
    case "remove": removeText(id); break;
    case "play": togglePlayForm(id, t); break;
    case "rename": openRename(id); break;
    case "edit": editText(id); break;
    case "duplicate": duplicate(id); break;
    case "export": setExportOpen($("tp-export").hidden, false); break;
    case "export-txt": exportOne(id, "txt"); break;
    case "export-md": exportOne(id, "md"); break;
    case "send": sendOne(id); break;
    case "export-cancel": setExportOpen(false, true); break;
    case "rename-save": commitRename(id, render); break;
    case "rename-cancel": closeRename(true); break;
    case "folder": setMoveOpen(id, $("tp-move").hidden, false); break;
    case "move-new": moveToNew(id, render); break;
    case "move-done": setMoveOpen(id, false, true); break;
    default: break;
  }
});
/* A folder chosen moves the text at once; so does a choice of how much to
   type at a time. The place and the typed marks are not touched: only the
   record's `pace`, and what is drawn from it. */
document.addEventListener("change", (e) => {
  const f = e.target;
  if (f && f.dataset && f.dataset.action === "move-to" && currentId) moveTo(currentId, f.value, render);
  if (f && f.matches && f.matches("#tp-pace input[data-pace]") && currentId && PACES.includes(f.value)) {
    if (setPace(currentId, f.value) === false) toast(notKept("The change to how much you type at a time"), "bad");
    render();
  }
});
document.addEventListener("keydown", (e) => {
  const f = e.target;
  const mv = f && f.closest && f.closest("#tp-move");
  if (mv) {
    if (e.key === "Escape") { e.preventDefault(); setMoveOpen(currentId, false, true); return; }
    if (e.key === "Enter" && f.dataset.action === "move-new-field") { e.preventDefault(); moveToNew(currentId, render); return; }
  }
  if (f && f.dataset && f.dataset.action === "rename-field") {
    if (e.key === "Enter") { e.preventDefault(); commitRename(currentId, render); }
    else if (e.key === "Escape") { e.preventDefault(); closeRename(true); }
    return;
  }
  const box = f && f.closest && f.closest("#tp-export");
  if (box && e.key === "Escape") { e.preventDefault(); setExportOpen(false, true); }
});

/* Save as lesson is a switch: it lists the text under Lessons and takes
   it off again. A write the browser refuses is said, and the switch
   stays as stored. */
function toggleLesson(id) {
  const sw = $("tp-lesson");
  if (!id) return;
  const it = togglePinAsLesson(id);
  if (it === false) toast(notKept("The change to the lessons page"), "bad");
  const now = getSaved(id);
  sw.setAttribute("aria-checked", now && now.forLesson ? "true" : "false");
}

window.addEventListener("hashchange", () => { render(); });
/* A sync can bring a text from another device, or take one away. */
window.addEventListener("gt:synced", () => {
  const a = document.activeElement;
  if (a && a.closest && a.closest("#tp-rename, #tp-play, #tp-move")) return;
  render();
});

render();
