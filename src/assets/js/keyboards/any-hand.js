/* The keys set to a person's hands (plans/keyboards-free.md, release 11): one
   small filter between the keyboard and every place the site is typed in.

   preferences.hands, each part off until it is chosen:
     over    "both" lets one hand type the whole board. Hold Space, and a key
             types what the key across from it types; Space alone is a space.
     shift   true: Shift is pressed and let go, and the next letter is a capital.
     hold    a key types only once it has been down this many ms, so a brush is
             no press.
     quiet   the same key again, with no other between, within this many ms of
             coming up is no press.

   filterOf(opts, env) is the whole of it, pure but for `env`:
     env.type(code, shift, own)  a press is to be typed. `own` is true when it is the
                             key itself and false when it is the one across
     env.later(f, ms) -> cancel
     .down(code, shift, at, repeat), .up(code, at)   -> true when the key is taken
     .rest()                 everything let go (the window lost focus)

   listen() puts it before the page: a key taken is stopped there, and typed by a
   key event of the page's own, which the typing input takes as it takes the
   on-screen typing keyboard's (engine/input-capture.js). Ctrl, Alt, Cmd,
   Backspace, Tab, Enter and Escape are never touched. */
import { getActive } from "../profiles.js";
import { getLayout } from "../engine/layouts.js";
import { MIRROR_CODES } from "../engine/modifiers.js";

export const HOLD = [0, 100, 200, 300, 500, 800], QUIET = [0, 100, 200, 300, 500, 800];
const near = (v, list) => (list.includes(v) ? v : 0);
export function cleanHands(raw) {
  const r = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return { over: r.over === true, shift: r.shift === true, hold: near(r.hold, HOLD), quiet: near(r.quiet, QUIET) };
}
export const anyHand = (o) => !!(o && (o.over || o.shift || o.hold || o.quiet));
/* Across, for one hand: the letter rows and the figures as Mirrored keys has them, and the apostrophe, which prose needs. */
export const ACROSS = Object.freeze({ ...MIRROR_CODES, Backquote: "Quote", Quote: "Backquote" });
/* The keys this may take: those that type a character. */
export const TYPES = /^(?:Key[A-Z]|Digit\d|Space|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Intl(?:Backslash|Ro|Yen))$/;

export function filterOf(o, env) {
  let space = null, shift = 0, before = ""; const waiting = new Map(), up = new Map();       // shift: 0 none, 1 down and unused, 2 the next letter
  const type = (code, sh, own) => { const s = sh || shift === 2; shift = 0; env.type(code, s, own); };
  /* A press that counts: across, when Space is down, else the key itself. */
  const press = (code, sh) => {
    if (o.over && space && code !== "Space") { space.used = true; type(ACROSS[code] || code, sh, !ACROSS[code]); return; }
    type(code, sh, true);
  };
  return {
    down(code, sh, at, repeat) {
      if (/^Shift/.test(code)) { if (o.shift && !repeat) shift = 1; return false; }
      if (!TYPES.test(code)) return false;
      if (shift === 1) shift = 0;                                               // Shift is held the usual way
      if (repeat) return true;
      if (o.quiet && code === before && at - (up.get(code) ?? -1e9) < o.quiet) return true;
      before = code;
      if (o.over && code === "Space") { space = { used: false, sh }; return true; }
      if (o.hold) { waiting.set(code, env.later(() => { waiting.delete(code); press(code, sh); }, o.hold)); return true; }
      press(code, sh); return true;
    },
    up(code, at) {
      if (/^Shift/.test(code)) { if (shift === 1) shift = 2; return false; }
      if (!TYPES.test(code)) return false;
      if (waiting.has(code)) { waiting.get(code)(); waiting.delete(code); return true; }   // too short: no press, and no time to be quiet
      up.set(code, at);
      if (o.over && code === "Space" && space) { const s = space; space = null; if (!s.used) type("Space", false, true); }
      return true;
    },
    rest() { for (const stop of waiting.values()) stop(); waiting.clear(); space = null; shift = 0; },
    get over() { return !!space; }, get shifted() { return shift === 2; },
  };
}

