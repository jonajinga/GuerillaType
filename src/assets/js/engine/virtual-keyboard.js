/* The typing keyboard: the site's own keyboard, typed by touch, in place
   of the phone's (Settings > Keyboard > This device > Typing keyboard;
   the owner's request of 2 November 2026: "build custom keyboards users
   can opt to use instead of their system keyboards to make it easier to
   use those different types of keyboards like dvorak and other language
   specific keyboards").

   WHAT IT TYPES. The keys are the chosen layout's (engine/keyboard-
   layers.js, from the same table layout emulation types from), so a
   phone can practice Dvorak, Colemak or a language layout it does not
   have. Each tap is handed to the typing input as a key press, a
   KeyboardEvent dispatched on #tt-input with the character as its key
   and no physical code, so it goes through input-capture.js exactly as
   a key of a real keyboard does: the engine, the sounds, the haptics,
   the keystroke log, the stats and the restart chord all treat it the
   same. Layout emulation leaves it alone, since there is no code to
   translate.

   SPEED. A key types on pointerdown, not on click, and the keys carry
   touch-action: manipulation, so there is no 300 ms wait and no
   double-tap zoom. pointerdown is also cancelled, which keeps focus on
   the typing input. A key with accented letters under it types when the
   finger lifts, because only then is it known whether the press was a
   tap or a long press. A click with no pointerdown before it (Enter or
   Space on a focused key, a screen reader's double tap) types too.

   THE PHONE'S KEYBOARD stays closed: the input gets inputmode="none"
   and readonly while this keyboard is up. inputmode="none" is the
   standard way to say "this page draws its own keyboard" (iOS Safari
   12.2 and later, Chrome for Android); readonly is the belt to those
   braces, since no browser raises a keyboard for a field that cannot
   be edited. A key press still reaches a readonly field, so a Bluetooth
   keyboard keeps working. Close puts both back and focuses the input
   inside the tap, which is what lets a phone raise its own keyboard.

   IT IS THE PERSON'S OWN KEYBOARD (the owner, December 23, 2026): it wears the
   build's colors, caps, legends, press, lights and wear (keyboards/tapped.js,
   asked for once the keys are up). Its keys keep the size a thumb needs, so its
   form stays its own. A key let go is a key event too, so Your keyboard sounds
   as it comes up. */

import { typingLayers } from "./keyboard-layers.js";
import { getLayout, layoutTitle } from "./layouts.js";
import { icon } from "../util/icons.js";

const HOLD_MS = 380;        // a press this long is a long press
const REPEAT_DELAY = 420;   // Backspace held: the first repeat
const REPEAT_EVERY = 75;    // and every one after

let host = null;
let mounted = false;
let opts = {};
let L = null;               // the layers for the layout and text
let layer = "letters";      // "letters" or a page index
let shift = "off";          // "off" | "once" | "caps"
let nextCh = null;
let hold = null;            // the long press under way
let repeat = null;          // Backspace held
let lastPointerAt = 0;
let ro = null;
let dress = null;           // the build on it (keyboards/tapped.js), once loaded
let held = "";              // the key a finger is on, to be let go

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
/* The box it types into: the practice page's, or the one a caller names
   (a game passes its own, `input` below). */
const inputEl = () => (opts.input && opts.input.isConnected ? opts.input : document.getElementById("tt-input"));
const layoutName = (id) => (getLayout(id) ? layoutTitle(id) : "QWERTY (US)");

/* Is the typing keyboard up? */
export function virtualKeyboardOn() { return mounted; }

/* mountVirtualKeyboard({ layout, needed, lights, onClose })
   layout   a layout id (the numpad has no letters, so QWERTY stands in);
   needed   the characters the text may ask for, so each has a key;
   lights   "next" marks the next key, as the on-screen keyboard does;
   onClose  called when Close is pressed, to save the choice;
   input    the box to type into, when it is not the practice page's. */
export function mountVirtualKeyboard(o = {}) {
  opts = { lights: "next", ...o };
  const id = getLayout(opts.layout) ? opts.layout : "qwerty";
  L = typingLayers(id, opts.needed || "");
  if (!mounted || !host || !document.body.contains(host)) {
    const stale = document.getElementById("tt-vkbd");
    if (stale) stale.remove();
    host = document.createElement("aside");
    host.className = "vkbd";
    host.id = "tt-vkbd";
    host.setAttribute("role", "group");
    // Key names stay as the keyboard prints them, whatever translates the page.
    host.setAttribute("translate", "no");
    document.body.appendChild(host);
    bind();
    mounted = true;
    document.body.classList.add("has-vkbd");
    if (window.ResizeObserver) {
      ro = new ResizeObserver(() => inset());
      ro.observe(host);
    }
  }
  host.setAttribute("aria-label", `Typing keyboard, ${layoutName(id)}`);
  host.dataset.layout = id;
  layer = "letters";
  if (shift === "once") shift = "off";
  render();
  quietInput(true);
  inset();
  requestAnimationFrame(keepCaretInView);
  if (dress) dress.dress(host, id);
  else import("../keyboards/tapped.js").then((m) => { dress = m; if (mounted && host) m.dress(host, host.dataset.layout); }).catch(() => {});
}

