/* The glow of the lights (release K6, "Lights, all of them";
   plans/keyboards.md, Lights).

   Ripple, Wave, Breathing, Color cycle, Finger zones and Heat are drawn as a
   soft glow under and around each cap, never on it: one layer of rounded
   rectangles lies under every cap (viz/live-keyboard.js puts it there), each
   a little larger than its cap and never more than 45 percent opaque, so a
   legend always sits on its own cap and keeps its 3 to 1. The edge light
   under the case, the underglow, is one blurred element behind the board.

   What moves, moves here and nowhere else, in one loop:

     - It runs only while something moves: a continuous mode (Wave,
       Breathing, Color cycle) on a page that is showing, or a Ripple that
       has not yet faded. Ripple, and every mode when the page is hidden or
       motion is reduced, runs no loop at rest; Ripple's last frame is one
       fade (at most 1.5 seconds) after the last press.
     - It draws at 30 frames a second, since most modes here are slow; Ripple
       and Afterglow, which answer a press, at the screen's own rate while the
       device draws them quickly.
     - The keydown handler only hands over the key (press()) and asks for a
       frame; the glow is worked out in the frame.
     - It reads no layout (no getBoundingClientRect): every position was
       measured when the keyboard was drawn.

   FLASHING. Nothing here changes a key's brightness sharply more than three
   times in a second (viz/flash-guard.js). The continuous modes cannot: the
   shortest period is 3 seconds, so a key rises once and falls once in that
   time. A ripple is an event: a key's glow may begin only when the flash
   guard allows it, and a key already glowing stays glowing, so at the
   busiest a key lights about two and a half times a second whatever the
   typing speed. No color here is a saturated red, and the guard refuses one
   if it were asked.

   Pure but for the elements it is given: the page's own code (the workbench,
   the practice page) and the gate (scripts/check-flash.mjs) use the same
   module. */

import { isSaturatedRed, parseColor, createFlashGuard } from "../viz/flash-guard.js";
import { LIGHT_CSS, GLOW, GLOW_LIGHTS as GLOW_MODES } from "./build.js";

/* The most a glow can show: 45 percent of the full color, and the person's
   brightness a share of that (Dim, Medium, Bright). */
export const MAX_ALPHA = 0.45;
export const alphaOf = (brightness) => MAX_ALPHA * (GLOW[brightness] || GLOW.medium);

/* The length of one cycle in ms, by speed. Nothing is shorter than 3
   seconds, which is a third of a flash a second. */
export const PERIOD = {
  breathing: { slow: 8000, medium: 5000, fast: 3000 },
  wave: { slow: 9000, medium: 6000, fast: 3600 },
  cycle: { slow: 24000, medium: 14000, fast: 8000 },
};
/* Ripple: how fast the ring spreads (units a second, the drawing's own),
   how long it lives and how wide it is. */
export const RIPPLE = {
  slow: { v: 260, life: 1500 },
  medium: { v: 380, life: 1200 },
  fast: { v: 560, life: 900 },
};
const RING_W = 104;
/* The ring goes out fast and slows as it fades: how far it has gone at a
   share `u` of its life, in shares of its reach. */
const reach = (u) => 1 - (1 - u) ** 2.2;
const MAX_RIPPLES = 8;
/* Afterglow (release K8, earned with a spotless run at 80 wpm): the key you
   press, and a little of its neighbors, hold a warm gold and fade over
   3.8 seconds. It is a press's light like Ripple, so it asks the flash guard
   the same way, and a key that is pressed again while it glows only
   brightens a little: the glow never goes dark between presses. */
export const AFTERGLOW = { life: 3800, near: 84, rgb: [226, 175, 60], max: 40 };
const FRAME_MS = 1000 / 30;
/* Ripple and Afterglow answer a press, so they are drawn at the screen's own
   rate; the slow modes keep to 30 frames a second. On a device where a
   drawing takes more than this many ms, they keep to 30 as well. */
const DRAW_MS = 3;
/* A key's glow rises in 120 ms and falls in 300 ms, so a ripple front is a
   swell and not a flicker. */
const RISE = 1 / 120, FALL = 1 / 300, HOLD_FALL = 1 / 900;
/* Below this a key counts as dark; above it, lit (for the flash guard). */
const LIT = 0.08, DARK = 0.04, HOLD_MS = 520;

/* The ten fingers' colors, as the finger tints are (live-aids.css), a warm
   amber for Heat. None is a saturated red. */
