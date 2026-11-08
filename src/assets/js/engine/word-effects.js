/* Finished words: what a word does once you type the space after it
   (Settings > Text and cursor > How the text looks > Finished words; the owner's
   request of 2 November 2026).

     keep     it stays as typed (the default, and how it always was)
     fade     it dims
     hide     it vanishes and keeps its place
     dots     each of its letters becomes a dot
     burn     it glows like an ember and burns away
     explode  it bursts into its letters, which fly apart and fade
     float    it drifts up and fades
     shrink   it shrinks to nothing

   Nothing here may cost a keystroke anything, or move the text:

   - Where a word ends up is a class on the word (.tt-word--done) and
     the effect's name on the text (data-word-fx), which CSS reads:
     opacity for fade and hide, a dot drawn behind a see-through letter
     for dots. Opacity and color never change a size, so no line moves
     and the renderer's position cache stays good.
   - The moving effects play on a copy of the word, drawn over it in a
     layer inside the text (.tt-fx), from the renderer's position cache,
     so nothing is measured. The copy's letters and a few sparks are
     animated with the Web Animations API, transform and opacity only.
     The key that finishes the word only notes it; the copy is built and
     started in the next animation frame, with the word cleared in that
     same frame, so the keystroke itself pays for nothing (starting an
     animation makes the browser work out styles, which inside a key
     handler cost more than the whole handler is allowed). Copies and
     sparks come from small pools, and at most MAX_LIVE words play at
     once: a fast typist's oldest effect is cut short rather than piling
     up.
   - A word with a mistake plays the same effect in its error color, and
     where the others vanish it stays faintly in view, so a slip can
     still be found.
   - A system set to reduce motion gets Fade in place of the moving
     effects (the renderer asks before each one).
   - Backspace into a finished word brings it back as typed.

   Display only, like the rest of How the text looks: the engine never
   reads any of it, and the replay of a shared run shows words as typed
   (share/replay.js gives its engine no effect). */

export const WORD_EFFECTS = ["keep", "fade", "hide", "dots", "burn", "explode", "float", "shrink"];
export const MOVING_EFFECTS = ["burn", "explode", "float", "shrink"];
export const wordEffectOf = (v) => (WORD_EFFECTS.includes(v) ? v : "keep");

const MAX_LIVE = 4;        // words playing at once
const MAX_LETTERS = 10;    // letters of one word that move on their own
const SPARKS = 16;         // sparks in the pool

/* A small number from a word's position and a letter's index, the same
   every time, so a word bursts the same way twice and no Math.random
   is needed. 0 to 1. */
const jitter = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

export class WordEffects {
  constructor(renderer, effect) {
    this.r = renderer;
    this.effect = wordEffectOf(effect);
    this.layer = null;
    this.copies = [];      // pool of { el, word, anims }
    this.sparks = [];
    this.sparkNext = 0;
    this.live = [];        // copies playing, oldest first
    this.queue = [];       // words finished since the last frame
    this.raf = 0;
  }

  setEffect(effect) {
    this.effect = wordEffectOf(effect);
  }

  _layerEl() {
    if (this.layer && this.layer.isConnected) return this.layer;
    const el = document.createElement("div");
    el.className = "tt-fx";
    el.setAttribute("aria-hidden", "true");
    this.r.inner.appendChild(el);
    this.layer = el;
    this.copies = [];
    this.sparks = [];
    this.live = [];
    return el;
  }

