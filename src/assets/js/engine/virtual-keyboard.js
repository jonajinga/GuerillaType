/* The typing keyboard: the site's own keyboard, typed by touch, in place
   of the phone's (plans/touch-keyboard.md; Settings, Keyboard, This device).

   WHAT IT TYPES. The keys are the chosen layout's (engine/keyboard-
   layers.js, from the same table layout emulation types from), so a
   phone can practice Dvorak, Colemak or a language layout it does not
   have. Each tap is handed to the typing input as a key press, a
   KeyboardEvent dispatched on the input with the character as its key
   and no physical code, so it goes through input-capture.js exactly as
   a key of a real keyboard does: the engine, the sounds, the haptics,
   the keystroke log, the stats and the restart chord all treat it the
   same. Layout emulation leaves it alone, since there is no code to
   translate. A key let go is a key event too.

   WHAT A FINGER MEANS is engine/touch-keys.js's to say: letters on landing,
   any number of fingers at once, and the nearest key for each. This file
   draws the keys, says where they are, and shows what is pressed. The places
   are read once each time the keys are drawn or the window changes, never at
   a tap, and a tap changes a class and one letter, never the page's shape.

   THE KEYS STAY WHERE THEY ARE IN THE PAGE. Shift writes new letters on the
   keys that are there. A page of symbols is another set of keys, and the set
   it replaces stays in the page, out of sight, until no finger is down: a
   browser stops telling of a finger whose key has been taken away.

   THE PHONE'S KEYBOARD stays closed: the input gets inputmode="none"
   and readonly while this keyboard is up. inputmode="none" is the
   standard way to say "this page draws its own keyboard"; readonly is the
   belt to those braces, since no browser raises a keyboard for a field that
   cannot be edited. Close puts both back and focuses the input inside the
   tap, which is what lets a phone raise its own keyboard.

   A REAL KEYBOARD joined to a phone or a tablet types into the same input,
   and at its first key this one steps aside. A tap on the page brings it back.

   IT IS THE PERSON'S OWN KEYBOARD: it wears the build's colors, caps, legends,
   press, lights and wear (keyboards/tapped.js, asked for once the keys are up).
   Its keys keep the size a thumb needs, so its form stays its own. */

import { typingLayers, layoutFits } from "./keyboard-layers.js";
import { getLayout, layoutTitle, fingerForKey, LAYOUT_LIST, LAYOUT_FAMILIES } from "./layouts.js";
import { createTouchKeys, nearestKey, charOf } from "./touch-keys.js";
import { icon } from "../util/icons.js";
import { offerKeys } from "../keyboards/touch-choice.js";

let host = null, area = null, bar = null, mounted = false, opts = {};
let L = null;               // the layers for the layout and text
let sides = [], side = 0, byHand = false;   // a text in two alphabets: the layers of each, the one shown, and whether a finger chose it
let nextCh = null, nextNear = null, free = false;
let keys = [], boxes = null, old = [];
const marks = new Map();         // markKeys, below: a class, and the characters whose keys wear it
let lastPointerAt = -1e9, ro = null, off = null;
let dress = null;           // the build on it (keyboards/tapped.js), once loaded
let aside = false;          // a real keyboard is typing
let leaving = false;        // it is, and these keys go when the round rests
const peeks = new Map();
const JOINED = "gt:keys-joined";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* The box it types into: the practice page's, or the one a caller names
   (a game passes its own, `input` below). */
const inputEl = () => (opts.input && opts.input.isConnected ? opts.input : document.getElementById("tt-input"));
const layoutName = (id) => (getLayout(id) ? layoutTitle(id) : "QWERTY (US)");
const locked = () => (opts.locked ? !!opts.locked() : document.body.hasAttribute("data-running"));

/* Is the typing keyboard up? */
export function virtualKeyboardOn() { return mounted; }