/* ---- on the page ---- */
let on = null, opts = null, layout = "qwerty", watch = null;
export const onHands = (f) => { watch = f; };
const typedIn = (t) => !!(t && t.dataset && (t.dataset.types !== undefined || t.dataset.kbTry !== undefined));
function read() { const p = getActive() || {}; opts = cleanHands((p.preferences || {}).hands); layout = (p.settings || {}).layout || "qwerty"; }
export function listen() {
  read();
  if (!anyHand(opts)) { stop(); return; }
  stop();
  const c = new AbortController(), s = { signal: c.signal, capture: true }; let target = null; const real = new Map();
  const f = filterOf(opts, {
    later: (g, ms) => { const t = setTimeout(g, ms); return () => clearTimeout(t); },
    type(code, shift, own) {
      if (!target || !target.isConnected) return;
      const cell = ((getLayout(layout) || getLayout("qwerty")).codes || {})[code] || {}, seen = real.get(code);
      /* The key itself types what the computer said it types; the one across, and a capital, what the layout has there. */
      const key = code === "Space" ? " " : own && seen && (!shift || seen.shift) ? seen.key : (shift ? cell.shift || (cell.base || "").toLocaleUpperCase() : cell.base) || (seen && seen.key) || "";
      if (!key) return;
      const init = { key, code, shiftKey: shift, bubbles: true, cancelable: true, composed: true };
      target.dispatchEvent(new KeyboardEvent("keydown", init)); target.dispatchEvent(new KeyboardEvent("keyup", init));
    },
  });
  on = { stop: () => { f.rest(); c.abort(); } };
  let was = false;
  const tell = () => { if (f.over !== was) { was = f.over; turnOver(was); } if (watch) watch({ over: f.over, shifted: f.shifted }); };
  const take = (e, taken) => { if (taken) { e.preventDefault(); e.stopImmediatePropagation(); } tell(); };
  window.addEventListener("keydown", (e) => {
    if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey || !typedIn(e.target)) return;
    target = e.target; if (e.key.length === 1) real.set(e.code, { key: e.key, shift: e.shiftKey });
    /* A key the browser could not name (a phone's own keyboard, a word being composed) goes by. */
    if (e.isComposing || (TYPES.test(e.code) && e.key.length !== 1)) return;
    take(e, f.down(e.code, e.shiftKey, e.timeStamp, e.repeat));
  }, s);
  window.addEventListener("keyup", (e) => { if (e.isTrusted && typedIn(e.target)) take(e, f.up(e.code, e.timeStamp)); }, s);
  window.addEventListener("blur", () => { f.rest(); tell(); }, { signal: c.signal });
}
/* While Space is held, the keyboard drawn on the page shows what each key types now. */
function turnOver(on) {
  const svg = document.getElementById("tt-live-keyboard-svg"), codes = (getLayout(layout) || getLayout("qwerty")).codes || {}; if (!svg) return;
  for (const g of svg.querySelectorAll("[data-code]")) {
    const to = ACROSS[g.dataset.code], l = to && codes[to] && g.querySelector(".live-kb__lbl"); if (!l) continue;
    if (on) { if (l.dataset.own === undefined) l.dataset.own = l.textContent; l.textContent = codes[to].base; } else if (l.dataset.own !== undefined) { l.textContent = l.dataset.own; delete l.dataset.own; }
  }
}
export function stop() { if (on) on.stop(); on = null; }
/* A change in another tab or on Settings is taken up when the profile is saved. */
let last = ""; const again = () => { const now = JSON.stringify([((getActive() || {}).preferences || {}).hands, ((getActive() || {}).settings || {}).layout]); if (now !== last) { last = now; listen(); } };
export function startHands() { again(); window.addEventListener("gt:profiles-saved", () => (window.requestIdleCallback || setTimeout)(again)); }