export function unmountVirtualKeyboard() {
  closePop();
  stopRepeat();
  letGo();
  if (dress) dress.undress();
  if (ro) { ro.disconnect(); ro = null; }
  if (host && host.parentNode) host.parentNode.removeChild(host);
  host = null;
  mounted = false;
  document.body.classList.remove("has-vkbd");
  document.documentElement.style.removeProperty("--vkbd-h");
  window.__ttBottomInset = 0;
  quietInput(false);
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
  const h = Math.ceil(host.getBoundingClientRect().height);
  document.documentElement.style.setProperty("--vkbd-h", h + "px");
  window.__ttBottomInset = h;
}
function keepCaretInView() {
  if (!host) return;
  const caret = document.querySelector("#tt-text .tt-caret") || document.querySelector("#tt-text .tt-char");
  if (!caret) return;
  const r = caret.getBoundingClientRect();
  const room = window.innerHeight - (window.__ttBottomInset || 0) - 12;
  if (r.bottom > room) window.scrollBy(0, r.bottom - room + r.height);
}

/* ---- drawing ---- */

function keyHtml({ k, label, aria, cls = "", u = 1, extra = "" }) {
  return `<button type="button" class="vkbd__key ${cls}" style="--u:${u}"${k != null ? ` data-k="${esc(k)}"` : ""} aria-label="${esc(aria)}"${extra}><span class="vkbd__cap">${label}</span></button>`;
}
const mod = (action, label, aria, u, extra = "") => keyHtml({ label, aria, cls: `vkbd__key--mod vkbd__key--${action}`, u, extra: ` data-action="${action}"${extra}` });

function shiftKey(u) {
  const label = shift === "caps" ? icon("arrow-big-up-dash") : icon("arrow-big-up");
  const aria = shift === "caps" ? "Caps lock" : "Shift";
  return mod("shift", label, aria, u, ` aria-pressed="${shift === "off" ? "false" : "true"}" data-state="${shift}"`);
}
const backKey = (u) => mod("backspace", icon("delete"), "Backspace", u);

function render() {
  if (!host || !L) return;
  closePop();
  const W = L.width;
  host.style.setProperty("--w", String(W));
  host.dataset.layer = String(layer);
  host.dataset.shift = shift;
  const up = shift !== "off";
  let rows = [];
  const pageKey = (u) => {
    if (layer === "letters") return mod("layer", "123", "Numbers and symbols", u, ' data-to="0"');
    const n = L.pages.length;
    const next = (layer + 1) % n;
    return n > 1 && next !== 0 ? mod("layer", "#+=", "More symbols", u, ` data-to="${next}"`) : mod("layer", "123", "Numbers", u, ' data-to="0"');
  };
  if (layer === "letters") {
    const letters = L.rows.map((row, ri) => row.map((key) => {
      const ch = up ? key.shift : key.base;
      const alts = key.alts.length ? ` data-alts="${esc(key.alts.join(""))}"` : "";
      return keyHtml({ k: ch, label: esc(ch), aria: ch, cls: key.alts.length ? "vkbd__key--alts" : "", extra: ` data-code="${esc(key.code)}"${alts}` });
    }));
    const last = letters.length - 1;
    if (!L.modsBelow) {
      const side = Math.max(1, (W - L.rows[last].length) / 2);
      letters[last] = [shiftKey(side), ...letters[last], backKey(side)];
    }
    rows = letters;
    const bottom = L.modsBelow
      ? [pageKey(1.5), shiftKey(1.5), space(W - 6), backKey(1.5), ret(1.5)]
      : [pageKey(1.5), keyHtml({ k: ",", label: ",", aria: "Comma" }), space(W - 5), keyHtml({ k: ".", label: ".", aria: "Period" }), ret(1.5)];
    rows.push(bottom);
  } else {
    const page = L.pages[layer] || L.pages[0];
    rows = page.map((row, ri) => row.map((ch, ci) => keyHtml({ k: ch, label: esc(ch), aria: ch, extra: ` data-pg="${ri}-${ci}"` })));
    const side = Math.max(1.5, (W - page[2].length) / 2);
    rows[2] = [pageKey(side), ...rows[2], backKey(side)];
    rows.push([mod("layer", "ABC", "Letters", 1.5, ' data-to="letters"'), keyHtml({ k: ",", label: ",", aria: "Comma" }), space(W - 5), keyHtml({ k: ".", label: ".", aria: "Period" }), ret(1.5)]);
  }
  host.innerHTML = `<div class="vkbd__bar"><span class="vkbd__name" aria-hidden="true">${esc(layoutName(L.layout))}</span>`
    + `<button type="button" class="vkbd__close" data-action="close" aria-label="Close the typing keyboard">${icon("keyboard-off")}<span>Close</span></button></div>`
    + rows.map((r) => `<div class="vkbd__row">${r.join("")}</div>`).join("")
    + `<div class="vkbd__pop" role="group" aria-label="Accented letters" hidden></div>`;
  if (nextCh != null) highlightNextKey(nextCh);
  if (dress) dress.drawn();
}
function space(u) { return keyHtml({ k: " ", label: "space", aria: "Space", cls: "vkbd__key--space", u }); }
function ret(u) { return mod("return", icon("corner-down-left"), "Return", u); }

