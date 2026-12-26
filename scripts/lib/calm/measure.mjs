/* What check-calm.mjs measures on a page (plans/quiet.md, "The gate").
 *
 * measureInPage runs inside the page, through page.evaluate, so it stands
 * alone: it may use nothing outside its own body. It reads the page and
 * changes nothing in it. The rest of this file is the gate's side: how
 * the browser is started, the two window sizes, the day, and the waits
 * that make two runs of one build give the same numbers.
 *
 * The rules, in one place:
 *
 *   Shown. An element counts when the browser draws it (checkVisibility:
 *   not display:none, not visibility:hidden, not at opacity 0, not inside
 *   a closed <details> or a closed dialog), it is not cut down to a pixel
 *   (.sr-only), and its box is on the page: not parked off an edge (the
 *   skip link) and not outside an ancestor that hides what overflows it.
 *   What is scrolled out of view still counts: it is one scroll away.
 *
 *   A control. A link, a button, a field, a list, a <summary>, anything
 *   with a role a person presses (button, link, tab, menu item, option,
 *   switch, checkbox, radio, slider), and anything else put in the Tab
 *   order. Its target is its own box joined with the box of every
 *   <label> that belongs to it, since a press on the label works it,
 *   and with the box it is stretched over, where a ::before or ::after
 *   of its own covers its row or card.
 *
 *   Small. A target under 44 px wide or under 44 px tall. A link in a
 *   line of text (a link drawn inline whose block holds words that are
 *   not a control) cannot be 44 px tall; it passes when each of its
 *   lines, grown to 24 by 24 px about its middle, touches no other
 *   target, as WCAG 2.2 (2.5.8, Target Size) has it. Sizes are read to
 *   the nearest pixel, so 43.6 px is 44.
 *
 *   Tiny. A piece of text (a text node holding a letter or a digit, or
 *   the value or placeholder of a field) whose font size is under
 *   12 px. In a chart drawn as SVG the size is the drawn one, after the
 *   picture's own scale.
 *
 *   Words. A word is a run of characters between spaces that holds a
 *   letter or a digit. The words of the interface are every shown word
 *   outside the page's content: the regions the gate is given as
 *   `content` (scripts/lib/calm/pages.mjs, CONTENT). A field counts with
 *   its value, or its placeholder while it is empty; a list (a <select>)
 *   with the choice it shows.
 *
 *   A grid. A container marked [data-calm-grid] with a role of group or
 *   grid, a name, two or more members and exactly one member in the Tab
 *   order counts as one control, its own box. Any other marked container
 *   counts every member, and is listed in badGrids, which fails the gate.
 *
 *   A day's list. A list (ol or ul) marked [data-calm-list] with a name,
 *   whose every item shown has one title that opens it (a summary that
 *   holds a heading), each in the Tab order, counts its titles as one
 *   control in the first screen: how many fit there rests on how long
 *   the day's news is, not on the page. Each title is still measured
 *   for its size, and anything else in the list still counts. A list
 *   that fails any of this counts every title, and is listed in
 *   badLists, which fails the gate.
 *
 *   First screen. The controls with at least half their target inside
 *   the window before any scrolling. */

/* How the gate's browser is started. One flag, and it decides every
   number that depends on where a line of text breaks.

   Left to itself, Chromium 147 on Linux (the one Playwright 1.59
   brings) hints text when it runs without a window: each glyph's width
   is rounded to a whole pixel, so "The Crab and His Mother" in the
   site's Inter at 16 px is 191 px wide. Chromium 153 does not, and nor
   does a visitor's browser on a phone, a Mac or Windows: they set it by
   the widths the font file gives, 191.47 px. In a list row 191.6 px
   wide both fit, but a few rows on each long page fall on the other
   side of such a line, and a title that takes a second line is a 44 px
   target where it was a 22 px one. The first ceilings were written
   with one Chromium and judged with the other: 12 measures rose above
   their ceilings and 23 fell under theirs (13 November 2026). With
   hinting off both lay out every page alike, and the way a visitor's
   browser does. Section A of the gate holds this: it sets a line in
   the site's own Inter and checks its width (fixture.mjs, TEXT). */
export const BROWSER_ARGS = ["--font-render-hinting=none"];

export const SIZES = {
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  1440: { viewport: { width: 1440, height: 900 } },
};
/* the two sizes every page has */
export const BASE_SIZES = ["390", "1440"];

/* The instant every page opens at: the day of the owner's decisions, so
   the day's picks, quote and dates are the same on every run. */
export const DAY = "2026-11-13T15:23:05Z";

/* Three scripts that run before any script of the page (check-calm.mjs,
   "The clock", says when each is used).

   SAME_DICE: a Math.random that gives the same numbers on every load,
   so a test draws the same words each time.

   SAME_DAY: the date above. Time runs on from there as it does for a
   visitor: frames, timers and the page's own clocks are the browser's.

   LATER: lets the gate ask for the page as it stands ten minutes on,
   without waiting ten minutes. Some things come or go by a timer (a
   note that leaves after four seconds, a text marked as read a second
   after its end is seen), and a page measured a little sooner on one
   run and a little later on the next would give two answers.
   window.__calmLater() runs, soonest first, every setTimeout due in the
   next ten minutes and every requestIdleCallback still waiting, then
   whatever those set for the two seconds after. Nothing else is touched:
   a frame is still a frame, so a page's scroll and resize code runs in
   the order it runs for a visitor. */
