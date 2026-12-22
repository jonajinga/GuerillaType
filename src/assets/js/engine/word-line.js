/* Lining up at each space (plans/slips.md; the owner, December 22, 2026:
   a slip spoils "only its own word").

   Until now each key was compared with the text one place at a time, so
   one letter too many or too few put every later key a place off. Here a
   word is what stands between two spaces of the text. Inside it a key is
   still compared with its place; at a space, typing lines up again:

     - a letter typed where a space belongs is an EXTRA: held after the
       word, and the cursor waits at the space;
     - a space pressed inside a word goes on to the next word, and the
       letters left are missed;
     - at a space, what was typed since the last one is read back. Extras
       that spell the next word mean the space between them was missed
       (or another key struck for it): both words stand. Letters that
       spell the rest of a word left early mean the space before them was
       a stray one: they go back to that word;
     - a second space before a word is held there, and spoils no word.

   One state, no page in it. The engine (typing-engine.js), the walk that
   reads a run back (metrics.js), the judge (verify.js) and the boards'
   links all drive this one class, so there is one opinion of a run.

   A run typed by this rule carries a mark in its log (share/codec.js,
   MARK_RULE). A log without the mark is read by the rule it was typed
   under, one place at a time, for good. */

/* Do new runs line up? The one switch, and the way back: false, every
   new run is typed one place at a time and carries no mark, and runs
   typed meanwhile still read by their own mark. */
export const LINES_UP = true;

/* Does a run line up? `strict` is the person's Strict matching (Settings,
   Typing test, Mistakes, Advanced); `kind` a mode of /modes/ (puzzles/
   kinds.js) or nothing. Where the text is hidden and typed from a prompt,
   or is figures ended with Enter, the place is the answer. The pages ask
   this for every run but a ranked one, a race and a duel, whose rule is
   the board's (lb/boards.js). */
export const runLinesUp = ({ strict = false, kind = null } = {}) => LINES_UP && !strict && !(kind && (kind.hides || kind.enter));

/* A word holds this many extras, or as many as the look-back may need. */
export const MIN_HELD = 8;
/* The look-back allows one slip in a stretch of at least this many. */
export const NEAR_MIN = 3;

const wordEnd = (arr, i) => { let e = i; while (e < arr.length && arr[e] !== " ") e++; return e; };

export class WordLine {
  /* arr    the text's characters
     same   (typed, expected) -> is this the key for it?
     opts   forgive, strictSpace: the two settings that change what a key
            means here (Forgive errors; Space inside a word is a mistake);
            free(ch): is this a character Skip punctuation clears?
     on     set(i, rec): what stands at place i now, or null for nothing.
              rec: { ch, ok, credit, hole, auto, skipped }
            extra(i, list): the extras held at place i
            spoil(i): place i's word is spoiled, or no longer is */
  constructor(arr, same, opts = {}, on = {}) {
    this.arr = arr;
    this.same = same;
    this.forgive = !!opts.forgive;
    this.strictSpace = !!opts.strictSpace;
    this.free = typeof opts.free === "function" ? opts.free : null;
    this.on = on;
    this.cursor = 0;
    this.typed = [];
    this.extras = new Map();
    /* Words with an extra in them: the place of the word's last letter,
       which then earns nothing, and the whole word with it. */
    this.spoiled = new Set();
    /* What moved the cursor by more than a place, newest last, so that
       one Backspace undoes one key. */
    this.turns = [];
    /* Right and wrong keys, and places cleared with no key pressed. As
       everywhere, a key taken back still counts (`right` holds the free
       places too, as the engine's correctKeys does). */
    this.right = 0;
    this.wrong = 0;
    this.auto = 0;
  }

  /* The first place of the word that `i` is in or just after. */
  start(i = this.cursor) {
    while (i > 0 && this.arr[i - 1] !== " ") i--;
    return i;
  }
  held(i = this.cursor) { return this.extras.get(i) || []; }
  /* The character the next key is compared with. */
  expects(ch) {
    let i = this.cursor;
    if (this.free && this.arr[i] !== undefined && ch !== this.arr[i]) {
      let j = i;
      while (j < this.arr.length && this.free(this.arr[j])) j++;
      if (this.arr[j] !== undefined) i = j;
    }
    return this.arr[i];
  }
  /* Keys typed that belong to no place: extras still held, stray spaces,
     and a letter too many inside a word the look-back put in place. */
  extraCount() {
    let n = 0;
    for (const l of this.extras.values()) n += l.length;
    for (const t of this.turns) n += t.over || 0;
    return n;
  }

