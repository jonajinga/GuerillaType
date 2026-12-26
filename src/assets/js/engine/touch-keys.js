/* What fingers on the site's keyboard mean (engine/virtual-keyboard.js draws
   it and tells this where each finger is). No page here, so the gate can play
   any order of fingers at it.

   A KEY TYPES AS THE FINGER LANDS. A key let go says nothing, so two thumbs
   may overlap as they like: the letters come in the order the fingers came
   down, and none waits for another. A finger that slides after it has landed
   neither takes its letter back nor adds one, as on a real keyboard.

   THE ACCENTS ARE UNDER A LONG PRESS, and a long press must not make every
   plain letter wait to see whether it is one. So a key waits only when the
   text's next letter is one of its accents. Where there is no text (Zen), it
   types at once, and an accent chosen afterwards takes the letter's place.
   The next letter is read for nothing else: which key a finger meant is told
   by where it landed, never by what the text wants.

   SHIFT AND THE PAGE KEYS work three ways each. Tapped, Shift holds for one
   letter, and twice quickly, until it is tapped again. Held, it lasts as long
   as the finger. And a finger may land on it, slide to a letter, and lift.

   THE LETTERS COME BACK by themselves after an apostrophe or a space typed on
   another page, as on a phone's own keys, whatever the text says next. A text of
   figures alone is at home on the figures, and stays there (reset, below).

   hooks: at(x, y)       the key nearest to a place, or null
          altAt(x, y)    the letter there in the open row of accents, or null
          press(key), release(key)   a key goes down and up in the text
          changed()      Shift or the page is another (state below)
          lit(k, on, id)  a key is under a finger, or no longer
          peek(k, id)    show its letter over the finger; null takes it away
          open(k, list), close()    the row of accents
          next()         the text's next letter, or null
          turn()         the other alphabet, where the text has two
          free()         true where there is no text to keep to
   A key is { action, base, shift, alts, to }: action "" types. */

export const HOLD_MS = 340, DOUBLE_MS = 340, REPEAT_DELAY = 400, REPEAT_EVERY = 70, SLIDE_PX = 12;
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
export const charOf = (k, shift) => (shift !== "off" && k.shift != null ? k.shift : k.base);
export const altsOf = (k, shift) => (k.alts || []).map((c) => (shift === "off" ? c : c.toUpperCase()));

