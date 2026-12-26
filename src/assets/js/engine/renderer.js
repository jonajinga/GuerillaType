import { motionAllowed, onMotionChange } from "../util/motion.js";
import { fitCursor } from "./cursor-fit.js";
import { GLIDE_MS, glideFrames } from "./caret-glide.js";
import { dirOfText, wordDir } from "./text-direction.js";
import { WordEffects, wordEffectOf, wordEffectOnOf } from "./word-effects.js";

/* Whether motion is allowed, asked once and kept fresh by the helper's
   change events (the device's setting or the Motion switch), so a
   keystroke never asks the browser (release 431). */
let motionNow = null;
const reducedNow = () => {
  if (motionNow === null) {
    motionNow = motionAllowed();
    onMotionChange((ok) => { motionNow = ok; });
  }
  return !motionNow;
};

/* Characters that run left to right even in a right-to-left text:
   digits (Western, Arabic-Indic and Persian alike) and Latin letters. */
const LTR_IN_RTL = /[\p{Nd}\p{Script=Latin}]/u;

/* The side a character's leading edge is on, in a box of base direction
   `boxRtl`: a letter of a right-to-left script is right to left; any
   other letter and any digit is left to right; anything else (a space, a
   mark) goes with the box. */
const RTL_SCRIPT = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}]/u;
const LTR_CHAR = /[\p{L}\p{Nd}]/u;
function charRtl(ch, boxRtl) {
  if (RTL_SCRIPT.test(ch)) return true;
  return LTR_CHAR.test(ch) ? false : boxRtl;
}
/* The words of one paragraph, sorted into the paragraph's own side and the
   other. A word of letters or digits of one side is of that side; a word
   that mixes the two is left to the browser, on the paragraph's side; a
   word of punctuation goes with its neighbours when both are of one side
   and with the paragraph otherwise (the browser's rule for neutral marks).
   Returns, for each word: `side` (true: right to left), `opp` (a word of
   the other side), `start` and `end` of a run of them, and `box`, the
   direction the word's own box runs in. */
function planWords(words, para) {
  const n = words.length;
  const kind = words.map((w) => {
    const d = wordDir(w);
    if (d) return d === "rtl";
    return /[\p{L}\p{N}]/u.test(w) ? para : null;
  });
  const side = kind.slice();
  for (let i = 0; i < n; i++) {
    if (kind[i] !== null) continue;
    let a = para, b = para;
    for (let j = i - 1; j >= 0; j--) if (kind[j] !== null) { a = kind[j]; break; }
    for (let j = i + 1; j < n; j++) if (kind[j] !== null) { b = kind[j]; break; }
    side[i] = a === b ? a : para;
  }
  const opp = side.map((x) => x !== para);
  const start = opp.map((o, i) => o && !(i > 0 && opp[i - 1]));
  const end = opp.map((o, i) => o && !(i < n - 1 && opp[i + 1]));
  const box = side.map((x, i) => (opp[i] ? x : para));
  return { side, opp, start, end, box };
}

/* Renderer — paints the target string as words/chars and updates spans
   in place as the user types. Caret is positioned absolutely against
   the leading edge of the current char. */

const SPACE = " "; // non-breaking display char for spaces (visual only)
/* How long after the last key the cursor starts to blink again. */
const BLINK_REST = 1000;

/* How low the cursor's line may ride in the whole-page modes before the page
   scrolls: just above the middle of what can be seen, so the eyes rest near
   the center and half a screen of the coming text shows below (the owner,
   December 7, 2026: "a little low ... I am having to look down"). It used to
   be four lines or 28 percent above the bottom, about 70 percent down a
   computer screen. A short view keeps at least a line between the two edges. */
const followMax = (vh, line, min) => Math.max(min + line, Math.min(vh - Math.max(line * 4, vh * 0.28), vh * 0.45));

/* A text of paragraphs longer than LAZY_OVER characters (a whole chapter
   of a text of your own, typed a chapter at a time; plans/your-texts.md,
   release 491) is drawn in parts. The first LAZY_FIRST characters are made
   at once, and the rest is added, whole paragraphs at a time, LAZY_SLICE
   characters in each slice, in the browser's idle time and never fewer
   than LAZY_AHEAD characters ahead of the cursor. Making 200,000 spans at
   once held the page for seconds; a slice takes a few milliseconds, and
   what is added is measured in the slice, not on a key. Shorter texts are
   made whole, as they always were. */
const LAZY_OVER = 12000;
const LAZY_FIRST = 6000;
const LAZY_SLICE = 3000;
const LAZY_AHEAD = 2000;
/* The text made past the cursor is kept to about this much, so a chapter of
   hundreds of paragraphs never has all its letters on the page at once. */
const LAZY_WINDOW = 14000;
/* After a letter is held or let go, this many letters past the cursor are
   measured at once, and the rest once no key has fallen for NEAR_REST ms. */
const NEAR = 400;
const NEAR_REST = 250;
/* The room for letters held after a word (setExtras), made empty with the
   word: filling an element that is there costs a fifth of adding one while
   a person types, since any element added has the browser check every
   :has() rule of the page again. */
function holder() {
  const h = document.createElement("span");
  h.className = "tt-held";
  h.appendChild(document.createTextNode(""));
  return h;
}
/* The letters that join a lam before them into one shape. */
const ALEF = /^[\u0622\u0623\u0625\u0627\u0671]$/;