export const FINGER_RGB = {
  L_pinky: [193, 65, 60], L_ring: [229, 128, 96], L_middle: [227, 184, 115], L_index: [181, 137, 0],
  R_index: [133, 153, 0], R_middle: [107, 169, 179], R_ring: [108, 113, 196], R_pinky: [211, 54, 130],
  R_thumb: [184, 137, 48], L_thumb: [184, 137, 48],
};
export const HEAT_RGB = [217, 132, 27];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;
function hsl(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
/* The hue a Color cycle shows at a moment (0 to 1 through its cycle): from
   amber through green and blue to violet and back, never through red. */
export const cycleColor = (u) => hsl(42 + 238 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u)), 0.62, 0.52);

/* A light color of the person's, as [r, g, b]: "accent" and "ink" follow
   the theme, so they are read from the page. */
export function rgbOf(host, id) {
  const raw = LIGHT_CSS[id] || LIGHT_CSS.accent;
  const hex = parseColor(raw);
  if (hex) return hex;
  const probe = document.createElement("span");
  probe.style.cssText = `color:${raw};position:absolute;visibility:hidden;pointer-events:none`;
  host.appendChild(probe);
  const got = parseColor(getComputedStyle(probe).color) || [17, 17, 17];
  probe.remove();
  return got;
}

const NS = "http://www.w3.org/2000/svg";