export const SAME_DICE = `(() => {
  let s = 20261113;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
})();`;
export const SAME_DAY = `(() => {
  const Real = Date, start = ${Date.parse(DAY)}, t0 = Real.now();
  const now = () => start + (Real.now() - t0);
  function GateDate(...a) {
    if (!new.target) return new Real(now()).toString();
    return Reflect.construct(Real, a.length ? a : [now()], new.target);
  }
  Object.setPrototypeOf(GateDate, Real);
  GateDate.prototype = Real.prototype;
  GateDate.now = now;
  globalThis.Date = GateDate;
})();`;
export const LATER = `(() => {
  const set = window.setTimeout.bind(window), clear = window.clearTimeout.bind(window), clearEvery = window.clearInterval.bind(window);
  const idle = window.requestIdleCallback && window.requestIdleCallback.bind(window);
  const cancelIdle = window.cancelIdleCallback && window.cancelIdleCallback.bind(window);
  const waiting = new Map(), idling = new Map();
  const later = (e) => set(() => { throw e; }, 0);
  window.setTimeout = function (fn, ms, ...rest) {
    if (typeof fn !== "function") return set(fn, ms, ...rest);
    const id = set(() => { waiting.delete(id); fn(...rest); }, ms);
    waiting.set(id, { run: () => fn(...rest), due: performance.now() + (Number(ms) || 0) });
    return id;
  };
  window.clearTimeout = function (id) { waiting.delete(id); clear(id); };
  window.clearInterval = function (id) { waiting.delete(id); clearEvery(id); };
  if (idle) {
    window.requestIdleCallback = function (fn, options) {
      const id = idle((deadline) => { idling.delete(id); fn(deadline); }, options);
      idling.set(id, fn);
      return id;
    };
    window.cancelIdleCallback = function (id) { idling.delete(id); cancelIdle(id); };
  }
  window.__calmLater = function (ms = 600000, after = 2000) {
    for (const [id, fn] of [...idling]) {
      idling.delete(id);
      cancelIdle(id);
      try { fn({ didTimeout: true, timeRemaining: () => 0 }); } catch (e) { later(e); }
    }
    const start = performance.now(), here = new Set(waiting.keys());
    for (let n = 0; n < 500; n++) {
      let pick = null, at = Infinity;
      for (const [id, t] of waiting) {
        if (t.due <= start + (here.has(id) ? ms : after) && t.due < at) { pick = id; at = t.due; }
      }
      if (pick === null) break;
      const t = waiting.get(pick);
      waiting.delete(pick);
      clear(pick);
      try { t.run(); } catch (e) { later(e); }
    }
    return true;
  };
})();`;

/* One frame drawn, and everything that watches the page told of it. In
   the page. An IntersectionObserver is first told of what it watches
   once the next frame is laid out, after every older observer has been
   told of that frame, so this waits for exactly what a page's lazy
   drawing and scroll code wait for, however busy the machine is. (It is
   not a timer and not requestAnimationFrame, so it works the same when
   the gate holds the clock.) */
export function nextFrame() {
  return new Promise((done) => {
    const io = new IntersectionObserver(() => { io.disconnect(); done(true); });
    io.observe(document.documentElement);
  });
}

/* The card rules (the owner, 9 December 2026): what the gate counts on
   every page, and where it looks. The lists are the one place that says
   what a card, a row and a title are; a new kind of card or row adds its
   class here, and `CALM_WRITE=1 npm run calm` in each build writes its
   ceilings.

     wrapped  a card or row title that takes a second line, or is clipped
              (an ellipsis, a line clamp, a box that hides the rest). A
              title is a name a person reads: it is one line at 390 and
              at 1440.
     counts   a visible count written as words inside a card or row:
              "4 of 15 tiers", "9 of 28 earned". A bar, a ring or a
              figure says it; text hidden for screen readers is allowed,
              and expected.
     twice    the same words said twice in one card or row: the same
              string of three words or more, or the same number with the
              same unit ("62 wpm" and "62 wpm"). Hidden text is ignored.

   Literature is exempt from counts and twice: the text of a book, a
   quote, a poem, a parable, an idiom, a myth, a letter, a recipe, a
   dictionary or an encyclopedia entry, and the words of a list. It is
   what CONTENT in pages.mjs holds as reading, less the catalog rows
   (.lc-row, .bg-card), whose own labels are interface. */