/* ---- what the fingers do ---- */
const T = createTouchKeys({
  at(x, y) {
    const b = nearestKey(boxes || measure(), x, y);
    return b && b.k;
  },
  altAt(x, y) {
    const row = pop();
    if (!row || row.hidden) return null;
    for (const b of row.children) { const r = b.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top - 10 && y <= r.bottom + 12) return b.dataset.k; }
    return null;
  },
  over(x, y) { const at = this.altAt(x, y); for (const b of pop().children) b.classList.toggle("is-down", b.dataset.k === at); },
  press,
  release(key) { const input = inputEl(); if (input) input.dispatchEvent(new KeyboardEvent("keyup", { key: key === "Return" ? "Enter" : key, code: "", bubbles: true, cancelable: true })); },
  changed(s) { if (host.dataset.layer !== String(s.layer)) draw(); else label(); },
  lit(k, on) { if (!k.el) return; k.el.classList.toggle("is-down", on); if (on && dress) dress.press(k.el); },
  peek,
  turn() { byHand = side === 0; turnTo(1 - side); },
  open: openRow,
  close() { const p = pop(); if (p) { p.hidden = true; p.textContent = ""; } },
  next: () => nextCh,
  free: () => free,
});
const pop = () => host && host.querySelector(".vkbd__pop");

/* mountVirtualKeyboard({ layout, needed, lights, onClose, ... })
   layout    a layout id (the numpad has no letters, so QWERTY stands in);
   needed    the characters the text may ask for, so each has a key;
   second    { layout, needed } for a text in two alphabets, which no layout
             types: a key beside the space bar goes from one to the other, and
             the keys turn by themselves when the next letter is in the other;
   lights    "next" marks the next key, as the on-screen keyboard does;
   fingers   true where the next key is lit in the color of the finger for it,
             in a lesson that teaches keys;
   input     the box to type into, when it is not the practice page's;
   free      true where there is no text to keep to (Zen);
   look      { size, form }, and onLook(look) to keep a new one;
   onLayout  called with a layout chosen on the keyboard itself; with none,
             its name is a name and no more;
   locked    says when neither may change: by default, while a run goes on;
   onHeight  called when it is taller or shorter: its Size, or a real
             keyboard that it steps aside for;
   still     says when its height may not change: while a round of a game is
             played, a real keyboard's first key would have the whole stage
             drawn again, so these keys go at the next pause or round;
   onClose   called when Close is pressed, to save the choice. */
export function mountVirtualKeyboard(o = {}) {
  opts = { lights: "next", ...o };
  free = opts.free === true;
  const id = getLayout(opts.layout) ? opts.layout : "qwerty";
  L = typingLayers(id, opts.needed || "");
  sides = opts.second ? [L, typingLayers(opts.second.layout, opts.second.needed)] : [];
  side = 0; byHand = false;
  if (!mounted || !host || !document.body.contains(host)) {
    const stale = document.getElementById("tt-vkbd");
    if (stale) stale.remove();
    host = document.createElement("aside");
    host.className = "vkbd";
    host.id = "tt-vkbd";
    host.setAttribute("role", "group");
    // Key names stay as the keyboard prints them, whatever translates the page.
    host.setAttribute("translate", "no");
    host.innerHTML = '<div class="vkbd__bar"></div><div class="vkbd__look" hidden></div><div class="vkbd__keys"></div><div class="vkbd__pop" role="group" aria-label="Accented letters" hidden></div>';
    bar = host.firstChild; area = host.querySelector(".vkbd__keys");
    document.body.appendChild(host);
    bind();
    mounted = true;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { boxes = null; inset(); }); ro.observe(host); }
  }
  host.setAttribute("aria-label", `Typing keyboard, ${layoutName(id)}`);
  host.dataset.layout = id;
  /* A text of figures alone starts on the figures. */
  T.reset(/\p{N}/u.test(opts.needed || "") && !/\p{L}/u.test(opts.needed) ? 0 : "letters");
  wearLook();
  drawBar();
  draw();
  try { aside = opts.aside !== false && sessionStorage.getItem(JOINED) === "1"; } catch { aside = false; }
  stand();
  quietInput(true);
  if (dress) dress.dress(host, id);
  else import("../keyboards/tapped.js").then((m) => { dress = m; if (mounted && host) m.dress(host, host.dataset.layout); }).catch(() => {});
}

