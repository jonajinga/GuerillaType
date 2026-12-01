/* Auto TOC — generates a sticky table of contents from .article-body
   h2/h3 headings. JS-driven smooth scroll with explicit header offset
   for reliable section landing. IntersectionObserver tracks the
   currently-visible section and highlights its TOC link. */

import { GUIDE_ALIASES } from "./util/guide-aliases.js";

const HEADER_OFFSET = 100; // sticky header (~58) + breathing room

/* An address into the guide whose heading has a new id
   (util/guide-aliases.js): the id it now leads to, or null. */
function aliasOf(hash) {
  if (location.pathname !== "/guide/" || !hash || hash.length < 2) return null;
  let id = "";
  try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
  if (document.getElementById(id) || !Object.hasOwn(GUIDE_ALIASES, id)) return null;
  return GUIDE_ALIASES[id];
}

const tocEl = document.querySelector(".article-toc__list");
/* Below 1024 px the contents are a bar that stays under the header: it
   names the section in view, and a press opens the list (toc.css). */
const narrow = window.matchMedia("(max-width: 1023.98px)");
let nowEl = null;
function setNow(text) { if (nowEl) nowEl.textContent = text; }
function closeBar() {
  const w = document.querySelector(".article-toc");
  const t = w && w.querySelector(".article-toc__title");
  if (!w || w.dataset.open !== "true") return;
  w.dataset.open = "false";
  if (t && narrow.matches) t.setAttribute("aria-expanded", "false");
}
const body = document.querySelector(".article-body, [data-toc-root]");