export const CARD_RULES = {
  /* A title or a name, as the site's markup spells it. The outermost
     match counts, once. */
  titles: [
    ".glist__title",
    ".lib-item__title", ".author-book__title", ".bg-card__name", ".bg-card__title",
    ".ach__name", ".ach-group__name",
    ".game-tile__title",
    ".depot-item__name", ".theme-card__name", ".qcard__name", ".cache-row__name",
    ".rk-row__name", ".lb-list__name", ".board-row__title", ".desk-row__title",
    ".saved-item__title", ".pins-row__title", ".trading-row__name", ".msg-row__title",
    ".collection__name", ".search-result__title", ".wordlist-row__title", ".shelf__name", ".shelf__title",
    ".missions-task__text", ".u-badge__name", ".rank-tag__name",
  ],
  /* A card or a row: the nearest one holds what counts and twice read. */
  cards: [
    ".glist__row", ".lc-row", ".lib-item", ".author-book", ".bg-card", ".ach", ".ach-group__row",
    ".game-tile", ".depot-item", ".theme-card", ".qcard", ".cache-row",
    ".rk-row", ".lb-list__item", ".board-row", ".desk-row", ".saved-item", ".pins-row",
    ".trading-row", ".msg-row", ".collection", ".search-result", ".wordlist-row", ".shelf",
    ".missions-campaign", ".u-badge",
  ],
  /* Lists whose row is the text itself, a quote or an idiom: the title
     is literature and wraps as long as the text is. */
  textLists: ["/quotes/", "/idioms/", "/facts/", "/riddles/", "/proverbs/", "/tongue-twisters/", "/rhymes/", "/self-talk/", "/first-lines/", "/last-lines/", "/songs/", "/today/"],
  /* The units a figure is written with, for "the same number with the
     same unit twice". A year before a noun ("1911 encyclopedia") is not
     one. */
  units: ["wpm", "cpm", "word", "words", "letter", "letters", "key", "keys", "character", "characters", "char", "chars", "second", "seconds", "sec",
    "minute", "minutes", "min", "hour", "hours", "day", "days", "week", "weeks", "month", "months", "year", "years", "run", "runs", "test", "tests",
    "game", "games", "round", "rounds", "tier", "tiers", "level", "levels", "lesson", "lessons", "chapter", "chapters", "page", "pages", "error", "errors",
    "mistake", "mistakes", "point", "points", "coin", "coins", "mission", "missions", "drill", "drills", "book", "books", "text", "texts", "quote", "quotes",
    "friend", "friends", "badge", "badges", "rank", "ranks", "step", "steps", "line", "lines", "%"],
  /* Reading, exempt from counts and twice. */
  literature: [
    "[data-calm-content]", "#tt-text", ".book-reader__page-content", ".reader__body", ".corpus-page__text",
    ".corpus-page__meaning", ".corpus-page__moral", ".wordlist-detail__list", "article.article-body",
    "article.prose", ".book-about__body", ".book-author", "#author-note", ".book-chapters__list",
  ],
};

