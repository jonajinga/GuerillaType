/* What is alive in a Unique keyboard (release K8, "Unique keyboards";
   plans/keyboards.md, Coins and Lights).

   Three whole keyboards sold at 400 GuerillaCoin carry something that
   moves, and the keyboard on the desk of a person's quarters gives it to the
   keyboard under the typing text and to the workbench (keyboards/skin.js
   aliveOf). The definition only names it (`alive`, art/keyboards/schema.json);
   this module is the one place it is drawn, loaded the first time a page
   needs it, by viz/live-keyboard.js.

     daylight  the edge light behind the board takes the color of the time
               of day on the person's own clock: a cool dawn, a bright day, a
               warm dusk, a dim night. It is looked at once a minute and eases
               to the next color over twenty seconds, so it changes slowly
               and never flashes.
     carriage  a rail in the strip under the keys with a carriage on it. The
               carriage steps along one place for each key that prints,
               steps back for Backspace, and returns to the start at Enter or
               at the end of a line of 52 keys, with a soft bell when Sound is
               on (engine/sounds.js playBell, made fresh in the browser).
     rhythm    the edge light beats with the rhythm of your keys. The beat
               follows how fast you type, from a slow pulse to one and a half
               beats a second at the most, however fast the keys come, so it
               is never a flash; a person who stops typing sees it settle.

   The quarters have a radio on the desk but it plays nothing yet, so the
   third keyboard follows the rhythm of the keys instead of the radio's
   sound; it can follow the radio's when the radio plays.

   WHERE IT PLAYS. In the workbench always; under the typing text it follows
   Settings, Keyboard, Lights while you type: in Calm, while a test is going,
   the element holds one still frame (the edge light at the color of the
   moment, the carriage where it is, the beat at rest), and in Effects it
   plays. With motion reduced (the device's, or the site's own switch) it
   holds one still frame everywhere: no light eases, no carriage moves, and
   no bell rings, since the carriage never returns.

   FLASHING. The edge light never changes by more than a few percent a
   second in daylight, and the beat's top speed is 1.5 a second, under the
   three a second of the guidelines (viz/flash-guard.js; scripts/check-flash.mjs
   reads the edge light and the carriage frame by frame in both themes). No
   color here is a saturated red.

   SPEED. The keydown handler hands over the key's code (press()) and nothing
   else; the frame does the work. Nothing reads layout.

   Pure but for the elements it is given: the page's code and the gates use
   the same module. */

import { MAX_ALPHA } from "./lights.js";

/* The light of the day: the color the edge light wears at each hour of the
   person's clock, and how much of the most it shows (night is dim). Stops
   are [hour, [r, g, b], share]; between two the color is mixed straight. */
export const DAY_STOPS = [
  [0, [74, 86, 150], 0.42],
  [4.5, [74, 86, 150], 0.42],
  [6.5, [127, 159, 216], 0.78],
  [9, [242, 207, 107], 1],
  [15.5, [242, 207, 107], 1],
  [18.5, [229, 143, 74], 0.9],
  [21, [74, 86, 150], 0.5],
  [24, [74, 86, 150], 0.42],
];
export function dayLight(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  for (let i = 1; i < DAY_STOPS.length; i++) {
    const [h1, c1, s1] = DAY_STOPS[i];
    if (h <= h1) {
      const [h0, c0, s0] = DAY_STOPS[i - 1], t = h1 === h0 ? 1 : (h - h0) / (h1 - h0);
      return { rgb: c0.map((v, k) => v + (c1[k] - v) * t), share: s0 + (s1 - s0) * t };
    }
  }
  return { rgb: DAY_STOPS[0][1].slice(), share: DAY_STOPS[0][2] };
}
/* The name of the part of the day, for the screen reader. */
export const dayName = (date = new Date()) => { const h = date.getHours() + date.getMinutes() / 60; return h < 4.5 || h >= 21 ? "night" : h < 8 ? "dawn" : h < 17.5 ? "day" : "dusk"; };

/* The carriage: keys to a line, and the keys that print (by physical key). */
export const LINE = 52;
const PRINTS = /^(Key[A-Z]|Digit\d|Numpad\d|NumpadDecimal|Space|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Comma|Period|Slash|Backslash|Backquote|IntlBackslash)$/;
export const prints = (code) => PRINTS.test(code);

/* The rhythm: the beat follows the keys, between 0.5 and 1.5 a second. */
export const BEAT = { min: 0.5, max: 1.5, perKey: 5, window: 1500, idle: 2500 };
export const beatRate = (keysPerSecond) => Math.max(BEAT.min, Math.min(BEAT.max, keysPerSecond / BEAT.perKey));
const TEAL = [63, 143, 160];
const FRAME_MS = 1000 / 30;
const NS = "http://www.w3.org/2000/svg";