export function unmountVirtualKeyboard() {
  if (mounted) T.clear();
  if (dress) dress.undress();
  if (ro) { ro.disconnect(); ro = null; }
  if (off) { off.abort(); off = null; }
  if (host && host.parentNode) host.parentNode.removeChild(host);
  /* And the first paint's, where these keys turn out not to fit the text. */
  const early = document.getElementById("tt-vkbd");
  if (early) early.remove();
  host = area = bar = boxes = null; keys = []; old = []; peeks.clear(); marks.clear();
  mounted = aside = leaving = false;
  document.body.classList.remove("has-vkbd", "vkbd-away");
  document.documentElement.style.removeProperty("--vkbd-h");
  window.__ttBottomInset = 0;
  quietInput(false);
}

/* Up, or aside for a real keyboard. */
function stand() {
  host.hidden = aside;
  document.body.classList.toggle("has-vkbd", !aside);
  document.body.classList.toggle("vkbd-away", aside);      // the text stays where it was
  inset();
  if (!aside) requestAnimationFrame(keepCaretInView);
}
const joined = (on) => { try { if (on) sessionStorage.setItem(JOINED, "1"); else sessionStorage.removeItem(JOINED); } catch { /* this page only */ } };
function stepAside(on) {
  if (on === aside) return;
  joined(on);
  leaving = on && !!opts.still && opts.still();
  if (leaving) return;
  aside = on;
  T.clear();
  stand();
}

/* The phone's keyboard: closed while this one is up. */
function quietInput(on) {
  const input = inputEl();
  if (!input) return;
  if (on) {
    input.setAttribute("inputmode", "none");
    input.setAttribute("readonly", "");
  } else {
    /* The keyboard the run asks for (Number pad's figures, set by
       pages/puzzle-run.js in data-inputmode), else the usual one. */
    input.setAttribute("inputmode", input.dataset.inputmode || "text");
    input.removeAttribute("readonly");
  }
}

/* The room it takes at the bottom of the screen: the page keeps that
   much clear under the text (virtual-keyboard.css), and the cursor
   follow (renderer.js) keeps the line being typed above it. */
function inset() {
  if (!host) return;
  const h = aside ? 0 : Math.ceil(host.getBoundingClientRect().height);
  if (h === window.__ttBottomInset) return;
  document.documentElement.style.setProperty("--vkbd-h", h + "px");
  window.__ttBottomInset = h;
  if (opts.onHeight) opts.onHeight(h);
}
function keepCaretInView() {
  if (!host) return;
  const caret = document.querySelector("#tt-text .tt-caret") || document.querySelector("#tt-text .tt-char");
  if (!caret) return;
  const r = caret.getBoundingClientRect();
  const room = window.innerHeight - (window.__ttBottomInset || 0) - 12;
  if (r.bottom > room) window.scrollBy(0, r.bottom - room + r.height);
}

/* ---- the bar above the keys ---- */
const FORMS = [["full", "Full"], ["left", "Left"], ["right", "Right"], ["split", "Split"]];
function wearLook() {
  const { size = 100, form = "full" } = opts.look || {};
  host.style.setProperty("--size", String(size / 100));
  host.dataset.form = form;
}
/* The names and the families are the ones in Settings. A layout that has no
   letters for this text is left out. */
function layoutOptions(now) {
  const list = LAYOUT_LIST.filter((l) => l.id !== "numpad" && (l.id === now || layoutFits(l.id, opts.needed || "")));
  const own = list.some((l) => l.id === now) ? "" : `<option value="${esc(now)}" selected>${esc(layoutName(now))}</option>`;
  return own + LAYOUT_FAMILIES.map((f) => { const of = list.filter((l) => l.family === f); return of.length ? `<optgroup label="${esc(f)}">${of.map((l) => `<option value="${esc(l.id)}"${l.id === now ? " selected" : ""}>${esc(l.name)}</option>`).join("")}</optgroup>` : ""; }).join("");
}
function drawBar() {
  const id = host.dataset.layout, name = esc(layoutName(id));
  bar.innerHTML = (opts.onLayout
    ? `<span class="vkbd__layout"><span class="vkbd__name" aria-hidden="true">${name}</span>${icon("chevron-down")}<select class="vkbd__list" aria-label="Keyboard layout">${layoutOptions(id)}</select></span>`
    : `<span class="vkbd__name" aria-hidden="true">${name}</span>`)
    + `<span class="vkbd__tools">${opts.onLook ? `<button type="button" class="vkbd__tool" data-action="look" aria-expanded="false" aria-label="Size and shape">${icon("settings")}</button>` : ""}`
    + `<button type="button" class="vkbd__close" data-action="close">${icon("keyboard-off")}<span>Close</span></button></span>`;
  host.querySelector(".vkbd__look").hidden = true;
  syncVirtualKeyboard();
}
/* The layout and the look may change before a run and while it is paused. A
   page that has other states than those tells it when they change. */