export function measureInPage({ content = [], cardRules = null, scope = null, bar = null, target = 44, inlineTarget = 24, minText = 12, keep = 6 } = {}) {
  const de = document.documentElement;
  const vw = de.clientWidth, vh = window.innerHeight;
  const root = scope ? document.querySelector(scope) : document.body;
  if (!root) return { error: `nothing matches ${scope}` };
  const pageW = Math.max(vw, de.scrollWidth), pageH = Math.max(vh, de.scrollHeight);
  const VIS = { visibilityProperty: true, opacityProperty: true };
  const CONTENT = content.join(",");
  const HAS_WORD = /[\p{L}\p{N}]/u;
  const wordsIn = (s) => { let n = 0; for (const t of String(s).split(/\s+/)) if (t && HAS_WORD.test(t)) n++; return n; };
  const near = (n) => Math.round(n);

  /* ── shown ─────────────────────────────────────────────────────── */
  const boxes = new Map();
  function boxOf(el) {
    let b = boxes.get(el);
    if (b) return b;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const block = cs.display !== "inline" && cs.display !== "contents";
    const hides = (o) => o === "hidden" || o === "clip";
    const scrolls = (o) => o === "auto" || o === "scroll";
    b = {
      r,
      fixed: cs.position === "fixed",
      cx: block && hides(cs.overflowX), cy: block && hides(cs.overflowY),
      sx: block && scrolls(cs.overflowX), sy: block && scrolls(cs.overflowY),
    };
    /* Cut down to a pixel, or closed to nothing: .sr-only, a folded row. */
    b.gone = (b.cx || b.cy || b.sx || b.sy) && (r.width <= 1.5 || r.height <= 1.5)
      || (cs.position === "absolute" && /^rect\((0px,? ?){3}0px\)$/.test(cs.clip));
    boxes.set(el, b);
    return b;
  }
  /* Is this box, inside this element, on the page? */
  function onPage(el, rect) {
    let l = rect.left, t = rect.top, r = rect.right, b = rect.bottom;
    for (let a = el; a && a !== de; a = a.parentElement) {
      const x = boxOf(a);
      if (x.gone) return false;
      if (x.cx) { l = Math.max(l, x.r.left); r = Math.min(r, x.r.right); if (r - l < 0.5) return false; }
      if (x.cy) { t = Math.max(t, x.r.top); b = Math.min(b, x.r.bottom); if (b - t < 0.5) return false; }
      /* Inside a box that scrolls, it is a scroll away: the box stands for it. */
      if (x.sx) { l = x.r.left; r = x.r.right; }
      if (x.sy) { t = x.r.top; b = x.r.bottom; }
      if (x.fixed) return r > 0.5 && b > 0.5 && l < vw - 0.5 && t < vh - 0.5;
    }
    return r > 0.5 && b > 0.5 && l < pageW - 0.5 && t < pageH - 0.5;
  }
  const drawn = (el) => el.checkVisibility(VIS);
  function shownBox(el) {
    if (!drawn(el)) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5 || !onPage(el, r)) return null;
    return r;
  }

  /* ── naming a thing, for the report ────────────────────────────── */
  function nameOf(el) {
    if (el.id) return `#${el.id}`;
    const own = el.tagName.toLowerCase() + [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
    for (let a = el.parentElement, i = 0; a && a !== document.body && i < 8; a = a.parentElement, i++) if (a.id) return `#${a.id} ${own}`;
    return own;
  }
  const clip = (s, n = 28) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
  function grouped(list, worstFirst, max) {
    const by = new Map();
    for (const o of list) {
      const g = by.get(o.name);
      if (!g) by.set(o.name, { ...o, n: 1 });
      else { g.n++; if (worstFirst(o, g) < 0) Object.assign(g, o, { n: g.n }); }
    }
    return [...by.values()].sort((a, b) => worstFirst(a, b) || b.n - a.n || (a.name < b.name ? -1 : 1)).slice(0, max);
  }

  /* ── text: sizes and words ─────────────────────────────────────── */
  let words = 0, contentWords = 0;
  const tinyList = [];
  const wordsBy = new Map();
  /* Where a word is, for the report: the nearest part of the page that
     is a region in its own right, by its id where it has one. */
  const PART = "section, article, aside, nav, header, footer, form, fieldset, dialog, details, [role=region]";
  const regions = new Map();
  function regionOf(el) {
    if (regions.has(el)) return regions.get(el);
    let name = "body";
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const top = a.parentElement === document.body || (a.parentElement && a.parentElement.id === "main");
      if (a.id !== "main" && (top || a.matches(PART))) { name = nameOf(a); break; }
    }
    regions.set(el, name);
    return name;
  }
  function sizeOf(el) {
    let px = parseFloat(getComputedStyle(el).fontSize) || 0;
    if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.b, m.d); }
    return px;
  }
  const KEYBOARD = "aside.vkbd", KEYS = `${KEYBOARD} .vkbd__keys`;
  const keyboard = { words: 0, controls: 0, share: 0, foreign: [] };
  function take(el, text, isContent) {
    const n = wordsIn(text);
    /* The site's keyboard on a phone is counted by itself, as `keys` below, and
       held to a ceiling of its own (plans/quiet.md, December 26, 2026): a page's
       ceilings are for the page, and a phone's own keyboard was never in them. */
    if (!n || el.closest(KEYS)) return;
    const px = sizeOf(el);
    /* A key's name on the drawn keyboard fits its cap, however small the
       drawing (the owner, December 23, 2026). The keyboard's own gate,
       check-onscreen-keyboard, holds it inside the cap and at 6 px or more;
       under that it counts here too. */
    const least = el.closest(".live-kb__lbl") ? 6 : minText;
    if (px < least - 0.05) tinyList.push({ name: nameOf(el), px: Math.round(px * 10) / 10, text: clip(text) });
    if (isContent) { contentWords += n; return; }
    if (el.closest(KEYBOARD)) { keyboard.words += n; return; }
    words += n;
    const where = regionOf(el);
    wordsBy.set(where, (wordsBy.get(where) || 0) + n);
  }
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "OPTION", "OPTGROUP", "TEXTAREA", "TITLE", "DESC"]);
  const range = document.createRange();
  const rangeOf = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!HAS_WORD.test(t.nodeValue)) continue;
    const el = t.parentElement;
    if (!el || SKIP.has(el.tagName.toUpperCase()) || !drawn(el)) continue;
    range.selectNodeContents(t);
    const r = range.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5 || !onPage(el, r)) continue;
    take(el, t.nodeValue, !!CONTENT && !!el.closest(CONTENT));
  }
  /* What a field shows: its value, or its placeholder while it is empty. */
  for (const el of root.querySelectorAll("input, textarea, select")) {
    const type = (el.getAttribute("type") || "text").toLowerCase();
    let text = "";
    if (el.tagName === "SELECT") text = (el.multiple || el.size > 1 ? [...el.options] : [...el.selectedOptions]).map((o) => o.label).join(" ");
    else if (el.tagName === "TEXTAREA") text = el.value || el.placeholder;
    else if (/^(button|submit|reset)$/.test(type)) text = el.value || (type === "button" ? "" : type);
    else if (!/^(hidden|checkbox|radio|range|color|file|image|password)$/.test(type)) text = el.value || el.placeholder;
    if (!text || !shownBox(el)) continue;
    take(el, text, !!CONTENT && !!el.closest(CONTENT));
  }


  /* ── the card rules ────────────────────────────────────────────── */
  const found = { wrapped: [], counts: [], twice: [] };
  if (cardRules) {
    const TITLES = cardRules.titles.join(","), CARDS = cardRules.cards.join(","), LIT = cardRules.literature.join(",");
    /* A title's lines: where the shown text of it sits, line by line. */
    const textList = (cardRules.textLists || []).includes(location.pathname);
    for (const t of root.querySelectorAll(TITLES)) {
      if (textList) break;
      if (t.closest(LIT)) continue;
      if (t.parentElement && t.parentElement.closest(TITLES)) continue;
      if (!shownBox(t)) continue;
      const text = clip([...t.childNodes].map((c) => (c.nodeType === 3 ? c.nodeValue : /^(inline|contents)$/.test(getComputedStyle(c).display) ? c.textContent : "")).join(""), 60);
      if (!text) continue;
      const cs = getComputedStyle(t);
      const rects = [];
      const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        if (!HAS_WORD.test(n.nodeValue) || !n.parentElement || !drawn(n.parentElement)) continue;
        /* Its own words: not a count or a line of detail set in a block beside them. */
        let own = true;
        for (let a = n.parentElement; a && a !== t; a = a.parentElement) if (!/^(inline|contents)$/.test(getComputedStyle(a).display)) { own = false; break; }
        if (!own) continue;
        const rg = document.createRange();
        rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width >= 0.5 && r.height >= 0.5) rects.push(r);
      }
      rects.sort((a, b) => a.top - b.top);
      let lines = 0, at = -Infinity;
      for (const r of rects) if (r.top > at + r.height / 2) { lines++; at = r.top; }
      const cut = [];
      for (let a = t; a && a !== root.parentElement && a !== document.body; a = a.parentElement) {
        const c = getComputedStyle(a);
        if (c.textOverflow === "ellipsis" || (c.webkitLineClamp && c.webkitLineClamp !== "none")) { cut.push("ellipsis or line clamp"); break; }
        if (a === t || a.matches(CARDS)) {
          const hides = /hidden|clip/.test(c.overflowX) && a.scrollWidth > a.clientWidth + 1 || /hidden|clip/.test(c.overflowY) && a.scrollHeight > a.clientHeight + 1;
          if (hides && c.display !== "inline") { cut.push("its box hides the rest"); break; }
        }
        if (a.matches(CARDS)) break;
      }
      if (lines > 1) found.wrapped.push({ name: nameOf(t), text, why: `${lines} lines` });
      else if (cut.length) found.wrapped.push({ name: nameOf(t), text, why: `clipped: ${cut[0]}` });
    }
    /* What each card shows, a piece of text at a time, in the nearest card. */
    const shownText = new Map();
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!HAS_WORD.test(n.nodeValue)) continue;
      const el = n.parentElement;
      if (!el || SKIP.has(el.tagName.toUpperCase()) || !drawn(el)) continue;
      const card = el.closest(CARDS);
      if (!card || el.closest(LIT)) continue;
      /* A list of texts: the row's title is the text itself. */
      if (textList && el.closest(".lib-item__title")) continue;
      rangeOf.selectNodeContents(n);
      const r = rangeOf.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5 || !onPage(el, r)) continue;
      if (!shownText.has(card)) shownText.set(card, []);
      shownText.get(card).push(n.nodeValue.replace(/\s+/g, " ").trim());
    }
    const COUNT = /\b\d[\d,]*\s+of\s+\d[\d,]*\s+[A-Za-z]+/g;
    const FIGURE = /(\d[\d,.]*)\s?(%|[A-Za-z][A-Za-z-]+)/g;
    const UNITS = new Set(cardRules.units);
    for (const [card, parts] of shownText) {
      const name = nameOf(card);
      const all = parts.join(" ");
      for (const m of all.match(COUNT) || []) found.counts.push({ name, text: clip(m, 60), why: "" });
      const seen = new Map();
      for (const s of parts) {
        if (s.split(" ").length >= 3) { const k = s.toLowerCase(); seen.set(k, (seen.get(k) || 0) + 1); }
      }
      for (const [k, n] of seen) if (n > 1) found.twice.push({ name, text: clip(k, 60), why: `${n} times` });
      const figs = new Map();
      for (const s of parts) for (const m of s.matchAll(FIGURE)) {
        const unit = m[2].toLowerCase();
        if (!UNITS.has(unit)) continue;
        const k = `${m[1]} ${unit}`;
        figs.set(k, (figs.get(k) || 0) + 1);
      }
      for (const [k, n] of figs) if (n > 1) found.twice.push({ name, text: k, why: `${n} times` });
    }
  }

  /* ── controls ──────────────────────────────────────────────────── */
  const PRESSED = ["button", "link", "tab", "menuitem", "menuitemradio", "menuitemcheckbox", "option", "switch", "checkbox", "radio",
    "slider", "spinbutton", "combobox", "textbox", "searchbox", "treeitem"];
  const NATIVE = 'a[href],area[href],button,input:not([type="hidden"]),select,textarea,summary,audio[controls],video[controls],[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]';
  const SELECTOR = `${NATIVE},${PRESSED.map((r) => `[role="${r}"]`).join(",")},[tabindex]:not([tabindex^="-"])`;
  /* A link or a button may be stretched over its whole row or card: a
     ::before or ::after of its own, placed over the nearest positioned
     ancestor (.lc-row__link::after{position:absolute;inset:0}). A press
     anywhere on that box is a press on the control, so the box is part
     of its target. */
  function stretchOf(el) {
    const out = [];
    for (const which of ["::before", "::after"]) {
      const cs = getComputedStyle(el, which);
      if (cs.content === "none" || cs.content === "normal" || cs.display === "none" || cs.position !== "absolute" || cs.pointerEvents === "none" || cs.visibility === "hidden") continue;
      let holder = el;
      while (holder !== de && getComputedStyle(holder).position === "static") holder = holder.parentElement || de;
      const hr = holder.getBoundingClientRect();
      const left = parseFloat(cs.left), top = parseFloat(cs.top), w = parseFloat(cs.width), h = parseFloat(cs.height);
      if (![left, top, w, h].every(Number.isFinite) || w < 0.5 || h < 0.5) continue;
      const l = hr.left + holder.clientLeft + left, t = hr.top + holder.clientTop + top;
      const box = { left: l, top: t, right: l + w, bottom: t + h, width: w, height: h };
      if (onPage(holder, box)) out.push(box);
    }
    return out;
  }
  /* A grid counts once. A container marked [data-calm-grid] is one
     control, with its own box, when it is a group or a grid, has a
     name, holds at least two members and has exactly one of them in
     the Tab order (a roving tabindex: the arrow keys do the rest). One
     that fails any of these counts every member, and is listed in
     badGrids, which the gate fails. */
  const pressable = (el) => {
    const role = el.getAttribute("role");
    return !(role && !PRESSED.includes(role) && !el.matches(NATIVE)) && !el.closest("[inert]");
  };
  const targets = [], inGrid = new Set(), badGrids = [];
  const listOf = new Map(), badLists = [];
  for (const g of root.querySelectorAll("[data-calm-list]")) {
    if (!shownBox(g) || g.closest("[inert]")) continue;
    const items = [...g.children].filter((li) => shownBox(li));
    const titles = items.map((li) => [...li.querySelectorAll("summary")]);
    const by = (g.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || "").join("").trim();
    const good = /^[OU]L$/.test(g.tagName) && !g.getAttribute("role") && !!((g.getAttribute("aria-label") || "").trim() || by) && items.length > 0
      && titles.every((t) => t.length === 1 && t[0].tabIndex >= 0 && pressable(t[0]) && !!t[0].querySelector("h2, h3, h4"));
    if (good) for (const [t] of titles) listOf.set(t, g); else badLists.push(nameOf(g));
  }
  for (const g of root.querySelectorAll("[data-calm-grid]")) {
    const box = shownBox(g);
    if (!box || g.closest("[inert]")) continue;
    const role = g.getAttribute("role");
    const by = (g.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || "").join("").trim();
    const named = !!((g.getAttribute("aria-label") || "").trim() || by);
    const members = [...g.querySelectorAll(SELECTOR)].filter(pressable);
    const stops = members.filter((m) => m.tabIndex >= 0).length;
    if ((role === "group" || role === "grid") && named && members.length >= 2 && stops === 1) {
      for (const m of members) inGrid.add(m);
      targets.push({ el: g, l: box.left, t: box.top, r: box.right, b: box.bottom, w: box.width, h: box.height, lines: null, plain: true });
    } else badGrids.push(nameOf(g));
  }
  for (const el of root.querySelectorAll(SELECTOR)) {
    /* In the Tab order but not something to press: a region that scrolls, a group. */
    if (!pressable(el) || inGrid.has(el)) continue;
    if (el.closest(KEYS)) continue;
    const own = shownBox(el);
    const more = [...[...(el.labels || [])].map(shownBox).filter(Boolean), ...(own ? stretchOf(el) : [])];
    const parts = own ? [own, ...more] : more;
    if (!parts.length) continue;
    const l = Math.min(...parts.map((p) => p.left)), t = Math.min(...parts.map((p) => p.top));
    const r = Math.max(...parts.map((p) => p.right)), b = Math.max(...parts.map((p) => p.bottom));
    targets.push({ el, l, t, r, b, w: r - l, h: b - t, lines: null, plain: !more.length });
  }
  /* A link in a line of text: drawn inline, in a block that holds words
     of its own beside it. */
  const inlineWords = new Map();
  function hasWordsBeside(block) {
    if (inlineWords.has(block)) return inlineWords.get(block);
    let found = false;
    const w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t && !found; t = w.nextNode()) {
      if (!HAS_WORD.test(t.nodeValue)) continue;
      let inline = true;
      for (let a = t.parentElement; a && a !== block; a = a.parentElement) {
        if (a.matches(SELECTOR) || !/^(inline|contents)/.test(getComputedStyle(a).display)) { inline = false; break; }
      }
      if (inline && drawn(t.parentElement)) found = true;
    }
    inlineWords.set(block, found);
    return found;
  }
  for (const x of targets) {
    if (!x.plain || x.el.tagName !== "A" || !/^inline/.test(getComputedStyle(x.el).display)) continue;
    let block = x.el.parentElement;
    while (block && /^(inline|contents)/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!block || !hasWordsBeside(block)) continue;
    x.lines = [...x.el.getClientRects()].filter((f) => f.width >= 0.5 && f.height >= 0.5).map((f) => {
      const cx = (f.left + f.right) / 2, cy = (f.top + f.bottom) / 2;
      const hw = Math.max(f.width, inlineTarget) / 2, hh = Math.max(f.height, inlineTarget) / 2;
      return { w: f.width, h: f.height, l: cx - hw, r: cx + hw, t: cy - hh, b: cy + hh };
    });
    if (!x.lines.length) x.lines = null;
  }
  /* A fixed or sticky bar (the header, the phone's tab bar, a sticky
     action bar) is left out of the crowding test, as a target to crowd
     and as one crowded (release 191, the owner's answer F8 of November
     24, 2026). Every other measure counts it as before. */
  const inBar = (el) => {
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const pos = getComputedStyle(a).position;
      if (pos === "fixed" || pos === "sticky") return true;
    }
    return false;
  };
  for (const x of targets) x.bar = inBar(x.el);
  const meet = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5;
  const smallList = [];
  let first = 0;
  const firstBy = new Map(), listsSeen = new Set();
  for (const x of targets) {
    let small = false, w = x.w, h = x.h, why = "";
    if (x.lines) {
      for (const line of x.lines) {
        if (near(line.w) >= inlineTarget && near(line.h) >= inlineTarget) continue;
        if (x.bar) continue;
        const crowded = targets.some((o) => o !== x && !o.bar && !o.el.contains(x.el) && !x.el.contains(o.el) && (o.lines ? o.lines.some((ol) => meet(line, ol)) : meet(line, o)));
        if (crowded) { small = true; w = line.w; h = line.h; why = " in a line of text, with another target within 24 px"; break; }
      }
    } else small = near(w) < target || near(h) < target;
    if (small) smallList.push({ name: nameOf(x.el), w: near(w), h: near(h), text: clip(x.el.getAttribute("aria-label") || x.el.textContent || x.el.value || x.el.getAttribute("title") || ""), why });
    const iw = Math.min(x.r, vw) - Math.max(x.l, 0), ih = Math.min(x.b, vh) - Math.max(x.t, 0);
    if (iw > 0 && ih > 0 && iw * ih >= (x.w * x.h) / 2) {
      if (x.el.closest(KEYBOARD)) { keyboard.controls++; continue; }
      const list = listOf.get(x.el);
      if (list) { if (listsSeen.has(list)) continue; listsSeen.add(list); }
      first++;
      const part = x.el.closest("dialog, header, nav, footer, main, aside");
      const where = part ? nameOf(part) : "body";
      firstBy.set(where, (firstBy.get(where) || 0) + 1);
    }
  }

  /* Only the keyboard's own parts may stand in it: a word or a control of the
     page put there would be counted nowhere. */
  const board = document.querySelector(KEYBOARD);
  if (board && drawn(board)) {
    keyboard.share = Math.round((board.getBoundingClientRect().height / vh) * 1000) / 1000;
    const own = (el) => { for (let a = el; a && a !== board; a = a.parentElement) if ([...a.classList].some((c) => c.startsWith("vkbd__"))) return true; return false; };
    for (const el of board.querySelectorAll("*")) if (!own(el) && (pressable(el) || [...el.childNodes].some((t) => t.nodeType === 3 && HAS_WORD.test(t.nodeValue)))) keyboard.foreign.push(nameOf(el));
  }

  /* ── the page ──────────────────────────────────────────────────── */
  const barEl = bar ? document.querySelector(bar) : null;
  /* A tab's own display, not the bar's: the bar steps aside while a field
     has the focus or a test runs, and still holds as many tabs. */
  const tabs = barEl ? [...barEl.querySelectorAll(":scope > a, :scope > button")].filter((t) => getComputedStyle(t).display !== "none").length : 0;
  /* How wide and how tall: the page, or for a part of it (a dialog, a
     menu) the box that scrolls it, which is the part itself or the
     first box inside it that scrolls. A box that scrolls deeper in (a
     grid with a scroll bar of its own) is not the part's height. */
  let sideways = Math.max(0, de.scrollWidth - vw);
  let tall = de.scrollHeight;
  if (scope) {
    let box = null;
    for (const el of [root, ...root.querySelectorAll("*")]) {
      /* A page that waits unseen (the phone's Mode page, slid aside in the
         test's sheet since release 189) is not the part's height. */
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && getComputedStyle(el).visibility !== "hidden") { box = el; break; }
    }
    tall = box ? box.scrollHeight : root.getBoundingClientRect().height;
    if (box) sideways = Math.max(sideways, box.scrollWidth - box.clientWidth);
  }
  const top = (map, n) => [...map].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n).map(([name, count]) => ({ name, n: count }));
  return {
    sideways,
    small: smallList.length,
    tiny: tinyList.length,
    words,
    first,
    screens: Math.round((tall / vh) * 10) / 10,
    tabs,
    keyboard,
    barShown: !!barEl && barEl.checkVisibility(VIS),
    /* Dialogs open at once. A dialog opened inside another counts as
       one layer with it only when it takes the outer's place: outside
       the inner one, the outer shows no control a person can use but
       its own Close (Settings and Sound in the place of your picture's
       menu on a phone, release 370). Where the outer still shows any
       other usable control, the two are two layers, however they are
       nested. check-calm proves both cases (A). */
    layers: (() => {
      const usable = (c) => c.getClientRects().length > 0 && getComputedStyle(c).visibility !== "hidden" && !c.disabled && !c.closest("[inert]");
      const takesPlace = (inner) => {
        const outer = inner.parentElement && inner.parentElement.closest("dialog[open]");
        if (!outer) return false;
        return [...outer.querySelectorAll("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])")]
          .filter((c) => !inner.contains(c) && c !== inner && usable(c))
          .every((c) => /^close$/i.test((c.getAttribute("aria-label") || c.textContent || "").trim()));
      };
      return [...document.querySelectorAll("dialog[open], [popover]:popover-open")].filter((d) => !takesPlace(d)).length;
    })(),
    wrapped: found.wrapped.length,
    counts: found.counts.length,
    twice: found.twice.length,
    found,
    seen: { controls: targets.length, contentWords },
    badGrids,
    badLists,
    worst: {
      small: grouped(smallList, (a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h) || a.w * a.h - b.w * b.h, keep),
      tiny: grouped(tinyList, (a, b) => a.px - b.px, keep),
      words: top(wordsBy, keep),
      first: top(firstBy, keep),
    },
  };
}

