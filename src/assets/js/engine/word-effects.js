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

   And six more, the owner's requests of 24 November 2026:

     balloon      it rises on a short thin string, swaying gently, and
                  drifts up out of the text as it fades
     firecracker  it pops in a brief flash and a few sparks in the
                  theme's colors, with a faint crack (below)
     gravity      its letters drop off the line one after another, each
                  with a little spin, and fall out of the text
     ice          it frosts over (a pale tint and fine lines) and
                  shatters into a few shards that fall and fade
     sand         it crumbles away from the bottom up into fine grains
                  that fall and fade
     stamp        each letter lands like a typewriter's key, pressed in
                  with a faint smudge behind it that fades, with a soft
                  thump (below). The only one that leaves the word as
                  typed.

   The crack and the thump (engine/sounds.js, playCrack and playThump)
   follow the key sounds: silent while they are off, at their volume,
   and at most one every SOUND_GAP ms, so a fast typist hears a patter
   rather than a roar.

   Play on (Settings, beside Finished words; 24 November 2026): each
   word, as above (the default), or each letter, where every right
   letter plays the effect as it is typed. A wrong letter stays as
   typed, so a slip can still be found. A letter costs its key no more
   than a word does: the key only notes it, and its copy starts in the
   next frame. Letters have their own pool and cap, MAX_LIVE_LETTERS.

   Nothing here may cost a keystroke anything, or move the text:

   - Where a word ends up is a class on the word (.tt-word--done), or on
     the letter (.tt-char--done), and the effect's name on the text
     (data-word-fx), which CSS reads: opacity for fade and hide, a dot
     drawn behind a see-through letter for dots. Opacity and color never
     change a size, so no line moves and the renderer's position cache
     stays good.
   - The moving effects play on a copy of the word, drawn over it in a
     layer inside the text (.tt-fx), from the renderer's position cache,
     so nothing is measured. The copy's letters and a few sparks, shards
     and grains are animated with the Web Animations API, transform and
     opacity only. The key that finishes the word only notes it; the
     copy is built and started in the next animation frame, with the
     word cleared in that same frame, so the keystroke itself pays for
     nothing (starting an animation makes the browser work out styles,
     which inside a key handler cost more than the whole handler is
     allowed). Copies, sparks, flashes and bits come from small pools,
     and at most MAX_LIVE words, or MAX_LIVE_LETTERS letters, play at
     once: a fast typist's oldest effect is cut short rather than
     piling up.
   - A word with a mistake plays the same effect in its error color, and
     where the others vanish it stays faintly in view, so a slip can
     still be found.
   - A system set to reduce motion gets Fade in place of the effects
     that clear a word (the renderer asks before each one), and Stamp
     leaves the word as typed, where it ends anyway.
   - Backspace into a finished word, or over a finished letter, brings
     it back as typed.

   Display only, like the rest of How the text looks: the engine never
   reads any of it, and the replay of a shared run shows words as typed
   (share/replay.js gives its engine no effect). */
import { playCrack, playThump } from "./sounds.js";

export const WORD_EFFECTS = ["keep", "fade", "hide", "dots", "burn", "explode", "float", "shrink",
  "balloon", "firecracker", "gravity", "ice", "sand", "stamp"];
/* The effects that play on a copy. All but Stamp clear the word. */
export const MOVING_EFFECTS = ["burn", "explode", "float", "shrink", "balloon", "firecracker", "gravity", "ice", "sand", "stamp"];
export const wordEffectOf = (v) => (WORD_EFFECTS.includes(v) ? v : "keep");
/* Play on: each word, or each letter. */
export const WORD_EFFECT_ON = ["word", "letter"];
export const wordEffectOnOf = (v) => (v === "letter" ? "letter" : "word");

