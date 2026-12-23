/* Puts the show for a new best on the page and runs it: the layer, the
   card's number, the clear room, the frames and the sound. Loaded by
   fx/best-fireworks.js, which decides whether there is a show at all.

   THE LAYER is the card's own first child, over its ground and under its
   words and buttons, so nothing on the card is covered, and it runs on past
   the card's edges as far as the window does. It takes no clicks and no
   focus and is hidden from a screen reader. Where there is no card it is
   fixed over the page. */

import { planShow, LAND } from "./best-show.js";
import { createShellSky } from "./shell-sky.js";

/* What a layer needs to know of a card: where its speed is and where its
   words end. Anything missing is done without. */
const NUMBER = ".results__title-num, .gx-end__big";
const COLUMN = ".results__title, .results__actions, .results__side, .results__gain, .gx-end__score, .gx-end__stats";

function groundOf(el) {
  const c = document.createElement("canvas"); c.width = c.height = 1;
  const x = c.getContext("2d", { willReadFrequently: true });
  const list = [];
  for (let e = el; e; e = e.parentElement) list.unshift(getComputedStyle(e).backgroundColor);
  x.fillStyle = "#fff"; x.fillRect(0, 0, 1, 1);
  for (const v of list) { x.fillStyle = v; x.fillRect(0, 0, 1, 1); }
  return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

/* About `most` points on the edges of the number as it is drawn, in the
   layer's own measure: the light that leaves it leaves its real shape. */
function numberPoints(el, text, box, most = 150) {
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  const c = document.createElement("canvas"), pad = 4;
  c.width = Math.ceil(r.width) + pad * 2; c.height = Math.ceil(r.height) + pad * 2;
  if (c.width < 12 || c.width * c.height > 1e6) return [];
  const x = c.getContext("2d", { willReadFrequently: true });
  x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  if ("letterSpacing" in x) x.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
  const m = x.measureText(text), up = m.fontBoundingBoxAscent || r.height * 0.8, down = m.fontBoundingBoxDescent || r.height * 0.2;
  x.fillText(text, pad + Math.max(0, r.width - m.width), pad + (r.height - up - down) / 2 + up);
  const d = x.getImageData(0, 0, c.width, c.height).data, W = c.width, all = [];
  const on = (i, j) => d[(j * W + i) * 4 + 3] > 127;
  for (let j = 1; j < c.height - 1; j += 2) for (let i = 1; i < W - 1; i += 2) if (on(i, j) && !(on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1))) all.push([i, j]);
  const by = Math.max(1, all.length / most), out = [];
  for (let k = 0; k < all.length; k += by) { const p = all[Math.floor(k)]; out.push([r.left - box.left + p[0] - pad, r.top - box.top + p[1] - pad]); }
  return out;
}

/* Where the card's words are, line by line, in the layer's measure. */
function wordRects(host, box) {
  const out = [], walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (walk.nextNode() && out.length < 80) {
    const n = walk.currentNode, el = n.parentElement;
    if (!n.nodeValue.trim() || el.closest("button, a.btn, .sr-only, .visually-hidden, details:not([open]) > :not(summary)")) continue;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < box.top + 2000) out.push([r.left - box.left, r.top - box.top, r.width, r.height]);
  }
  return out;
}

/* The clearest room for writing: beside the card's words on a wide
   screen, else under the card, clear of the phone's tab bar. */
function roomFor(host, box, w, h) {
  const card = host.getBoundingClientRect();
  let left = Infinity, right = -Infinity, top = Infinity;
  for (const e of host.querySelectorAll(COLUMN)) { const r = e.getBoundingClientRect(); if (!r.width) continue; left = Math.min(left, r.left); right = Math.max(right, r.right); top = Math.min(top, r.top); }
  if (right > 0) {
    const free = Math.min(card.right, box.left + w) - right;
    if (free >= 240) return { x: right - box.left + 18, y: Math.max(0, top - box.top - 26), w: free - 36, h: 170 };
  }
  const bar = document.querySelector(".bottom-bar, .tab-bar, [data-tab-bar]");
  const br = bar && bar.getBoundingClientRect(), taken = br && br.height && br.top > innerHeight / 2 ? innerHeight - br.top + 10 : 14;
  const y = card.bottom - box.top + 10, room = h - taken - y;
  return room >= 84 ? { x: 14, y, w: w - 28, h: Math.min(room, 230) } : null;
}

/* With no number, the clear space under the host where there is some, else
   the middle of what can be seen of it. */
function middleOf(host, box, w) {
  const r = host.getBoundingClientRect(), top = Math.max(r.top, 60), end = Math.min(r.bottom, innerHeight);
  const y = innerHeight - r.bottom > 320 ? r.bottom + 180 : (top + Math.max(top + 80, end)) / 2;
  return { x: Math.min(w, r.left + r.width / 2 - box.left), y: y - box.top };
}

