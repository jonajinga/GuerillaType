/* Highlights and notes in the reader (reader/reader.js loads this once
   the text is drawn): the reader page, Read on the practice page, and
   Zen reading, which is the reader too.

   - Select words to see the bar (highlights/controller.js).
   - Keys (one-key shortcuts, so they follow the switch that turns those
     off, WCAG 2.1.4): H highlights the selection or the paragraph with
     focus, N adds a note to it, S selects by word: Left and Right move a
     word, with Shift they select, Enter opens the bar, Escape leaves.
   - Highlights and notes in the reader's row opens this text's list:
     the note on the whole text, then every highlight in reading order,
     each a button that goes to it; the ones not found in the current
     text, with Find it again; and Export.
   - Print asks whether to print the highlights and notes too.
   - A paragraph with highlights says so to a screen reader. */

import { mountHighlights, STYLE_LABELS } from "./controller.js";
import { makeSurface } from "./surface.js";
import { toRaw } from "./anchor.js";
import { getActiveId, getActive } from "../profiles.js";
import { renderNote, noteText } from "./markdown.js";
import { readerHref } from "./sources.js";
import { exportText } from "./export.js";
import { noteId } from "./fold.js";
import { icon } from "../util/icons.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const short = (s, n = 160) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };
function singleKeyOff() {
  try { const p = getActive(); return !!(p && p.preferences && p.preferences.singleKeyShortcutsOff); } catch { return false; }
}

/* The text's name for highlights: the reader's kind and id. A kind the
   reader does not know (Wikipedia's) passes straight through. */
export const textKeyOf = (kind, id) => `${kind}:${id}`;