export function syncVirtualKeyboard() {
  if (!mounted || !host) return;
  if (leaving && !opts.still()) stepAside(true);
  const shut = locked(), list = host.querySelector(".vkbd__list"), tool = host.querySelector('[data-action="look"]');
  host.toggleAttribute("data-locked", shut);
  if (list) list.disabled = shut;
  if (tool) tool.disabled = shut;
  if (shut) showLook(false);
}
function showLook(on) {
  const box = host.querySelector(".vkbd__look"), b = host.querySelector('[data-action="look"]');
  if (!b || box.hidden === !on) return;
  if (on) {
    const { size = 100, form = "full" } = opts.look || {};
    box.innerHTML = `<label class="vkbd__size">Size<input type="range" min="80" max="140" step="5" value="${size}"></label><span class="vkbd__forms" role="group" aria-label="Shape">${FORMS.map(([v, n]) => `<button type="button" class="vkbd__form" data-form="${v}" aria-pressed="${v === form}">${n}</button>`).join("")}</span>`;
  }
  box.hidden = !on;
  boxes = null; inset();
  b.setAttribute("aria-expanded", String(on));
}
function setLook(patch, kept = true) {
  opts.look = { size: 100, form: "full", ...opts.look, ...patch };
  const form = host.dataset.form;
  wearLook();
  if (form !== opts.look.form) draw();
  boxes = null;
  inset();
  if (kept && opts.onLook) opts.onLook(opts.look);
}

/* ---- drawing ---- */
const typed = (k) => ({ action: "", ...k });
const apart = (k) => (k.u >= 1.4 ? { ...k, cls: `${k.cls} vkbd__key--apart` } : k);
const sign = (c) => typed({ base: c, shift: c, alts: [] });
const SPACE = () => ({ ...sign(" "), cls: "vkbd__key--space" });
const act = (action, cls, u, more = {}) => ({ action, cls: `vkbd__key--mod vkbd__key--${cls}`, u, ...more });

/* The other alphabet: the same places, other letters. The key that goes there
   shows its first letters, as the one for figures shows 123. */
const ALPHABET = [[/\p{Script=Latin}/u, "ABC"], [/\p{Script=Cyrillic}/u, "АБВ"], [/\p{Script=Greek}/u, "ΑΒΓ"]];
const alphabetOf = (l) => (ALPHABET.find(([is]) => l.rows.flat().some((k) => is.test(k.base))) || [])[1] || "";
function turnTo(n) {
  if (!sides[n] || n === side) return;
  side = n; L = sides[n];
  host.dataset.layout = L.layout;
  if (T.state.layer !== "letters") T.state.layer = "letters";
  if (dress) dress.turned(L.layout);
  draw();
}
/* Which of the two a letter is in; with none to type, the text's own. */
const sideOf = (ch) => { const at = (sides[side].reach(ch) || {}).layer === "letters" ? side : 1 - side; return (sides[at].reach(ch) || {}).layer === "letters" ? at : side; };