/* The layer for a card, laid in it; or over the page with none. */
function makeLayer(host) {
  const canvas = document.createElement("canvas");
  canvas.className = "tt-fireworks";
  canvas.setAttribute("aria-hidden", "true");
  const root = document.documentElement, w = root.clientWidth;
  if (!host) {
    canvas.style.cssText = "position:fixed;left:0;top:0;z-index:60;pointer-events:none";
    document.body.appendChild(canvas);
    return { canvas, w, h: innerHeight, free() {} };
  }
  const tf = getComputedStyle(host).transform, rise = tf && tf !== "none" ? new DOMMatrix(tf).m42 : 0;
  const r = host.getBoundingClientRect(), pageTop = r.top - rise + scrollY;
  /* The window's own height, from as far over the card as the page's bars
     stand when the card has come to rest. */
  const over = Math.min(pageTop, w < 640 ? 72 : 150);
  const h = Math.max(320, Math.min(innerHeight, root.scrollHeight - pageTop + over));
  const was = [host.style.position, host.style.isolation];
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.style.isolation = "isolate";
  canvas.style.cssText = `position:absolute;left:${-r.left}px;top:${-over}px;z-index:-1;pointer-events:none;max-width:none;margin:0`;
  host.prepend(canvas);
  return { canvas, w, h, free() { [host.style.position, host.style.isolation] = was; } };
}

/* Begin. `figure` is the number as the card will show it when it lands, and
   `late` how far into the show it is already, in seconds: the number did not
   wait for the modules, and the first shell must open as it lands.
   Returns { plan, over, stop }: `over` settles true when the show played
   to its end, false when it was stopped. */
export function openStage({ host = null, step, say = "", figure = "", seed = (Math.random() * 2 ** 32) >>> 0, still = false, late = 0 } = {}) {
  const { canvas, w, h, free } = makeLayer(host);
  const box = canvas.getBoundingClientRect();
  const num = host && host.querySelector(NUMBER);
  const nr = num && num.getBoundingClientRect();
  const fig = nr && nr.width ? { x: nr.left + nr.width / 2 - box.left, y: nr.top + nr.height / 2 - box.top } : host ? middleOf(host, box, w) : { x: w / 2, y: h * 0.32 };
  const sky = createShellSky(canvas, { ground: groundOf(host || document.body) });
  sky.resize(w, h);
  if (still) {
    if (host) sky.clear(wordRects(host, box));
    sky.still(fig.x, fig.y, Math.max(74, (nr ? nr.height : 90) * 0.95));
    return { plan: null, over: Promise.resolve(true), sky, stop() { canvas.remove(); free(); } };
  }
  const room = (host && roomFor(host, box, w, h)) || (host ? null : { x: w * 0.1, y: h * 0.5, w: w * 0.8, h: Math.min(200, h * 0.3) });
  const plan = planShow(step, { w, h, fig, room: room || { x: 0, y: h * 0.8, w, h: 0 }, say: room ? say : "", seed });
  sky.load(plan, num ? numberPoints(num, figure || num.textContent.trim(), box) : []);

  /* The words' clearing, drawn again when a late line reaches the card. */
  let stale = !!host;
  const seen = host ? new MutationObserver(() => { stale = true; }) : null;
  if (seen) seen.observe(host, { childList: true, subtree: true });
  const settle = () => { if (!stale) return; stale = false; sky.clear(wordRects(host, canvas.getBoundingClientRect())); };
  settle();

  let raf = 0, start = 0, last = 0, done, ended = false, slow = 0;
  const over = new Promise((go) => { done = go; });
  const stats = { frames: 0, long: 0, p95: 0 }, costs = [];
  const end = (whole) => { if (ended) return; ended = true; costs.sort((a, b) => a - b); stats.p95 = Math.round((costs[Math.floor(costs.length * 0.95)] || 0) * 10) / 10; cancelAnimationFrame(raf); removeEventListener("resize", gone); if (seen) seen.disconnect(); canvas.remove(); free(); done(whole); };
  /* A window that changes its shape has moved the card from under the show. */
  const gone = () => { if (Math.abs(document.documentElement.clientWidth - w) > 1) end(false); };
  addEventListener("resize", gone);
  let pressed = false;
  const frame = (now) => {
    if (!canvas.isConnected) { end(false); return; }
    if (!start) { start = now - late * 1000; last = now; }
    const t = (now - start) / 1000, gap = now - last;
    last = now;
    /* Late frames: the show makes itself lighter, twice at the most. */
    if (stats.frames++ > 3) { if (gap > 24) { slow++; stats.long++; } else slow = Math.max(0, slow - 0.34); if (slow > 2.5) { sky.ease(sky.spare + 1); slow = 0; } }
    if (t >= plan.lasts) { end(true); return; }
    const from = performance.now();
    settle();
    sky.draw(t);
    costs.push(performance.now() - from);
    /* The number lands: a small press outward, and back. */
    if (!pressed && t >= LAND && num) { pressed = true; try { num.closest(".results__title, .gx-end__score")?.animate([{ transform: "scale(1)" }, { transform: `scale(${step === "first" ? 1.02 : 1.045})`, offset: 0.3 }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" }); } catch {} }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { plan, over, sky, stats, clock: () => (start ? (performance.now() - start) / 1000 : late), stop: () => end(false) };
}
