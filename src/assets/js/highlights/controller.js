/* Highlights on one text as it is drawn: finding them in the chapter on
   the screen, drawing them, and making, restyling, noting, copying and
   deleting them from a selection or a tap (notes/reading-features-plan.md,
   B2, B6; the owner's answers of 7 November 2026).

   The reader (highlights/reader-hl.js) and the practice page
   (highlights/practice-hl.js) each make one, and hand it the chapter on
   the screen as a surface (highlights/surface.js) every time they draw
   it again.

   The bar. Selecting text shows a small bar: the four styles, Note,
   Copy; on a highlight also Delete. On a computer it sits under the
   selection (over it when there is no room below), so it never covers
   what was selected; on a phone it sits at the foot of the screen, clear
   of the system's own selection menu and handles. It is a toolbar: one
   Tab stop, the arrow keys move along it, Escape closes it.

   Across paragraphs, never across chapters (a surface is one chapter),
   and never over another highlight: a selection that takes in part of
   one makes one highlight of the two, in the style chosen, with both
   notes. */

import { describe, find, findIn, normalize, toRaw, toNorm, overlaps } from "./anchor.js";
import { newId, noteId } from "./fold.js";
import * as store from "./store.js";
import { makePainter } from "./surface.js";
import { renderNote, noteText } from "./markdown.js";
import { sourceOf } from "./sources.js";
import { icon } from "../util/icons.js";
import { toast } from "../util/dom.js";
import { hasStoredProfiles, updateActive } from "../profiles.js";

export const STYLE_LABELS = { 1: "Solid line", 2: "Double line", 3: "Dotted line", 4: "Wavy line" };
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const words = (s) => (String(s).match(/\S+/g) || []).length;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
const phoneLike = () => typeof matchMedia === "function" && (matchMedia("(pointer: coarse)").matches || matchMedia("(max-width: 640px)").matches);
const short = (s, n = 60) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };

let uidSeq = 0;

/* opts:
     text          the text's name, "<kind>:<id>"
     meta()        { title, by } for the records and for Copy
     where(ch)     a chapter's name, for the records and for Copy
     pid()         the profile open now
     enabled()     may highlights be made now (the practice page: no run)
     say(msg)      tell a screen reader
     loadChapter(ch) -> Promise<raw text or null>, and chapters: count,
                   so a highlight not found in its chapter is looked for
                   in the others (a book split again)
     onChange(recs) the records changed (a panel draws them again)
     typing()      the practice page during a run: draw as underlines
     onEdit(rec)   a highlight was opened from its note mark (optional) */