  _set(i, rec) {
    this.typed[i] = rec || undefined;
    if (this.on.set) this.on.set(i, rec);
  }
  _spoil(i, on) {
    if (i < 0 || this.spoiled.has(i) === on) return;
    if (on) this.spoiled.add(i); else this.spoiled.delete(i);
    if (this.on.spoil) this.on.spoil(i);
  }
  _hold(i, list) {
    if (list.length) this.extras.set(i, list); else this.extras.delete(i);
    if (this.arr[i] === " ") this._spoil(i - 1, list.length > 0);
    if (this.on.extra) this.on.extra(i, list);
  }
  _clear(from, to) {
    for (let i = to - 1; i >= from; i--) if (this.typed[i]) this._set(i, null);
    this.typed.length = Math.min(this.typed.length, from);
  }
  _free(i) {
    this._set(i, { ch: this.arr[i], ok: true, credit: true, auto: true });
    this.right++;
    this.auto++;
  }
  /* The places from a to b that take a key. */
  _places(a, b) {
    const out = [];
    for (let i = a; i < b; i++) if (!(this.free && this.free(this.arr[i]))) out.push(i);
    return out;
  }
  /* Has a key been typed in the word that starts at `s`? */
  _begun(s) {
    for (let i = s; i < this.cursor; i++) if (this.typed[i] && !this.typed[i].auto) return true;
    return false;
  }

  /* `chars` as the letters at `places`: a record for each place and how
     many of the keys were wrong; or null when they do not spell them.
     One slip is allowed in a stretch of NEAR_MIN or more, unless `exact`. */
  _fit(chars, places, exact) {
    const m = chars.length, n = places.length;
    const ok = (c, k) => this.same(c, this.arr[places[k]]);
    const good = (c) => ({ ch: c, ok: true, credit: true });
    if (!m || !n) return null;
    if (m === n && chars.every(ok)) return { recs: chars.map(good), wrong: 0, over: 0 };
    if (exact || m < NEAR_MIN || n < NEAR_MIN || Math.abs(m - n) > 1) return null;
    let a = 0;
    while (a < m && a < n && ok(chars[a], a)) a++;
    if (m === n) {
      if (!chars.slice(a + 1).every((c, k) => ok(c, a + 1 + k))) return null;
      return { recs: chars.map((c, k) => (k === a ? { ch: c, ok: false } : good(c))), wrong: 1, over: 0 };
    }
    if (m > n) {
      if (!chars.slice(a + 1).every((c, k) => ok(c, a + k))) return null;
      return { recs: chars.filter((_, k) => k !== a).map(good), wrong: 1, over: 1 };
    }
    if (!chars.slice(a).every((c, k) => ok(c, a + 1 + k))) return null;
    return { recs: places.map((_, k) => (k < a ? good(chars[k]) : k === a ? { ch: "", ok: false, hole: true } : good(chars[k - 1]))), wrong: 0, over: 0 };
  }
  /* Do `chars` spell `places` with exactly one letter too many or too few?
     { at }: which one; or null. */
  fits(chars, places) {
    if (Math.abs(chars.length - places.length) !== 1 || Math.min(chars.length, places.length) < 2) return null;
    const ok = (c, k) => this.same(c, this.arr[places[k]]);
    let a = 0;
    while (a < chars.length && a < places.length && ok(chars[a], a)) a++;
    const rest = chars.length > places.length ? chars.slice(a + 1).every((c, k) => ok(c, a + k)) : chars.slice(a).every((c, k) => ok(c, a + 1 + k));
    return rest ? { at: a } : null;
  }
  /* The same, when the first of `list` may be a key struck in place of
     the space (or, `flip`, the space a key struck in place of the first
     of `places`). The closest reading first. */
  _read(list, places, flip) {
    const cut = () => (flip ? this._fit(list, places.slice(1), true) : this._fit(list.slice(1), places, true));
    const near = () => (flip ? this._fit(list, places.slice(1), false) : this._fit(list.slice(1), places, false));
    let fit = this._fit(list, places, true);
    if (fit) return { fit, sub: false };
    if ((fit = cut())) return { fit, sub: true };
    if ((fit = this._fit(list, places, false))) return { fit, sub: false };
    if ((fit = near())) return { fit, sub: true };
    return null;
  }