const MAX_LIVE = 4;          // words playing at once
const MAX_LIVE_LETTERS = 24; // letters playing at once, with Play on: Each letter
const MAX_LETTERS = 10;      // letters of one word that move on their own
const SPARKS = 16;           // sparks in the pool
const FLASHES = 8;           // a firecracker's flash, a stamp's smudge
const BITS = 32;             // ice's shards and sand's grains
const SOUND_GAP = 70;        // ms between two cracks or thumps

/* A small number from a word's position and a letter's index, the same
   every time, so a word bursts the same way twice and no Math.random
   is needed. 0 to 1. */
const jitter = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
/* Whether an animation can run on ::before (the balloon's body, the
   frost); where it cannot, those parts show without easing in. */
const pseudoOk = () => typeof KeyframeEffect !== "undefined" && "pseudoElement" in KeyframeEffect.prototype;

export class WordEffects {
  constructor(renderer, effect, on) {
    this.r = renderer;
    this.effect = wordEffectOf(effect);
    this.on = wordEffectOnOf(on);
    this.layer = null;
    this._resetPools();
    this.queue = [];       // words and letters finished since the last frame
    this.raf = 0;
    this._soundAt = 0;
  }

  _resetPools() {
    /* A pool each for words and letters: { copies, live (oldest first), max }. */
    this.pools = {
      word: { copies: [], live: [], max: MAX_LIVE },
      letter: { copies: [], live: [], max: MAX_LIVE_LETTERS },
    };
    this.sparks = []; this.sparkNext = 0;
    this.flashes = []; this.flashNext = 0;
    this.bits = []; this.bitNext = 0;
  }
  /* The words playing. */
  get live() { return this.pools.word.live; }

  setEffect(effect, on) {
    this.effect = wordEffectOf(effect);
    if (on !== undefined) this.on = wordEffectOnOf(on);
  }

  _layerEl() {
    if (this.layer && this.layer.isConnected) return this.layer;
    const el = document.createElement("div");
    el.className = "tt-fx";
    el.setAttribute("aria-hidden", "true");
    this.r.inner.appendChild(el);
    this.layer = el;
    this._resetPools();
    return el;
  }

  _schedule() {
    if (!this.raf) this.raf = requestAnimationFrame(() => this._flush());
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
    this.queue.push({ el: wordEl, kind: "word", first, last, wrong, at, effect: this.effect });
    this._schedule();
  }

  /* Play on: Each letter. chars[k] has just been typed: a right letter
     plays the effect, a wrong one stays as typed. */
  finishLetter(k, reduced) {
    if (this.effect === "keep") return;
    const r = this.r;
    const c = r.chars[k];
    if (!c || c.isSpace || !c.el.classList.contains("tt-char--correct")) return;
    if (reduced || !MOVING_EFFECTS.includes(this.effect) || !r._pos || r._dirty) {
      c.el.classList.add("tt-char--done");
      return;
    }
    const pos = r._pos;
    this.queue.push({ el: c.el, kind: "letter", first: k, last: k, wrong: false, at: [pos[k * 4], pos[k * 4 + 1], pos[k * 4 + 2], pos[k * 4 + 3]], effect: this.effect });
    this._schedule();
  }

  _flush() {
    this.raf = 0;
    const q = this.queue;
    this.queue = [];
    if (!this.r) return;
    for (const job of q) {
      if (!job.el.isConnected) continue;
      if (job.kind === "letter") job.el.classList.add("tt-char--done");
      else {
        job.el.classList.add("tt-word--done");
        job.el.classList.toggle("tt-word--wrong", job.wrong);
      }
      this._play(job);
    }
  }

  /* Backspace has gone back into the word: as typed again. */
  undo(wordEl) {
    if (!wordEl) return;
    this.queue = this.queue.filter((j) => j.el !== wordEl);
    if (!wordEl.classList.contains("tt-word--done")) return;
    wordEl.classList.remove("tt-word--done", "tt-word--wrong");
    const live = this.pools.word.live.find((c) => c.word === wordEl);
    if (live) this._stop(live);
  }
  /* And back over a finished letter. */
  undoLetter(charEl) {
    if (!charEl) return;
    this.queue = this.queue.filter((j) => j.el !== charEl);
    if (!charEl.classList.contains("tt-char--done")) return;
    charEl.classList.remove("tt-char--done");
    const live = this.pools.letter.live.find((c) => c.word === charEl);
    if (live) this._stop(live);
  }