export function attachReader(R) {
  const text = textKeyOf(R.kind, R.id);
  const chTitle = (c) => (R.isBook ? (R.book.chapters[c] && R.book.chapters[c].title) || `Chapter ${c + 1}` : "");
  /* A chapter's own text, the way the reader draws it, for looking in
     the other chapters (anchor.js, step 3). */
  const loadChapter = R.isBook ? async (c) => {
    const texts = await R.book.load(c);
    return Array.isArray(texts) ? texts.map((t) => String(t && typeof t === "object" ? t.text : t || "")).join("\n\n") : null;
  } : null;

  const ctl = mountHighlights({
    text,
    pid: () => getActiveId(),
    meta: () => ({ title: R.title || (R.doc && R.doc.title) || "", by: R.byline || "", rev: R.book && R.book.rev != null ? R.book.rev : undefined, link: R.book && R.book.link }),
    where: chTitle,
    say: R.say,
    canonical: true,
    loadChapter,
    chapters: R.isBook ? R.book.chapters.length : 1,
    describePara,
    onChange: () => { paintButton(); if (panel.open) paintPanel(); },
  });

  /* ── The chapter on the screen, as a surface ── */
  function buildSurface() {
    const segs = [];
    R.body.querySelectorAll(".reader__para").forEach((el) => {
      const i = Number(el.dataset.para);
      const lines = el.querySelectorAll(".reader__line");
      const parts = lines.length ? [...lines] : [el.querySelector(".reader__p")].filter(Boolean);
      for (const p of parts) segs.push({ el: p, para: i });
    });
    if (!segs.length) return null;
    return makeSurface(segs, { text, ch: R.chapter() });
  }
  function painted() {
    ctl.setSurface(buildSurface());
    if (!first) return;
    first = false;
    if (R.findHighlight) void goToHighlight(R.findHighlight, { fromLink: true });
  }
  let first = true;

  /* A paragraph with highlights says so (B6). */
  function describePara(per) {
    R.body.querySelectorAll(".reader__para > .hl-desc").forEach((d) => d.remove());
    for (const [i, e] of per) {
      const el = R.body.querySelector(`.reader__para[data-para="${i}"]`);
      if (!el) continue;
      const d = document.createElement("span");
      d.className = "visually-hidden hl-desc";
      d.dataset.hlUi = "";
      d.textContent = `${e.n === 1 ? "1 highlight" : `${e.n} highlights`}${e.notes ? `, ${e.notes} with a note` : ""}.`;
      el.appendChild(d);
    }
  }

  /* ── The row's button: how many ── */
  function paintButton() {
    const recs = ctl.records();
    const n = recs.filter((r) => !r.id.startsWith("n:")).length;
    const note = recs.some((r) => r.id === noteId(text));
    R.hlBtn.setAttribute("aria-label", n || note ? `Highlights and notes: ${n === 1 ? "1 highlight" : `${n} highlights`}${note ? ", and a note on the text" : ""}` : "Highlights and notes");
    R.hlBtn.dataset.count = n ? String(n) : "";
  }

  /* ── Selecting by word (S) ── */
  let selecting = false;
  function startSelect(i) {
    const el = R.body.querySelector(`.reader__para[data-para="${i}"]`);
    const seg = el && (el.querySelector(".reader__line") || el.querySelector(".reader__p"));
    if (!seg) return;
    const sel = getSelection();
    const r = document.createRange();
    const w = document.createTreeWalker(seg, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("[data-hl-ui]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const t = w.nextNode();
    if (!t) return;
    r.setStart(t, 0);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    /* Select the first word, so there is something to see. */
    try { sel.modify("extend", "forward", "word"); } catch {}
    selecting = true;
    R.root.setAttribute("data-hl-selecting", "");
    R.say(`Selecting: ${short(sel.toString(), 80)}. Shift with the arrow keys selects a word more or less; the arrow keys alone move; Enter opens the highlight bar; Escape stops.`);
  }
  function stopSelect({ keep = false } = {}) {
    selecting = false;
    R.root.removeAttribute("data-hl-selecting");
    if (!keep) { try { getSelection().removeAllRanges(); } catch {} }
  }

  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    if (selecting) {
      const sel = getSelection();
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); stopSelect(); R.say("Stopped selecting."); return true; }
      if (e.key === "Enter") {
        e.preventDefault(); e.stopImmediatePropagation();
        stopSelect({ keep: true });
        if (!ctl.openSelectionBar({ focus: true })) R.say("Nothing is selected.");
        return true;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault(); e.stopImmediatePropagation();
        const dir = e.key === "ArrowRight" ? "forward" : "backward";
        try {
          if (e.shiftKey) sel.modify("extend", dir, "word");
          else { sel.collapseToEnd(); sel.modify("move", dir, "word"); sel.modify("extend", "forward", "word"); }
        } catch {}
        R.say(short(sel.toString(), 120) || "Nothing selected.");
        return true;
      }
      if (e.key === "Tab") stopSelect({ keep: true });
      return false;
    }
    if (singleKeyOff() || e.repeat) return false;
    const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : "";
    if (k !== "h" && k !== "n" && k !== "s") return false;
    const t = e.target;
    /* Inside the reader or on the page itself, not in another control. */
    if (t && t !== document.body && !R.root.contains(t)) return false;
    if (t && t.closest && t.closest("button, a, .hl-bar")) return false;
    e.preventDefault();
    e.stopImmediatePropagation();
    const i = R.focusedPara();
    if (k === "h") void ctl.highlightNow(i);
    else if (k === "n") void ctl.noteNow(i);
    else startSelect(i);
    return true;
  }

  /* ── Going to a highlight ── */
  async function goToHighlight(id, { fromLink = false } = {}) {
    await ctl.loaded();
    const r = ctl.records().find((x) => x.id === id);
    if (!r) { if (fromLink) R.say("That highlight is not on this device."); return false; }
    if (r.lost) {
      ctl.startAttach(id);
      showAttachNote(r);
      return false;
    }
    if (R.isBook && r.ch !== R.chapter()) {
      const ok = await R.showChapter(r.ch);
      if (!ok) return false;
    }
    const p = ctl.painted().get(id);
    const s = ctl.surface();
    if (!p || !s) {
      if (fromLink) { ctl.startAttach(id); showAttachNote(r); }
      return false;
    }
    const para = s.paraAt(toRaw(s.n, p.start, p.end).start);
    R.goTo(para, true);
    const range = s.normRange(p.start, p.end);
    if (range) {
      const rect = range.getBoundingClientRect();
      if (rect.top < 80 || rect.bottom > innerHeight - 80) scrollBy({ top: rect.top - innerHeight / 3, behavior: "auto" });
    }
    ctl.focusHighlight(id);
    R.say(`Highlight: ${short(r.exact, 120)}${r.note ? `. Note: ${short(noteText(r.note), 160)}` : ""}`);
    return true;
  }
  /* Find it again: a line above the text until the passage is chosen. */
  let attachNote = null;
  function showAttachNote(r) {
    if (attachNote) attachNote.remove();
    attachNote = document.createElement("div");
    attachNote.className = "hl-attach";
    attachNote.setAttribute("role", "status");
    attachNote.innerHTML = `<p><strong>Find it again.</strong> This highlight is not in the text as it is now. Select the passage it belongs to, then choose Attach here.</p><blockquote>${esc(short(r.exact, 400))}</blockquote><button type="button" class="btn btn--small" data-stop>Stop</button>`;
    attachNote.querySelector("[data-stop]").addEventListener("click", () => { attachNote.remove(); attachNote = null; ctl.startAttach(null); });
    R.root.querySelector(".reader__text").prepend(attachNote);
  }
  addEventListener("gt:highlights-saved", () => {
    if (attachNote && !ctl.attaching()) { attachNote.remove(); attachNote = null; }
  });

  /* ── This text's list ── */
  const panel = document.createElement("dialog");
  panel.className = "info-modal hl-panel";
  panel.setAttribute("aria-labelledby", "hl-panel-title");
  document.body.appendChild(panel);
  function itemHtml(r, lost) {
    return `<li class="hl-item hl-item--${r.style || 1}${lost ? " hl-item--lost" : ""}" data-id="${esc(r.id)}">`
      + `<button type="button" class="hl-item__quote" data-go${lost ? " disabled" : ""}><span class="hl-swatch hl-swatch--${r.style || 1}" aria-hidden="true"></span><span class="visually-hidden">${esc(STYLE_LABELS[r.style || 1])}: </span><span>${esc(short(r.exact, 400))}</span></button>`
      + (r.note ? `<div class="hl-item__note note-md">${renderNote(r.note)}</div>` : "")
      + `<div class="hl-item__actions">`
      + (lost ? `<button type="button" class="btn btn--small" data-find>Find it again</button>` : `<button type="button" class="btn btn--small" data-note>${r.note ? "Edit note" : "Add a note"}</button>`)
      + `<button type="button" class="btn btn--small btn--ghost" data-del aria-label="Delete this highlight">${icon("trash-2")}<span>Delete</span></button></div></li>`;
  }
  function paintPanel() {
    const recs = ctl.records();
    const tn = recs.find((r) => r.id === noteId(text));
    const hs = recs.filter((r) => !r.id.startsWith("n:"));
    const lost = hs.filter((r) => r.lost).sort((a, b) => (a.made || "").localeCompare(b.made || ""));
    const found = hs.filter((r) => !r.lost).sort((a, b) => a.ch - b.ch || a.start - b.start);
    let list = "";
    let lastCh = -1;
    for (const r of found) {
      if (R.isBook && r.ch !== lastCh) {
        if (lastCh !== -1) list += "</ol>";
        list += `<h3 class="hl-panel__ch">${esc(chTitle(r.ch))}</h3><ol class="hl-panel__list">`;
        lastCh = r.ch;
      } else if (lastCh === -1) { list += `<ol class="hl-panel__list">`; lastCh = r.ch; }
      list += itemHtml(r, false);
    }
    if (found.length) list += "</ol>";
    const all = readerHref(text, 0) ? `<a class="btn btn--small btn--ghost" href="/highlights/">All your highlights</a>` : "";
    panel.innerHTML = `<div class="info-modal__head"><h2 class="info-modal__title" id="hl-panel-title">Highlights and notes</h2><button type="button" class="info-modal__close" aria-label="Close" data-close>×</button></div>`
      + `<div class="info-modal__body hl-panel__body">`
      + `<section class="hl-panel__text-note" aria-labelledby="hl-panel-tn"><h3 id="hl-panel-tn" class="hl-panel__h">A note on this text</h3>${tn ? `<div class="note-md">${renderNote(tn.note)}</div>` : `<p class="hl-panel__empty">None yet. One note for the whole text, beside the notes on each highlight.</p>`}<button type="button" class="btn btn--small" data-text-note>${tn ? "Edit the note" : "Write a note"}</button></section>`
      + `<section aria-labelledby="hl-panel-hs"><h3 id="hl-panel-hs" class="hl-panel__h">${found.length === 1 ? "1 highlight" : `${found.length} highlights`}</h3>`
      + (found.length ? list : `<p class="hl-panel__empty">None yet. Select words in the text and choose a style, or press <kbd>H</kbd> on a paragraph.</p>`)
      + `</section>`
      + (lost.length ? `<section aria-labelledby="hl-panel-lost"><h3 id="hl-panel-lost" class="hl-panel__h">Not found in the current text</h3><p class="hl-panel__empty">The text changed since these were made. Each is kept with its words and its note: Find it again, then select the passage it belongs to.</p><ol class="hl-panel__list">${lost.map((r) => itemHtml(r, true)).join("")}</ol></section>` : "")
      + `<div class="hl-panel__foot">${hs.length || tn ? `<button type="button" class="btn btn--small" data-export="md">${icon("download")}<span>Export as Markdown</span></button><button type="button" class="btn btn--small" data-export="txt">${icon("download")}<span>Export as plain text</span></button>` : ""}${all}</div>`
      + `</div>`;
  }
  let panelFocus = null;
  function openPanel() {
    paintPanel();
    panelFocus = document.activeElement;
    if (!panel.open) panel.showModal();
    const go = panel.querySelector("[data-go]:not(:disabled)") || panel.querySelector("[data-text-note]");
    if (go) go.focus();
  }
  R.hlBtn.addEventListener("click", openPanel);
  panel.addEventListener("click", async (e) => {
    if (e.target === panel) { panel.close(); return; }
    const b = e.target.closest("button");
    if (!b) return;
    const li = b.closest(".hl-item");
    const id = li && li.dataset.id;
    if (b.hasAttribute("data-close")) panel.close();
    else if (b.hasAttribute("data-text-note")) { panel.close(); ctl.showTextNote(); }
    else if (b.hasAttribute("data-go")) { panelFocus = null; panel.close(); await goToHighlight(id); }
    else if (b.hasAttribute("data-note")) { panel.close(); ctl.showNote(id); }
    else if (b.hasAttribute("data-find")) { panelFocus = null; panel.close(); await goToHighlight(id); }
    else if (b.hasAttribute("data-del")) {
      const next = li.nextElementSibling || li.previousElementSibling;
      await ctl.del(id);
      paintPanel();
      const target = next && panel.querySelector(`.hl-item[data-id="${CSS.escape(next.dataset.id)}"] [data-go]`);
      (target || panel.querySelector("[data-text-note]")).focus();
    } else if (b.dataset.export) {
      exportText(ctl.records(), { text, title: R.title, by: R.byline, where: chTitle }, b.dataset.export);
    }
  });
  panel.addEventListener("close", () => { if (panelFocus && panelFocus.isConnected) panelFocus.focus({ preventScroll: true }); panelFocus = null; });

  /* ── Print ── */
  const printDlg = document.createElement("dialog");
  printDlg.className = "info-modal info-modal--confirm hl-print";
  printDlg.setAttribute("aria-labelledby", "hl-print-title");
  printDlg.innerHTML = `<div class="info-modal__head"><h2 class="info-modal__title" id="hl-print-title">Print</h2><button type="button" class="info-modal__close" aria-label="Close" data-close>×</button></div><div class="info-modal__body"><p class="info-modal__message">Print the text alone, or with your highlights underlined and your notes after it.</p><div class="info-modal__actions"><button type="button" class="btn" data-plain>The text alone</button><button type="button" class="btn btn--primary" data-with>With my highlights and notes</button></div></div>`;
  document.body.appendChild(printDlg);
  const html = document.documentElement;
  let printNotes = null;
  function printWith(withHl) {
    if (printDlg.open) printDlg.close();
    if (withHl) {
      html.setAttribute("data-print-hl", "");
      const pm = ctl.painted();
      const noted = ctl.records().filter((r) => r.note && pm.has(r.id)).sort((a, b) => pm.get(a.id).start - pm.get(b.id).start);
      noted.forEach((r, k) => { const m = R.body.querySelector(`.hl-note-mark[data-hl-id="${CSS.escape(r.id)}"]`); if (m) m.dataset.n = String(k + 1); });
      const tn = ctl.records().find((r) => r.id === noteId(text));
      if (noted.length || tn) {
        printNotes = document.createElement("section");
        printNotes.className = "reader__print-notes";
        printNotes.dataset.hlUi = "";
        printNotes.innerHTML = `<h2>Notes</h2>${tn ? `<div class="note-md">${renderNote(tn.note)}</div>` : ""}${noted.length ? `<ol>${noted.map((r) => `<li><p class="reader__print-quote">“${esc(short(r.exact, 200))}”</p><div class="note-md">${renderNote(r.note)}</div></li>`).join("")}</ol>` : ""}`;
        R.body.after(printNotes);
      }
    } else {
      html.setAttribute("data-print-plain", "");
      ctl.setSurface(null);
    }
    setTimeout(() => window.print(), 30);
  }
  const afterPrint = () => {
    const wasPlain = html.hasAttribute("data-print-plain");
    html.removeAttribute("data-print-hl");
    html.removeAttribute("data-print-plain");
    if (printNotes) { printNotes.remove(); printNotes = null; }
    R.body.querySelectorAll(".hl-note-mark[data-n]").forEach((m) => delete m.dataset.n);
    if (wasPlain) ctl.setSurface(buildSurface());
  };
  addEventListener("afterprint", afterPrint);
  printDlg.addEventListener("click", (e) => {
    if (e.target === printDlg || e.target.closest("[data-close]")) { printDlg.close(); return; }
    if (e.target.closest("[data-plain]")) printWith(false);
    else if (e.target.closest("[data-with]")) printWith(true);
  });
  function print() {
    const has = ctl.records().length > 0;
    if (!has) { window.print(); return; }
    printDlg.showModal();
    setTimeout(() => printDlg.querySelector("[data-with]").focus(), 20);
  }

  void ctl.loaded().then(paintButton);
  painted();

  return {
    painted,
    tap: (e) => (selecting ? false : ctl.tapAt(e)),
    busy: () => selecting || ctl.busy(),
    key,
    print,
    controller: ctl,
    goToHighlight,
    destroy() {
      ctl.destroy();
      panel.remove();
      printDlg.remove();
      removeEventListener("afterprint", afterPrint);
      if (attachNote) attachNote.remove();
      R.root.removeAttribute("data-hl-selecting");
    },
  };
}