export class Renderer {
  constructor(container, caretStyle = "line", options = {}) {
    this.container = container;
    /* The text to type is never a browser translator's to change
       (plans/languages.md, section 6.0): a translated word could not be
       typed as the engine expects it. */
    if (container && container.setAttribute) container.setAttribute("translate", "no");
    this.caretStyle = caretStyle;
    /* Settings -> "Auto-scroll". When off, long passages never move the
       page; the reader scrolls by hand. The 3-line modes keep sliding
       lines inside their own box either way -- there is nothing else
       to look at there. */
    this.autoScroll = options.autoScroll !== false;
    /* Two display-only settings (Settings -> Test behaviour).

       blind: a wrong key paints exactly like a right one. The engine
       still counts it; the results card is where you find out.

       typos: what a wrong key shows.
         "replace"  the typed character takes the place of the target
                    glyph. It was the default until 1 November 2026.
         "off"      the target glyph stays; only the colour changes.
         "below"    the default: the target glyph stays and the typed character is
                    drawn under it by CSS (an absolutely positioned
                    ::after reading data-typed), which takes no room in
                    the line. Neither "off" nor "below" ever changes a
                    glyph, so neither can move a character and neither
                    touches the position cache below: they are, if
                    anything, cheaper per keystroke than "replace". */
    this.blind = !!options.blind;
    // Below is the default (1 November 2026): the letter stays, and the
    // wrong key shows under it. "replace" paints the wrong key instead.
    /* "both" (9 November 2026): the typed character in the letter's
       place, as replace, and the letter it should have been under it. */
    this.typos = options.typos === "off" || options.typos === "replace" || options.typos === "both" ? options.typos : "below";
    /* Hide extra letters: a letter typed where a space belongs is not
       drawn under the space (the space still shows the mistake). */
    this.hideExtra = !!options.hideExtra;
    /* Tape by word: the tape moves once a word is begun, not with each
       letter; the cursor walks along the word. */
    this.tapeWord = !!options.tapeWord;
    /* Settings > How the text looks > Highlight the current word: the
       word the cursor is in carries .tt-word--current (_markWord). Off,
       nothing is written. */
    this.markWord = !!options.markWord;
    this._curWord = null;
    /* Settings > Text and cursor > Text layout > Justify (look.js puts
       data-text-justify on <html>; typing-surface.css stretches the
       lines). Each word is an inline-block with its space inside it, and
       a line holds no space of its own between two inline-blocks, so a
       justified line had nowhere to put its extra room. With this on, a
       space of no width (.tt-gap, font-size 0) sits between each word
       and the next: the browser stretches it, the line ends flush, and
       the characters keep their own boxes, so the cursor and the
       position cache below measure them as before. Off, nothing is
       added. The gap is not a character: the engine never sees it. */
    this.justify = !!options.justify;
    /* A person's own text (release 13 of plans/your-texts.md): each paragraph runs the way its
       own letters do (text-direction.js dirOfText), and each word the way
       its own does. Off for every other run, whose direction the page
       sets on the text. */
    this.autoDir = !!options.autoDir;
    this._autoRtl = false;
    /* Settings > Text and cursor > Cursor (util/cursor-look.js rendererCursor): the
       parts of the cursor's look that act on a key. Each is off unless
       chosen, and each costs a comparison per key when off.
         letter  the character under the cursor carries .tt-char--cursor
         wrong   the cursor carries .tt-caret--wrong while the word being
                 typed holds a mistake
         trail   each move leaves a fading copy of the cursor behind
         tapeAt  how far across the line the cursor stops on the tape */
    const cur = options.cursor || {};
    this.markChar = !!cur.letter;
    this.showWrong = !!cur.wrong;
    this.trail = !!cur.trail;
    this.tapeAt = cur.tapeAt >= 0.1 && cur.tapeAt <= 0.9 ? cur.tapeAt : 0.3;
    this._curChar = null;
    this._wrongShown = false;
    this._trailPool = null;
    this._trailNext = 0;
    /* The blink holds still while keys arrive: data-typing on the cursor
       from the first key, off again after BLINK_REST ms with none. One
       timer at a time, re-armed only when it fires early, so a key costs
       a clock read and a comparison. */
    this._lastKeyAt = 0;
    this._typingShown = false;
    this._restTimer = 0;
    this._quietMove = false;
    /* Settings > How the text looks > Finished words (engine/word-effects.js):
       what a word does once the cursor passes its space. "keep" builds
       nothing at all. Play on: each word (the default), or each letter
       as it is typed. */
    this.fx = null;
    this.fxOn = "word";
    this.setWordEffect(options.wordEffect, options.wordEffectOn);
    if (this.typos === "replace") delete container.dataset.typos;
    else container.dataset.typos = this.typos;
    if (this.hideExtra) container.dataset.hideExtra = "true";
    else delete container.dataset.hideExtra;
    /* Page-follow state. _wantScrollY is where the page is HEADED; the
       rAF loop in _startFollowAnim is the only thing that writes
       window.scrollY, and every keystroke does its band arithmetic
       against the target rather than the live value, so an in-flight
       ease never stacks corrections on itself. */
    this._wantScrollY = null;
    this._followHandle = null;
    this._followFrames = 0;
    this.inner = document.createElement("div");
    this.inner.className = "tt-text__inner";
    /* The lines sit in a layer that never moves and carries the fade over
       the last line in view (typing-surface.css): the lines slide inside
       it, and the cursor, a sibling, has no masked ancestor. Release 391
       put the mask on the sliding lines and moved it down as they slid up;
       Safari on an iPhone showed only the box's top lines then (the
       owner's report of December 11, 2026). */
    this.view = document.createElement("div");
    this.view.className = "tt-text__view";
    container.innerHTML = "";
    this.view.appendChild(this.inner);
    container.appendChild(this.view);

    this.caret = document.createElement("span");
    this.caret.className = "tt-caret tt-caret--" + caretStyle;
    container.appendChild(this.caret);

    this.chars = []; // {el, ch, isSpace}
    /* The characters drawn ahead of a resumed run, as typed; never
       typed, never measured (setText). */
    this.before = [];
    this.cursor = 0;
    this.scrollPx = 0;

    /* Character position cache.

       moveCaretTo runs on EVERY keystroke. It used to call
       getBoundingClientRect() two or three times per press, and because
       the engine mutates classes/textContent immediately before it, each
       read forced a synchronous layout -- the classic typing-jank
       pattern, and it got worse the longer the passage was.

       Instead we measure every char ONCE into a flat Float32Array
       [x, y, w, h, x, y, w, h, ...] and read from that. Positions are
       stored relative to `inner`, not the container, which makes them
       invariant under the translate we put on `inner` for scrolling and
       for tape -- char and parent shift together, so the delta never
       changes. A scroll or a tape slide therefore does NOT invalidate
       the cache.

       The cache only goes stale when the box actually reflows: setText
       (new spans), appendText (more spans), a container resize, or a
       webfont swapping in. Notably NOT on setIncorrect -- the typing
       font is monospace, so swapping one glyph for another keeps the
       same advance width. */
    this._pos = null;
    this._posCount = 0;   // chars measured so far
    this._known = 0;      // chars that have been measured at all, though they may have moved
    this._soon = null;    // a placing of the cursor that waits for the frame (_placeSoon)
    this._placing = false;
    this._lineY = NaN;    // the top of the cursor's line, at its last move
    this._sound = -1;     // where the good positions ended before a key moved some (_unsound)
    this._touched = -1;   // the last letter whose shape changed since the last measuring
    this._zeroWidth = false;  // passage contains 0px chars (para breaks)
    this._dirty = true;   // full re-measure needed
    this._contW = 0;
    this._innerOffX = 0;  // inner's offset inside container, pre-transform
    this._innerOffY = 0;
    this._reflowHandle = null;

    // A resize changes wrapping, so every position moves.
    if (typeof ResizeObserver !== "undefined") {
      /* On the tape the line itself is watched too. An extra letter makes
         it wider, and its place is read already (setExtras). */
      this._ro = new ResizeObserver((all) => {
        const own = this._widened;
        this._widened = false;
        if (own && all.every((x) => x.target === this.inner)) return;
        this._onReflow();
      });
      this._ro.observe(container);
    }
    // A webfont swapping in after first paint changes every advance
    // width. Without this the caret sits fractionally off until the
    // next resize.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this._onReflow()).catch(() => {});
    }
    /* fonts.ready settles once. A font chosen in Settings after that,
       or a Cyrillic subset that only arrives when the first Russian
       word list is loaded, swaps in later and changes every advance
       width again, so listen for every completed font load for as
       long as this renderer lives. Font-size and line-width changes
       resize the container, which the ResizeObserver above already
       turns into a reflow. */
    /* Only a face the text itself is set in (release 460): the bold of a
       key on the on-screen keyboard, arriving with the first space it
       marks, re-measured every letter in the middle of a run, and the
       keys around it took four to seven milliseconds. Read at the event,
       not on a key, so a typing font chosen later is the one compared. */
    this._onFontsDone = (e) => { if (this._usesFace(e && e.fontfaces)) this._onReflow(); };
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", this._onFontsDone);
    }
  }

  /* Whether any of the faces just loaded is one the text is set in: its
     family is in the text's own list. Unknown (no list of faces, or a
     style that cannot be read) counts as yes, as every load did before. */
  _usesFace(faces) {
    if (!faces || !faces.length) return true;
    try {
      const bare = (f) => String(f || "").trim().replace(/^["']|["']$/g, "").toLowerCase();
      const first = this.container.querySelector(".tt-char");
      const set = new Set();
      for (const el of [this.container, first]) if (el) for (const f of getComputedStyle(el).fontFamily.split(",")) set.add(bare(f));
      return faces.some((f) => set.has(bare(f.family)));
    } catch { return true; }
  }

  /* Something reflowed the text box. Drop the cache and re-place the
     caret next frame -- the user may not be typing, and without this the
     caret would sit at a stale position until the next keypress. */
  _onReflow() {
    this._dirty = true;
    if (this._reflowHandle) return;
    this._reflowHandle = requestAnimationFrame(() => {
      this._reflowHandle = null;
      /* A reflow is not a key: it moves the cursor without stopping its
         blink or leaving a trail, and without its glide, as the first
         placement does: the text moved under it, so it goes straight to
         its letter (a font or a size settling after load on the tape
         otherwise slid it there, a loading shift; check-combinations). */
      this._quietMove = true;
      if (this.chars.length) {
        this.caret.style.transition = "none";
        this.moveCaretTo(this.cursor);
        void this.caret.offsetLeft;
        this.caret.style.transition = "";
      }
      this._quietMove = false;
    });
  }

  /* A key moved the cursor: hold the blink still, and let it start
     again once the keys stop. */
  _keyArrived() {
    this._lastKeyAt = performance.now();
    if (!this._typingShown) {
      this._typingShown = true;
      this.caret.setAttribute("data-typing", "");
    }
    if (!this._restTimer) this._restTimer = setTimeout(() => this._restCheck(), BLINK_REST);
  }
  _restCheck() {
    this._restTimer = 0;
    const left = BLINK_REST - (performance.now() - this._lastKeyAt);
    if (left > 16) { this._restTimer = setTimeout(() => this._restCheck(), left); return; }
    this._typingShown = false;
    if (this.caret) this.caret.removeAttribute("data-typing");
  }

  /* Does the word the cursor is in hold a mistake, or is the cursor held
     at a wrong key? Reads classes only, back to the word's start. */
  _wrongNear(i) {
    const ch = this.chars;
    if (ch[i] && ch[i].el.classList.contains("tt-char--incorrect")) return true;
    for (let k = i - 1; k >= 0 && k >= i - 60; k--) {
      const c = ch[k];
      if (!c) break;
      if (c.isSpace && k !== i - 1) break;
      if (c.el.classList.contains("tt-char--incorrect")) return true;
      if (c.isSpace) break;
    }
    return false;
  }

  /* The trail: a few spare cursors, each placed where the cursor was and
     faded out with the Web Animations API (opacity only, so no layout
     and no restart trick). With reduced motion there is no trail. */
  _leaveTrail(left, top) {
    if (!left) return;
    if (this._reducedMotionNow()) return;
    if (!this._trailPool) {
      this._trailPool = [];
      for (let k = 0; k < 5; k++) {
        const t = document.createElement("span");
        t.setAttribute("aria-hidden", "true");
        /* After the cursor, so a lookup of .tt-caret finds the cursor. */
        this.container.appendChild(t);
        this._trailPool.push(t);
      }
    }
    const t = this._trailPool[this._trailNext];
    this._trailNext = (this._trailNext + 1) % this._trailPool.length;
    t.className = this.caret.className.replace(/\s*tt-caret--wrong/, "") + " tt-caret--trail";
    t.style.left = left;
    t.style.top = top;
    if (typeof t.animate === "function") t.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 350, easing: "ease-out" });
  }
  _reducedMotionNow() {
    return reducedNow();
  }

  /* On a phone a long text (a quote, a book, a story, a poem, your
     text) shows four lines at a time and slides, as a word test does,
     so nothing needs scrolling (the owner, 22 November 2026). A word
     test shown whole by choice (.tt-text--all-lines) keeps every line.
     The same width as the stylesheet's (typing-surface.css). */
  _phoneWindow(cont) {
    if (cont.classList.contains("tt-text--all-lines") || cont.classList.contains("tt-text--tape")) return false;
    if (!this._phoneMq) {
      try {
        this._phoneMq = window.matchMedia("(max-width:639.98px)");
        this._phoneMq.addEventListener("change", () => { this.scrollPx = 0; this._slide(0); this._dirty = true; });
      } catch { return false; }
    }
    return this._phoneMq.matches;
  }

  _ensureCapacity(n) {
    if (this._pos && this._pos.length >= n * 4) return;
    const next = new Float32Array(Math.max(n, 64) * 8);
    if (this._pos) next.set(this._pos);
    this._pos = next;
  }

  /* Measure chars [from, n) in one batched read pass. Appending never
     shifts earlier content in normal LTR flow, so appendText measures
     only the new tail instead of re-walking thousands of spans -- which
     keeps long zen / adaptive streams from degrading to O(n^2). */
  /* Keep the caret on screen while typing a long passage.

     These modes -- book reader, custom text, long quotes -- render the
     whole passage into the page and deliberately do not slide lines up
     the way the default mode does. That is right for short passages,
     where the reader wants the paragraph to sit still. For a long one it
     meant the caret simply walked off the bottom of the window and the
     typist had to stop and scroll by hand to see what to type next.

     Costs no getBoundingClientRect: the container's document-space top
     is cached in _measure, so this needs only window.scrollY, which the
     typing-perf gate's budget of 0.5 rect reads per keystroke does not
     count and which cannot force layout when read before the caret
     style writes.

     Scrolls only when the caret leaves a comfortable band, so an
     ordinary line of typing moves nothing. */
  _followCaretInPage(contY, lineH) {
    if (!this.autoScroll) return;
    if (this._contDocTop == null) return;
    /* What the person can see (release 103): on a phone the system
       keyboard and its bar cover the bottom of the window without making
       the window smaller, and only the visual viewport shrinks, so it is
       measured, not the window; on an iPhone it may also start below the
       window's top. The site's own typing keyboard covers more (engine/
       virtual-keyboard.js says how much). */
    const vv = window.visualViewport;
    const vTop = vv ? Math.max(0, vv.offsetTop || 0) : 0;
    const vh = (vv && vv.height > 0 ? Math.min(vv.height, window.innerHeight || vv.height) : (window.innerHeight || 0)) - (window.__ttBottomInset || 0);
    if (vh <= 0) return;

    const line = lineH || 28;
    /* Once a line, not once a key: where the text sits in the page, read
       again, since something above it may have grown since it was
       measured (the owner's report of 21 November 2026). One rect read
       per line wrap keeps the typing-perf budget. */
    if (contY !== this._followLineY) {
      this._followLineY = contY;
      try { this._contDocTop = this.container.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0); } catch {}
    }
    /* Resync the target from the live position only when nothing is
       in flight, so a wheel scroll between keystrokes is respected but
       a half-finished ease is not mistaken for where the page will
       settle. */
    if (this._followHandle == null || this._wantScrollY == null) {
      this._wantScrollY = window.scrollY || window.pageYOffset || 0;
    }
    const want = this._wantScrollY;
    const top = this._contDocTop + contY - want - vTop;

    /* Headroom above so you can see the line you just finished, and a
       deeper margin below so the NEXT line is already on screen rather
       than arriving flush with the bottom edge. */
    const min = Math.max(line * 2, vh * 0.15);
    const max = followMax(vh, line, min);

    /* Nudge by exactly the overshoot, never re-centre. Typing forward
       moves the page one line at a time as the caret wraps. The old
       version let the caret drift ~8 lines and then teleported ~250 px
       to 38% of the viewport, which read as a lurch even when correct.

       Upward moves are reserved for a caret that has actually left the
       top of the viewport (backspacing up several lines, or the reader
       scrolled away and came back). Merely sitting inside the headroom
       band is not a reason to move: the reader put the page there, and
       an upward twitch on the first keystroke was the complaint. */
    let delta = 0;
    if (top > max) delta = top - max;
    else if (top < 0) delta = top - min;
    if (Math.abs(delta) < 1) return;

    this._wantScrollY = Math.max(0, want + delta);
    /* Room to scroll into (the owner, 21 November 2026: near the end of
       a long text the page moved a little and stopped, because there
       was not enough page left below it to scroll the cursor up). Only
       when moving down, so a line of typing reads no layout. */
    if (delta > 0) this._ensureFollowRoom(this._wantScrollY);
    this._settleTries = 0;
    /* A cursor already out of sight (a jump across a stanza's gap, a page
       that grew) is put back at once: easing would leave it hidden for
       the frames the glide takes. */
    if (top > vh - line || top < 0) {
      if (this._followHandle) { cancelAnimationFrame(this._followHandle); this._followHandle = null; }
      window.scrollTo(0, this._wantScrollY);
      this._wantScrollY = window.scrollY || window.pageYOffset || 0;
      return;
    }
    this._startFollowAnim();
  }

  /* A blank block after the text, as tall as the scroll needs and no
     taller, for the length of a run; resetFollow takes it away. */
  _ensureFollowRoom(target, again = false) {
    try {
      const doc = document.scrollingElement || document.documentElement;
      /* Measured again after each growth when asked (_keepLinesInView,
         which runs a frame after a key, never inside one): a short page
         stretched to the window's height (the footer pushed down) takes up
         the first growth without growing at all. */
      for (let k = 0; k < (again ? 4 : 1); k++) {
        const maxY = doc.scrollHeight - (window.innerHeight || 0);
        if (target <= maxY) return;
        if (!this._followRoom || !this._followRoom.isConnected) {
          this._followRoom = document.createElement("div");
          this._followRoom.className = "tt-follow-room";
          this._followRoom.setAttribute("aria-hidden", "true");
          this._followRoom.style.height = "0px";
          this.container.after(this._followRoom);
        }
        const now = parseFloat(this._followRoom.style.height) || 0;
        this._followRoom.style.height = Math.ceil(now + (target - maxY) + 8) + "px";
      }
    } catch {}
  }

  /* After a scroll settles, one look at where the cursor really is. The
     text's place in the page is measured once and kept; something above
     it that grows later (a line that appears, a font that arrives) would
     leave every later sum short, and the cursor below the fold. */
  _settleFollow() {
    if (!this.caret || !this.caret.isConnected || (this._settleTries || 0) >= 2) return;
    this._settleTries = (this._settleTries || 0) + 1;
    const vv = window.visualViewport;
    const vTop = vv ? Math.max(0, vv.offsetTop || 0) : 0;
    const vh = (vv && vv.height > 0 ? Math.min(vv.height, window.innerHeight || vv.height) : (window.innerHeight || 0)) - (window.__ttBottomInset || 0);
    if (vh <= 0) return;
    const r = this.caret.getBoundingClientRect();
    if (!r.height && !r.width) return;
    const cr = this.container.getBoundingClientRect();
    this._contDocTop = cr.top + (window.scrollY || window.pageYOffset || 0);
    const line = r.height || 28;
    const top = r.top - vTop;
    const min = Math.max(line * 2, vh * 0.15);
    const max = followMax(vh, line, min);
    let delta = 0;
    if (top > max) delta = top - max;
    else if (top < 0) delta = top - min;
    if (Math.abs(delta) < 2) return;
    this._wantScrollY = Math.max(0, (window.scrollY || window.pageYOffset || 0) + delta);
    if (delta > 0) this._ensureFollowRoom(this._wantScrollY);
    this._startFollowAnim();
  }

  /* Ease window.scrollY toward _wantScrollY. Same shape as the tape
     interpolator: a keystroke only moves the target, and the loop
     retargets each frame, so fast typing never restarts an animation.
     Reduced-motion users get the instant jump they asked for. */
  _startFollowAnim() {
    if (reducedNow()) {
      window.scrollTo(0, this._wantScrollY);
      this._wantScrollY = window.scrollY || window.pageYOffset || 0;
      this._settleFollow();
      return;
    }
    if (this._followHandle) return;
    this._followFrames = 0;
    let last = 0;
    const step = (now) => {
      /* By time passed, as the tape is, and the backstop counts 60 Hz
         frames for the same reason (plans/motion-2.md, fault 10). */
      const dt = last ? Math.min(now - last, 100) : this._frameMs || 16.667;
      if (last) this._frameMs = dt;
      last = now;
      const target = this._wantScrollY;
      const cur = window.scrollY || window.pageYOffset || 0;
      const d = target - cur;
      const next = Math.abs(d) < 0.5 ? target : cur + d * (1 - Math.pow(1 - 0.3, dt / 16.667));
      window.scrollTo(0, next);
      const after = window.scrollY || window.pageYOffset || 0;
      this._followFrames += dt / 16.667;
      /* Done when we landed, or when the document refuses to scroll
         any further (target beyond the page end), or as a backstop. */
      const stuck = Math.abs(after - cur) < 0.01 && Math.abs(d) >= 0.5;
      if (next === target || stuck || this._followFrames > 60) {
        this._wantScrollY = after;
        this._followHandle = null;
        this._settleFollow();
        return;
      }
      this._followHandle = requestAnimationFrame(step);
    };
    this._followHandle = requestAnimationFrame(step);
  }

  /* Forget any page-follow in progress. Called when something else
     takes over the scroll position (a restart scrolling the stage into
     view), so the next keystroke starts from wherever the page really
     is instead of a stale target. */
  resetFollow() {
    if (this._followHandle) cancelAnimationFrame(this._followHandle);
    this._followHandle = null;
    this._wantScrollY = null;
    if (this._followRoom) { this._followRoom.remove(); this._followRoom = null; }
  }

  /* A word is one unit that never wraps, and one wider than the room on
     its line (a long word at a large size and the widest letter spacing,
     on a phone) would push the page sideways, or be cut. That word alone may
     break anywhere: it is marked data-wide, and the style lets it wrap.
     Every other word stays whole. Not on the tape, a single line made to
     run past its box. Run before the positions are measured, so they are
     measured on the lines as drawn. */
  _breakWide() {
    const w = this.container.clientWidth;
    if (!w || this.container.classList.contains("tt-text--tape")) return;
    if (this._wide && this._wide.length) {
      for (const el of this._wide) el.removeAttribute("data-wide");
      this._wide = null;
    }
    if (this.inner.scrollWidth <= w + 1) return;
    /* Wider than the room it has, not only than the box: a line that is
       indented (dialogue) leaves a word as wide as the box less room still. */
    const box = this.container.getBoundingClientRect(), hit = [];
    for (const el of this.inner.querySelectorAll(".tt-word")) {
      const r = el.getBoundingClientRect();
      if (r.right > box.right + 1 || r.left < box.left - 1) { el.setAttribute("data-wide", ""); hit.push(el); }
    }
    this._wide = hit;
  }

  _measure(from = 0, upTo = Infinity) {
    let n = Math.min(this.chars.length, upTo);
    /* To the end of a word, so that its letters are always measured together. */
    while (n > 0 && n < this.chars.length && !this.chars[n - 1].isSpace) n++;
    if (!n) { this._posCount = 0; this._dirty = false; return; }
    this._ensureCapacity(this.chars.length);

    /* A mirrored or upside-down text (test modifiers, engine/
       modifiers.js) is drawn through a transform on the container,
       which rects include. Positions are measured without it, in the
       container's own space, where the caret is placed: the transform
       then draws text and caret mirrored together. Only when the cache
       is rebuilt, never on a keystroke. */
    const flipped = this.container.classList.contains("tt-text--flipped");
    /* The whole text anew, or only what a held letter in the first word moved. */
    const fresh = from === 0 && (this._dirty || !this._moved);
    if (fresh) this._breakWide();
    /* Which way the text runs. Read here, where the cache is rebuilt
       (a new text, a resize), never on a key. */
    const cs = getComputedStyle(this.container);
    this._rtl = cs.direction === "rtl";
    /* Letters in reverse (a test modifier, release 111) draws each word's
       letters right to left while the text runs left to right: a bar
       cursor then stands on a letter's right side, as in a right-to-left
       text. Read here with the direction, never on a key. */
    this._revWords = /(^|\s)reversed(\s|$)/.test(this.container.dataset.mods || "");
    if (flipped) this.container.classList.add("tt-text--measuring");
    const cr = this.container.getBoundingClientRect();
    const ir = this.inner.getBoundingClientRect();
    this._contW = cr.width;
    /* The box's height, and whether it holds fewer lines than the text
       has: a box of two lines that clips (a phone on its side) puts the
       cursor's line on top; one that grows with its text (zen) does not. */
    this._boxTop = parseFloat(cs.paddingTop) || 0;
    this._boxH = cr.height - this._boxTop;
    this._boxClips = this.inner.offsetHeight > this._boxH + 1;
    // ir is post-transform; add back the shift we applied so the caret
    // math stays correct when measured mid-scroll or mid-tape-slide.
    this._innerOffX = (ir.left - cr.left) + (this._tapeShift || 0);
    /* On tape, from the layout itself, which no transform touches: the
       shift on screen can trail _tapeShift by a frame (with reduced
       motion, a first load measured the line about 100 px off, and the
       cursor then sat beside its letter for the whole run). */
    if (this.container.classList.contains("tt-text--tape") && this.inner.offsetParent === this.container) {
      this._innerOffX = this.inner.offsetLeft + this.container.clientLeft;
    }
    /* The shift drawn now, read from the style rather than assumed to be
       scrollPx: a transform just written can still be at its start for a
       moment (any transition, even the 0.01 ms one reduced motion
       gives every element), and then the rect has not moved yet. A
       resumed run's first placement scrolls the window and is measured
       again at once, and an assumed shift put the cursor a whole window
       below its letter. */
    let shownY = this.scrollPx || 0;
    try {
      const tf = getComputedStyle(this.inner).transform;
      shownY = tf && tf !== "none" ? -new DOMMatrixReadOnly(tf).m42 : 0;
    } catch {}
    this._innerOffY = (ir.top - cr.top) + shownY;
    /* Container top in DOCUMENT space, so it stays valid as the page
       scrolls and the per-keystroke caret-follow below never needs a
       rect of its own. _measure only runs when the layout is dirty or
       new characters arrive, never per keypress. */
    this._contDocTop = cr.top + (window.scrollY || window.pageYOffset || 0);

    const pos = this._pos;
    let breaks = null;
    /* After a letter is held or let go (setExtras), the words past the
       cursor have moved and kept their shape: a word is one box. So each
       is placed by its first letter, one read for the word. And the first
       word of a line that stands where it stood leaves everything after it
       where it was, so the measuring ends there, most often on the next
       line. A key that measured each letter took 28 ms on a slow phone. */
    const whole = this._moved && !fresh ? Math.max(this._touched, this.cursor) : Infinity;
    const sound = this._sound;
    let dx = 0, dy = 0, carried = false, end = n;
    for (let k = from; k < n; k++) {
      const c = this.chars[k], o = k * 4;
      if (k > whole && k < this._known) {
        /* The word's own space moves with it; the break after a paragraph,
           and a space set apart (_paintWords), are read. */
        const starts = !c.isSpace && this.chars[k - 1].isSpace;
        if (carried && !starts && c.el.parentNode === this.chars[k - 1].el.parentNode) { pos[o] += dx; pos[o + 1] += dy; continue; }
        if (starts && pos[o + 3] > 0 && !c.el.parentNode.hasAttribute("data-wide")) {
          const r = c.el.getBoundingClientRect();
          dx = r.left - ir.left - pos[o]; dy = r.top - ir.top - pos[o + 1];
          if (r.height > 0 && Math.abs(r.width - pos[o + 2]) < 0.05) {
            if (k < sound && Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && pos[o + 1] > pos[o - 3] + 1) { end = sound; break; }
            carried = true;
            pos[o] += dx; pos[o + 1] += dy;
            continue;
          }
        }
      }
      carried = false;
      const r = c.el.getBoundingClientRect();
      /* A display:none character -- the paragraph-break separator --
         measures as a 0x0 rect at the viewport origin. Stored as-is,
         that put the caret at the top-left of the DOCUMENT whenever the
         cursor rested on a break, and _followCaretInPage then yanked
         the page toward the top; the next real keystroke snapped it
         back. Give the break the trailing edge of the character before
         it instead: the caret sits at the end of the paragraph, where
         the reader expects it. Width stays 0 so the zero-width guard
         below and the proportional-surface logic keep working. */
      if (r.width === 0 && r.height === 0 && k > 0) {
        /* Letters held after a paragraph's last word: the cursor stands
           past them. */
        if (c.extra) {
          const h = c.held.getBoundingClientRect(), pc = this.chars[k - 1];
          pos[o] = (this.autoDir && pc.rtl ? h.left : h.right) - ir.left; pos[o + 1] = pos[o - 3]; pos[o + 2] = 0; pos[o + 3] = pos[o - 1];
          continue;
        }
        const q = o - 4;
        pos[o]     = pos[q] + pos[q + 2];
        pos[o + 1] = pos[q + 1];
        pos[o + 2] = 0;
        pos[o + 3] = pos[q + 3];
        if (this.autoDir) (breaks || (breaks = [])).push(k);
        continue;
      }
      pos[o]     = r.left - ir.left;
      pos[o + 1] = r.top - ir.top;
      pos[o + 2] = r.width;
      pos[o + 3] = r.height;
    }
    /* The break after a paragraph that ends in a right-to-left letter
       stands on that letter's left edge, which is where the next key
       is typed from, not on its right edge. */
    if (breaks) for (const k of breaks) { const pc = this.chars[k - 1]; if (pc && pc.rtl) pos[k * 4] = pos[(k - 1) * 4]; }
    if (flipped) this.container.classList.remove("tt-text--measuring");
    /* Is this surface actually monospace? The widths are already in the
       cache, so this costs no extra layout read. It matters because the
       reader surface renders in Lora, a proportional serif with 21
       distinct advance widths -- see _glyphChanged below. */
    this._monospace = true;
    let ref = -1;
    for (let k = 0; k < end; k++) {
      if (this.chars[k] && this.chars[k].isSpace) continue;
      const w = pos[k * 4 + 2];
      if (w <= 0) continue;
      if (ref < 0) { ref = w; continue; }
      if (Math.abs(w - ref) > 0.5) { this._monospace = false; break; }
    }

    /* Does the passage contain a character that can collapse to zero
       width? Paragraph breaks do. They void the monospace assumption
       below: swapping a visible glyph in beside a 0px character changes
       THAT character's width too, so the rest of the line shifts even
       though every glyph is nominally the same width.

       Keyed off the TARGET characters, not their current rendered
       widths, and never cleared here. Deriving it from widths alone was
       self-defeating: once a substitution had expanded the break, no 0px
       character remained, the flag cleared, and the guard switched off
       exactly when backspacing needed it -- leaving the caret one column
       RIGHT of its target, the mirror of the original defect. Reset
       belongs with the passage, in setText. Costs no layout read. */
    if (!this._zeroWidth) {
      for (let k = 0; k < end; k++) {
        const c = this.chars[k];
        if ((c && (c.ch === "\n" || c.ch === "\r")) || pos[k * 4 + 2] <= 0) {
          this._zeroWidth = true; break;
        }
      }
    }

    /* Where the letters stand in their boxes, for the cursor's shapes
       (cursor-fit.js): a font, a size or a line height changes it, and
       each of those rebuilds this cache; a key never does. */
    if (fresh) {
      let h = 0;
      for (let k = 0; k < n && !(h > 0); k++) h = pos[k * 4 + 3];
      fitCursor(this.container, cs, h);
    }

    this._posCount = end;
    this._known = fresh ? end : Math.max(this._known, end);
    this._sound = this._touched = -1;
    this._dirty = false;
  }

  /* The positions from letter `w` on are no longer good: letter `i`
     changed its shape or its room. */
  _unsound(w, i) {
    /* A justified line spreads its room over all its gaps, so a wider or
       narrower word moves every word on its line, and can pull a word up
       from the line below or push one down to it: re-measure from the
       start of the line before. */
    if (this.justify && this._pos && w < this._posCount) {
      const p = this._pos;
      for (let lines = 0; w > 0 && lines < 2; lines++) {
        const y = p[w * 4 + 1];
        while (w > 0 && p[(w - 1) * 4 + 1] === y) w--;
        if (lines === 0 && w > 0) w--;
      }
      while (w > 0 && this.chars[w - 1] && !this.chars[w - 1].isSpace) w--;
    }
    if (i > this._touched) this._touched = i;
    if (w >= this._posCount) return;
    if (this._sound < 0) this._sound = this._posCount;
    this._posCount = w;
  }

  _sync() {
    if (this._dirty) this._measure(0);
    else if (this._posCount < this.chars.length) {
      if (!this._moved) { this._measure(this._posCount); return; }
      /* Letters held after a word (setExtras) moved everything after them,
         and on a chapter that is thousands of letters to measure on one
         key. Only those near the cursor are read now; the rest when the
         keys rest. */
      const all = this.chars.length, near = Math.min(all, this.cursor + NEAR);
      if (this._posCount < Math.min(all, this.cursor + NEAR / 2)) this._measure(this._posCount, near);
      clearTimeout(this._movedTimer);
      if (this._posCount >= all) this._moved = false;
      else this._movedTimer = setTimeout(() => {
        if (!this._dirty && this._posCount < this.chars.length) this._measure(this._posCount);
        this._moved = false;
      }, NEAR_REST);
    }
  }

  /* `before` (optional): the text a resumed run leaves behind
     (engine/resume-spot.js textBefore, { paras, lead, joins }), drawn as
     typed ahead of the target: the whole paragraphs first, then the
     start of the target's first paragraph, in the same paragraph so the
     text reads on unbroken. Its characters carry .tt-char--before and
     are kept apart in this.before: this.chars, and so every index the
     engine uses, hold the target alone. */
  setText(target, before = null) {
    // Defensive class cleanup: when tape mode is the new active
    // mode, scrub any lingering --full / --reader class on the
    // container. The toggles in practice-boot SHOULD already do
    // this, but cross-class !important rules (typing-surface.css)
    // make any leftover state catastrophic for tape's transform.
    const tape = this.container.classList.contains("tt-text--tape");
    if (tape) {
      this.container.classList.remove("tt-text--full", "tt-text--reader");
    }
    /* On tape the box keeps its size when the text's does not: a change
       of the tape's font size after the text is measured (on a first
       load, with reduced motion, the stylesheet's size arrived after
       the first measure) moved every letter but the cursor. The line
       itself is watched too. Only on tape: elsewhere the box shows it,
       and the line grows with every word a stream adds. */
    if (this._ro && tape !== !!this._roInner) {
      if (tape) this._ro.observe(this.inner); else this._ro.unobserve(this.inner);
      this._roInner = tape;
    }
    // Build word-grouped spans; each char gets its own <span>.
    // If target is an array, treat each entry as a separate paragraph
    // and render with visible block breaks between them. The chars[]
    // array stays flat across paragraphs so the engine cursor logic
    // is unchanged. Paragraphs are joined by a single space char in
    // the engine's target — that space sits inside a synthetic span
    // hidden from the visual flow but counted as a typeable keystroke.
    this.inner.innerHTML = "";
    this.chars = [];
    this.before = [];
    const prior = before && ((Array.isArray(before.paras) && before.paras.length) || before.lead) ? before : null;
    const priorAll = prior && Array.isArray(prior.paras) ? prior.paras : [];
    /* A long text resumed far in draws only the last of what is behind the
       cursor (about LAZY_FIRST characters of it). */
    let droppedBefore = 0;
    if (priorAll.length > 1) {
      let have = 0, kept = 0;
      for (let k = priorAll.length - 1; k >= 0; k--) { have += String(priorAll[k]).length; kept++; if (have > LAZY_FIRST) break; }
      let all = have;
      if (kept < priorAll.length) for (let k = priorAll.length - kept - 1; k >= 0; k--) all += String(priorAll[k]).length;
      if (all > LAZY_OVER) droppedBefore = priorAll.length - kept;
    }
    const priorParas = droppedBefore ? priorAll.slice(droppedBefore) : priorAll;
    /* A page left in its last paragraph types that paragraph alone, as a
       string; the paragraphs before it still need their blocks. */
    const isBlocks = Array.isArray(target) || priorParas.length > 0;
    const blocks = Array.isArray(target) ? target : [target];
    /* One block, or a tape (one line): the whole text decides, on the box.
       Otherwise each paragraph decides for itself (_paintBlock). */
    this._autoRtl = false;
    if (this.autoDir) {
      const asOne = tape || !isBlocks;
      this._autoRtl = asOne && dirOfText(Array.isArray(target) ? target.join(" ") : target) === "rtl";
      if (this._autoRtl) this.container.setAttribute("dir", "rtl");
      else this.container.removeAttribute("dir");
    }

    priorParas.forEach((para, k) => {
      const blockEl = document.createElement("div");
      blockEl.className = "tt-paragraph";
      if (prior.joins && prior.joins[k + droppedBefore]) blockEl.classList.add("tt-paragraph--joined");
      if (prior.indents && prior.indents[k + droppedBefore]) this._indent(blockEl, prior.indents[k + droppedBefore]);
      this._paintWords(blockEl, para, Infinity, this._blockDir(blockEl, para));
      this.inner.appendChild(blockEl);
      const sep = document.createElement("span");
      sep.className = "tt-char tt-char--space tt-char--paraspace tt-char--correct tt-char--before";
      sep.innerHTML = "&nbsp;";
      this.inner.appendChild(sep);
      this.before.push({ el: sep, ch: " ", isSpace: true });
    });
    const lead = prior && prior.lead ? String(prior.lead) : "";

    /* A long text is made a part at a time (LAZY_OVER). */
    this._lazyStop();
    let total = 0;
    if (isBlocks) for (const x of blocks) total += String(x).length;
    const lazy = isBlocks && total > LAZY_OVER;
    let made = 0, bi = 0;
    for (; bi < blocks.length; bi++) {
      if (lazy && bi > 0 && made >= LAZY_FIRST) break;
      this._paintBlock(target, blocks, bi, isBlocks, lead);
      made += String(blocks[bi]).length;
    }
    if (bi < blocks.length) this._lazy = { target, blocks, next: bi, isBlocks, lead, timer: 0 };
    if (this._lazy) this._lazySchedule();

    this._placeNever();
    this.cursor = 0;
    this._curWord = null;
    this._curChar = null;
    this.scrollPx = 0;
    this._peek = 0;
    this.container.removeAttribute("data-peek");
    this._tapeShift = 0;
    this._tapeTarget = 0;
    if (this._tapeAnimHandle) {
      cancelAnimationFrame(this._tapeAnimHandle);
      this._tapeAnimHandle = null;
    }
    this._slide(0);
    /* A new text is placed in view again (_keepLinesInView). */
    this._keepAt = null;
    this._pitch = 0;
    // Every span is new, so every cached position is meaningless.
    // _measure (via moveCaretTo -> _sync) does its own reads, which
    // implicitly flushes the pending layout for the spans we just
    // inserted -- so the old explicit `void this.inner.offsetWidth`
    // reflow-forcer is no longer needed.
    this._dirty = true;
    this._posCount = this._known = 0;
    this._sound = this._touched = -1;
    this._moved = false;
    clearTimeout(this._movedTimer);
    this._zeroWidth = false;   // new passage, re-derive it
    /* A new text is not a key: the cursor keeps blinking. It is not a
       move either: with the smooth cursor on, the cursor would glide to
       the first letter from wherever it was drawn before (for a new
       cursor, its CSS resting place at the top of the box, a line or
       more above the text). So it is put there with its transition off,
       and the style is resolved before the transition comes back, so
       that only later moves glide (check-combinations, loading shifts). */
    this._quietMove = true;
    this.caret.style.transition = "none";
    this.moveCaretTo(0);
    void this.caret.offsetLeft;
    this.caret.style.transition = "";
    this._quietMove = false;
  }

  _indent(blockEl, n) {
    blockEl.classList.add("tt-paragraph--indented");
    blockEl.style.setProperty("--tt-indent", String(n));
  }

  /* Block `bi` of a text of paragraphs, and the break after it. */
  _paintBlock(target, blocks, bi, isBlocks, lead) {
    const block = blocks[bi];
    const blockEl = isBlocks ? document.createElement("div") : this.inner;
    if (isBlocks) blockEl.className = "tt-paragraph";
    /* A line of verse that runs on to another line of the same stanza
       (target.joins, practice-boot.js withLineJoins) sits close to it. */
    if (isBlocks && target.joins && target.joins[bi]) blockEl.classList.add("tt-paragraph--joined");
    /* A line of verse or code starts in from the edge (target.indents,
       practice-boot.js withLineJoins): drawn as space, never a character. */
    if (isBlocks && target.indents && target.indents[bi]) this._indent(blockEl, target.indents[bi]);

    const rtl = isBlocks ? this._blockDir(blockEl, bi === 0 && lead ? lead + String(block) : block) : (this.autoDir ? this._autoRtl : undefined);
    if (bi === 0 && lead) this._paintWords(blockEl, lead + String(block), lead.length, rtl);
    else this._paintWords(blockEl, block, 0, rtl);

    if (isBlocks) this.inner.appendChild(blockEl);

    // Inter-paragraph separator: a space char that lives in a
    // span styled to be hidden visually (the paragraph break is
    // already provided by the block element). The user types ONE
    // space to cross between paragraphs.
    if (isBlocks && bi < blocks.length - 1) {
      const sep = document.createElement("span");
      sep.className = "tt-char tt-char--space tt-char--paraspace";
      sep.innerHTML = "&nbsp;";
      this.inner.appendChild(sep);
      /* In the paragraph's last word: beside the break it would stand on a
         line of its own. */
      const last = this.chars[this.chars.length - 1], held = holder();
      if (last && last.el.parentNode.classList.contains("tt-word")) last.el.parentNode.appendChild(held);
      else blockEl.appendChild(held);
      this.chars.push({ el: sep, ch: " ", isSpace: true, rtl, held });
    }
  }

  /* A paragraph's direction, for a person's own text: set on its block,
     once, when it is drawn. On a tape the box decides, so the block is
     left as it is. Undefined when the text is not one of a person's own. */
  _blockDir(blockEl, text) {
    if (!this.autoDir) return undefined;
    if (this.container.classList.contains("tt-text--tape")) return this._autoRtl;
    const rtl = dirOfText(text) === "rtl";
    if (rtl) blockEl.setAttribute("dir", "rtl");
    return rtl;
  }

  /* The rest of a long text: whole paragraphs, `chars` characters or so,
     made and measured now. True while there is more. */
  _lazyMore(chars) {
    const z = this._lazy;
    if (!z) return false;
    let made = 0;
    while (z.next < z.blocks.length && made < chars) {
      this._paintBlock(z.target, z.blocks, z.next, z.isBlocks, z.lead);
      made += String(z.blocks[z.next]).length;
      z.next++;
    }
    /* Measured here, in the slice, so that no key pays for it. */
    if (!this._dirty && this._posCount < this.chars.length) this._measure(this._posCount);
    if (z.next >= z.blocks.length) { this._lazyStop(); return false; }
    return true;
  }
  _lazySchedule() {
    const z = this._lazy;
    if (!z || z.timer) return;
    const run = () => {
      z.timer = 0;
      if (this._lazy !== z) return;
      if (this.chars.length - this.cursor >= LAZY_WINDOW) return;   // enough ahead; a key schedules more
      if (this._lazyMore(LAZY_SLICE)) this._lazySchedule();
    };
    z.timer = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 200 }) : setTimeout(run, 30);
    z.idle = !!window.requestIdleCallback;
  }
  _lazyStop() {
    const z = this._lazy;
    if (!z) return;
    if (z.timer) { if (z.idle && window.cancelIdleCallback) window.cancelIdleCallback(z.timer); else clearTimeout(z.timer); }
    this._lazy = null;
  }
  /* The cursor at `i` needs the text made LAZY_AHEAD characters past it. */
  _lazyNeed(i) {
    while (this._lazy && i + LAZY_AHEAD > this.chars.length) this._lazyMore(LAZY_SLICE);
  }

  /* One paragraph's words into `host`. The characters before `done`
     (counted in UTF-16 units, as the text is sliced) are the part a
     resumed run left behind: drawn as typed, into this.before. A word
     made of them only is a word already passed and finished. */
  _paintWords(host, text, done, paraRtl) {
    const words = String(text).split(" ");
    let pos = 0;
    /* A person's own text (release 13 of plans/your-texts.md): the
       paragraph's direction is on its block. A run of words of the other
       side (Latin words and numbers in an Arabic or Hebrew paragraph, an
       Arabic phrase in an English one) is one inline of its own, so the
       words of the run keep their order, and the last word of the run
       has its space put at the far end of the run on the paragraph's
       side (at the front of the run's first word), where the browser's own
       layout puts the space after such a run. Each character carries
       `rtl`, which side is its leading edge, for the cursor
       (moveCaretTo): a letter by its script, a digit left to right, a
       space or a mark by the direction of the box it is in. Worked out
       here, once for the paragraph, never on a key. */
    const auto = paraRtl !== undefined;
    const plan = auto ? planWords(words, paraRtl) : null;
    let wrap = null, runFirst = null;
    words.forEach((w, wi) => {
      const wordEl = document.createElement("span");
      wordEl.className = "tt-word";
      let left = false;
      let boxRtl = paraRtl;
      if (auto) {
        boxRtl = plan.box[wi];
        if (plan.opp[wi]) {
          if (plan.start[wi]) {
            runFirst = wordEl;
            wrap = document.createElement("span");
            wrap.setAttribute("dir", plan.side[wi] ? "rtl" : "ltr");
            host.appendChild(wrap);
          }
        } else wrap = null;
      }
      for (const ch of w) {
        const sp = document.createElement("span");
        sp.textContent = ch;
        wordEl.appendChild(sp);
        if (pos < done) {
          sp.className = "tt-char tt-char--correct tt-char--before";
          this.before.push({ el: sp, ch, isSpace: false });
        } else {
          sp.className = "tt-char";
          this.chars.push(auto ? { el: sp, ch, isSpace: false, rtl: charRtl(ch, boxRtl) } : { el: sp, ch, isSpace: false });
          left = true;
        }
        pos += ch.length;
      }
      /* The space after a word lives INSIDE the word's inline-block.
         It is a non-breaking space, so it never collapses: left as a
         sibling of the word, the line could break before it as well as
         after, and on a narrow screen it then opened the next line one
         space in. Inside the word, the only break is after it. */
      if (wi < words.length - 1) {
        const sp = document.createElement("span");
        sp.innerHTML = "&nbsp;";
        const held = pos < done ? null : holder();
        /* The space after the last word of a run of the other side stands
           in front of the run, on the paragraph's side of it, inside the
           run's first word so a line never breaks between the two. */
        if (auto && plan.opp[wi] && plan.end[wi]) runFirst.insertBefore(sp, runFirst.firstChild);
        else wordEl.appendChild(sp);
        if (held) wordEl.insertBefore(held, sp.parentNode === wordEl ? sp : null);
        if (pos < done) {
          sp.className = "tt-char tt-char--space tt-char--correct tt-char--before";
          this.before.push({ el: sp, ch: " ", isSpace: true });
        } else {
          sp.className = "tt-char tt-char--space";
          this.chars.push(auto ? { el: sp, ch: " ", isSpace: true, rtl: boxRtl, held } : { el: sp, ch: " ", isSpace: true, held });
          left = true;
        }
        pos += 1;
      }
      /* Done as a finished word is: a Finished words effect shows on it
         as on any word typed (typing-surface.css keeps it in view). */
      if (done > 0 && !left) wordEl.classList.add("tt-word--past", "tt-word--done", "tt-word--before");
      (wrap || host).appendChild(wordEl);
      if (this.justify && wi < words.length - 1) (wrap && !plan.end[wi] ? wrap : host).appendChild(this._gap());
      if (auto && plan.opp[wi] && plan.end[wi]) wrap = null;
    });
  }

  appendText(target) {
    // Append additional words/chars (used by zen + adaptive streams).
    const words = target.split(" ");
    words.forEach((w, wi) => {
      // If we already have content, leading space is always needed before a new word
      // unless the previous char is already a space.
      if (this.chars.length && (wi > 0 || !this._lastIsSpace())) {
        const sp = document.createElement("span");
        sp.className = "tt-char tt-char--space";
        sp.innerHTML = "&nbsp;";
        // Into the word before it, for the reason given in setText.
        const prev = this.inner.lastElementChild;
        const held = holder();
        (prev && prev.classList.contains("tt-word") ? prev : this.inner).append(held, sp);
        this.chars.push({ el: sp, ch: " ", isSpace: true, held });
      }
      const wordEl = document.createElement("span");
      wordEl.className = "tt-word";
      for (const ch of w) {
        const sp = document.createElement("span");
        sp.className = "tt-char";
        sp.textContent = ch;
        wordEl.appendChild(sp);
        this.chars.push({ el: sp, ch, isSpace: false });
      }
      if (this.justify && this.inner.lastElementChild && this.inner.lastElementChild.classList.contains("tt-word")) this.inner.appendChild(this._gap());
      this.inner.appendChild(wordEl);
    });
  }
  /* The stretchable space between two words of a justified text. */
  _gap() {
    const g = document.createElement("span");
    g.className = "tt-gap";
    g.setAttribute("aria-hidden", "true");
    g.textContent = " ";
    return g;
  }
  _lastIsSpace() { return this.chars.length && this.chars[this.chars.length - 1].isSpace; }

  /* A glyph was swapped in or out at index i.

     On a monospace surface this changes nothing: one advance width is
     the same as another, which is why the position cache deliberately
     ignores it. On a PROPORTIONAL surface it is not -- and the reader
     styling (books, quotes, idioms, poems, parables) renders in Lora.
     Substituting a narrow glyph for a wide one there shifts every
     character after it, and with the cache untouched the caret stays
     where the old positions said. Measured before this fix: 24
     wide-to-narrow substitutions left the caret 646px adrift, to the
     left of the character it belonged on, and the error accumulated
     with every further mistake.

     Re-measure from the start of the affected WORD, not from i: the
     word is an inline-block and can re-wrap as a unit, which moves the
     characters before i within it. Everything earlier is untouched, so
     this is far cheaper than a full re-measure and leaves the monospace
     path at exactly zero extra reads. */
  _glyphChanged(i) {
    /* The monospace fast-path is only sound when every glyph really does
       occupy the same width. A paragraph break is 0px wide, and typing a
       visible character against it expands the following break to a full
       column -- measured on the custom reader as every character after
       the chapter title moving one column right, which left the caret
       exactly one character to the LEFT of its target. */
    if (this._monospace !== false && !this._zeroWidth) return;
    let w = i;
    while (w > 0 && this.chars[w - 1] && !this.chars[w - 1].isSpace) w--;
    this._unsound(w, i);
  }

  /* Lam and the alef after it are one shape in Arabic letters. Marked
     wrong, either is drawn apart from the other, and cleared they join
     again: the word grows or shrinks by a letter though no letter in it
     changed. Asked before the mark is written; `wrong` is the mark to be. */
  _markJoined(i, wrong) {
    const c = this.chars[i];
    if (c.el.classList.contains("tt-char--incorrect") === wrong) return;
    const at = (k) => (this.chars[k] || {}).ch;
    if ((c.ch === "ل" && ALEF.test(at(i + 1) || "")) || (ALEF.test(c.ch) && at(i - 1) === "ل")) this._glyphChanged(i);
  }

  setCorrect(i) {
    const c = this.chars[i]; if (!c) return;
    this._markJoined(i, false);
    c.el.classList.remove("tt-char--incorrect", "tt-char--extra");
    c.el.classList.add("tt-char--correct");
    // Restore the original target char in case it was swapped to the
    // user's typed char by a prior setIncorrect.
    if (!c.isSpace && c.el.textContent !== c.ch) {
      c.el.textContent = c.ch;
      this._glyphChanged(i);
    }
  }
  setIncorrect(i, typedCh) {
    if (this.blind) { this.setCorrect(i); return; }
    const c = this.chars[i]; if (!c) return;
    this._markJoined(i, true);
    c.el.classList.remove("tt-char--correct", "tt-char--extra");
    c.el.classList.add("tt-char--incorrect");
    if (c.isSpace) {
      c.el.dataset.typed = typedCh || "";
    } else if (this.typos !== "replace" && this.typos !== "both") {
      /* No glyph swap: record what was typed and let CSS decide whether
         to show it. A whitespace typo has nothing to draw. */
      c.el.dataset.typed = typedCh && /\S/.test(typedCh) ? typedCh : "";
    } else if (typedCh && /\S/.test(typedCh)) {
      // Only swap visible content for printable, non-whitespace
      // chars. Whitespace typed against a letter target would
      // visually erase the character ("hello" -> "h ello"), so we
      // keep the target char visible and just mark as incorrect.
      const swapped = c.el.textContent !== typedCh;
      c.el.textContent = typedCh;
      c.el.dataset.typed = typedCh;
      c.el.dataset.target = c.ch;
      if (swapped) this._glyphChanged(i);
    } else if (typedCh) {
      // Whitespace-typed error: target char stays visible, just
      // the incorrect class applies its red strikethrough/tint.
      c.el.dataset.typed = typedCh;
    }
  }
  /* A place skipped without typing (TypingEngine.skip): shown apart
     from typed and untyped text, in its own letters. */
  setSkipped(i) {
    const c = this.chars[i]; if (!c) return;
    this._markJoined(i, false);
    c.el.classList.remove("tt-char--correct", "tt-char--incorrect", "tt-char--extra");
    c.el.classList.add("tt-char--skipped");
    if (!c.isSpace && c.el.textContent !== c.ch) {
      c.el.textContent = c.ch;
      this._glyphChanged(i);
    }
  }
  setUntyped(i) {
    const c = this.chars[i]; if (!c) return;
    this._markJoined(i, false);
    c.el.classList.remove("tt-char--correct", "tt-char--incorrect", "tt-char--extra", "tt-char--skipped");
    if (!c.isSpace && c.el.textContent !== c.ch) {
      c.el.textContent = c.ch;
      // Same reflow as setCorrect/setIncorrect: undoing a substitution
      // moves the line back, so the cache is just as stale either way.
      this._glyphChanged(i);
    }
  }
  /* The letters held after the word that ends at place i (engine/
     word-line.js), drawn in the line before its space. A space held
     before a word draws nothing: the cursor waits there. Not drawn, and
     the space tinted instead, where a wrong key shows no letter
     (Show a wrong key, Off; Hide extra letters); nothing at all where
     mistakes are hidden. The text after them moves, so it is measured
     again from the word on. */
  setExtras(i, list) {
    const c = this.chars[i];
    if (!c) return;
    const letters = c.isSpace ? list.filter((ch) => /\S/.test(ch)) : [];
    const tint = !this.blind && letters.length > 0 && (this.typos === "off" || this.hideExtra);
    c.el.classList.toggle("tt-char--gap", tint);
    const show = this.blind || tint ? "" : letters.join("");
    if (show === (c.extra || "")) return;
    if (!c.held) { c.held = holder(); c.el.parentNode.insertBefore(c.held, c.el); }
    c.held.firstChild.data = show;
    c.held.className = show ? "tt-char tt-char--extra" : "tt-held";
    c.extra = show;
    let w = i;
    while (w > 0 && this.chars[w - 1] && !this.chars[w - 1].isSpace) w--;
    this._unsound(w, i);
    this._moved = true;
    this._widened = !!this._roInner;
  }

  /* The cursor's glide (Smooth cursor motion). The cursor is placed with
     left and top, as before, and then slid from where it was drawn with a
     transform animation, which the browser runs off the main thread (the
     owner, December 14, 2026: "Drops at each letter"). The slide follows a
     critically damped curve: each new key starts from where the cursor is
     and as fast as it was going, so fast typing never makes it lurch from
     one speed to another (the owner, December 14: "a jerking type
     motion"). It starts in the key's own handler, in the same frame as the
     new left and top, so no frame ever draws the new place with the old
     slide's offset, which showed as a second cursor ("sometimes displays a
     second cursor when going fast").
     When the line changes the cursor is placed and not slid
     (plans/motion-2.md, M2): the slide flew back across the whole line,
     over words already typed. */
  moveCaretTo(i) {
    if (this._placeSoon(i)) return;
    const c = this.caret;
    const from = this.cursor, y = this._lineY;
    const x0 = c ? parseFloat(c.style.left) : NaN, y0 = c ? parseFloat(c.style.top) : NaN;
    const out = this._moveCaretTo(i);
    /* An extra letter can push its word to the next line, and the cursor
       with it, though the cursor's place in the text is the same. */
    const at = this._pos ? Math.max(0, Math.min(i, this.chars.length - 1)) * 4 : 0;
    this._lineY = this._pos ? this._pos[at + 1] : NaN;
    const pushed = from === i && Math.abs(this._lineY - y) > (this._pos[at + 3] || 0) / 2;
    this._glide(x0, y0, pushed || this._lineChanged(from, i));
    return out;
  }

  /* An extra letter, or one taken back, moved the word the cursor is in.
     Reading where to makes the browser lay the page out inside the key, and
     finish there whatever the key drew elsewhere, such as the keyboard's
     lights. So the cursor is placed before the frame is drawn, when that
     work is due in any case: in the key's own frame, once for all its keys.
     True when the placing waits. */
  _placeSoon(i) {
    const s = this._soon;
    const need = Math.min(i, this.chars.length - 1) >= this._posCount;
    if (this._moved && need && !this._dirty && !this._quietMove && !this._placing && typeof requestAnimationFrame === "function") {
      if (!s) {
        const from = this.cursor;
        this._soon = { from, raf: requestAnimationFrame(() => this._placeNow()) };
      }
      this.cursor = i;
      return true;
    }
    if (s) { cancelAnimationFrame(s.raf); this._soon = null; this.cursor = s.from; }
    return false;
  }
  _placeNow() {
    if (!this._soon) return;
    const i = this.cursor;
    this._placing = true;
    try { this.moveCaretTo(i); } finally { this._placing = false; }
  }
  _placeNever() {
    if (this._soon) cancelAnimationFrame(this._soon.raf);
    this._soon = null;
  }

  /* Whether two places are on different lines, from the position cache: a
     comparison, no layout read. Half a letter's height is the allowance,
     for a letter another font draws a little higher on the same line. */
  _lineChanged(a, b) {
    const last = this.chars.length - 1;
    if (last < 0 || !this._pos) return false;
    const p = Math.max(0, Math.min(a, last)) * 4, q = Math.max(0, Math.min(b, last)) * 4;
    return Math.abs(this._pos[p + 1] - this._pos[q + 1]) > (this._pos[q + 3] || 0) / 2;
  }

  _glide(x0, y0, placed = false) {
    const c = this.caret;
    if (!c || typeof c.animate !== "function") return;
    const ms = GLIDE_MS[document.documentElement.getAttribute("data-caret-smooth")] || 0;
    const x1 = parseFloat(c.style.left), y1 = parseFloat(c.style.top);
    const g = this._glideNow;
    if (!ms || placed || this._quietMove || !motionAllowed() || !Number.isFinite(x0 + y0 + x1 + y1)) {
      if (g) { g.a.cancel(); this._glideNow = null; }
      return;
    }
    /* Where the cursor is drawn now, and how fast it moves, from the
       slide in flight: worked out, never read back from the page. */
    const t = performance.now();
    let dx = 0, dy = 0, vx = 0, vy = 0;
    if (g) {
      const e = Math.min(t - g.t, g.ms), w = g.w, k = Math.exp(-w * e);
      dx = (g.dx + (g.vx + w * g.dx) * e) * k; dy = (g.dy + (g.vy + w * g.dy) * e) * k;
      vx = (g.vx - w * (g.vx + w * g.dx) * e) * k; vy = (g.vy - w * (g.vy + w * g.dy) * e) * k;
      if (e >= g.ms) { dx = dy = vx = vy = 0; }
    }
    dx += x0 - x1; dy += y0 - y1;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(vx) + Math.abs(vy) < 0.01) { if (g) { g.a.cancel(); this._glideNow = null; } return; }
    const { frames, w } = glideFrames(dx, dy, vx, vy, ms);
    /* One animation for the cursor, its keyframes and time set afresh on
       each move: no new object for every key (check-typing-perf). */
    let a = this._glideAnim;
    if (a && a.effect && a.effect.target === c && typeof a.effect.setKeyframes === "function") {
      a.effect.setKeyframes(frames);
      if (a.effect.getTiming().duration !== ms) a.effect.updateTiming({ duration: ms });
      a.currentTime = 0;
      a.play();
    } else {
      /* Added to the cursor's own transform, never in its place: the
         underline, dot and wedge are put under the letter by a transform,
         and a slide that replaced it lifted them to the top of the letter
         for the slide's length (the owner's report of December 16, 2026). */
      a = c.animate(frames, { duration: ms, easing: "linear", composite: "add" });
      this._glideAnim = a;
      a.onfinish = () => { this._glideNow = null; };
    }
    this._glideNow = { a, dx, dy, vx, vy, w, ms, t };
  }

  _moveCaretTo(i) {
    const prev = this.cursor;
    this.cursor = i;
    const cont = this.container;
    if (this._lazy) { this._lazyNeed(i); if (this._lazy && !this._lazy.timer && this.chars.length - i < LAZY_WINDOW / 2) this._lazySchedule(); }
    const n = this.chars.length;
    if (!n) return;
    if (this.markWord) this._markWord(i);
    if (this.markChar) this._markChar(i);
    if (this.showWrong) {
      const w = this._wrongNear(i);
      if (w !== this._wrongShown) { this._wrongShown = w; this.caret.classList.toggle("tt-caret--wrong", w); }
    }
    if (!this._quietMove) {
      this._keyArrived();
      if (this.trail) this._leaveTrail(this.caret.style.left, this.caret.style.top);
    }

    // Reads the cache; only measures when something actually reflowed.
    // Nothing below this line touches the DOM for layout, which is what
    // keeps a keystroke off the forced-synchronous-layout path.
    this._sync();
    if (this.fx && !this._quietMove && i !== prev) this._wordFx(prev, i);

    // Anchor point relative to `inner`. Past the final char (end of a
    // finished passage) we pin to that char's trailing edge instead.
    // The old code early-returned here and so skipped the tape and
    // full/reader branches entirely, which left the caret misplaced at
    // end-of-text in those modes; the unified path fixes that.
    const past = i >= n || !this.chars[i];
    const k = (past ? n - 1 : i) * 4;
    /* Right to left (an Arabic, Hebrew, Persian, or Urdu list; the page
       sets dir="rtl" on the text): a letter's leading edge is its right
       side. A bar cursor stands there; a cursor drawn over the letter's
       cell (block, underline and the like) is drawn from its left side,
       as it is in a left-to-right text, so it covers the letter. Past the
       end, both go to the far side of the last letter. */
    let x;
    const ck = this.chars[past ? n - 1 : i];
    /* A number (or a Latin word) inside a right-to-left text still runs
       left to right, so its letters keep the left-to-right edges. */
    if (this._revWords && !past && this.chars[i] && !this.chars[i].isSpace) {
      const bar = /tt-caret--(line|thin|thick|ibeam|double)\b/.test(this.caret.className);
      x = this._pos[k] + (bar ? this._pos[k + 2] : 0);
    } else if (ck && ck.rtl !== undefined ? ck.rtl : this._rtl && !LTR_IN_RTL.test((ck || {}).ch || "")) {
      const bar = /tt-caret--(line|thin|thick|ibeam|double)\b/.test(this.caret.className);
      x = past ? this._pos[k] - (bar ? 0 : this._pos[k + 2]) : this._pos[k] + (bar ? this._pos[k + 2] : 0);
    } else {
      x = past ? this._pos[k] + this._pos[k + 2] : this._pos[k];
    }
    const y = this._pos[k + 1];
    const h = this._pos[k + 3];

    // Pre-transform position in container coordinates.
    const contX = this._innerOffX + x;
    const contY = this._innerOffY + y;

    // Tape mode FIRST -- the tape class is mutually exclusive with
    // --full and --reader, but if a stale class lingers from a prior
    // session (mode switch, restart), checking tape first guarantees
    // the tape branch runs and the user sees scrolling. The previous
    // ordering would short-circuit on a leftover --reader class and
    // emit translateY(0) instead of tape's translateX.
    if (cont.classList.contains("tt-text--tape")) {
      // contX is already the char's untransformed x, so the old
      // char0-delta bookkeeping (_tapeChar0X) is no longer needed.
      /* By word: the slide is set by the first letter of the word the
         cursor is in, so the line holds still while a word is typed. */
      let anchorX = contX;
      if (this.tapeWord && !past) {
        let w = i;
        while (w > 0 && this.chars[w - 1] && !this.chars[w - 1].isSpace) w--;
        anchorX = this._innerOffX + this._pos[w * 4];
      }
      /* Right to left, the tape runs the other way: the text slides
         right, and the cursor stops as far in from the right edge. */
      this._tapeTarget = this._rtl
        ? Math.min(0, anchorX - this._contW * (1 - this.tapeAt))
        : Math.max(0, anchorX - this._contW * this.tapeAt);
      this._tapeAnchorTop = contY;
      this._tapeCaretContentX = contX;
      /* A placement that is not a key (the first one, a reflow) puts the
         cursor on its letter now, while its glide is off (see reset and
         _onReflow); left to the next frame's step, it glided there from
         the corner, a loading shift (check-combinations). */
      if (this._quietMove) {
        this.caret.style.left = (contX - (this._tapeShift || 0)) + "px";
        this.caret.style.top = contY + "px";
      }
      this._startTapeAnim();
      return;
    }

    // Full-text mode (book reader, custom, long quotes): the parent
    // shows the entire passage, so we don't slide lines up — just
    // pin the caret to the char's actual position. The sliding
    // transform below was causing ghost jumps in paragraph-block mode.
    if ((cont.classList.contains("tt-text--full") || cont.classList.contains("tt-text--reader")) && !this._phoneWindow(cont)) {
      if (this.scrollPx !== 0) {
        this.scrollPx = 0;
        this._slide(0);
      }
      /* Before the style writes below, so reading scrollY cannot be
         forced to flush them. */
      this._lastFollow = [contY, h];
      this._keepArgs = null;
      this._followCaretInPage(contY, h);
      this._bindViewport();
      this.caret.style.left = contX + "px";
      this.caret.style.top = contY + "px";
      return;
    }

    // Cached char rect height = line-height in pixels (since .tt-char is
    // inline, its rect spans the full line box). Reliable in pixels,
    // unlike getComputedStyle().lineHeight which returns the unitless
    // value (e.g. "1.55") for a unitless line-height. The computed-style
    // fallback only fires if measurement somehow yielded zero.
    const lineHeight = h || parseFloat(getComputedStyle(this.inner).lineHeight) || 28;

    /* A long text on a phone (_phoneWindow): the line before the
       cursor's sits exactly at the window's top, so no line is ever cut
       in half by a paragraph's spacing. Found from the position cache,
       walking back from the cursor to the first letter on a higher line:
       a few comparisons, once a key, and no layout read. */
    if (this._phoneMq && this._phoneMq.matches && (cont.classList.contains("tt-text--full") || cont.classList.contains("tt-text--reader")) && !cont.classList.contains("tt-text--all-lines")) {
      const at = past ? n - 1 : i;
      let prevTop = 0, found = false;
      const above = this._lineAbove(at, y);
      if (above != null) { prevTop = this._innerOffY + above; found = true; }
      /* The cursor on the first line of a resumed run: the line before it
         is the text left behind (this.before, drawn as typed but never
         measured). Read once for that line, from the last of those
         characters on a higher line, so the window shows where the person
         is and not the top of the page (the owner's report of 22 November
         2026: Continue showed only text already typed). */
      if (!found && this.before.length) {
        const c = this._beforeLine;
        if (c && c.y === y && c.n === this.before.length && c.w === this._contW) prevTop = this._innerOffY + c.top;
        else {
          const base = this.inner.getBoundingClientRect().top;
          let top = null;
          for (let j = this.before.length - 1, guard = 0; j >= 0 && guard < 400; j--, guard++) {
            const el = this.before[j].el;
            const r = el.getBoundingClientRect();
            if (!r.height) continue;
            const t = r.top - base;
            if (top == null) { if (t < y - 1) top = t; continue; }
            if (t < top - 1) break;
            top = Math.min(top, t);
          }
          if (top != null) {
            this._beforeLine = { y, n: this.before.length, w: this._contW, top };
            prevTop = this._innerOffY + top;
          }
        }
      }
      let want = Math.max(0, Math.round(prevTop - this._innerOffY));
      /* The next line whole above the fade over the box's last line: a
         stanza's gap above the cursor's line can push it down there, and
         then the line just typed is given up, never the next (the
         owner's report of December 11, 2026). */
      const below = this._lineBelow(at, y);
      if (below != null && this._boxH > 0 && this._innerOffY + below + (h || lineHeight) - want > (this._boxTop || 0) + this._boxH * 0.75 + 1) {
        want = Math.max(0, Math.round(y));
      }
      if (want !== this.scrollPx) {
        this.scrollPx = want;
        this._slide(want);
      }
      this.caret.style.left = contX + "px";
      this.caret.style.top = (contY - this.scrollPx) + "px";
      /* And the page keeps this line and the next in view, as below. */
      this._keep(y, h || lineHeight, above, below, this._pitchAt(at, y, above, lineHeight));
      return;
    }

    /* The window of lines (the owner's report of December 11, 2026:
       "Users need to be able to see the next line at all times"). The
       lines slide by the distance from one line to the next, read from
       the position cache, and never by the letters' own height: words
       are inline blocks, so a letter's box is shorter than its line, and
       sliding by it left the window a few pixels further off each line
       until a line was cut in half. The line above the cursor's stands
       at the top of the box when the box holds three lines or more;
       in a box of two (a phone on its side) the cursor's line does, so
       the next line is always in the box. */
    const at = past ? n - 1 : i;
    const above = this._lineAbove(at, y);
    const pitch = this._pitchAt(at, y, above, lineHeight);
    /* A line's box starts half its leading above its letters. */
    const lead = Math.max(0, (pitch - (h || pitch)) / 2);
    const keep = this._boxClips && this._boxH > 0 && this._boxH < pitch * 2.5 ? 0 : 1;
    const rel = y - lead - this.scrollPx;
    if (rel > pitch * (keep ? 1.5 : 0.5) || rel < -pitch * 0.5) {
      const target = keep && above != null ? above - lead : y - lead - keep * pitch;
      const want = Math.max(0, Math.round(target));
      if (want !== this.scrollPx) {
        this.scrollPx = want;
        this._slide(want);
      }
    }
    const caretViewportTop = contY - this.scrollPx;

    this.caret.style.left = contX + "px";
    this.caret.style.top = caretViewportTop + "px";

    this._keep(y, h || lineHeight, above, this._lineBelow(at, y), pitch);
  }

  /* What the page must keep in view, in the box's own space: the top of
     the cursor's line, the bottom of the next line, and the top of the
     line just typed when the box shows it (_keepLinesInView). Checked
     once a line and not once a key. */
  _keep(y, h, above, below, pitch) {
    /* A line's box starts half its leading above its letters; the
       nearer neighbour gives the step, since a stanza's gap is not one. */
    const step = Math.min(pitch, above != null && y - above > 1 ? y - above : Infinity, below != null && below - y > 1 ? below - y : Infinity);
    const lead = Math.max(0, (step - h) / 2);
    const off = this._innerOffY - this.scrollPx;
    const cur = off + y - lead;
    const next = below != null ? off + below + h + lead : off + y + h + lead;
    const typed = above != null && off + above - lead >= -1 ? off + above - lead : null;
    this._keepArgs = [cur, next, typed];
    const atLine = Math.round(cur) + "," + Math.round(next);
    if (atLine !== this._keepAt) {
      this._keepAt = atLine;
      this._keepSoon();
    }
    this._bindViewport();
  }

  /* The top of the line below the one letter `at` stands on, or null on
     the last line: walk forward to the first letter on a lower line. */
  _lineBelow(at, y) {
    const pos = this._pos, n = Math.min(this.chars.length, this._posCount || 0);
    for (let j = at + 1, guard = 0; j < n && guard < 400; j++, guard++) {
      const yj = pos[j * 4 + 1], hj = pos[j * 4 + 3];
      if (hj > 0 && yj > y + 1) return yj;
    }
    return null;
  }

  /* The top of the line above the one letter `at` stands on (its letters'
     top, y), from the position cache: walk back from the cursor to the
     first letter on a higher line, then along that line to its start. A
     few comparisons a key and no layout read. Null on the first line. */
  _lineAbove(at, y) {
    const pos = this._pos;
    for (let j = at - 1, guard = 0; j >= 0 && guard < 400; j--, guard++) {
      const yj = pos[j * 4 + 1], hj = pos[j * 4 + 3];
      if (hj > 0 && yj < y - 1) {
        let top = yj;
        for (let m = j - 1, g2 = 0; m >= 0 && g2 < 400; m--, g2++) {
          const ym = pos[m * 4 + 1], hm = pos[m * 4 + 3];
          if (hm <= 0) continue;
          if (ym < top - 1) break;
          top = Math.min(top, ym);
        }
        return top;
      }
    }
    return null;
  }

  /* The distance from one line to the next: from the line above, or on
     the first line from the line below, and kept for a text of one line. */
  _pitchAt(at, y, above, fallback) {
    if (above != null && y - above > 1) return (this._pitch = y - above);
    if (!this._pitch) {
      const pos = this._pos, n = Math.min(this.chars.length, this._posCount || 0);
      for (let j = at + 1, guard = 0; j < n && guard < 400; j++, guard++) {
        const yj = pos[j * 4 + 1], hj = pos[j * 4 + 3];
        if (hj > 0 && yj > y + 1) { this._pitch = yj - y; break; }
      }
    }
    return this._pitch || fallback;
  }

  /* When the phone's keyboard opens or closes, the visible part of the
     page changes with no key pressed: follow again then (release 103).
     Bound once, for the window of lines and for a text shown whole. */
  _bindViewport() {
    if (this._vvBound || !window.visualViewport) return;
    this._vvBound = true;
    window.visualViewport.addEventListener("resize", () => {
      if (this._keepArgs) this._keepSoon();
      else if (this._lastFollow && this._contDocTop != null) this._followCaretInPage(this._lastFollow[0], this._lastFollow[1]);
    });
  }

  _keepSoon() {
    if (this._keepHandle) return;
    this._keepHandle = requestAnimationFrame(() => { this._keepHandle = null; this._keepLinesInView(); });
  }

  /* The window of lines on a phone, or wherever the keyboard covers part
     of the page: the cursor's line and the whole of the next one stay in
     what the person can see, below the header and above the phone's
     keyboard (the visual viewport) and the site's own typing keyboard.
     The line just typed shows too when there is room; when there is not,
     it is the one given up, never the next. The page scrolls only by what
     is needed, and only when something is out of view. Run a frame after
     the line changes, so the two rect reads never force a layout inside
     a keystroke. */
  _keepLinesInView(again) {
    const args = this._keepArgs;
    if (!args || !this.autoScroll || !this.container.isConnected) return;
    const cont = this.container;
    if (cont.classList.contains("tt-text--tape") || cont.classList.contains("tt-text--all-lines")) return;
    /* Only while the person types here: a page just opened is left where
       it is (the phone's keyboard opens with the focus anyway). */
    const ae = document.activeElement, stage = cont.closest(".tt-stage") || cont.parentElement;
    if (!ae || ae === document.body || !stage || !stage.contains(ae)) return;
    const vv = window.visualViewport;
    const ih = window.innerHeight || 0;
    const vTop = vv ? Math.max(0, vv.offsetTop || 0) : 0;
    const vvH = vv && vv.height > 0 ? Math.min(vv.height, ih || vv.height) : ih;
    if (!this._phoneMq) { try { this._phoneMq = window.matchMedia("(max-width:639.98px)"); } catch {} }
    const phone = !!(this._phoneMq && this._phoneMq.matches);
    const inset = window.__ttBottomInset || 0;
    if (!phone && vvH >= ih - 1 && !inset) return;
    const vh = vvH - inset;
    if (vh <= 0) return;
    const [curTop, nextBottom, typedTop] = args;
    let cr;
    try { cr = cont.getBoundingClientRect(); } catch { return; }
    if (!cr.height) return;
    let hb = 0;
    const head = document.querySelector(".site-header");
    if (head) {
      const r = head.getBoundingClientRect();
      if (r.height && r.bottom > 0) hb = Math.max(0, r.bottom - vTop);
    }
    const cur = cr.top - vTop + curTop;
    const typed = typedTop != null ? cr.top - vTop + typedTop : cur;
    const bottom = cr.top - vTop + nextBottom;
    let delta = 0;
    if (bottom > vh) delta = bottom - vh;
    else if (typed < hb) delta = Math.max(typed - hb, bottom - vh);
    if (cur - delta < hb) delta = cur - hb;
    if (Math.abs(delta) < 1) return;
    const y0 = window.scrollY || window.pageYOffset || 0;
    const target = Math.max(0, Math.round(y0 + delta));
    if (delta > 0) this._ensureFollowRoom(target, true);
    if (this._followHandle) { cancelAnimationFrame(this._followHandle); this._followHandle = null; }
    window.scrollTo(0, target);
    this._wantScrollY = null;
    /* Looked at again once things settle: the bar at the foot of the
       page steps aside as a run starts, and a page made shorter by it
       pulls the scroll back. */
    if (!again && !this._keepRecheck) {
      this._keepRecheck = setTimeout(() => { this._keepRecheck = null; this._keepLinesInView(true); }, 300);
    }
  }

  /* Slide the lines up by px (0 for none). The fade over the last line
     is a mask on the still layer around them (this.view), so nothing
     else moves. */
  _slide(px) {
    const total = px + (this._peek || 0);
    this.inner.style.transform = total > 0 ? `translateY(-${total}px)` : "";
  }

  /* Scroll ahead (release S4): before the first key, a text taller than
     its box can be moved with the wheel, a swipe or the arrow keys, to
     read on. peekRoom() is how far it can still go; peekBy(px) moves it
     and returns whether it moved; resetPeek() puts it back at once (the
     engine calls it as the first key arrives). The offset adds to the
     window's own (scrollPx), so a typed run is never touched. */
  peekRoom() {
    const cont = this.container;
    if (!cont || cont.classList.contains("tt-text--tape") || !this.view || !this.inner) return 0;
    const box = this.view.clientHeight;
    if (!box) return 0;
    let clipped = false;
    try { const oy = getComputedStyle(this.view).overflowY; clipped = oy === "clip" || oy === "hidden"; } catch {}
    if (!clipped) return 0;
    return Math.max(0, Math.floor(this.inner.offsetHeight - box - (this.scrollPx || 0) - (this._peek || 0)));
  }
  peekBy(px) {
    const room = this.peekRoom();
    const now = this._peek || 0;
    const next = Math.max(0, Math.min(now + room, now + px));
    if (next === now) return false;
    this._peek = next;
    this.container.setAttribute("data-peek", "");
    this._slide(this.scrollPx || 0);
    return true;
  }
  resetPeek() {
    if (!this._peek) return;
    this._peek = 0;
    this.container.removeAttribute("data-peek");
    this._slide(this.scrollPx || 0);
  }

  /* The word the cursor is in. A word's trailing space lives inside it
     (setText), so the word stays marked until the space is typed. Only
     a change of word writes anything: a key inside a word costs one
     comparison and no DOM work. A class swap changes no size, so the
     position cache stays good.
     A word the cursor has moved on from is marked .tt-word--past, and
     loses it when the cursor comes back into it, for the test
     modifiers that hide typed words (engine/modifiers.js, "fade");
     nothing styles it otherwise. */
  _markWord(i) {
    const c = this.chars[Math.min(i, this.chars.length - 1)];
    const p = c && c.el.parentNode;
    const w = p && p.classList && p.classList.contains("tt-word") ? p : null;
    if (w === this._curWord) return;
    if (this._curWord) {
      this._curWord.classList.remove("tt-word--current");
      if (i > (this._curWordAt || 0)) this._curWord.classList.add("tt-word--past");
    }
    if (w) {
      w.classList.add("tt-word--current");
      w.classList.remove("tt-word--past");
    }
    this._curWord = w;
    this._curWordAt = i;
  }

  /* Finished words. Forward past a space: the word before it is done.
     Back into a finished word (backspace): it is as typed again. Only
     classes are read and written; the effect's copy is placed from the
     position cache, which _sync has just brought up to date. */
  setWordEffect(effect, on) {
    const e = wordEffectOf(effect);
    if (on !== undefined) this.fxOn = wordEffectOnOf(on);
    if (e === "keep") {
      if (this.fx) { this.fx.destroy(); this.fx = null; }
      if (this.inner) {
        for (const w of this.inner.querySelectorAll(".tt-word--done")) w.classList.remove("tt-word--done", "tt-word--wrong");
        for (const c of this.inner.querySelectorAll(".tt-char--done")) c.classList.remove("tt-char--done");
      }
      return;
    }
    if (this.fx) this.fx.setEffect(e, this.fxOn);
    else this.fx = new WordEffects(this, e, this.fxOn);
  }
  /* Play on: Each letter. Every letter passed is noted for the next
     frame (word-effects.js, finishLetter); a word as a whole does
     nothing. Backspace below brings back a letter as well as a word. */
  _wordFx(prev, i) {
    const ch = this.chars;
    if (i > prev && this.fxOn === "letter") {
      const end = Math.min(i, ch.length, prev + 400);
      const reduced = this._reducedMotionNow();
      for (let k = Math.max(prev, 0); k < end; k++) this.fx.finishLetter(k, reduced);
      return;
    }
    if (i > prev) {
      /* The characters passed are prev to i - 1; k - 1 is each of them. */
      const end = Math.min(i, ch.length, prev + 400);
      for (let k = Math.max(prev + 1, 1); k <= end; k++) {
        const sp = ch[k - 1];
        if (!sp || !sp.isSpace || k - 2 < 0 || ch[k - 2].isSpace) continue;
        /* The space after a word lives inside the word's span; the space
           between two paragraphs does not, so take the word of the letter
           before it. */
        const host = sp.el.parentNode && sp.el.parentNode.classList && sp.el.parentNode.classList.contains("tt-word") ? sp.el.parentNode : ch[k - 2].el.parentNode;
        let first = k - 2;
        while (first > 0 && ch[first - 1] && !ch[first - 1].isSpace) first--;
        this.fx.finish(host, first, k - 2, k - 1, this._reducedMotionNow());
      }
    } else {
      for (let k = i; k < prev && k < ch.length; k++) {
        if (ch[k].el.classList.contains("tt-char--done")) this.fx.undoLetter(ch[k].el);
        const w = ch[k].el.parentNode;
        if (w && w.classList && w.classList.contains("tt-word--done")) this.fx.undo(w);
      }
    }
  }

  /* The character under the cursor, for "Color the next letter". Only a
     change of character writes anything, and a class swap changes a
     color, never a size, so the position cache stays good. */
  _markChar(i) {
    const c = i < this.chars.length ? this.chars[i] : null;
    const el = c ? c.el : null;
    if (el === this._curChar) return;
    if (this._curChar) this._curChar.classList.remove("tt-char--cursor");
    if (el) el.classList.add("tt-char--cursor");
    this._curChar = el;
  }

  /* The top of the line letter `i` sits on, from the position cache
     the last caret move filled; nothing is measured here. The engine
     asks it once a frame when the live numbers refresh once per line
     (TypingEngine.reportEvery). Past the end, the last letter's line. */
  lineTop(i) {
    const n = Math.min(this.chars.length, this._posCount);
    if (!n || !this._pos) return 0;
    return this._pos[Math.max(0, Math.min(i, n - 1)) * 4 + 1];
  }

  setCaretStyle(style) {
    this.caret.className = "tt-caret tt-caret--" + style + (this._wrongShown ? " tt-caret--wrong" : "");
  }

  /* Tape-mode interpolator. Each keystroke updates _tapeTarget;
     this rAF loop eases _tapeShift toward it. Fast typing feels
     smooth because there's no CSS transition to restart -- the
     same animation just retargets each frame. */
  _startTapeAnim() {
    /* With less motion the tape steps to its place at once, as the page
       follow does (plans/motion-2.md, fault 10). */
    if (reducedNow()) {
      if (this._tapeAnimHandle) { cancelAnimationFrame(this._tapeAnimHandle); this._tapeAnimHandle = null; }
      this._paintTape(this._tapeTarget || 0);
      return;
    }
    if (this._tapeAnimHandle) return; // already running
    let last = 0;
    const step = (now) => {
      /* The share of the gap follows the time passed, so a fast screen
         does not ease faster than a 60 Hz one (plans/motion-2.md, fault 10). */
      const dt = last ? Math.min(now - last, 100) : this._frameMs || 16.667;
      if (last) this._frameMs = dt;
      last = now;
      const target = this._tapeTarget || 0;
      const current = this._tapeShift || 0;
      const delta = target - current;
      // Lerp factor 0.28 ~ 7-frame catch-up at 60fps. Tunable for
      // feel. Cap the integer-rounded change at <=1px for the
      // final approach so the inner doesn't sit ~0.3px off-target
      // forever (sub-pixel rendering blurs the text).
      let next;
      if (Math.abs(delta) < 0.5) next = target;
      else next = current + delta * (1 - Math.pow(1 - 0.28, dt / 16.667));
      this._paintTape(next);
      if (next === target) {
        this._tapeAnimHandle = null;
        return;
      }
      this._tapeAnimHandle = requestAnimationFrame(step);
    };
    this._tapeAnimHandle = requestAnimationFrame(step);
  }

  /* One place for the eased step and the step taken at once
     (plans/motion-2.md, fault 10). */
  _paintTape(next) {
    this._tapeShift = next;
    this.inner.style.transform = next !== 0 ? `translateX(${-next}px)` : "";
    // Caret tracks the typed char's POST-transform viewport x.
    const caretX = (this._tapeCaretContentX || 0) - next;
    this.caret.style.left = caretX + "px";
    if (this._tapeAnchorTop != null) this.caret.style.top = this._tapeAnchorTop + "px";
  }

  destroy() {
    this._lazyStop();
    this.resetFollow();
    this._placeNever();
    clearTimeout(this._movedTimer);
    if (this._restTimer) { clearTimeout(this._restTimer); this._restTimer = 0; }
    if (this.fx) { this.fx.destroy(); this.fx = null; }
    this._trailPool = null;
    this._curChar = null;
    // Mode switches build a fresh Renderer against the same container,
    // so an un-disconnected observer would keep firing against detached
    // nodes and slowly stack up across a session.
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._onFontsDone && document.fonts && document.fonts.removeEventListener) {
      document.fonts.removeEventListener("loadingdone", this._onFontsDone);
      this._onFontsDone = null;
    }
    if (this._reflowHandle) {
      cancelAnimationFrame(this._reflowHandle);
      this._reflowHandle = null;
    }
    if (this._tapeAnimHandle) {
      cancelAnimationFrame(this._tapeAnimHandle);
      this._tapeAnimHandle = null;
    }
    this._pos = null;
    this.chars = [];
    this.before = [];
    this.container.innerHTML = "";
  }
}