/* Step down the page a screen at a time and come back to where it was, so what a page
   draws only as it nears the window (the pictures in Settings) is drawn
   before it is counted. For a part of the page (a dialog), the box that
   scrolls it is stepped through instead: the part itself, or the first
   box inside it that scrolls. In the page. */
export async function scrollThrough(opt) {
  /* `opt` is the part's selector (or null), or { scope, land }: `land`
     for a page measured where its address lands it (pages.mjs). */
  const scope = opt && typeof opt === "object" ? opt.scope || null : opt;
  const land = !!(opt && typeof opt === "object" && opt.land);
  /* nextFrame, above, written out again: this function travels alone. */
  const frame = () => new Promise((done) => {
    const io = new IntersectionObserver(() => { io.disconnect(); done(true); });
    io.observe(document.documentElement);
  });
  let box = null;
  if (scope) {
    const root = document.querySelector(scope);
    if (!root) return;
    for (const el of [root, ...root.querySelectorAll("*")]) {
      /* A page that waits unseen (the phone's Mode page, slid aside in the
         test's sheet since release 189) is not the part's height. */
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && getComputedStyle(el).visibility !== "hidden") { box = el; break; }
    }
    if (!box) return;
  }
  const scroller = box || window;
  const height = () => (box ? box.scrollHeight : document.documentElement.scrollHeight);
  const view = box ? box.clientHeight : window.innerHeight;
  if (height() <= view + 1) return;
  /* Sixty screens down at most, then straight to the end: the site map
     is some 250 screens tall on a phone, and draws nothing late. */
  const step = Math.max(200, view);
  /* Then to the top; or, for a page marked `land` (pages.mjs), back to
     where the page had put itself. /stats/#achievements-grid lands on
     its grid, with the header and Next up above the window, whose words
     are not counted. Sent to the top, it came back to the grid only when
     its own timers to go there were still to run: a busy machine
     measured it from the top and a quiet one at the grid, 19 or 20 words
     apart (December 10, 2026). Its ceilings were set at the grid. */
  const was = land ? (box ? box.scrollTop : window.scrollY) : 0;
  for (let y = step, n = 0; y < height() && n < 60; y += step, n++) { scroller.scrollTo({ top: y, behavior: "instant" }); await frame(); }
  scroller.scrollTo({ top: height(), behavior: "instant" });
  await frame();
  scroller.scrollTo({ top: was, behavior: "instant" });
  await frame();
  await frame();
}