/* The next key to press, marked as the on-screen keyboard marks it:
   the key, and Shift or the page key when it takes one. */
export function highlightNextKey(ch) {
  nextCh = ch == null ? null : ch;
  if (!mounted || !host) return;
  host.querySelectorAll(".is-next, .is-hold").forEach((k) => k.classList.remove("is-next", "is-hold"));
  if (opts.lights !== "next" || nextCh == null || !L) return;
  const mark = (el, cls = "is-next") => { if (el) el.classList.add(cls); };
  if (nextCh === " ") { mark(host.querySelector(".vkbd__key--space")); return; }
  const where = L.reach(nextCh);
  if (!where) return;
  if (where.layer === "letters") {
    if (layer !== "letters") { mark(host.querySelector('[data-to="letters"]')); return; }
    const key = host.querySelector(`[data-code="${CSS.escape(where.code)}"]`);
    mark(key);
    if (where.alt) mark(key, "is-hold");
    if (where.shift && shift === "off") mark(host.querySelector('[data-action="shift"]'));
    if (!where.shift && shift === "caps") mark(host.querySelector('[data-action="shift"]'));
    return;
  }
  if (layer === where.layer) { mark(host.querySelector(`[data-pg="${where.row}-${where.col}"]`)); return; }
  mark(host.querySelector('[data-action="layer"][data-to]:not([data-to="letters"])') || host.querySelector('[data-action="layer"]'));
}

/* ---- typing ---- */

/* One key press into the typing input, as a keyboard would make it. */
function press(key) {
  const input = inputEl();
  if (!input) return;
  if (document.activeElement !== input) {
    try { input.focus({ preventScroll: true }); } catch {}
  }
  input.dispatchEvent(new KeyboardEvent("keydown", { key, code: "", bubbles: true, cancelable: true }));
  held = key;
}
/* The key comes up, as a real one does. */
function letGo() {
  const key = held, input = inputEl();
  held = "";
  if (key && input) input.dispatchEvent(new KeyboardEvent("keyup", { key, code: "", bubbles: true, cancelable: true }));
}
function typeChar(ch) {
  press(ch);
  if (shift === "once" && isLetter(ch)) { shift = "off"; render(); }
}
/* Return: at a paragraph break of the text it ends the paragraph (the
   break is typed as a space, as on a keyboard); anywhere else it is the
   Enter key, which restarts after Tab or with the Enter quick restart. */
function pressReturn() {
  const eng = window.__tt;
  const c = eng && eng.renderer && eng.renderer.chars && eng.renderer.chars[eng.cursor];
  if (c && c.el && c.el.classList.contains("tt-char--paraspace")) press(" ");
  else press("Enter");
}

function act(btn) {
  const action = btn.dataset.action;
  if (action === "shift") {
    shift = shift === "off" ? "once" : shift === "once" ? "caps" : "off";
    render();
    return;
  }
  if (action === "layer") {
    const to = btn.dataset.to;
    layer = to === "letters" ? "letters" : Number(to) || 0;
    render();
    return;
  }
  if (action === "backspace") { press("Backspace"); return; }
  if (action === "return") { pressReturn(); return; }
  if (btn.dataset.k != null) typeChar(btn.dataset.k);
}

function startRepeat() {
  stopRepeat();
  repeat = setTimeout(function again() {
    press("Backspace");
    repeat = setTimeout(again, REPEAT_EVERY);
  }, REPEAT_DELAY);
}
function stopRepeat() { if (repeat) { clearTimeout(repeat); repeat = null; } }