/* The keys of the layer now shown, row by row. */
function rowsNow() {
  const W = L.width, layer = T.state.layer, dot = { ...typed(L.period), alts: L.period.alts };
  const shift = (u) => act("shift", "shift", u), back = (u) => act("Backspace", "backspace", u), ret = (u) => act("Return", "return", u);
  const page = (u) => {
    const n = L.pages.length, next = layer === "letters" ? 0 : (layer + 1) % n;
    return layer !== "letters" && n > 1 && next !== 0 ? act("layer", "layer", u, { to: next, label: "#+=", aria: "More symbols" }) : act("layer", "layer", u, { to: 0, label: "123", aria: layer === "letters" ? "Numbers and symbols" : "Numbers" });
  };
  let rows;
  if (layer === "letters") {
    rows = L.rows.map((r) => r.map(typed));
    const turn = sides.length ? [act("alphabet", "alphabet", 1.2, { label: alphabetOf(sides[1 - side]), aria: `Letters: ${alphabetOf(sides[1 - side])}` })] : [], less = turn.length * 1.2;
    const last = rows.length - 1;
    if (L.modsBelow) rows.push([page(1.2), shift(1.3), ...turn, sign(","), { ...SPACE(), u: W - 7 - less }, dot, back(1.3), ret(1.2)]);
    else {
      const wide = Math.max(1, (W - rows[last].length) / 2);
      rows[last] = [apart(shift(wide)), ...rows[last], apart(back(wide))];
      rows.push([page(1.5), ...turn, sign(","), { ...SPACE(), u: W - 5 - less }, dot, ret(1.5)]);
    }
  } else {
    rows = L.pages[layer].map((r, ri) => r.map((c, ci) => ({ ...sign(c), pg: `${ri}-${ci}` })));
    const side = Math.max(1.5, (W - rows[2].length) / 2);
    rows[2] = [page(side), ...rows[2], apart(back(side))];
    rows.push([act("layer", "layer", 1.5, { to: "letters", label: alphabetOf(L) || "ABC", aria: "Letters" }), sign(","), { ...SPACE(), u: W - 5 }, dot, ret(1.5)]);
  }
  return opts.look && opts.look.form === "split" ? rows.map(cut) : rows;
}
/* A row in two halves, for two thumbs at the edges of a tablet: by the hands
   of a real keyboard where its keys have places there, else in the middle. The
   space bar is in both. */
const GAP = 4, LEFT = /^(Key[QWERTASDFGZXCVB]|IntlBackslash|Digit[1-5])$/;
function cut(row) {
  const wide = row.reduce((n, k) => n + (k.u || 1), 0), sp = row.findIndex((k) => k.base === " ");
  const gap = (n) => ({ gap: true, u: n + L.width - wide });
  if (sp > -1) { const u = row[sp].u / 2; return [...row.slice(0, sp), { ...row[sp], u }, gap(GAP), { ...row[sp], u }, ...row.slice(sp + 1)]; }
  let at = row.findIndex((k, i) => (k.code ? !LEFT.test(k.code) : !k.action && i >= row.length / 2));
  if (at < 1) at = Math.ceil(row.length / 2);
  return [...row.slice(0, at), gap(GAP), ...row.slice(at)];
}

function shiftLook(k) {
  const s = T.state.shift;
  k.el.setAttribute("aria-label", s === "caps" ? "Caps lock" : "Shift");
  k.el.setAttribute("aria-pressed", String(s !== "off"));
  k.el.dataset.state = s;
  k.el.firstElementChild.innerHTML = icon(s === "caps" ? "arrow-big-up-dash" : "arrow-big-up");
}
const LABEL = { Backspace: ["delete", "Backspace"], Return: ["corner-down-left", "Return"], shift: ["arrow-big-up", "Shift"] };
function draw() {
  if (!host || !L) return;
  const s = T.state, rows = rowsNow();
  host.style.setProperty("--w", String(L.width + (host.dataset.form === "split" ? GAP : 0)));
  host.dataset.layer = String(s.layer);
  host.dataset.shift = s.shift;
  const was = area.firstElementChild, set = document.createElement("div");
  set.className = "vkbd__set";
  set.innerHTML = rows.map((r) => `<div class="vkbd__row">${r.map((k) => {
    if (k.gap) return `<i class="vkbd__gap" style="--u:${k.u}"></i>`;
    const ch = k.action ? "" : charOf(k, s.shift), [pic, name] = LABEL[k.action] || [];
    const attr = k.action ? ` data-action="${k.action === "Backspace" || k.action === "Return" ? k.action.toLowerCase() : k.action}"${k.to != null ? ` data-to="${k.to}"` : ""}`
      : ` data-k="${esc(ch)}"${k.code ? ` data-code="${esc(k.code)}"` : ""}${k.alts.length ? ` data-alts="${esc(k.alts.join(""))}"` : ""}${k.pg ? ` data-pg="${k.pg}"` : ""}`;
    return `<button type="button" class="vkbd__key ${k.cls || ""}${!k.action && k.alts.length ? " vkbd__key--alts" : ""}" style="--u:${k.u || 1}"${attr} aria-label="${esc(k.action ? k.aria || name : nameOf(ch))}"><span class="vkbd__cap">${k.action ? (pic ? icon(pic) : k.label) : ch === " " ? "space" : esc(ch)}</span></button>`;
  }).join("")}</div>`).join("");
  keys = rows.flat().filter((k) => !k.gap);
  set.querySelectorAll("button").forEach((el, i) => { keys[i].el = el; el._key = keys[i]; });
  for (const k of keys) if (k.action === "shift") shiftLook(k);
  /* The set it replaces waits, out of sight, while a finger is on it. */
  if (was && T.touching) {
    was.hidden = true;
    was.querySelectorAll("[data-k],[data-code],.vkbd__row").forEach((e) => { e.removeAttribute("data-k"); e.removeAttribute("data-code"); e.classList.remove("vkbd__row"); });
    old.push(was); area.prepend(set);
  } else area.replaceChildren(set);
  boxes = null;
  highlightNextKey(nextCh, nextNear);
  for (const name of marks.keys()) wear(name);
  if (dress) dress.drawn();
}
const nameOf = (ch) => ({ " ": "Space", ",": "Comma", ".": "Period" })[ch] || ch;
/* The letter itself: the build may have put a bump beside it. */
const letterOf = (el) => el.firstElementChild.firstChild;
/* Shift: the same keys, other letters. */
function label() {
  const s = T.state;
  host.dataset.shift = s.shift;
  for (const k of keys) {
    if (k.action === "shift") { shiftLook(k); continue; }
    if (k.action || k.base === k.shift) continue;
    const ch = charOf(k, s.shift);
    if (k.el.dataset.k === ch) continue;
    k.el.dataset.k = ch; k.el.setAttribute("aria-label", nameOf(ch)); letterOf(k.el).data = ch;
  }
  highlightNextKey(nextCh, nextNear);
}
function measure() {
  const of = host.getBoundingClientRect();
  boxes = keys.map((k) => { const r = k.el.getBoundingClientRect(); return { k, l: r.left, r: r.right, t: r.top, b: r.bottom }; });
  boxes.of = of; boxes.wide = innerWidth >= 700;
  return boxes;
}