if (tocEl && body) {
  /* Only headings with words in them. The stats page holds an empty
     heading that its contribution detail fills in later; listed, it made
     a link with no name in the contents, which a screen reader announces
     as nothing at all. A heading inside [data-toc-skip] labels part of a
     control, not a section of the page (the Light and Dark lists of the
     theme grid in Settings), and is left out too. Nor a heading nobody
     can see or hear: the stats page's print cover (.print-only,
     aria-hidden) has an <h2> of its own, which led the contents with a
     link to nothing. */
  const heads = Array.from(body.querySelectorAll("h2, h3"))
    .filter((h) => h.textContent.trim() && !h.closest('[data-toc-skip], [aria-hidden="true"], .print-only'));
  if (heads.length === 0) {
    const wrap = document.querySelector(".article-toc");
    if (wrap) wrap.style.display = "none";
  } else {
    const links = new Map();
    /* A long contents (the guide has over a hundred headings) lists its
       sections, and shows the headings under a section only while that
       section is the one in view or the one last chosen (toc.css). Each
       link knows its section: the h2 it is, or the h2 it stands under. */
    const grouped = heads.length > 24;
    let section = "";
    const showGroup = (id) => {
      if (!grouped) return;
      const group = (links.get(id) || {}).dataset ? links.get(id).dataset.group : "";
      links.forEach((l) => { if (l.dataset.level === "3") l.hidden = l.dataset.group !== group; });
    };
    /* The link of the section in view, kept in sight inside the list
       when the list scrolls by itself (the sidebar), without moving the page. */
    const keepInSight = (a) => {
      const box = a.closest(".article-toc");
      if (!box || narrow.matches || box.scrollHeight <= box.clientHeight) return;
      const b = box.getBoundingClientRect(), r = a.getBoundingClientRect();
      if (r.top < b.top + 44) box.scrollTop += r.top - b.top - 44;
      else if (r.bottom > b.bottom - 8) box.scrollTop += r.bottom - b.bottom + 8;
    };
    heads.forEach((h, i) => {
      if (!h.id) h.id = slugify(h.textContent) || `s-${i}`;
      const a = document.createElement("a");
      a.href = `#${h.id}`;
      a.textContent = h.textContent;
      a.dataset.level = h.tagName === "H3" ? "3" : "2";
      a.dataset.target = h.id;
      if (h.tagName === "H2") section = h.id;
      a.dataset.group = section;
      if (grouped && h.tagName === "H3") a.hidden = true;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        closeBar();
        openMore(h);
        showGroup(h.id);
        scrollToHeading(h);
        history.replaceState(null, "", `#${h.id}`);
      });
      tocEl.appendChild(a);
      links.set(h.id, a);
    });

    // Active-section highlight via IntersectionObserver. Trigger when a heading
    // crosses the upper third of the viewport (just below the sticky header).
    const obs = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!visible.length) return;
      links.forEach((l) => l.classList.remove("is-active"));
      const a = links.get(visible[0].target.id);
      if (a) { a.classList.add("is-active"); setNow(a.textContent); showGroup(visible[0].target.id); keepInSight(a); }
    }, { rootMargin: `-${HEADER_OFFSET}px 0px -65% 0px`, threshold: 0 });
    heads.forEach((h) => obs.observe(h));

    /* The bar's name for the section in view (narrow screens): the last
       heading that has reached the top. From the scroll, not the band
       above, since a jump can land between two headings. */
    let raf = 0;
    const nowUpdate = () => {
      raf = 0;
      let cur = null;
      for (const h of heads) { if (h.getBoundingClientRect().top <= HEADER_OFFSET + 20) cur = h; else break; }
      /* Above the first heading no section is in view: the contents go
         back to their top, with no row marked and no section open. */
      if (!cur) {
        links.forEach((l) => { l.classList.remove("is-active"); if (grouped && l.dataset.level === "3") l.hidden = true; });
        const box = tocEl.closest(".article-toc");
        if (box && !narrow.matches) box.scrollTop = 0;
      }
      if (!narrow.matches) return;
      setNow(cur ? cur.textContent : "");
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(nowUpdate); }, { passive: true });
    nowUpdate();

    /* An old address is written as the new one, so the jump below,
       a copied link and Back all use the heading's own id. */
    const moved = aliasOf(location.hash);
    if (moved) history.replaceState(history.state, "", `#${moved}`);
    addEventListener("hashchange", () => {
      const to = aliasOf(location.hash);
      const target = to && document.getElementById(to);
      if (!target) return;
      history.replaceState(history.state, "", `#${to}`);
      showGroup(to);
      scrollToHeading(target, true);
    });

    // If the URL already has a hash, jump to it after layout settles.
    if (location.hash) {
      const target = body.querySelector(decodeURI(location.hash));
      /* An old address jumps at once, as the browser would have; a
         heading with a closed section under it opens it. */
      if (target) {
        openMore(target); showGroup(target.id);
        setTimeout(() => scrollToHeading(target, moved ? "instant" : "smooth"), 80);
        /* What draws late above it (the fonts, the rest of the page)
           can move the heading after that, so it lands again once they
           are in, unless the reader has moved the page themselves. */
        let touched = false;
        for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(ev, () => { touched = true; }, { once: true, passive: true });
        const again = () => { if (!touched && Math.abs(target.getBoundingClientRect().top - HEADER_OFFSET) > 4) scrollToHeading(target, "auto"); };
        Promise.all([document.fonts ? document.fonts.ready : null, document.readyState === "complete" ? null : new Promise((r) => addEventListener("load", r, { once: true }))])
          .then(() => setTimeout(again, 400));
      }
    }
    /* A link within the page to a heading with a closed section opens
       it and lands on the heading. */
    addEventListener("hashchange", () => {
      let target = null;
      try { target = body.querySelector(decodeURI(location.hash)); } catch {}
      if (target && openMore(target)) { showGroup(target.id); scrollToHeading(target); }
    });
  }

  // Click "On this page" title to collapse/expand the TOC list.
  // State persists per pathname so the same article reopens collapsed.
  const wrap = document.querySelector(".article-toc");
  const title = wrap && wrap.querySelector(".article-toc__title");
  if (wrap && title) {
    const STATE_KEY = `tt:toc-collapsed:${location.pathname}`;
    try {
      if (localStorage.getItem(STATE_KEY) === "true") wrap.dataset.collapsed = "true";
    } catch {}
    title.setAttribute("role", "button");
    title.setAttribute("tabindex", "0");
    nowEl = document.createElement("span");
    nowEl.className = "article-toc__now";
    title.appendChild(nowEl);
    const sync = () => title.setAttribute("aria-expanded", narrow.matches ? (wrap.dataset.open === "true" ? "true" : "false") : (wrap.dataset.collapsed === "true" ? "false" : "true"));
    sync();
    narrow.addEventListener("change", () => { wrap.dataset.open = "false"; sync(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && wrap.dataset.open === "true") { closeBar(); title.focus(); } });
    document.addEventListener("click", (e) => { if (wrap.dataset.open === "true" && !wrap.contains(e.target)) closeBar(); });
    function toggle() {
      if (narrow.matches) {
        wrap.dataset.open = wrap.dataset.open === "true" ? "false" : "true";
        sync();
        return;
      }
      const next = wrap.dataset.collapsed === "true" ? "false" : "true";
      wrap.dataset.collapsed = next;
      title.setAttribute("aria-expanded", next === "true" ? "false" : "true");
      try { localStorage.setItem(STATE_KEY, next); } catch {}
    }
    title.addEventListener("click", toggle);
    title.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  }
}

/* A closed section (<details class="article-more">, toc.css) opens when
   a link points at it, at anything inside it, or at the heading right
   before it. Returns true when it opened one. */
function openMore(el) {
  const d = (el.closest && el.closest("details.article-more")) || (/^H[2-6]$/.test(el.tagName) && el.nextElementSibling && el.nextElementSibling.matches("details.article-more") ? el.nextElementSibling : null);
  if (!d || d.open) return false;
  d.open = true;
  return true;
}

/* how: "smooth" (the default), "instant" or "auto"; true means "instant".
   A device that asks for reduced motion never gets the slide (release
   279, as nav.js and the reader do): the jump is made at once. */
const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function scrollToHeading(el, how = "smooth") {
  let behavior = how === true ? "instant" : how || "smooth";
  if (behavior === "smooth" && reduceMotion()) behavior = "auto";
  const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top: y, behavior });
}

function slugify(s) {
  return String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
}
