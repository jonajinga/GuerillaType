/* Highlights on the practice page (the owner's answers 1 and 12 of 7
   November 2026): on the text of a library piece, a book's page or one
   of your texts, before a run starts and after it ends. During a run
   they are hidden, so they never mix with the typed, untyped and error
   colors, unless Settings > Reading asks for them as a thin underline.

   Making one: select words with the mouse or a finger while no run is
   going (the text cannot be selected during a run, when the keys and
   the taps belong to the typing). The bar is the reader's
   (highlights/controller.js). The keyboard way in is Read, where H, N
   and S work on the same highlights.

   The practice page draws one element per character
   (engine/renderer.js). The highlights are drawn over them with the CSS
   Custom Highlight API, which changes no element, so typing is not
   touched. The text a highlight counts in is the whole chapter, as the
   reader's, so a highlight made here is the same highlight there.

   practice-boot.js calls setText() after each new text with what it
   knows about it, or null for a text that takes no highlights (a word
   test, a lesson, a drill, a ranked run). */

import { mountHighlights } from "./controller.js";
import { makeSurface } from "./surface.js";
import { getActiveId, getActive } from "../profiles.js";

let ctl = null;
let ctx = null;
let host = null;
let wired = false;
let say = null;

const running = () => document.body.hasAttribute("data-running");
const typingShows = () => {
  const v = ((getActive() || {}).preferences || {}).highlightsWhileTyping;
  return v === "underline" ? "underline" : "hidden";
};

/* Blocks of the text, each with where it starts in the practice page's
   flat target (the elements of an array joined with one character). */
function blocksOf(list, from) {
  const out = [];
  let acc = from || 0;
  for (const t of list) {
    const s = String(t == null ? "" : t);
    out.push({ text: s, flat: acc });
    acc += s.length + 1;
  }
  return out;
}

/* The surface: every paragraph of the chapter, with the characters the
   page draws for those on it. */
function buildSurface() {
  if (!ctx || !host) return null;
  const chars = host.getChars();
  if (!Array.isArray(chars) || !chars.length) return null;
  const from = host.resumeFrom();
  const segs = [];
  let para = 0;
  const push = (text, flat) => {
    /* One paragraph may be several lines (a "\n" is one typed space). */
    const lines = String(text).split("\n");
    let f = flat;
    lines.forEach((line, i) => {
      const glue = i > 0;
      if (f == null) { segs.push({ el: null, para, text: line, nodes: [], glue }); return; }
      const a = f - from, b = a + line.length;
      if (b <= 0 || a >= chars.length) segs.push({ el: null, para, text: line, nodes: [], glue });
      else if (a < 0) {
        /* Cut by a saved spot: the part before it is not drawn. */
        segs.push({ el: null, para, text: line.slice(0, -a), nodes: [], glue });
        const vis = chars.slice(0, b);
        segs.push({ el: vis[0].el.parentNode, para, text: line.slice(-a), nodes: vis.map((c) => c.el.firstChild).filter(Boolean), glue: "" });
      } else {
        const vis = chars.slice(a, Math.min(b, chars.length));
        if (vis.length < line.length) segs.push({ el: null, para, text: line, nodes: [], glue });
        else segs.push({ el: vis[0] ? vis[0].el.parentNode : null, para, text: line, nodes: vis.map((c) => c.el.firstChild).filter(Boolean), glue });
      }
      f += line.length + 1;
    });
    para++;
  };
  if (ctx.chapter) {
    /* A book: the paragraphs before the page, the page, the rest. */
    const first = ctx.first || 0, count = ctx.count || 0;
    let flat = 0;
    ctx.chapter.forEach((t, k) => {
      if (k >= first && k < first + count) { push(t, flat); flat += String(t).length + 1; }
      else push(t, null);
    });
  } else {
    for (const b of blocksOf(ctx.blocks, 0)) push(b.text, b.flat);
  }
  /* Nodes must be the elements' own text: a space is drawn as a
     no-break space, which is still one character. */
  for (const s of segs) if (s.nodes.length && s.nodes.some((n) => !n || n.nodeType !== 3)) { s.nodes = []; s.el = null; }
  return makeSurface(segs.map((s) => ({ ...s, el: s.el || null })), { text: ctx.text, ch: ctx.ch });
}

function repaint() {
  if (!ctl) return;
  ctl.setSurface(buildSurface());
  host.textEl.toggleAttribute("data-hl-select", !running());
}

/* practice-boot.js, after each new text. */
export function setText(next, h) {
  host = h || host;
  if (!host) return;
  if (!wired) wire();
  const same = ctl && ctx && next && next.text === ctx.text;
  ctx = next;
  if (!next) {
    if (ctl) { ctl.destroy(); ctl = null; }
    host.textEl.removeAttribute("data-hl-select");
    return;
  }
  if (!same) {
    if (ctl) ctl.destroy();
    ctl = mountHighlights({
      text: next.text,
      pid: () => getActiveId(),
      meta: () => ({ title: ctx.title || "", by: ctx.by || "" }),
      where: () => (ctx && ctx.where) || "",
      say: (m) => say(m),
      enabled: () => !running() && !!ctx,
      typing: () => (running() ? typingShows() : false),
      /* The page may type a tidied copy of a quote: what it finds is
         drawn, and the reader, which draws the text as it is, keeps the
         places. */
      canonical: !!next.canonical,
      /* No mark in the text: it would be a character the typing does
         not know. A note opens from its highlight. */
      noteMarks: false,
    });
    void ctl.loaded().then(repaint);
  }
  /* After the engine has drawn the characters. */
  requestAnimationFrame(repaint);
}

function wire() {
  wired = true;
  const live = document.createElement("p");
  live.className = "visually-hidden";
  live.setAttribute("role", "status");
  document.body.appendChild(live);
  say = (m) => { live.textContent = ""; setTimeout(() => { live.textContent = m; }, 30); };
  /* A run starts or ends: hide or show them, and the selecting with them. */
  new MutationObserver(() => {
    if (!ctl) return;
    if (running()) { ctl.closeBar(); try { if (getSelection().containsNode(host.textEl, true)) getSelection().removeAllRanges(); } catch {} }
    repaint();
  }).observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  const t = host.textEl;
  /* A press on the text starts a selection rather than the typing
     input's focus (engine/input-capture.js), while no run is going. A
     plain click, with nothing selected, still focuses the typing. */
  t.addEventListener("mousedown", (e) => {
    if (!ctl || running() || e.button !== 0) return;
    e.stopPropagation();
  }, true);
  const selected = () => { try { const s = getSelection(); return !!(s && !s.isCollapsed && String(s).trim() && t.contains(s.anchorNode)); } catch { return false; } };
  t.addEventListener("click", (e) => {
    if (!ctl || running()) return;
    if (selected() || ctl.barOpen()) { e.stopPropagation(); return; }
    if (ctl.tapAt(e)) { e.stopPropagation(); return; }
    host.focusInput();
  }, true);
  t.addEventListener("touchend", (e) => {
    if (!ctl || running()) return;
    if (selected() || ctl.barOpen()) e.stopPropagation();
  }, { capture: true, passive: true });
  /* The text redrawn (a restart, a resize that re-measures): draw again. */
  let pending = 0;
  const ours = (n) => n.nodeType === 1 && (n.hasAttribute("data-hl-ui") || n.classList.contains("hl-mark"));
  new MutationObserver((recs) => {
    if (!ctl || running()) return;
    if (recs.every((r) => [...r.addedNodes, ...r.removedNodes].every((n) => n.nodeType === 3 || ours(n)))) return;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(repaint);
  }).observe(t, { childList: true, subtree: true });
}