/* The letter over the finger, on a touch screen as narrow as a phone's: the
   thumb covers the key. One for each finger, moved and never made anew. */
function peek(k, id) {
  let p = peeks.get(id);
  if (!k || k.base === " " || !touchNow || (boxes || measure()).wide) { if (p) p.hidden = true; return; }
  if (!p) {
    p = [...peeks.values()].find((x) => x.hidden);
    if (p) for (const [n, v] of peeks) if (v === p) peeks.delete(n);
    if (!p) { p = document.createElement("span"); p.className = "vkbd__peek"; p.setAttribute("aria-hidden", "true"); host.append(p); }
    peeks.set(id, p);
  }
  const b = boxes.find((x) => x.k === k), h = boxes.of;
  if (!b) return;
  const w = Math.max(44, b.r - b.l + 10), x = Math.min(h.width - w - 2, Math.max(2, (b.l + b.r) / 2 - h.left - w / 2)), ch = charOf(k, T.state.shift);
  /* No size is asked for here: the page would be laid out for it in the middle of a tap. */
  if (p.textContent !== ch) p.textContent = ch;
  p.style.width = `${w}px`; p.style.transform = `translate(${x}px,${b.t - h.top}px)`;
  p.hidden = false;
}

/* The next key to press, marked as the on-screen keyboard marks it:
   the key, and Shift or the page key when it takes one. In a text of two
   alphabets the keys turn to the one it is in; `near`, where no letter is
   asked for yet, is one of those the person may choose from. */