/* ── the gate's side ─────────────────────────────────────────────── */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Requests in flight on a page, so the gate can wait for the page to
   finish asking for things: nothing in flight for `quiet` ms. */
export function watchNetwork(page) {
  let open = 0, last = Date.now();
  const more = () => { open++; last = Date.now(); };
  const less = () => { open = Math.max(0, open - 1); last = Date.now(); };
  page.on("request", more);
  page.on("requestfinished", less);
  page.on("requestfailed", less);
  return async function quiet(ms = 300, cap = 10000) {
    const t0 = Date.now();
    while (Date.now() - t0 < cap) {
      if (open === 0 && Date.now() - last >= ms) return true;
      await sleep(40);
    }
    return false;
  };
}

/* The numbers a ceiling is kept for, as one line: two readings that give
   the same line are the page at rest. */
export const reading = (m) => JSON.stringify([m.sideways, m.small, m.tiny, m.words, m.first, m.screens, m.tabs, m.layers, m.seen.controls, m.wrapped, m.counts, m.twice]);

/* Measure until two readings in a row agree, a fifth of a second and a
   drawn frame apart. A page that never comes to rest is reported, with
   the readings, and not measured. */
export async function measureAtRest(page, options, { tries = 12, gap = 200 } = {}) {
  let before = await page.evaluate(measureInPage, options);
  if (before.error) return before;
  const seen = [reading(before)];
  for (let i = 0; i < tries; i++) {
    await sleep(gap);
    await page.evaluate(nextFrame);
    const now = await page.evaluate(measureInPage, options);
    if (now.error) return now;
    if (reading(now) === reading(before)) return now;
    seen.push(reading(now));
    before = now;
  }
  return { error: `the page did not come to rest: ${seen.slice(-4).join(" then ")}` };
}