  /* The word of chars[first..last], followed by the space at `space`,
     has just been finished. A wrong letter, a wrong space or an extra
     letter typed past its end makes it a word with a mistake. */
  finish(wordEl, first, last, space, reduced) {
    if (!wordEl || this.effect === "keep") return;
    const r = this.r;
    let wrong = !!wordEl.querySelector(".tt-char--extra");
    for (let k = first; k <= space && !wrong; k++) {
      const c = r.chars[k];
      if (c && c.el.classList.contains("tt-char--incorrect")) wrong = true;
    }
    if (reduced || !MOVING_EFFECTS.includes(this.effect) || !r._pos || r._dirty) {
      wordEl.classList.add("tt-word--done");
      wordEl.classList.toggle("tt-word--wrong", wrong);
      return;
    }
    /* Where its letters are now: the cache may move on before the frame
       (a new line, the tape). */
    const pos = r._pos;
    const at = [];
    for (let k = first; k <= last; k++) at.push(pos[k * 4], pos[k * 4 + 1], pos[k * 4 + 2], pos[k * 4 + 3]);
    this.queue.push({ wordEl, first, last, wrong, at, effect: this.effect });
    if (!this.raf) this.raf = requestAnimationFrame(() => this._flush());
  }

  _flush() {
    this.raf = 0;
    const q = this.queue;
    this.queue = [];
    if (!this.r) return;
    for (const job of q) {
      if (!job.wordEl.isConnected) continue;
      job.wordEl.classList.add("tt-word--done");
      job.wordEl.classList.toggle("tt-word--wrong", job.wrong);
      this._play(job);
    }
  }

  /* Backspace has gone back into the word: as typed again. */
  undo(wordEl) {
    if (!wordEl) return;
    this.queue = this.queue.filter((j) => j.wordEl !== wordEl);
    if (!wordEl.classList.contains("tt-word--done")) return;
    wordEl.classList.remove("tt-word--done", "tt-word--wrong");
    const live = this.live.find((c) => c.word === wordEl);
    if (live) this._stop(live);
  }

  _stop(copy) {
    for (const a of copy.anims) { try { a.cancel(); } catch {} }
    copy.anims = [];
    copy.el.hidden = true;
    copy.word = null;
    const i = this.live.indexOf(copy);
    if (i !== -1) this.live.splice(i, 1);
  }

  _copy() {
    let c = this.copies.find((x) => !x.word);
    if (!c && this.copies.length < MAX_LIVE + 1) {
      const el = document.createElement("span");
      el.className = "tt-fx__word";
      el.hidden = true;
      this._layerEl().appendChild(el);
      c = { el, word: null, anims: [] };
      this.copies.push(c);
    }
    if (!c) { c = this.live[0]; this._stop(c); }
    return c;
  }

  _spark() {
    if (this.sparks.length < SPARKS) {
      const s = document.createElement("span");
      s.className = "tt-fx__spark";
      this._layerEl().appendChild(s);
      this.sparks.push(s);
      return s;
    }
    const s = this.sparks[this.sparkNext];
    this.sparkNext = (this.sparkNext + 1) % this.sparks.length;
    if (s._anim) s._anim.cancel();
    return s;
  }