export function highlightNextKey(ch, near = null) {
  nextCh = ch == null ? null : ch; nextNear = near;
  if (!mounted || !host) return;
  if (sides.length && nextCh !== " ") {
    if (nextCh != null) { byHand = false; turnTo(sideOf(nextCh)); } else if (!byHand) turnTo(near ? sideOf(near) : 0);
  }
  area.querySelectorAll(".is-next, .is-hold").forEach((k) => k.classList.remove("is-next", "is-hold"));
  if (opts.lights !== "next" || nextCh == null || !L) return;
  const mark = (el, cls = "is-next") => { if (el) el.classList.add(cls); }, find = (f) => (keys.find(f) || {}).el, layer = T.state.layer, shift = T.state.shift;
  if (nextCh === " ") { for (const k of keys) if (k.base === " ") { mark(k.el); if (opts.fingers) k.el.dataset.finger = "R_thumb"; } return; }
  if (nextCh === "," || nextCh === ".") { const el = find((k) => !k.action && k.base === nextCh); if (el) { mark(el); return; } }
  const where = L.reach(nextCh);
  if (!where) return;
  if (where.layer === "letters") {
    if (layer !== "letters") { mark(find((k) => k.to === "letters")); return; }
    const key = find((k) => k.code === where.code);
    mark(key);
    if (key && opts.fingers) key.dataset.finger = fingerForKey(nextCh, host.dataset.layout) || "";
    if (where.alt) mark(key, "is-hold");
    if (where.shift ? shift === "off" : shift === "caps") mark(find((k) => k.action === "shift"));
    return;
  }
  if (layer === where.layer) { mark(find((k) => k.pg === `${where.row}-${where.col}`)); return; }
  mark(find((k) => k.action === "layer" && k.to !== "letters") || find((k) => k.action === "layer"));
}

/* Several keys marked at once, such as the letters a player may choose from:
   markKeys("asd") puts the class is-pick (virtual-keyboard.css), or the one
   named, on each key that types one of them, in either case. The marks stay
   through Shift, 123, another layout, and the other alphabet, on the keys then
   showing. Another call with that name replaces them, markKeys("", name) takes
   that name's away, and markKeys() all; so does putting the keyboard away. */
export function markKeys(chars = null, name = "is-pick") {
  const was = [...marks.keys()], list = new Set([...(chars || "")]);
  if (chars == null) marks.clear(); else if (list.size) marks.set(name, list); else marks.delete(name);
  for (const n of new Set([...was, name])) wear(n);
}
function wear(name) {
  const list = marks.get(name), has = (c) => list.has(c) || list.has(c.toLowerCase()) || list.has(c.toUpperCase());
  for (const k of keys) if (k.el && !k.action) k.el.classList.toggle(name, !!list && [k.base, k.shift].some((c) => c && has(c)));
}

/* ---- typing ---- */

/* One key press into the typing input, as a keyboard would make it. */
let landed = 0, last = 0;       // the touch now being told of, and the letter before it
function press(key) {
  const input = inputEl();
  if (!input) return;
  if (key === "Return") key = returnKey();
  if (document.activeElement !== input) { try { input.focus({ preventScroll: true }); } catch {} }
  const e = new KeyboardEvent("keydown", { key, code: "", bubbles: true, cancelable: true }), now = performance.now();
  /* The letter carries the time of the touch. Where a phone stalls, the touches
     it held back arrive together, and would be timed as if typed at once. */
  if (landed && landed > last && now - landed < 2000) Object.defineProperty(e, "timeStamp", { value: landed });
  last = e.timeStamp;
  input.dispatchEvent(e);
}
/* Return: at a paragraph break of the text it ends the paragraph (the
   break is typed as a space, as on a keyboard); anywhere else it is the
   Enter key, which restarts after Tab or with the Enter quick restart. */
function returnKey() {
  const eng = window.__tt, c = eng && eng.renderer && eng.renderer.chars && eng.renderer.chars[eng.cursor];
  return c && c.el && c.el.classList.contains("tt-char--paraspace") ? " " : "Enter";
}

/* The accented letters of a key, in a row above it. */
function openRow(k, list) {
  const p = pop();
  p.innerHTML = list.map((c) => `<button type="button" class="vkbd__key vkbd__alt" data-k="${esc(c)}" aria-label="${esc(nameOf(c))}"><span class="vkbd__cap">${esc(c)}</span></button>`).join("");
  p.hidden = false;
  const hr = host.getBoundingClientRect(), br = k.el.getBoundingClientRect(), r = p.getBoundingClientRect();
  p.style.left = Math.max(4, Math.min(hr.width - r.width - 4, br.left - hr.left)) + "px";
  p.style.top = (br.top - hr.top - r.height - 4) + "px";
}