  /* The extras held here spell the next word: put them there. Returns
     the turn, or null. The caller ends the second word. */
  _join() {
    const at = this.cursor, ex = this.held();
    if (!ex.length || this.arr[at] !== " ") return null;
    const a = at + 1, b = wordEnd(this.arr, a);
    const places = this._places(a, b);
    const r = this._read(ex, places, false);
    if (!r) return null;
    /* One of the keys was the slip: the first, which came where the
       space belonged. The rest were right keys after all, but for a slip
       the fit allowed. */
    const judged = Math.max(0, ex.length - 1 - r.fit.wrong);
    const t = { kind: "joined", at, end: at, sub: r.sub, ex, judged, over: r.fit.over, free: 0, after: b };
    this._hold(at, []);
    this._set(at, r.sub ? { ch: ex[0], ok: false } : { ch: "", ok: false, hole: true });
    this.right += judged;
    this.wrong -= judged;
    let k = 0;
    for (let i = a; i < b; i++) {
      if (places[k] === i) this._set(i, r.fit.recs[k++]);
      else { this._free(i); t.free++; }
    }
    if (r.fit.over) { t.spoils = b - 1; this._spoil(b - 1, true); }
    this.cursor = b;
    this.turns.push(t);
    return t;
  }

  /* What was typed in this word is the rest of the word before it, which
     a stray space left early: put it back there. This space then ends
     that word, and the cursor stands where this word begins. */
  _part() {
    const t0 = this.turns[this.turns.length - 1];
    if (!t0 || t0.kind !== "early") return null;
    const s = t0.after, at = this.cursor;
    if (this.start(at) !== s) return null;
    const ex = this.arr[at] === " " ? this.held() : [];
    /* A space held before the word: two spaces and a rest are no stray one. */
    if (at === s || (this.extras.get(s) || []).length) return null;
    const own = [];
    let right = this.arr[at] === " " && !ex.length;
    for (let i = s; i < at; i++) {
      const x = this.typed[i];
      if (!x || x.skipped) return null;
      if (!x.auto) own.push(x);
      if (!x.ok) right = false;
    }
    /* The word is typed right as it stands: it is itself. */
    if (right || !own.length) return null;
    const list = own.map((x) => x.ch).concat(ex);
    const places = this._places(t0.at, s - 1);
    const r = this._read(list, places, true);
    if (!r) return null;
    const judged = Math.max(0, own.filter((x) => !x.ok).length + ex.length - r.fit.wrong);
    const was = this.typed.slice(s, at);
    const t = { kind: "parted", sub: r.sub, after: s, at, end: s - 1, was, ex, judged, places: [t0.at, s - 1], over: (r.sub ? 0 : 1) + r.fit.over, free: 0 };
    if (ex.length) this._hold(at, []);
    this._clear(s, at);
    /* The letters were right keys after all, and so is this space. */
    this.right += judged + 1;
    this.wrong -= judged;
    let k = 0;
    const recs = r.sub ? [{ ch: " ", ok: false }, ...r.fit.recs] : r.fit.recs;
    for (let i = t0.at; i < s - 1; i++) {
      if (places[k] === i) this._set(i, recs[k++]);
      else { this._free(i); t.free++; }
    }
    t.spoils = s - 2;
    this._spoil(s - 2, true);
    this.cursor = s;
    this.turns.push(t);
    return t;
  }

  /* One key. -> { kind, ok, missed, end, turn }
       kind    "key"     a letter against its place
               "space"   a right space: the word that ends at `end` is done
               "extra"   held after the word
               "lead"    a space held before the word
               "early"   a space inside a word; `end` is the word's end
               "joined"  the space before this word was missed
               "parted"  the space inside the word before was a stray one
               "past"    after the end of the text
       ok      was it a right key?
       missed  Forgive errors passed a letter over: right key, one mistake
       at      the place it was compared with */
  key(ch) {
    const arr = this.arr, n = arr.length;
    if (this.cursor >= n) return { kind: "past", ok: false, at: n };
    if (this.free && ch !== arr[this.cursor] && this.free(arr[this.cursor])) {
      while (this.cursor < n && this.free(arr[this.cursor])) this._free(this.cursor++);
      /* The text ended on marks: the key that passed them is a wrong one,
         as it always was. */
      if (this.cursor >= n) { this.wrong++; return { kind: "key", ok: false, at: n - 1 }; }
    }
    let at = this.cursor, missed = false;
    let ok = this.same(ch, arr[at]);
    if (!ok && this.forgive && !(this.strictSpace && ch === " ") && arr[at + 1] !== undefined && this.same(ch, arr[at + 1])) {
      this._set(at, { ch: "", ok: false, hole: true });
      this.wrong++;
      missed = true;
      const gap = arr[at] === " ";
      this.cursor = ++at;
      ok = true;
      if (gap) {
        this.right++;
        this._set(at, { ch, ok: true, credit: true });
        this.cursor++;
        return { kind: "space", ok, missed, end: at - 1, at };
      }
    }
    if (arr[at] === " ") {
      if (!ok) return this._extra(ch, at);
      const p = this._part();
      if (p) return { kind: "parted", ok: true, end: p.end, at, turn: p };
      const j = this._join();
      if (j) {
        this.right++;
        this._set(this.cursor, { ch, ok: true, credit: true });
        j.end = this.cursor;
        j.after = ++this.cursor;
        return { kind: "joined", ok: true, end: j.end, at, turn: j };
      }
      this.right++;
      this._set(at, { ch, ok: true, credit: true });
      this.cursor++;
      return { kind: "space", ok: true, missed, end: at, at };
    }
    if (ch === " " && !ok && !this.strictSpace) {
      const s = this.start(at);
      if (!this._begun(s)) {
        this.wrong++;
        const list = this.held(at);
        if (list.length < MIN_HELD) this._hold(at, [...list, " "]);
        return { kind: "lead", ok: false, at };
      }
      const p = this._part();
      if (p) return { kind: "parted", ok: true, end: p.end, at, turn: p };
      return this._early(at);
    }
    if (ok) this.right++; else this.wrong++;
    this._set(at, ok ? { ch, ok: true, credit: true } : { ch, ok: false });
    this.cursor++;
    return { kind: "key", ok, missed, at };
  }