export function mountHighlights(opts) {
  const o = opts;
  const uid = ++uidSeq;
  const painter = makePainter();
  let surface = null;
  let recs = [];          // the live records of this text
  let painted = new Map(); // id -> { start, end } in the matching form of the surface
  let loaded = null;
  let destroyed = false;
  let open = null;        // { kind: "selection", start, end } or { kind: "highlight", id }
  let attaching = null;   // the id of a highlight being found again
  let lastSelAt = 0;      // when a selection last ended inside the text
  const text = o.text;
  /* The profile to write into. A visitor who has saved nothing yet has a
     Default held in memory only (profiles.js); a highlight is a save, so
     it stores that Default first, or the next page would hand out
     another one and the highlight would belong to nobody. */
  const wpid = () => { if (!hasStoredProfiles()) updateActive((p) => p); return o.pid(); };

  /* ── The records ── */
  async function load() {
    try { recs = await store.listFor(o.pid(), text); } catch { recs = []; }
    if (destroyed) return;
    paint();
    if (o.onChange) o.onChange(recs);
  }
  loaded = load();
  const onSaved = (e) => {
    const d = e && e.detail;
    if (!d || d.id !== o.pid()) return;
    if (d.text && d.text !== text && !(d.texts && d.texts.includes(text))) return;
    void load();
  };
  addEventListener("gt:highlights-saved", onSaved);
  addEventListener("gt:highlights-folded", onSaved);
  const recOf = (id) => recs.find((r) => r.id === id) || null;
  const highlights = () => recs.filter((r) => !r.id.startsWith("n:"));

  /* ── Finding them in the chapter on the screen ── */
  const fixes = new Map();   // id -> the record found again, waiting to be saved
  const searching = new Set();
  function anchorAll() {
    painted = new Map();
    if (!surface) return;
    const ch = surface.meta.ch;
    for (const r of highlights()) {
      if (r.ch !== ch && !r.lost) continue;
      const hit = find(r.ch === ch ? r : { ...r, start: undefined, end: undefined, sig: undefined }, surface.n);
      if (hit && (r.ch === ch || hit.how !== "close")) {
        painted.set(r.id, { start: hit.start, end: hit.end });
        if (hit.how !== "same" || r.lost || r.ch !== ch) {
          /* Found somewhere else, or after an edit: saved where it is now,
             so the search runs once. */
          const d = describe(surface.n, toRaw(surface.n, hit.start, hit.end).start, toRaw(surface.n, hit.start, hit.end).end);
          const fixed = { ...r, ...d, ch, where: o.where ? o.where(ch) : r.where };
          delete fixed.lost;
          fixes.set(r.id, fixed);
        }
      } else if (r.ch === ch && !r.lost && o.canonical !== false) {
        lookElsewhere(r);
      }
    }
    /* Only the page that draws the text as the reader does saves what it
       found: the practice page may type a tidied copy of a quote, and the
       two would otherwise take turns moving the highlight. */
    if (o.canonical === false) fixes.clear();
    if (fixes.size) {
      const list = [...fixes.values()];
      fixes.clear();
      store.saveMany(wpid(), list).catch(() => {});
    }
  }
  /* Not in its chapter: the others (step 3), then kept and listed as not
     found (step 5). Never dropped. */
  async function lookElsewhere(r) {
    if (searching.has(r.id)) return;
    searching.add(r.id);
    try {
      let hit = null;
      if (o.loadChapter && o.chapters > 1) {
        const chapters = new Array(o.chapters).fill(null);
        const order = [];
        for (let d = 1; d < o.chapters; d++) { if (r.ch + d < o.chapters) order.push(r.ch + d); if (r.ch - d >= 0) order.push(r.ch - d); }
        for (const c of order) {
          let raw = null;
          try { raw = await o.loadChapter(c); } catch {}
          if (destroyed) return;
          if (raw == null) continue;
          chapters[c] = normalize(raw);
          const got = findIn({ ...r, ch: c, start: undefined, end: undefined, sig: undefined }, chapters.map((x, i) => (i === c ? x : null)));
          if (got && got.how !== "close") {
            const n = chapters[c];
            const rr = toRaw(n, got.start, got.end);
            hit = { ...r, ...describe(n, rr.start, rr.end), ch: c, where: o.where ? o.where(c) : r.where };
            break;
          }
        }
      }
      if (hit) { delete hit.lost; await store.save(wpid(), hit); }
      else await store.save(wpid(), { ...r, lost: new Date().toISOString() });
    } catch {} finally { searching.delete(r.id); }
  }

  /* ── Drawing ── */
  let marks = [];
  function clearMarks() {
    for (const m of marks) { const p = m.parentNode; if (p) { p.removeChild(m); p.normalize(); } }
    marks = [];
  }
  function paint() {
    painter.clear();
    clearMarks();
    if (!surface || destroyed) return;
    anchorAll();
    const typing = o.typing && o.typing();
    if (typing === "hidden") return;
    /* The note marks first: putting one in splits a text node, and the
       ranges drawn below must be made after that. Last first. */
    if (!typing && o.noteMarks !== false) {
      const noted = highlights().filter((r) => r.note && painted.has(r.id)).sort((a, b) => painted.get(b.id).end - painted.get(a.id).end);
      for (const r of noted) {
        const p = painted.get(r.id);
        const range = surface.normRange(p.start, p.end);
        if (!range) continue;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hl-note-mark";
        b.dataset.hlUi = "";
        b.dataset.hlId = r.id;
        b.setAttribute("aria-label", `Note on “${short(r.exact, 40)}”`);
        b.dataset.tip = esc(short(noteText(r.note), 240));
        b.innerHTML = icon("sticky-note");
        const end = range.cloneRange();
        end.collapse(false);
        try { end.insertNode(b); marks.push(b); } catch {}
      }
    }
    const items = [];
    for (const r of highlights()) {
      const p = painted.get(r.id);
      if (!p) continue;
      items.push({ range: surface.normRange(p.start, p.end), style: r.style, typing: !!typing });
    }
    if (open && open.kind === "highlight" && painted.has(open.id) && !typing) {
      const p = painted.get(open.id);
      items.push({ range: surface.normRange(p.start, p.end), focus: true });
    }
    painter.draw(items);
    describeParas();
  }
  /* A paragraph with highlights says so, for a screen reader. */
  function describeParas() {
    if (!surface || !o.describePara) return;
    const per = new Map();
    for (const r of highlights()) {
      const p = painted.get(r.id);
      if (!p) continue;
      const para = surface.paraAt(toRaw(surface.n, p.start, p.end).start);
      const e = per.get(para) || { n: 0, notes: 0 };
      e.n++;
      if (r.note) e.notes++;
      per.set(para, e);
    }
    o.describePara(per);
  }
  function setSurface(s) {
    surface = s;
    if (open && open.kind === "selection") closeBar();
    paint();
  }

  /* ── The bar ── */
  const bar = document.createElement("div");
  bar.className = "hl-bar";
  bar.dataset.hlUi = "";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Highlight");
  bar.hidden = true;
  bar.innerHTML = `<div class="hl-bar__styles" role="group" aria-label="Style">${[1, 2, 3, 4].map((s) => `<button type="button" class="hl-bar__btn hl-bar__style" data-style="${s}" aria-pressed="false" aria-label="Highlight, ${STYLE_LABELS[s].toLowerCase()}" data-tip="${STYLE_LABELS[s]}"><span class="hl-swatch hl-swatch--${s}" aria-hidden="true">Aa</span></button>`).join("")}</div>`
    + `<button type="button" class="hl-bar__btn" data-act="note" aria-label="Note" data-tip="Note (<kbd>N</kbd>)">${icon("notebook-pen")}</button>`
    + `<button type="button" class="hl-bar__btn" data-act="copy" aria-label="Copy with its source" data-tip="Copy with its source">${icon("copy")}</button>`
    + `<button type="button" class="hl-bar__btn" data-act="delete" aria-label="Delete highlight" data-tip="Delete highlight" hidden>${icon("trash-2")}</button>`
    + `<button type="button" class="btn btn--small hl-bar__attach" data-act="attach" hidden>Attach here</button>`
    + `<button type="button" class="hl-bar__btn hl-bar__close" data-act="close" aria-label="Close" data-tip="Close (<kbd>Esc</kbd>)">${icon("x")}</button>`;
  document.body.appendChild(bar);
  const barBtns = () => [...bar.querySelectorAll("button")].filter((b) => !b.hidden);
  function roveBar(i) {
    const bs = barBtns();
    bs.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
    return bs[i];
  }
  bar.addEventListener("keydown", (e) => {
    const bs = barBtns();
    const i = bs.indexOf(document.activeElement);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const n = e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length;
      roveBar(n).focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeBar({ focus: true });
    }
  });
  /* A press on the bar must not end the selection it acts on. */
  bar.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
  let returnFocus = null;

  function rectOf() {
    if (!surface) return null;
    let range = null;
    if (open && open.kind === "selection") range = surface.normRange(open.start, open.end);
    else if (open && open.kind === "highlight" && painted.has(open.id)) { const p = painted.get(open.id); range = surface.normRange(p.start, p.end); }
    if (!range) return null;
    const rects = [...range.getClientRects()].filter((r) => r.width || r.height);
    if (!rects.length) return range.getBoundingClientRect();
    const first = rects[0], last = rects[rects.length - 1];
    return { top: first.top, bottom: last.bottom, left: Math.min(...rects.map((r) => r.left)), right: Math.max(...rects.map((r) => r.right)), lastLeft: last.left, lastRight: last.right };
  }
  function place() {
    if (bar.hidden) return;
    const phone = phoneLike();
    bar.classList.toggle("hl-bar--dock", phone);
    if (phone) { bar.style.left = ""; bar.style.top = ""; return; }
    const r = rectOf();
    if (!r) return;
    const bw = bar.offsetWidth, bh = bar.offsetHeight;
    const vw = document.documentElement.clientWidth;
    let left = Math.max(8, Math.min(vw - bw - 8, ((r.lastLeft != null ? r.lastLeft : r.left) + (r.lastRight != null ? r.lastRight : r.right)) / 2 - bw / 2));
    let top = r.bottom + 10;
    if (top + bh > innerHeight - 8 && r.top - bh - 10 > 8) top = r.top - bh - 10;
    bar.style.left = `${Math.round(left + scrollX)}px`;
    bar.style.top = `${Math.round(top + scrollY)}px`;
  }
  function paintBar() {
    const rec = open && open.kind === "highlight" ? recOf(open.id) : null;
    bar.querySelectorAll("[data-style]").forEach((b) => b.setAttribute("aria-pressed", rec && rec.style === Number(b.dataset.style) ? "true" : "false"));
    bar.querySelector('[data-act="delete"]').hidden = !rec;
    const attach = bar.querySelector('[data-act="attach"]');
    attach.hidden = !(attaching && open && open.kind === "selection");
    bar.setAttribute("aria-label", rec ? `Highlight: “${short(rec.exact, 50)}”` : attaching ? "Attach the highlight here" : "Highlight the selection");
  }
  function openBar(state, { focus = false } = {}) {
    if (!surface) return;
    open = state;
    paintBar();
    bar.hidden = false;
    if (open.kind === "highlight") paint();
    place();
    const first = roveBar(0);
    if (focus) { returnFocus = document.activeElement; first.focus({ preventScroll: true }); }
  }
  function closeBar({ focus = false } = {}) {
    const was = open;
    open = null;
    bar.hidden = true;
    if (was && was.kind === "highlight") paint();
    if (focus && returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
  const onScroll = () => place();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  /* ── Selection ── */
  function selectionRange() {
    if (!surface) return null;
    const sel = typeof getSelection === "function" ? getSelection() : null;
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    if (!surface.contains(range.commonAncestorContainer) && !surface.segs.some((s) => range.intersectsNode(s.el))) return null;
    const raw = surface.rawOfRange(range);
    if (!raw) return null;
    let start = toNorm(surface.n, raw.start), end = toNorm(surface.n, raw.end);
    while (start < end && surface.n.text[start] === " ") start++;
    while (end > start && surface.n.text[end - 1] === " ") end--;
    return end > start ? { start, end } : null;
  }
  let selTimer = 0;
  const onSelection = () => {
    clearTimeout(selTimer);
    selTimer = setTimeout(() => {
      if (destroyed || !surface) return;
      if (bar.contains(document.activeElement)) return;
      const s = selectionRange();
      if (s && (!o.enabled || o.enabled())) {
        lastSelAt = Date.now();
        openBar({ kind: "selection", ...s });
      } else if (open && open.kind === "selection") {
        lastSelAt = Date.now();
        closeBar();
      }
    }, 120);
  };
  document.addEventListener("selectionchange", onSelection);

  /* ── Making one ── */
  function overlapping(s, e) {
    return highlights().filter((r) => { const p = painted.get(r.id); return p && overlaps(p, { start: s, end: e }); });
  }
  function recFor(start, end, base) {
    const rr = toRaw(surface.n, start, end);
    const d = describe(surface.n, rr.start, rr.end);
    const m = o.meta ? o.meta() : {};
    const ch = surface.meta.ch;
    const rec = { ...(base || {}), id: (base && base.id) || newId(), text, ch, ...d, title: m.title || "", by: m.by || "", where: o.where ? o.where(ch) : "" };
    if (m.rev != null) rec.rev = m.rev;
    delete rec.lost;
    return rec;
  }
  async function make(start, end, style, { note } = {}) {
    if (!surface) return null;
    /* Over another highlight: one highlight of both, notes joined. */
    const over = overlapping(start, end);
    let s = start, e = end;
    for (const r of over) { const p = painted.get(r.id); s = Math.min(s, p.start); e = Math.max(e, p.end); }
    const notes = over.map((r) => r.note).filter(Boolean);
    if (note) notes.push(note);
    const keep = over[0] || null;
    const rec = recFor(s, e, keep ? { id: keep.id, made: keep.made } : null);
    rec.style = style || (keep && keep.style) || 1;
    if (notes.length) rec.note = notes.join("\n\n");
    let saved;
    try {
      for (const r of over.slice(1)) await store.remove(wpid(), r);
      saved = await store.save(wpid(), rec);
    } catch (err) {
      toast((err && err.message) || "The highlight could not be saved.", "bad");
      return null;
    }
    upsert(saved);
    for (const r of over.slice(1)) recs = recs.filter((x) => x.id !== r.id);
    try { getSelection().removeAllRanges(); } catch {}
    const span = toRaw(surface.n, s, e);
    /* Popular passages (release 74): the text, the chapter and the
       paragraph the highlight starts in, never its words. main.js counts
       it, only for a site book with Count passages on
       (engine/popular-passages.js). */
    try { dispatchEvent(new CustomEvent("gt:highlight-made", { detail: { text, ch: surface.meta.ch, para: surface.paraAt(span.start) } })); } catch {}
    const n = words(surface.raw.slice(span.start, span.end));
    o.say(over.length ? `Highlight extended to ${plural(n, "word")}.` : `Highlighted ${plural(n, "word")}.`);
    return saved;
  }
  function upsert(rec) {
    const i = recs.findIndex((r) => r.id === rec.id);
    if (i >= 0) recs[i] = rec; else recs.push(rec);
    paint();
    if (o.onChange) o.onChange(recs);
  }
  async function restyle(id, style) {
    const r = recOf(id);
    if (!r || r.style === style) return r;
    try { const saved = await store.save(wpid(), { ...r, style }); upsert(saved); o.say(`Style: ${STYLE_LABELS[style].toLowerCase()}.`); return saved; }
    catch (err) { toast((err && err.message) || "The highlight could not be saved.", "bad"); return null; }
  }
  async function del(id) {
    const r = recOf(id);
    if (!r) return;
    let was = null;
    try { was = await store.remove(wpid(), r); } catch (err) { toast((err && err.message) || "The highlight could not be deleted.", "bad"); return; }
    recs = recs.filter((x) => x.id !== id);
    if (open && open.kind === "highlight" && open.id === id) closeBar({ focus: true });
    paint();
    if (o.onChange) o.onChange(recs);
    o.say("Highlight deleted.");
    const back = was || r;
    toast("Highlight deleted.", null, { action: { label: "Undo", run: async () => { try { const s = await store.restore(wpid(), back); upsert(s); o.say("Highlight back."); } catch {} } } });
  }
  async function copy(id, range) {
    let quote = "";
    if (id && recOf(id)) {
      const p = painted.get(id);
      quote = p && surface ? surface.raw.slice(toRaw(surface.n, p.start, p.end).start, toRaw(surface.n, p.start, p.end).end) : recOf(id).exact;
    } else if (range && surface) {
      const rr = toRaw(surface.n, range.start, range.end);
      quote = surface.raw.slice(rr.start, rr.end);
    }
    const line = citation(quote.replace(/\s*\n\s*/g, " "), id ? recOf(id) : null);
    try {
      await navigator.clipboard.writeText(line);
      toast("Copied with its source.");
      o.say("Copied with its source.");
    } catch {
      toast("The browser did not allow copying. Select the words and copy them yourself.", "bad");
    }
  }
  function citation(quote, rec) {
    const m = o.meta ? o.meta() : {};
    const ch = surface ? surface.meta.ch : rec ? rec.ch : 0;
    const where = o.where ? o.where(ch) : "";
    const src = sourceOf(text);
    const parts = [m.by, m.title ? `*${m.title}*` : "", where && where !== m.title ? where : ""].filter(Boolean);
    if (src.credit) parts.push(src.credit());
    if (m.link) parts.push(m.link);
    return `“${quote}”` + (parts.length ? ` (${parts.join(", ")})` : "");
  }

  /* ── Notes ── */
  const dlg = document.createElement("dialog");
  dlg.className = "info-modal hl-note-dialog";
  dlg.setAttribute("aria-labelledby", `hl-note-title-${uid}`);
  dlg.innerHTML = `<div class="info-modal__head"><h2 class="info-modal__title" id="hl-note-title-${uid}">Note</h2><button type="button" class="info-modal__close" aria-label="Close" data-close>${icon("x")}</button></div>`
    + `<div class="info-modal__body"><blockquote class="hl-note-dialog__quote" data-quote></blockquote>`
    + `<div class="hl-note-dialog__view note-md" data-note-view hidden></div>`
    + `<div class="field" data-edit><label class="info-modal__label" for="hl-note-text-${uid}">Your note</label><textarea id="hl-note-text-${uid}" class="hl-note-dialog__text" dir="auto" rows="7" aria-describedby="hl-note-help-${uid}"></textarea><p class="field__hint" id="hl-note-help-${uid}">Markdown works: **bold**, *italic*, lists, &gt; quotes and links.</p></div>`
    + `<div class="hl-note-dialog__preview note-md" data-preview hidden aria-live="polite"></div>`
    + `<div class="info-modal__actions"><button type="button" class="btn btn--small" data-preview-btn aria-pressed="false">Preview</button><button type="button" class="btn btn--small" data-edit-btn hidden>Edit</button><span class="hl-note-dialog__gap"></span><button type="button" class="btn" data-cancel>Cancel</button><button type="button" class="btn btn--primary" data-save>Save note</button></div></div>`;
  document.body.appendChild(dlg);
  const ta = dlg.querySelector("textarea");
  const view = dlg.querySelector("[data-note-view]");
  const prev = dlg.querySelector("[data-preview]");
  const prevBtn = dlg.querySelector("[data-preview-btn]");
  const editBtn = dlg.querySelector("[data-edit-btn]");
  const editBox = dlg.querySelector("[data-edit]");
  const saveBtn = dlg.querySelector("[data-save]");
  let noteFor = null; // { id } a highlight, or { textNote: true }
  let noteFocus = null;
  function showNote(target, { read = false } = {}) {
    noteFor = target;
    noteFocus = document.activeElement;
    const rec = target.id ? recOf(target.id) : recOf(noteId(text));
    const m = o.meta ? o.meta() : {};
    dlg.querySelector(".info-modal__title").textContent = target.textNote ? `A note on ${m.title || "this text"}` : rec && rec.note ? "Note" : "Add a note";
    const q = dlg.querySelector("[data-quote]");
    q.hidden = !!target.textNote;
    q.textContent = target.textNote ? "" : short(rec ? rec.exact : "", 400);
    ta.value = (rec && rec.note) || "";
    const reading = read && !!(rec && rec.note);
    view.hidden = !reading;
    view.innerHTML = reading ? renderNote(rec.note) : "";
    editBox.hidden = reading;
    prev.hidden = true;
    prevBtn.hidden = reading;
    prevBtn.setAttribute("aria-pressed", "false");
    prevBtn.textContent = "Preview";
    editBtn.hidden = !reading;
    saveBtn.hidden = reading;
    if (!dlg.open) dlg.showModal();
    setTimeout(() => (reading ? editBtn : ta).focus(), 20);
  }
  prevBtn.addEventListener("click", () => {
    const on = prev.hidden;
    prev.hidden = !on;
    editBox.hidden = on;
    prev.innerHTML = on ? (ta.value.trim() ? renderNote(ta.value) : "<p>Nothing written yet.</p>") : "";
    prevBtn.setAttribute("aria-pressed", on ? "true" : "false");
    prevBtn.textContent = on ? "Write" : "Preview";
    if (!on) ta.focus();
  });
  editBtn.addEventListener("click", () => { view.hidden = true; editBox.hidden = false; editBtn.hidden = true; prevBtn.hidden = false; saveBtn.hidden = false; ta.focus(); });
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.querySelector("[data-cancel]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { if (noteFocus && noteFocus.isConnected && !bar.contains(noteFocus)) noteFocus.focus({ preventScroll: true }); noteFor = null; });
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveBtn.click(); } });
  saveBtn.addEventListener("click", async () => {
    const t = noteFor;
    if (!t) return;
    const value = ta.value.replace(/\s+$/, "");
    try {
      if (t.textNote) {
        const m = o.meta ? o.meta() : {};
        if (value.trim()) upsert(await store.saveTextNote(wpid(), text, value, { title: m.title || "", by: m.by || "" }));
        else { await store.saveTextNote(wpid(), text, ""); recs = recs.filter((r) => r.id !== noteId(text)); if (o.onChange) o.onChange(recs); }
        o.say(value.trim() ? "Note saved." : "Note deleted.");
      } else {
        const r = recOf(t.id);
        if (!r) { dlg.close(); return; }
        const next = { ...r };
        if (value.trim()) next.note = value; else delete next.note;
        upsert(await store.save(wpid(), next));
        o.say(value.trim() ? "Note saved." : "Note deleted.");
      }
      dlg.close();
    } catch (err) {
      toast((err && err.message) || "The note could not be saved. The browser may be out of room.", "bad");
    }
  });

  /* ── The bar's buttons ── */
  bar.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b || !open) return;
    const st = b.dataset.style ? Number(b.dataset.style) : 0;
    const act = b.dataset.act;
    if (act === "close") { closeBar({ focus: true }); return; }
    if (open.kind === "selection") {
      const sel = open;
      if (act === "copy") { await copy(null, sel); return; }
      if (act === "attach" && attaching) { await attach(sel); return; }
      const saved = await make(sel.start, sel.end, st || 1);
      if (!saved) return;
      const hadFocus = bar.contains(document.activeElement);
      openBar({ kind: "highlight", id: saved.id }, { focus: hadFocus });
      if (act === "note") showNote({ id: saved.id });
      return;
    }
    const id = open.id;
    if (st) { await restyle(id, st); paintBar(); return; }
    if (act === "note") showNote({ id });
    else if (act === "copy") await copy(id);
    else if (act === "delete") await del(id);
  });

  /* ── Find it again ── */
  async function attach(sel) {
    const r = recs.find((x) => x.id === attaching) || null;
    attaching = null;
    if (!r) { closeBar(); return; }
    const rec = recFor(sel.start, sel.end, { ...r });
    try { upsert(await store.save(wpid(), rec)); } catch { toast("The highlight could not be saved.", "bad"); return; }
    try { getSelection().removeAllRanges(); } catch {}
    openBar({ kind: "highlight", id: rec.id });
    o.say("The highlight is attached here.");
    toast("The highlight is attached here.");
  }

  /* ── Taps and the note marks ── */
  /* A tap on a highlight opens its bar. Returns whether it was one. */
  function tapAt(e) {
    if (!surface) return false;
    const mark = e.target.closest && e.target.closest(".hl-note-mark");
    if (mark && recOf(mark.dataset.hlId)) {
      e.preventDefault();
      openBar({ kind: "highlight", id: mark.dataset.hlId });
      showNote({ id: mark.dataset.hlId }, { read: true });
      return true;
    }
    let node = null, off = 0;
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { node = p.offsetNode; off = p.offset; } }
    else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r) { node = r.startContainer; off = r.startOffset; } }
    if (!node || !surface.contains(node)) return false;
    const raw = surface.rawAt(node, off);
    if (raw == null) return false;
    const at = toNorm(surface.n, raw);
    for (const r of highlights()) {
      const p = painted.get(r.id);
      if (p && at >= p.start && at < p.end) { openBar({ kind: "highlight", id: r.id }); return true; }
    }
    return false;
  }
  /* Did a selection end, or a highlight open, a moment ago? A tap then is
     not a choice of paragraph. */
  const busy = () => Date.now() - lastSelAt < 450 || !!open;

  /* ── The keys and buttons of the page (the reader's H, N and S) ── */
  /* Highlight the selection, or the whole of a paragraph. */
  async function highlightNow(para, style) {
    const s = selectionRange();
    if (s) { const saved = await make(s.start, s.end, style || 1); if (saved) openBar({ kind: "highlight", id: saved.id }, { focus: true }); return saved; }
    if (para == null || !surface) return null;
    const pr = surface.paraRange(para);
    if (!pr) return null;
    const start = toNorm(surface.n, pr.start), end = toNorm(surface.n, pr.end);
    /* The paragraph is highlighted already, all of it: open that one. */
    const whole = highlights().find((r) => { const p = painted.get(r.id); return p && p.start <= start && p.end >= end; });
    if (whole) { openBar({ kind: "highlight", id: whole.id }, { focus: true }); return whole; }
    const saved = await make(start, end, style || 1);
    if (saved) openBar({ kind: "highlight", id: saved.id }, { focus: true });
    return saved;
  }
  async function noteNow(para) {
    if (open && open.kind === "highlight") { showNote({ id: open.id }); return; }
    const saved = await highlightNow(para);
    if (saved) showNote({ id: saved.id });
  }
  function openSelectionBar({ focus = true } = {}) {
    const s = selectionRange();
    if (!s) return false;
    openBar({ kind: "selection", ...s }, { focus });
    return true;
  }
  function focusHighlight(id) {
    if (!painted.has(id)) return false;
    openBar({ kind: "highlight", id }, { focus: false });
    return true;
  }
  function startAttach(id) {
    attaching = id;
    o.say("Select the passage this highlight belongs to, then choose Attach here.");
  }

  return {
    loaded: () => loaded,
    setSurface,
    repaint: paint,
    records: () => recs.slice(),
    painted: () => painted,
    surface: () => surface,
    tapAt,
    busy,
    highlightNow,
    noteNow,
    openSelectionBar,
    focusHighlight,
    showTextNote: () => showNote({ textNote: true }),
    showNote: (id, read) => showNote({ id }, { read }),
    del,
    copy,
    restyle,
    startAttach,
    attaching: () => attaching,
    closeBar,
    barOpen: () => !bar.hidden,
    reload: load,
    destroy() {
      destroyed = true;
      painter.clear();
      clearMarks();
      bar.remove();
      if (dlg.open) dlg.close();
      dlg.remove();
      document.removeEventListener("selectionchange", onSelection);
      removeEventListener("gt:highlights-saved", onSaved);
      removeEventListener("gt:highlights-folded", onSaved);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    },
  };
}