/* env: { host, svg } (the keyboard's box and its drawing). */
export function createAlive(env) {
  const { host, svg } = env;
  let cfg = { kind: "", still: false, rest: false, under: true };
  let under = null, group = null, head = null;
  let timer = 0, raf = 0, last = 0;
  let col = 0, codes = [], wide = 1000, lowY = 0, rail = { x0: 10, x1: 990, w: 40 };
  let marks = [], phase = 0, beat = BEAT.min, strength = 0, lastKey = 0, level = 0.5;
  let bellMod = null;

  const visible = () => typeof document === "undefined" || !document.hidden;
  const rgbCss = (c, a) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;

  function ensureUnder() {
    if (under && under.isConnected) return;
    under = document.createElement("span");
    under.className = "live-kb__under live-kb__under--alive";
    under.setAttribute("aria-hidden", "true");
    host.insertBefore(under, host.firstChild);
  }
  function dropUnder() { if (under) { under.remove(); under = null; } }
  const setUnder = (a, rgb) => {
    if (!under) return;
    under.style.opacity = String(Math.round(a * 1000) / 1000);
    under.style.background = rgbCss(rgb);
  };

  /* ---- daylight ---- */
  function paintDay() {
    if (!under) return;
    const d = dayLight();
    setUnder(MAX_ALPHA * d.share, d.rgb);
    under.dataset.day = dayName();
  }
  function startDay() {
    ensureUnder();
    under.dataset.alive = "daylight";
    paintDay();
    if (!cfg.still && !cfg.rest && !timer) timer = setInterval(() => { if (visible()) paintDay(); }, 60000);
  }

  /* ---- the carriage ---- */
  function ensureCarriage() {
    if (group && group.isConnected) return;
    /* in the front edge of the case, where the drawing has one */
    const c = svg.querySelector(".live-kb__case"), n = (a) => Number(c.getAttribute(a));
    const vb = c ? { x: n("x") + 4, y: n("y"), width: n("width") - 8, height: n("height") } : svg.viewBox && svg.viewBox.baseVal;
    wide = vb && vb.width ? vb.width : 1000;
    const top = vb ? vb.y : 0, left = c ? vb.x : 0, h = vb && vb.height ? vb.height : 300;
    lowY = top + h - 13;
    rail = { x0: left + 12, x1: left + wide - 12, w: Math.max(34, Math.min(56, wide * 0.05)) };
    group = document.createElementNS(NS, "g");
    group.setAttribute("class", "live-kb__carriage");
    group.setAttribute("aria-hidden", "true");
    const bar = document.createElementNS(NS, "rect");
    bar.setAttribute("class", "live-kb__carriage-rail");
    bar.setAttribute("x", String(rail.x0)); bar.setAttribute("y", String(lowY + 3)); bar.setAttribute("width", String(rail.x1 - rail.x0)); bar.setAttribute("height", "3"); bar.setAttribute("rx", "1.5");
    head = document.createElementNS(NS, "g");
    head.setAttribute("class", "live-kb__carriage-head");
    const blk = document.createElementNS(NS, "rect");
    blk.setAttribute("x", String(rail.x0)); blk.setAttribute("y", String(lowY)); blk.setAttribute("width", String(rail.w)); blk.setAttribute("height", "9"); blk.setAttribute("rx", "3");
    const lev = document.createElementNS(NS, "rect");
    lev.setAttribute("class", "live-kb__carriage-lever");
    lev.setAttribute("x", String(rail.x0 - 7)); lev.setAttribute("y", String(lowY + 3)); lev.setAttribute("width", "8"); lev.setAttribute("height", "3"); lev.setAttribute("rx", "1.5");
    head.append(lev, blk);
    group.append(bar, head);
    svg.appendChild(group);
  }
  const place = (frac) => { if (head) head.style.transform = `translateX(${Math.round(frac * (rail.x1 - rail.x0 - rail.w) * 10) / 10}px)`; };
  function startCarriage() {
    ensureCarriage();
    if (cfg.still || cfg.rest) { group.removeAttribute("data-return"); place(cfg.still ? 0.4 : col / LINE); return; }
    place(col / LINE);
  }
  function bell() {
    /* Only when Sound is on: playBell makes no sound for Off or a volume of 0. */
    (bellMod ||= import("../engine/sounds.js")).then((m) => m.playBell && m.playBell()).catch(() => {});
  }
  function stepCarriage(list) {
    let ret = false;
    for (const code of list) {
      if (code === "Enter" || code === "NumpadEnter") { ret = true; col = 0; continue; }
      if (code === "Backspace") { col = Math.max(0, col - 1); continue; }
      if (!prints(code)) continue;
      col++;
      if (col >= LINE) { ret = true; col = 0; }
    }
    if (ret) group.setAttribute("data-return", "1"); else group.removeAttribute("data-return");
    place(col / LINE);
    if (ret) bell();
  }

  /* ---- the rhythm ---- */
  const moving = () => cfg.kind === "rhythm" && !cfg.still && !cfg.rest && visible() && under && (marks.length > 0 || Math.abs(strength) > 0.01);
  function frameRhythm(now, dt) {
    marks = marks.filter((t) => now - t < BEAT.window);
    const recent = now - lastKey < BEAT.idle;
    const rate = marks.length / (BEAT.window / 1000);
    const goal = recent ? Math.min(1, rate / 2) : 0;
    strength += (goal - strength) * Math.min(1, dt / (recent ? 500 : 250));
    if (strength < 0.01 && !recent) strength = 0;
    beat += (beatRate(rate) - beat) * Math.min(1, dt / 400);
    phase = (phase + (dt / 1000) * beat) % 1;
    const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
    level = 0.3 + 0.65 * (strength * u + (1 - strength) * 0.4);
    setUnder(MAX_ALPHA * level, TEAL);
  }
  function startRhythm() {
    ensureUnder();
    under.dataset.alive = "rhythm";
    level = 0.3 + 0.65 * 0.4;
    setUnder(MAX_ALPHA * level, TEAL);
    ensure();
  }

  function loop(t) {
    raf = 0;
    if (!moving()) { if (cfg.kind === "rhythm" && under && !cfg.still) setUnder(MAX_ALPHA * (0.3 + 0.65 * 0.4), TEAL); return; }
    if (t - last >= FRAME_MS - 2) { const dt = Math.min(100, last ? t - last : FRAME_MS); last = t; frameRhythm(t, dt); }
    raf = requestAnimationFrame(loop);
  }
  function ensure() {
    if (raf || !moving()) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  }

  /* The key code of a press, and nothing else: the frame does the rest. */
  function press(code) {
    if (cfg.still || cfg.rest) return;
    if (cfg.kind === "rhythm") {
      if (!under) return;
      const now = performance.now();
      marks.push(now); lastKey = now;
      if (marks.length > 64) marks.shift();
      ensure();
    } else if (cfg.kind === "carriage") {
      codes.push(code);
      if (!pendingFrame) pendingFrame = requestAnimationFrame(flushCarriage);
    }
  }
  let pendingFrame = 0;
  function flushCarriage() {
    pendingFrame = 0;
    const list = codes; codes = [];
    if (group && group.isConnected && !cfg.still && !cfg.rest) stepCarriage(list);
  }

  /* The keyboard was drawn again: put the carriage back. */
  function rebuild() {
    if (cfg.kind !== "carriage") return;
    group = null; head = null;
    startCarriage();
  }

  /* The element now: { kind, still, rest, under }. `under` is false when the
     build lights the edge itself (its Underglow), which wins. */
  function configure(o) {
    const kind = o.kind === "daylight" || o.kind === "carriage" || o.kind === "rhythm" ? o.kind : "";
    cfg = { kind, still: !!o.still, rest: !!o.rest, under: o.under !== false };
    if (timer) { clearInterval(timer); timer = 0; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    marks = []; strength = 0; codes = [];
    if (kind !== "carriage" && group) { group.remove(); group = null; head = null; }
    if (kind !== "daylight" && kind !== "rhythm" || !cfg.under) dropUnder();
    if (host) host.toggleAttribute("data-alive-still", cfg.still || cfg.rest);
    if (kind === "daylight" && cfg.under) startDay();
    else if (kind === "rhythm" && cfg.under) startRhythm();
    else if (kind === "carriage") startCarriage();
  }

  const onVisible = () => { if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } } else { if (cfg.kind === "daylight") paintDay(); ensure(); } };
  document.addEventListener("visibilitychange", onVisible);

  function destroy() {
    if (timer) clearInterval(timer);
    if (raf) cancelAnimationFrame(raf);
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    document.removeEventListener("visibilitychange", onVisible);
    if (group) group.remove();
    dropUnder();
    if (host) host.removeAttribute("data-alive-still");
  }

  return { configure, press, rebuild, destroy, get kind() { return cfg.kind; }, get column() { return col; } };
}