  _play(job) {
    const { wordEl, first, last, wrong, at } = job;
    const r = this.r;
    const effect = job.effect;
    this._layerEl();
    while (this.live.length >= MAX_LIVE) this._stop(this.live[0]);
    const copy = this._copy();
    const el = copy.el;
    const n = last - first + 1;
    const x0 = at[0], y0 = at[1], h = at[3];
    const xEnd = at[(n - 1) * 4] + at[(n - 1) * 4 + 2];
    el.className = "tt-fx__word tt-fx__word--" + effect + (wrong ? " tt-fx__word--wrong" : "");
    el.style.left = x0 + "px";
    el.style.top = y0 + "px";
    el.style.width = Math.max(1, xEnd - x0) + "px";
    el.style.height = h + "px";
    el.style.lineHeight = h + "px";
    /* One span per letter, at the letter's own place. */
    while (el.childNodes.length < n) el.appendChild(document.createElement("span"));
    const kids = el.children;
    for (let i = 0; i < kids.length; i++) {
      const s = kids[i];
      const c = r.chars[first + i];
      if (!c || i >= n) { s.hidden = true; continue; }
      s.hidden = false;
      s.className = "tt-fx__ch" + (c.el.classList.contains("tt-char--incorrect") ? " tt-fx__ch--bad" : "");
      s.textContent = c.isSpace ? "" : c.el.textContent;
      s.style.left = (at[i * 4] - x0) + "px";
    }
    el.hidden = false;
    copy.word = wordEl;
    this.live.push(copy);
    const anims = copy.anims = [];
    const seed = first;
    const done = () => { if (copy.word === wordEl) this._stop(copy); };
    const ease = "cubic-bezier(.2,.7,.3,1)";
    if (effect === "float") {
      anims.push(el.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-.9em)", opacity: 0 }], { duration: 700, easing: "ease-out" }));
    } else if (effect === "shrink") {
      anims.push(el.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.05)", opacity: 0 }], { duration: 380, easing: "ease-in" }));
    } else if (effect === "burn") {
      /* The letters take the ember's glow (a look on the copy, in CSS),
         flicker, rise a little and burn out; sparks drift up from them. */
      anims.push(el.animate([
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-.02em)", opacity: 0.7, offset: 0.15 },
        { transform: "translateY(-.04em)", opacity: 1, offset: 0.3 },
        { transform: "translateY(-.08em)", opacity: 0.75, offset: 0.5 },
        { transform: "translateY(-.18em)", opacity: 0 },
      ], { duration: 720, easing: "ease-in" }));
      this._sparks(x0, y0, xEnd - x0, h, Math.min(4, 1 + Math.ceil(n / 3)), seed, "up", wrong, effect);
    } else if (effect === "explode") {
      const mid = (xEnd - x0) / 2;
      for (let i = 0; i < n; i++) {
        const s = kids[i];
        if (s.hidden) continue;
        if (i >= MAX_LETTERS) { anims.push(s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 })); continue; }
        const lx = parseFloat(s.style.left) || 0;
        const dir = lx + h * 0.3 - mid;
        const dx = dir * (0.6 + 0.8 * jitter(seed, i)) + (jitter(i, seed) - 0.5) * h * 0.6;
        const dy = -h * (0.4 + 0.9 * jitter(seed + 1, i));
        const rot = (jitter(seed, i + 7) - 0.5) * 140;
        anims.push(s.animate([
          { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(0)}deg) scale(.6)`, opacity: 0 },
        ], { duration: 520, easing: ease }));
      }
      this._sparks(x0, y0, xEnd - x0, h, Math.min(4, 2 + Math.ceil(n / 3)), seed, "out", wrong, effect);
    }
    const last_ = anims[0];
    if (last_) last_.onfinish = done;
    else done();
  }

  _sparks(x, y, w, h, count, seed, how, wrong, effect) {
    for (let i = 0; i < count; i++) {
      const s = this._spark();
      s.className = "tt-fx__spark tt-fx__spark--" + effect + (wrong ? " tt-fx__spark--wrong" : "");
      const sx = x + w * jitter(seed, i + 3);
      const sy = y + h * (0.35 + 0.3 * jitter(seed + 2, i));
      s.style.left = sx.toFixed(1) + "px";
      s.style.top = sy.toFixed(1) + "px";
      const dx = how === "up" ? (jitter(seed, i + 9) - 0.5) * h * 0.5 : (jitter(seed, i + 9) - 0.5) * h * 2.2;
      const dy = how === "up" ? -h * (0.6 + 0.6 * jitter(seed + 3, i)) : -h * (0.2 + 1.1 * jitter(seed + 3, i));
      s._anim = s.animate([
        { transform: "translate(0,0) scale(1)", opacity: 0.95 },
        { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(.3)`, opacity: 0 },
      ], { duration: how === "up" ? 760 : 520, delay: how === "up" ? 80 * (i % 3) : 0, easing: "ease-out", fill: "backwards" });
    }
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.queue = [];
    for (const c of this.live.slice()) this._stop(c);
    if (this.layer && this.layer.parentNode) this.layer.parentNode.removeChild(this.layer);
    this.layer = null;
    this.copies = [];
    this.sparks = [];
    this.r = null;
  }
}