let touchNow = false;
function bind() {
  off = new AbortController();
  const on = (to, type, f, o = {}) => to.addEventListener(type, f, { ...o, signal: off.signal });
  const mine = (e) => area.contains(e.target) || !!(e.target.closest && e.target.closest(".vkbd__pop"));
  on(host, "pointerdown", (e) => {
    if (!mine(e) || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    lastPointerAt = performance.now();
    touchNow = e.pointerType !== "mouse";
    /* A first finger says that none was down: any still on record were lost. */
    if (e.isPrimary && T.touching) T.clear();
    try { host.setPointerCapture(e.pointerId); } catch { /* it is told of the finger all the same */ }
    landed = e.timeStamp;
    try { T.down(e.pointerId, e.clientX, e.clientY, e.timeStamp || lastPointerAt); } finally { landed = 0; }
  });
  on(host, "pointermove", (e) => T.move(e.pointerId, e.clientX, e.clientY));
  const gone = () => { if (!T.touching && old.length) { for (const o of old) o.remove(); old = []; } };
  on(host, "pointerup", (e) => { T.up(e.pointerId, e.clientX, e.clientY); gone(); });
  on(host, "pointercancel", (e) => { T.cancel(e.pointerId); gone(); });
  /* No scroll, no zoom and no late click from a touch on the keys. */
  on(host, "touchstart", (e) => { if (mine(e) && e.cancelable) e.preventDefault(); }, { passive: false });
  /* A click that no pointerdown handled: the keyboard's Enter or Space
     on a focused key, or a screen reader's activation. */
  on(host, "click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !host.contains(btn)) return;
    e.preventDefault();
    if (btn.dataset.action === "close") { close(); return; }
    if (btn.dataset.action === "look") { showLook(btn.getAttribute("aria-expanded") !== "true"); return; }
    if (btn.dataset.form) { setLook({ form: btn.dataset.form }); for (const b of btn.parentNode.children) b.setAttribute("aria-pressed", String(b === btn)); return; }
    /* The click that follows a pointerdown already handled is dropped; any
       other, a keyboard's (detail 0) or one with no press just before, acts. */
    if (e.detail > 0 && performance.now() - lastPointerAt < 1000) return;
    if (btn.classList.contains("vkbd__alt")) T.tap({ alt: btn.dataset.k }, performance.now());
    else if (btn._key) T.tap(btn._key, performance.now());
  });
  on(host, "input", (e) => { if (e.target.type === "range") setLook({ size: Number(e.target.value) }, false); });
  on(host, "change", (e) => {
    if (e.target.type === "range") { setLook({ size: Number(e.target.value) }); return; }
    if (e.target.classList.contains("vkbd__list") && !locked()) opts.onLayout(e.target.value);
  });
  on(host, "contextmenu", (e) => e.preventDefault());
  on(document, "pointerdown", (e) => {
    if (host.contains(e.target)) { if (leaving) { leaving = false; joined(false); } return; }
    T.shut();
    /* A tap on the page, and not on something to press, brings it back, in the
       middle of a round too: who asks for the keys there may have lost the real
       ones, and one slow moment is a fair price. */
    if (aside && e.pointerType === "touch" && !e.target.closest("a, button, input:not([readonly]), select, textarea, label, summary, dialog, [role=button]")) stepAside(false);
  }, { capture: true });
  /* A key of a real keyboard: a browser sends no such code while the phone's
     own is closed. It has typed its letter already, by the usual way. */
  on(document, "keydown", (e) => {
    if (opts.aside === false || !e.isTrusted || !e.code || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || host.contains(e.target)) return;
    if (e.target === inputEl()) stepAside(true);
  }, { capture: true });
  on(window, "resize", () => { boxes = null; inset(); });
  /* They rise when the card before a lesson is put away (virtual-keyboard.css). */
  on(host, "transitionend", (e) => { if (e.target === host) boxes = null; });
  on(window, "blur", () => T.clear());
  const run = new MutationObserver(syncVirtualKeyboard);
  run.observe(document.body, { attributes: true, attributeFilter: ["data-running"] });
  off.signal.addEventListener("abort", () => run.disconnect());
}

/* Close: back to the device's own keyboard, in the same tap. */
function close() {
  const done = opts.onClose, input = inputEl();
  unmountVirtualKeyboard();
  if (input) { try { input.focus({ preventScroll: true }); } catch {} }
  if (typeof done === "function") done();
}

offerKeys({ mount: mountVirtualKeyboard, unmount: unmountVirtualKeyboard, light: highlightNextKey, on: virtualKeyboardOn });