/* The accented letters of a key, in a row above it. */
function openPop(btn) {
  const pop = host && host.querySelector(".vkbd__pop");
  if (!pop) return;
  const up = shift !== "off";
  const alts = Array.from(btn.dataset.alts || "").map((c) => (up ? c.toUpperCase() : c));
  const base = btn.dataset.k;
  pop.innerHTML = [base, ...alts].map((c) => `<button type="button" class="vkbd__key vkbd__alt" data-k="${esc(c)}" aria-label="${esc(c)}"><span class="vkbd__cap">${esc(c)}</span></button>`).join("");
  pop.hidden = false;
  const hr = host.getBoundingClientRect(), br = btn.getBoundingClientRect();
  const w = pop.getBoundingClientRect().width;
  const left = Math.max(4, Math.min(hr.width - w - 4, br.left - hr.left));
  pop.style.left = left + "px";
  pop.style.top = (br.top - hr.top - pop.getBoundingClientRect().height - 4) + "px";
  btn.classList.add("is-down");
  hold.open = true;
}
function closePop() {
  const pop = host && host.querySelector(".vkbd__pop");
  if (pop) { pop.hidden = true; pop.innerHTML = ""; }
  if (hold && hold.btn) hold.btn.classList.remove("is-down");
  if (hold && hold.timer) clearTimeout(hold.timer);
  hold = null;
}
const altAt = (x, y) => {
  const el = document.elementFromPoint(x, y);
  return el && el.closest ? el.closest(".vkbd__alt") : null;
};

function bind() {
  host.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !host.contains(btn)) return;
    if (btn.dataset.action === "close") return;   // Close acts on click, inside the tap
    e.preventDefault();
    lastPointerAt = performance.now();
    if (btn.classList.contains("vkbd__alt")) { typeChar(btn.dataset.k); closePop(); return; }
    if (hold && hold.open) closePop();
    btn.classList.add("is-down");
    if (dress) dress.press(btn);
    if (btn.dataset.alts) {
      /* A tap or a long press: decided when the finger lifts or stays. */
      hold = { btn, x: e.clientX, y: e.clientY, open: false, timer: setTimeout(() => openPop(btn), HOLD_MS) };
      return;
    }
    act(btn);
    if (btn.dataset.action === "backspace") startRepeat();
  });
  host.addEventListener("pointermove", (e) => {
    if (!hold || !hold.open) return;
    host.querySelectorAll(".vkbd__alt.is-down").forEach((b) => b.classList.remove("is-down"));
    const alt = altAt(e.clientX, e.clientY);
    if (alt) alt.classList.add("is-down");
  });
  const lift = (e) => {
    stopRepeat();
    letGo();
    host.querySelectorAll(".vkbd__key.is-down").forEach((b) => { if (!hold || b !== hold.btn) b.classList.remove("is-down"); });
    if (!hold) return;
    if (!hold.open) {
      const btn = hold.btn;
      closePop();
      btn.classList.remove("is-down");
      if (e.type === "pointerup") { act(btn); letGo(); }
      return;
    }
    /* Released over an accented letter: that one. Elsewhere, the row
       stays open for a tap. */
    const alt = e.type === "pointerup" ? altAt(e.clientX, e.clientY) : null;
    if (alt) { typeChar(alt.dataset.k); closePop(); }
    else hold.btn.classList.remove("is-down");
  };
  host.addEventListener("pointerup", lift);
  host.addEventListener("pointercancel", lift);
  host.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") stopRepeat(); });
  /* A click that no pointerdown handled: the keyboard's Enter or Space
     on a focused key, or a screen reader's activation. */
  host.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !host.contains(btn)) return;
    e.preventDefault();
    if (btn.dataset.action === "close") { close(); return; }
    /* The click that follows a pointerdown already handled is dropped
       (it may land on another key, when a long press's row has closed
       under the finger); any other, a keyboard's (detail 0) or a click
       with no press just before it, acts. */
    if (e.detail > 0 && performance.now() - lastPointerAt < 1000) return;
    if (btn.classList.contains("vkbd__alt")) { typeChar(btn.dataset.k); closePop(); return; }
    if (btn.dataset.alts && e.detail === 0) { hold = { btn, open: false }; openPop(btn); return; }
    act(btn);
  });
  host.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("pointerdown", (e) => { if (hold && hold.open && host && !host.contains(e.target)) closePop(); }, true);
}

/* Close: back to the device's own keyboard, in the same tap. */
function close() {
  const done = opts.onClose;
  unmountVirtualKeyboard();
  const input = inputEl();
  if (input) { try { input.focus({ preventScroll: true }); } catch {} }
  if (typeof done === "function") done();
}