  _stop(copy) {
    for (const a of copy.anims) { try { a.cancel(); } catch {} }
    copy.anims = [];
    copy.el.hidden = true;
    copy.word = null;
    const live = this.pools[copy.kind].live;
    const i = live.indexOf(copy);
    if (i !== -1) live.splice(i, 1);
  }

  _copy(kind) {
    const pool = this.pools[kind];
    let c = pool.copies.find((x) => !x.word);
    if (!c && pool.copies.length < pool.max + 1) {
      const el = document.createElement("span");
      el.className = "tt-fx__word";
      el.hidden = true;
      this._layerEl().appendChild(el);
      c = { el, word: null, anims: [], kind };
      pool.copies.push(c);
    }
    if (!c) { c = pool.live[0]; this._stop(c); }
    return c;
  }

  /* A ring of small elements: the next one, its last animation cut. */
  _ring(list, nextKey, max, cls) {
    if (this[list].length < max) {
      const s = document.createElement("span");
      s.className = cls;
      this._layerEl().appendChild(s);
      this[list].push(s);
      return s;
    }
    const s = this[list][this[nextKey]];
    this[nextKey] = (this[nextKey] + 1) % this[list].length;
    if (s._anim) s._anim.cancel();
    return s;
  }
  _spark() { return this._ring("sparks", "sparkNext", SPARKS, "tt-fx__spark"); }
  _flashEl() { return this._ring("flashes", "flashNext", FLASHES, "tt-fx__flash"); }
  _bit() { return this._ring("bits", "bitNext", BITS, "tt-fx__bit"); }

  _sound(play, soft, delay) {
    const now = performance.now();
    if (now - this._soundAt < SOUND_GAP) return;
    this._soundAt = now;
    try { play(soft, delay); } catch {}
  }