/* The controller. env: { host, svg } (the keyboard's box and its drawing). */
export function createLights(env) {
  const { host, svg } = env;
  /* The glows ask a guard of their own, set to two flashes a key a second,
     a whole flash under the three the guidelines allow, so the slope of a
     glow's rise and fall (which a recording counts too) cannot add a
     fourth. The keyboard's marks keep the page's own guard. */
  const guard = createFlashGuard({ max: 2 });
  let layer = null, under = null;
  let keys = [];                 // { rect, id, cx, cy, nx, finger, ch, a, lit, until, blocked, css, op }
  const byCap = new Map();       // the cap's <g> -> its key
  let cfg = { mode: "off", still: false, under: null, underMode: "steady" };
  let ripples = [];              // { x, y, t0 }
  let pending = [];              // caps pressed since the last frame
  let cost = 0;                 // what a drawing has taken lately, in ms
  let raf = 0, last = 0, prevT = 0, alive = false, stillTimers = new Set();
  let heat = {};
  let amax = alphaOf("medium");
  let c1 = [17, 17, 17], c2 = [125, 130, 214];
  let wide = 1;

  const visible = () => typeof document === "undefined" || !document.hidden;
  const moving = () => !cfg.still && visible() && (cfg.mode === "wave" || cfg.mode === "breathing" || cfg.mode === "cycle" || ((cfg.mode === "ripple" || cfg.mode === "afterglow") && (ripples.length > 0 || pending.length > 0 || alive)) || (cfg.underMode === "breathing" && cfg.under));

  /* Put a key's glow on its rectangle, writing only what changed. */
  function paint(k, alpha, color) {
    const op = alpha < 0.004 ? 0 : Math.round(alpha * 1000) / 1000;
    if (op !== k.op) { k.rect.style.fillOpacity = String(op); k.op = op; }
    if (color !== k.css) { k.rect.style.fill = color; k.css = color; }
  }

  function ensureLayer() {
    if (layer && layer.isConnected) return;
    layer = document.createElementNS(NS, "g");
    layer.setAttribute("class", "live-kb__lights");
    layer.setAttribute("aria-hidden", "true");
    layer.setAttribute("data-glow", cfg.mode);
    /* over the case, where the drawing has one, and under every key */
    const stage = svg.querySelector(".live-kb__stage");
    svg.insertBefore(layer, stage ? stage.nextSibling : svg.firstChild);
    for (const k of keys) { k.rect.style.fillOpacity = "0"; k.op = 0; k.css = ""; layer.appendChild(k.rect); }
  }

  /* The keys, after the keyboard is drawn. placed: [{ g, x, y, w, h, transform, finger, ch, id }]. */
  function rebuild(placed, viewW) {
    keys = []; byCap.clear();
    if (layer) layer.remove();
    layer = null;
    wide = viewW > 0 ? viewW : 1000;
    for (const p of placed) {
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("class", "live-kb__glow");
      rect.setAttribute("x", String(p.x - 5)); rect.setAttribute("y", String(p.y - 5));
      rect.setAttribute("width", String(p.w + 10)); rect.setAttribute("height", String(p.h + 10));
      rect.setAttribute("rx", "9"); rect.setAttribute("ry", "9");
      if (p.transform) rect.setAttribute("transform", p.transform);
      const k = { rect, id: `${p.id}|glow`, cx: p.x + p.w / 2, cy: p.y + p.h / 2, nx: (p.x + p.w / 2) / wide, finger: p.finger, ch: p.ch, a: 0, lit: false, until: 0, blocked: false, css: "", op: 0 };
      keys.push(k); byCap.set(p.g, k);
    }
    if (cfg.mode !== "off" && GLOW_MODES.includes(cfg.mode)) { ensureLayer(); render(performance.now()); }
  }

  function setUnder(alpha, color) {
    if (!under) return;
    under.style.opacity = String(Math.round(alpha * 1000) / 1000);
    if (color) under.style.background = color;
  }
  function ensureUnder() {
    if (under && under.isConnected) return;
    under = document.createElement("span");
    under.className = "live-kb__under";
    under.setAttribute("aria-hidden", "true");
    host.insertBefore(under, host.firstChild);
  }

  /* The light now: { mode, color, color2, brightness, speed, still, under: id|"" , underMode }. */
  function configure(o) {
    cfg = { mode: o.mode, still: !!o.still, under: o.under || "", underMode: o.underMode || "steady" };
    amax = alphaOf(o.brightness);
    c1 = rgbOf(host, o.color || "accent"); c2 = rgbOf(host, o.color2 || "violet");
    cfg.speed = o.speed || "medium";
    cfg.under = o.under ? rgbOf(host, o.under) : null;
    cfg.underAlpha = MAX_ALPHA;
    if (o.heat) heat = o.heat;
    ripples = []; pending = [];
    for (const t of stillTimers) clearTimeout(t);
    stillTimers.clear();
    for (const k of keys) { k.a = 0; k.lit = false; k.blocked = false; guard.stop(k.id, performance.now()); }
    const glow = GLOW_MODES.includes(cfg.mode);
    if (glow) { ensureLayer(); layer.setAttribute("data-glow", cfg.mode); layer.style.display = ""; }
    else if (layer) layer.style.display = "none";
    if (cfg.under) { ensureUnder(); under.style.display = ""; }
    else if (under) under.style.display = "none";
    render(performance.now());
    ensure();
  }

  /* One drawing of every key and the underglow, at the time given. */
  function render(now) {
    if (cfg.under) {
      const breathe = cfg.underMode === "breathing" && !cfg.still;
      const u = breathe ? 0.2 + 0.8 * (0.5 - 0.5 * Math.cos((2 * Math.PI * now) / PERIOD.breathing[cfg.speed || "medium"])) : cfg.underMode === "breathing" ? 0.6 : 1;
      setUnder(cfg.underAlpha * u, css(cfg.under));
    }
    const m = cfg.mode;
    if (!layer || !GLOW_MODES.includes(m)) return;
    if (m === "zones") { for (const k of keys) { const f = FINGER_RGB[k.finger]; paint(k, f ? amax : 0, f ? css(f) : ""); } return; }
    if (m === "heat") { for (const k of keys) { const w = k.ch && heat[k.ch] ? heat[k.ch] : 0; paint(k, amax * w, css(HEAT_RGB)); } return; }
    if (m === "breathing") {
      const u = cfg.still ? 0.6 : 0.2 + 0.8 * (0.5 - 0.5 * Math.cos((2 * Math.PI * now) / PERIOD.breathing[cfg.speed]));
      const col = css(c1), a = amax * u;
      for (const k of keys) paint(k, a, col);
      return;
    }
    if (m === "cycle") {
      const u = cfg.still ? 0.25 : (now % PERIOD.cycle[cfg.speed]) / PERIOD.cycle[cfg.speed];
      const col = css(cycleColor(u));
      for (const k of keys) paint(k, amax * 0.9, col);
      return;
    }
    if (m === "wave") {
      const T = cfg.still ? 0 : now / PERIOD.wave[cfg.speed];
      for (const k of keys) {
        const s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (T - k.nx * 1.1));
        paint(k, amax * (0.35 + 0.65 * s), css(mix(c1, c2, s)));
      }
      return;
    }
    if (m === "ripple" || m === "afterglow") frameRipple(now);
  }

  function frameRipple(now) {
    const dt = Math.min(100, now - (prevT || now)); prevT = now;
    alive = false;
    const after = cfg.mode === "afterglow";
    const sp = after ? { life: AFTERGLOW.life } : RIPPLE[cfg.speed] || RIPPLE.medium;
    const base = after ? AFTERGLOW.rgb : c1;
    ripples = ripples.filter((r) => now - r.t0 < sp.life);
    const col = css(base);
    for (const k of keys) {
      let raw = 0;
      for (const r of ripples) {
        const age = now - r.t0, u = age / sp.life, fade = Math.pow(1 - u, after ? 1.5 : 1.3);
        const d = Math.hypot(k.cx - r.x, k.cy - r.y);
        const v = after ? (d < 1 ? 1 : d < AFTERGLOW.near ? 0.34 : 0) * fade : Math.exp(-(((d - (sp.v * sp.life * reach(u)) / 1000) / RING_W) ** 2)) * fade;
        if (v > raw) raw = v;
      }
      let target = 0;
      if (raw > LIT) {
        if (!k.lit && !k.blocked) {
          const got = guard.light(k.id, now, HOLD_MS, base);
          if (got === "refuse") k.blocked = true; else { k.lit = true; }
        } else if (k.lit) guard.light(k.id, now, HOLD_MS, base);
        if (k.lit) { k.until = now + HOLD_MS; target = raw; }
      } else if (raw < DARK) k.blocked = false;
      if (k.lit && now > k.until && raw < DARK) { k.lit = false; guard.stop(k.id, now); }
      /* While lit a key holds its brightest and fades after, so a ripple
         that passes twice does not flicker between. */
      const goal = k.lit ? Math.max(target, k.a - (now <= k.until ? HOLD_FALL : FALL) * dt) : 0;
      const step = goal > k.a ? RISE * dt : FALL * dt;
      const next = k.a + Math.max(-step, Math.min(step, goal - k.a));
      k.a = next < 0.004 ? 0 : next;
      if (k.a > 0) alive = true;
      paint(k, k.a * amax, col);
    }
  }

  function loop(t) {
    raf = 0;
    if (!moving()) return;
    const eager = (cfg.mode === "ripple" || cfg.mode === "afterglow") && cost < DRAW_MS;
    if (eager || t - last >= FRAME_MS - 2) {
      last = t;
      if (pending.length) takePending(t);
      const began = performance.now();
      render(t);
      cost += (performance.now() - began - cost) / 8;
    }
    raf = requestAnimationFrame(loop);
  }
  function ensure() {
    if (raf || !moving()) return;
    raf = requestAnimationFrame(loop);
  }

  /* The caps pressed since the last frame start a ripple each (at most
     eight alive at once; a press while eight are alive starts none). */
  function takePending(now) {
    const list = pending; pending = [];
    if ((cfg.mode !== "ripple" && cfg.mode !== "afterglow") || cfg.still) return;
    const most = cfg.mode === "afterglow" ? AFTERGLOW.max : MAX_RIPPLES;
    for (const caps of list) for (const cap of caps) {
      const k = byCap.get(cap);
      if (!k) continue;
      /* Ripple starts none while its eight are alive; an afterglow drops its oldest. */
      if (ripples.length >= most) { if (cfg.mode === "ripple") continue; ripples.shift(); }
      ripples.push({ x: k.cx, y: k.cy, t0: now });
    }
  }

  /* A press (the keydown handler's whole share): hand the caps over and
     ask for a frame. With motion reduced a press is a steady glow on the
     key for a moment, asked of the flash guard first. */
  function press(caps) {
    if (cfg.mode !== "ripple" && cfg.mode !== "afterglow") return;
    if (cfg.still) {
      const now = performance.now();
      const base = cfg.mode === "afterglow" ? AFTERGLOW.rgb : c1;
      for (const cap of caps) {
        const k = byCap.get(cap);
        if (!k || isSaturatedRed(base) || guard.light(k.id, now, 200, base) === "refuse") continue;
        paint(k, amax, css(base));
        const t = setTimeout(() => { stillTimers.delete(t); paint(k, 0, k.css); guard.stop(k.id, performance.now()); }, 200);
        stillTimers.add(t);
      }
      return;
    }
    pending.push(caps);
    ensure();
  }

  /* Page hidden: the loop stops; shown again: it starts if something moves. */
  const onVisible = () => { if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } } else { render(performance.now()); ensure(); } };
  document.addEventListener("visibilitychange", onVisible);
  /* A change of theme changes "accent" and "ink". */
  const lastColor = { color: "accent", color2: "violet", under: "" };
  let themeWatch = null;
  if (typeof MutationObserver === "function") {
    themeWatch = new MutationObserver(() => { c1 = rgbOf(host, lastColor.color); c2 = rgbOf(host, lastColor.color2); if (cfg.under) cfg.under = rgbOf(host, lastColor.under); render(performance.now()); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-theme-mode"] });
  }
  const configureKeep = (o) => { lastColor.color = o.color || "accent"; lastColor.color2 = o.color2 || "violet"; lastColor.under = o.under || ""; configure(o); };

  function destroy() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    document.removeEventListener("visibilitychange", onVisible);
    if (themeWatch) themeWatch.disconnect();
    for (const t of stillTimers) clearTimeout(t);
    if (layer) layer.remove();
    if (under) under.remove();
  }

  return { rebuild, configure: configureKeep, press, destroy, setHeat: (h) => { heat = h || {}; render(performance.now()); }, get running() { return !!raf; }, get keys() { return keys.length; } };
}