export function createTouchKeys(h, { after = (ms, f) => setTimeout(f, ms), stop = clearTimeout } = {}) {
  const fingers = new Map(), s = { shift: "off", layer: "letters", row: null };
  let shiftTapped = -1e9, home = "letters";
  const set = (patch) => { Object.assign(s, patch); h.changed(s); };
  const shiftHeld = () => [...fingers.values()].some((f) => f.k.action === "shift");
  const pageHeld = () => [...fingers.values()].some((f) => f.k.action === "layer");
  const others = (me) => { for (const f of fingers.values()) if (f !== me && (f.k.action === "shift" || f.k.action === "layer")) f.used = true; };

  function type(f, ch) {
    h.press(ch); f.down = ch; others(f);
    if (s.shift === "once" && isLetter(ch) && !shiftHeld()) set({ shift: "off" });
    if (home === "letters" && s.layer !== home && /^['\u2019 ]$/.test(ch) && !pageHeld()) set({ layer: home });
  }
  const lift = (f) => { if (f.down != null) { h.release(f.down); f.down = null; } };
  /* A key that waited to see whether it was held, and was not. */
  function settle(f) { if (!f.wait) return; f.wait = false; stop(f.timer); type(f, charOf(f.k, s.shift)); }
  function openRow(f) {
    f.timer = 0;
    s.row = { k: f.k, undo: !f.wait, list: [charOf(f.k, s.shift), ...altsOf(f.k, s.shift)], by: f };
    f.wait = false; f.held = true;
    h.peek(null, f.id); h.open(f.k, s.row.list);
  }
  function shut() { if (!s.row) return; const by = s.row.by; s.row = null; if (by) by.held = false; h.close(); }
  function choose(ch, f) {
    const { undo, list } = s.row;
    if (undo && ch !== list[0]) { h.press("Backspace"); h.release("Backspace"); }
    if (!undo || ch !== list[0]) { type(f, ch); lift(f); }
    shut();
  }
  function again(f, n = 0) { f.timer = after(n ? (n > 12 ? REPEAT_EVERY / 2 : REPEAT_EVERY) : REPEAT_DELAY, () => { h.press("Backspace"); again(f, n + 1); }); }

  function down(id, x, y, now) {
    if (fingers.has(id)) cancel(id);
    if (s.row) { const alt = h.altAt(x, y); if (alt) { choose(alt, { k: s.row.k, id }); return true; } shut(); }
    const k = h.at(x, y);
    if (!k) return false;
    /* Letters come in the order the fingers came. */
    for (const f of fingers.values()) settle(f);
    const f = { id, k, x, y, down: null, timer: 0, wait: false, used: false, held: false, slid: null };
    fingers.set(id, f);
    h.lit(k, true, id);
    if (k.action === "shift") {
      f.was = s.shift;
      const twice = s.shift === "once" && now - shiftTapped < DOUBLE_MS;
      set({ shift: twice ? "caps" : s.shift === "off" ? "once" : "off" });
      shiftTapped = now;
    } else if (k.action === "layer") {
      f.was = s.layer;
      set({ layer: k.to, shift: s.shift === "once" ? "off" : s.shift });
    } else if (k.action === "alphabet") {
      h.turn();
    } else if (k.action) {
      h.press(k.action); f.down = k.action; others(f);
      if (k.action === "Backspace") again(f);
    } else {
      const ch = charOf(k, s.shift), alts = altsOf(k, s.shift), next = h.next();
      h.peek(k, id);
      f.wait = alts.length > 0 && alts.includes(next);
      if (!f.wait) type(f, ch);
      if (f.wait || (alts.length && next == null && h.free())) f.timer = after(HOLD_MS, () => openRow(f));
    }
    return true;
  }
  function move(id, x, y) {
    const f = fingers.get(id);
    if (!f) return;
    if (f.held) { h.over(x, y); return; }
    if (f.k.action === "Backspace") { if (f.timer && h.at(x, y) !== f.k) { stop(f.timer); f.timer = 0; } return; }
    if (f.k.action !== "shift" && f.k.action !== "layer") return;
    if (f.used || Math.hypot(x - f.x, y - f.y) < SLIDE_PX) return;
    const k = h.at(x, y), to = k && !k.action ? k : null;
    if (to === f.slid) return;
    if (f.slid) h.lit(f.slid, false, id);
    if (to && f.k.action === "shift" && s.shift === "off") set({ shift: "once" });
    f.slid = to;
    if (to) h.lit(to, true, id);
    h.peek(to, id);
  }
  function end(id, x, y, lost) {
    const f = fingers.get(id);
    if (!f) return;
    stop(f.timer);
    if (f.held) { const alt = lost ? null : h.altAt(x, y); if (alt) choose(alt, f); else if (s.row) s.row.by = null; }
    settle(f);
    fingers.delete(id);
    if (f.slid && !lost) type(f, charOf(f.slid, s.shift));
    lift(f);
    if (f.slid || f.used) {
      if (f.k.action === "shift" && s.shift !== "off") set({ shift: "off" });
      if (f.k.action === "layer" && s.layer !== f.was) set({ layer: f.was });
    }
    if (f.slid) h.lit(f.slid, false, id);
    h.lit(f.k, false, id); h.peek(null, id);
  }
  const cancel = (id) => end(id, 0, 0, true);
  return {
    state: s, down, move, up: (id, x, y) => end(id, x, y, false), cancel,
    /* Every finger is gone: another keyboard, or the page is left. */
    clear() { shut(); for (const id of [...fingers.keys()]) { const f = fingers.get(id); f.wait = false; cancel(id); } },
    reset(to = "letters") { this.clear(); home = to; s.shift = s.shift === "caps" ? "caps" : "off"; s.layer = home; },
    get touching() { return fingers.size; },
    /* A press with no finger: a switch, a screen reader, or a key of the real
       keyboard on a drawn one. A key with accents opens its row. */
    tap(k, now) {
      if (k.alt) { if (s.row) choose(k.alt, { k: s.row.k, id: -1 }); return; }
      if (!k.action && altsOf(k, s.shift).length) { shut(); const f = { id: -1, k, wait: true }; openRow(f); s.row.by = null; return; }
      const at = h.at; h.at = () => k;
      try { down(-1, 0, 0, now); } finally { h.at = at; }
      end(-1, 0, 0, false);
    },
    shut,
  };
}

/* The key nearest to a place. No finger falls between two keys: the gaps, the
   ends of a short row, and the strip under the space bar are all somebody's. */
export function nearestKey(boxes, x, y) {
  let best = null, far = Infinity;
  for (const b of boxes) {
    const dx = x < b.l ? b.l - x : x > b.r ? x - b.r : 0, dy = y < b.t ? b.t - y : y > b.b ? y - b.b : 0, d = dx * dx + dy * dy;
    if (d < far) { far = d; best = b; if (!d) break; }
  }
  return best;
}