  _play(job) {
    const { el: wordEl, first, last, wrong, at } = job;
    const r = this.r;
    const effect = job.effect;
    const letter = job.kind === "letter";
    this._layerEl();
    const pool = this.pools[job.kind];
    while (pool.live.length >= pool.max) this._stop(pool.live[0]);
    const copy = this._copy(job.kind);
    const el = copy.el;
    const n = last - first + 1;
    const x0 = at[0], y0 = at[1], h = at[3];
    const xEnd = at[(n - 1) * 4] + at[(n - 1) * 4 + 2];
    const w = Math.max(1, xEnd - x0);
    el.className = "tt-fx__word tt-fx__word--" + effect + (wrong ? " tt-fx__word--wrong" : "");
    el.style.left = x0 + "px";
    el.style.top = y0 + "px";
    el.style.width = w + "px";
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
    pool.live.push(copy);
    const anims = copy.anims = [];
    const seed = first;
    const ease = "cubic-bezier(.2,.7,.3,1)";
    const soft = letter ? 0.5 : 1;
    const f = (v) => v.toFixed(1);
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
      this._sparks(x0, y0, w, h, Math.min(4, 1 + Math.ceil(n / 3)), seed, "up", wrong, effect);
    } else if (effect === "explode") {
      const mid = w / 2;
      for (let i = 0; i < n; i++) {
        const s = kids[i];
        if (s.hidden) continue;
        if (i >= MAX_LETTERS) { anims.push(s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" })); continue; }
        const lx = parseFloat(s.style.left) || 0;
        const dir = lx + h * 0.3 - mid;
        const dx = dir * (0.6 + 0.8 * jitter(seed, i)) + (jitter(i, seed) - 0.5) * h * 0.6;
        const dy = -h * (0.4 + 0.9 * jitter(seed + 1, i));
        const rot = (jitter(seed, i + 7) - 0.5) * 140;
        anims.push(s.animate([
          { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${f(dx)}px,${f(dy)}px) rotate(${rot.toFixed(0)}deg) scale(.6)`, opacity: 0 },
        ], { duration: 520, easing: ease }));
      }
      this._sparks(x0, y0, w, h, Math.min(4, 2 + Math.ceil(n / 3)), seed, "out", wrong, effect);
    } else if (effect === "balloon") {
      /* The copy is the balloon: a soft round body behind it and a thin
         string under it (CSS, ::before and ::after). It sways on the
         string's end as it rises out of the text, and fades. */
      const lift = -h * 2.8;
      const sway = h * 0.16;
      const d = jitter(seed, 5) < 0.5 ? -1 : 1;
      anims.push(el.animate([
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${f(d * sway)}px,${f(lift * 0.2)}px) rotate(${d * 5}deg)`, opacity: 1, offset: 0.22 },
        { transform: `translate(${f(-d * sway)}px,${f(lift * 0.48)}px) rotate(${-d * 5}deg)`, opacity: 0.9, offset: 0.5 },
        { transform: `translate(${f(d * sway * 0.8)}px,${f(lift * 0.76)}px) rotate(${d * 4}deg)`, opacity: 0.55, offset: 0.76 },
        { transform: `translate(0,${f(lift)}px) rotate(0deg)`, opacity: 0 },
      ], { duration: 1300, easing: "cubic-bezier(.4,0,.6,1)" }));
      if (pseudoOk()) anims.push(el.animate([{ transform: "scale(.55)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 180, easing: "ease-out", pseudoElement: "::before" }));
    } else if (effect === "firecracker") {
      /* The letters swell and are gone in a flash; sparks in three of
         the theme's colors fly out and fall a little. */
      anims.push(el.animate([
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.12)", opacity: 1, offset: 0.35 },
        { transform: "scale(1.3)", opacity: 0 },
      ], { duration: 260, easing: "ease-out" }));
      const fl = this._flashEl();
      const fw = w + h * 1.2, fh = h * 2.2;
      fl.className = "tt-fx__flash tt-fx__flash--firecracker" + (wrong ? " tt-fx__flash--wrong" : "");
      fl.style.left = f(x0 + w / 2 - fw / 2) + "px";
      fl.style.top = f(y0 + h / 2 - fh / 2) + "px";
      fl.style.width = f(fw) + "px";
      fl.style.height = f(fh) + "px";
      fl._anim = fl.animate([{ transform: "scale(.2)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }], { duration: 260, easing: "ease-out" });
      this._sparks(x0, y0, w, h, letter ? 4 : Math.min(8, 4 + Math.ceil(n / 2)), seed, "burst", wrong, effect);
      this._sound(playCrack, soft, 0);
    } else if (effect === "gravity") {
      /* Each letter drops off the line in turn, spinning a little, and
         falls out of the text. */
      for (let i = 0; i < n; i++) {
        const s = kids[i];
        if (s.hidden) continue;
        if (i >= MAX_LETTERS) { anims.push(s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 360, fill: "forwards" })); continue; }
        const rot = (jitter(seed, i + 3) - 0.5) * 70;
        const dx = (jitter(i, seed + 4) - 0.5) * h * 0.4;
        anims.push(s.animate([
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${f(dx * 0.2)}px,${f(h * 0.12)}px) rotate(${(rot * 0.15).toFixed(0)}deg)`, opacity: 1, offset: 0.2 },
          { transform: `translate(${f(dx)}px,${f(h * 3.2)}px) rotate(${rot.toFixed(0)}deg)`, opacity: 0 },
        ], { duration: 820, delay: i * 45, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" }));
      }
    } else if (effect === "ice") {
      /* It frosts over (a pale tint and fine lines, ::before, in CSS),
         then breaks: the letters are gone and a few shards fall. */
      anims.push(el.animate([
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.02)", opacity: 1, offset: 0.42 },
        { transform: "scale(1.02)", opacity: 0, offset: 0.48 },
        { transform: "scale(1.02)", opacity: 0 },
      ], { duration: 720, easing: "linear" }));
      if (pseudoOk()) anims.push(el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.45 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { duration: 720, pseudoElement: "::before" }));
      const count = letter ? 2 : Math.min(6, 2 + Math.ceil(n / 2));
      const bw = w / count;
      for (let i = 0; i < count; i++) {
        const b = this._bit();
        b.className = "tt-fx__bit tt-fx__bit--ice tt-fx__bit--s" + (((seed + i) % 3) + 1) + (wrong ? " tt-fx__bit--wrong" : "");
        b.style.left = f(x0 + bw * i) + "px";
        b.style.top = f(y0) + "px";
        b.style.width = f(bw + 1) + "px";
        b.style.height = f(h) + "px";
        const rot = (jitter(seed, i + 11) - 0.5) * 60;
        const dx = (i + 0.5 - count / 2) * h * 0.25 + (jitter(i, seed + 6) - 0.5) * h * 0.3;
        b._anim = b.animate([
          { transform: "translate(0,0) rotate(0deg)", opacity: 0.9 },
          { transform: `translate(${f(dx * 0.3)}px,${f(h * 0.2)}px) rotate(${(rot * 0.3).toFixed(0)}deg)`, opacity: 0.85, offset: 0.25 },
          { transform: `translate(${f(dx)}px,${f(h * 1.8)}px) rotate(${rot.toFixed(0)}deg)`, opacity: 0 },
        ], { duration: 620, delay: 320 + 25 * i, easing: "cubic-bezier(.45,0,.85,.6)" });
      }
    } else if (effect === "sand") {
      /* It crumbles from the bottom up: the copy gives way upward from
         its foot while grains run out of it and fall. */
      anims.push(el.animate([
        { transform: "scaleY(1)", opacity: 1 },
        { transform: "scaleY(.55)", opacity: 0.85, offset: 0.55 },
        { transform: "scaleY(0)", opacity: 0 },
      ], { duration: 760, easing: "ease-in" }));
      const count = letter ? 5 : Math.min(16, 6 + 2 * n);
      for (let i = 0; i < count; i++) {
        const b = this._bit();
        const t = i / count;   // the first grains from the foot, the later ones higher
        b.className = "tt-fx__bit tt-fx__bit--sand" + (wrong ? " tt-fx__bit--wrong" : "");
        b.style.left = f(x0 + w * jitter(seed, i + 13)) + "px";
        b.style.top = f(y0 + h * (0.85 - 0.6 * t)) + "px";
        b.style.width = b.style.height = "";
        const dx = (jitter(i, seed + 8) - 0.5) * h * 0.3;
        b._anim = b.animate([
          { transform: "translate(0,0)", opacity: 0.9 },
          { transform: `translate(${f(dx)}px,${f(h * (0.9 + 0.6 * jitter(seed + 9, i)))}px)`, opacity: 0 },
        ], { duration: 560, delay: Math.round(560 * t), easing: "ease-in" });
      }
    } else if (effect === "stamp") {
      /* The letters come down onto their place like a key on paper,
         with a faint smudge of ink behind them that fades; the word
         itself stays as typed under the copy. */
      anims.push(el.animate([
        { transform: "scale(1.35)", opacity: 0 },
        { transform: "scale(.93)", opacity: 1, offset: 0.45 },
        { transform: "scale(1)", opacity: 1, offset: 0.7 },
        { transform: "scale(1)", opacity: 0 },
      ], { duration: 380, easing: "ease-out" }));
      const fl = this._flashEl();
      fl.className = "tt-fx__flash tt-fx__flash--stamp" + (wrong ? " tt-fx__flash--wrong" : "");
      fl.style.left = f(x0 - h * 0.2) + "px";
      fl.style.top = f(y0 + h * 0.08) + "px";
      fl.style.width = f(w + h * 0.45) + "px";
      fl.style.height = f(h * 0.9) + "px";
      fl._anim = fl.animate([{ transform: "scale(.9)", opacity: 0 }, { transform: "scale(1)", opacity: 0.7, offset: 0.2 }, { transform: "scale(1.04)", opacity: 0 }], { duration: 900, delay: 150, easing: "ease-out", fill: "backwards" });
      this._sound(playThump, soft, 0.15);
    }
    /* Put the copy away when its longest part ends. */
    let lastAnim = null, end = -1;
    for (const a of anims) {
      let e = 0;
      try { e = a.effect.getComputedTiming().endTime; } catch {}
      if (e > end) { end = e; lastAnim = a; }
    }
    const done = () => { if (copy.word === wordEl) this._stop(copy); };
    if (lastAnim) lastAnim.onfinish = done;
    else done();
  }

  _sparks(x, y, w, h, count, seed, how, wrong, effect) {
    const f = (v) => v.toFixed(1);
    for (let i = 0; i < count; i++) {
      const s = this._spark();
      /* A firecracker's sparks take turns among three of the theme's
         colors (CSS). */
      s.className = "tt-fx__spark tt-fx__spark--" + effect + (how === "burst" ? " tt-fx__spark--c" + (((seed + i) % 3) + 1) : "") + (wrong ? " tt-fx__spark--wrong" : "");
      if (how === "burst") {
        s.style.left = f(x + w * (0.5 + (jitter(seed, i + 3) - 0.5) * 0.6)) + "px";
        s.style.top = f(y + h * 0.5) + "px";
        const a = (i / count) * Math.PI * 2 + jitter(seed + 4, i) * 0.8;
        const dist = h * (0.7 + 0.7 * jitter(seed + 5, i));
        const dx = Math.cos(a) * dist, dy = Math.sin(a) * dist;
        s._anim = s.animate([
          { transform: "translate(0,0) scale(1.2)", opacity: 1 },
          { transform: `translate(${f(dx)}px,${f(dy)}px) scale(.8)`, opacity: 0.9, offset: 0.6 },
          { transform: `translate(${f(dx * 1.1)}px,${f(dy + h * 0.4)}px) scale(.3)`, opacity: 0 },
        ], { duration: 560, easing: "cubic-bezier(.15,.8,.4,1)" });
        continue;
      }
      s.style.left = f(x + w * jitter(seed, i + 3)) + "px";
      s.style.top = f(y + h * (0.35 + 0.3 * jitter(seed + 2, i))) + "px";
      const dx = how === "up" ? (jitter(seed, i + 9) - 0.5) * h * 0.5 : (jitter(seed, i + 9) - 0.5) * h * 2.2;
      const dy = how === "up" ? -h * (0.6 + 0.6 * jitter(seed + 3, i)) : -h * (0.2 + 1.1 * jitter(seed + 3, i));
      s._anim = s.animate([
        { transform: "translate(0,0) scale(1)", opacity: 0.95 },
        { transform: `translate(${f(dx)}px,${f(dy)}px) scale(.3)`, opacity: 0 },
      ], { duration: how === "up" ? 760 : 520, delay: how === "up" ? 80 * (i % 3) : 0, easing: "ease-out", fill: "backwards" });
    }
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.queue = [];
    for (const k of ["word", "letter"]) for (const c of this.pools[k].live.slice()) this._stop(c);
    for (const s of [...this.sparks, ...this.flashes, ...this.bits]) if (s._anim) s._anim.cancel();
    if (this.layer && this.layer.parentNode) this.layer.parentNode.removeChild(this.layer);
    this.layer = null;
    this._resetPools();
    this.r = null;
  }
}