  _extra(ch, at) {
    this.wrong++;
    const t = this.turns[this.turns.length - 1];
    const left = t && t.kind === "early" ? t.after - t.at : 0;
    const cap = Math.max(MIN_HELD, wordEnd(this.arr, at + 1) - at, left);
    const list = this.held(at);
    if (list.length < cap) this._hold(at, [...list, ch]);
    /* The last word has no space after it to read back at, so it lines
       up as its last letter falls. */
    if (wordEnd(this.arr, at + 1) >= this.arr.length) {
      const ex = this.held(at);
      const j = this._join();
      if (j) {
        /* One Backspace takes back the letter that did it. */
        j.ex = ex.slice(0, -1);
        return { kind: "joined", ok: j.judged > 0, end: this.arr.length, at, turn: j };
      }
    }
    return { kind: "extra", ok: false, at };
  }

  _early(at) {
    this.wrong++;
    const n = this.arr.length, end = wordEnd(this.arr, at);
    const after = Math.min(n, end + 1);
    const t = { kind: "early", at, end, after };
    this.turns.push(t);
    for (let i = at; i < end; i++) this._set(i, { ch: "", ok: false, hole: true });
    if (end < n) this._set(end, { ch: " ", ok: true, credit: true });
    this.cursor = after;
    return { kind: "early", ok: false, at, end, turn: t };
  }

  /* Backspace: one key taken back; `whole`, the word the cursor is in,
     or the one before when it stands at a word's start. */
  back(whole = false) {
    if (!whole) { this._one(); return; }
    const inWord = () => this.cursor > this.start() || this.held().length > 0;
    while (!inWord() && this.cursor > 0) this._one();
    let guard = this.arr.length * 2 + 64;
    while (inWord() && guard-- > 0) this._one();
  }
  _one() {
    const list = this.held();
    if (list.length) { this._hold(this.cursor, list.slice(0, -1)); return; }
    if (this.cursor === 0) return;
    const t = this.turns[this.turns.length - 1];
    if (t && t.after === this.cursor) { this._undo(t); return; }
    this.cursor--;
    this._clear(this.cursor, this.cursor + 1);
  }
  _undo(t) {
    this.turns.pop();
    if (t.kind === "early") {
      this._clear(t.at, this.cursor);
      this.cursor = t.at;
      return;
    }
    this.right -= t.judged + t.free;
    this.wrong += t.judged;
    this.auto -= t.free;
    if (t.spoils !== undefined) this._spoil(t.spoils, false);
    if (t.kind === "joined") {
      this._clear(t.at, this.cursor);
      this.cursor = t.at;
      this._hold(t.at, t.ex);
      return;
    }
    for (let i = t.places[0]; i < t.places[1]; i++) this._set(i, { ch: "", ok: false, hole: true });
    t.was.forEach((rec, k) => { if (rec) this._set(t.after + k, rec); });
    this.cursor = t.at;
    if (t.ex.length) this._hold(t.at, t.ex);
  }

  /* Places passed without typing (Skip sentence, Skip paragraph). */
  skip(n) {
    for (let k = 0; k < n && this.cursor < this.arr.length; k++) {
      this._set(this.cursor, { ch: "", ok: true, skipped: true });
      this.cursor++;
    }
  }

  /* Is the word that ends just before place `i` typed right? */
  clean(i = this.cursor) {
    if (this.held(i).length || this.spoiled.has(i - 1)) return false;
    for (let k = i - 1; k >= 0 && this.arr[k] !== " "; k--) {
      const x = this.typed[k];
      if (!x || !x.ok) return false;
    }
    return true;
  }
}

export default { LINES_UP, runLinesUp, WordLine };
