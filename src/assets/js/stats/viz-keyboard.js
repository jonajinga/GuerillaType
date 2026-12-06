/* Keyboard heatmap — renders an SVG keyboard and colors each key by
   error-rate, avg key time or mastery. Toggle via the `metric` arg.

   Mastery (release 255, C2) is what Keys at a glance showed, a tile for
   each letter: each letter key is mastered, learning or untyped
   (key-numbers.js, keyMastery), drawn in three tones that the legend
   under the board names, with how many keys are in each.

   Each key is a group (role=button) that takes focus, one at a time:
   the page moves focus with the arrow keys and fills the card under the
   board from it (pages/stats-boot.js), and gives each its name. The key
   the page asks for (`opts.focusKey`) is the one Tab reaches.

   `keys` is stats/key-numbers.js's map: each key's lifetime samples,
   errors and press time, not the adaptive model's capped store, with a
   letter's two cases added together (letterKeys), since the z key is
   pressed for z and, with Shift, for Z. A letter typed in both cases
   gives each case in its tooltip.

   THE KEYBOARD ON YOUR DESK (release 306, WQ7; keyboards/skin.js): with
   `opts.skin` ({ id, vars }, the colors of the keyboard on the desk) the
   board takes that keyboard's case, behind the keys, and a rim of its
   keycap color around each key. Nothing else: no lights, and no key's
   fill, which is the data (or the empty key's own tone) and stays as it
   is, so what a color means and how a label reads do not depend on the
   skin. The key map in Stats is the same board for every skin. */

import { LAYOUTS, NUMPAD_KEYS, layoutRows } from "../engine/layouts.js";
import { inkMix } from "./ink-ramp.js";
import { keyMastery } from "./key-numbers.js";

const GAP = 4;
const isLetter = (ch) => /\p{L}/u.test(ch);

/* The letter keys of a layout, for mastery (key-numbers.js) here and in
   the characters table under the board. */
export function layoutLetters(layout) {
  return [...new Set(layoutRows(LAYOUTS[layout] ? layout : "qwerty").flat().map((c) => c.ch).filter(isLetter))];
}

export function renderKeyboard(svg, keys, opts = {}) {
  const perKey = keys || {};
  const layout = opts.layout || "qwerty";
  const metric = opts.metric || "errorRate"; // errorRate | avgMs | mastery
  /* Rows come from the layout registry as cells with an x position in
     key widths, so an ISO board (one more cap in the bottom row, the
     Backslash cap moved down beside Enter) draws from the same loop as
     an ANSI one. An unknown id falls back to QWERTY inside layoutRows. */
  const full = layoutRows(LAYOUTS[layout] ? layout : "qwerty");
  const isNumpad = layout === "numpad";
  /* Drawn at the width of its own box, so a key's label is its true
     size (plans/quiet.md, standard 3). In a box too narrow for the whole
     board at a legible size (a phone), one layer is drawn at a time: the
     letters with the space bar ("abc"), or everything else ("123"), each
     row closed up and centered, and each key 44 px tall. */
  const avail = Math.max(240, Math.round(opts.width || (svg.parentElement && svg.parentElement.clientWidth) || svg.clientWidth || 640));
  const fullWidest = Math.max(...full.map((r) => r[r.length - 1].x + 1));
  const layered = !isNumpad && !!opts.layer && avail < fullWidest * 34;
  const rows = layered
    ? full.map((r) => r.filter((c) => isLetter(c.ch) === (opts.layer === "abc"))).filter((r) => r.length)
        .map((r, _, all) => { const most = Math.max(...all.map((x) => x.length)); return r.map((c, i) => ({ ...c, x: (most - r.length) / 2 + i })); })
    : full;
  svg.dataset.layered = layered ? opts.layer : "";
  const widest = Math.max(...rows.map((r) => r[r.length - 1].x + 1));
  const KEY_W = isNumpad ? 44 : Math.max(18, Math.min(52, (avail - GAP) / widest - GAP));
  const KEY_H = layered ? 44 : Math.max(34, Math.min(48, KEY_W));
  const spaceRow = !layered || opts.layer === "abc";
  const W = isNumpad
    ? 4 * (KEY_W + GAP) - GAP + 2 * GAP
    : widest * (KEY_W + GAP) + GAP;
  const H = isNumpad
    ? 5 * (KEY_H + GAP) - GAP + 2 * GAP
    : rows.length * (KEY_H + GAP) + (spaceRow ? KEY_H + GAP : 0) + GAP;

  /* Mastery, for every letter key of the layout (the whole board, not
     only the layer drawn, so the legend's counts do not change with
     abc and 123). */
  const letters = isNumpad ? [] : layoutLetters(layout);
  const status = keyMastery(perKey, letters);
  const counts = { mastered: 0, learning: 0, untyped: 0 };
  for (const ch of letters) counts[status[ch]]++;
  /* No letter keys (the number pad): the page offers no Mastery. */
  svg.dataset.letters = String(letters.length);
  svg.dataset.mastered = String(counts.mastered);
  svg.dataset.learning = String(counts.learning);
  svg.dataset.untyped = String(counts.untyped);

  // Compute scores. Threshold drops to 2 samples for visualization (the
  // adaptive engine still uses ≥5 for scoring decisions).
  let max = 0;
  let totalSamples = 0;
  let keysWithData = 0;
  const scores = {};
  for (const ch of Object.keys(perKey)) {
    const e = perKey[ch];
    if (!e || e.n < 1) continue;
    totalSamples += e.n;
    if (e.n < 2) continue;
    keysWithData++;
    /* A key with samples but no press time (every press was the first
       of a run, or followed a long pause) has no speed to color. */
    if (metric === "mastery") continue;
    if (metric !== "errorRate" && !(e.timedMs > 0 && e.timedN > 0)) continue;
    const v = metric === "errorRate" ? (e.errors / e.n) : (e.timedMs / e.timedN);
    scores[ch] = v;
    if (v > max) max = v;
  }
  // Expose summary for the caller to render alongside.
  svg.dataset.totalSamples = String(totalSamples);
  svg.dataset.keysWithData = String(keysWithData);

  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", isNumpad ? "kb__svg kb__svg--numpad" : "kb__svg");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", `Keyboard, colored by ${metric === "errorRate" ? "errors" : metric === "mastery" ? "mastery" : "speed"}. The arrow keys move from key to key.`);
  svg.dataset.metric = metric;
  svg.innerHTML = "";
  /* The desk keyboard's colors: custom properties on the board (--kbs-*)
     and the case, the first thing drawn. */
  const skin = opts.skin && opts.skin.vars && Object.keys(opts.skin.vars).length ? opts.skin : null;
  for (const name of [...svg.style]) if (name.startsWith("--kbs-")) svg.style.removeProperty(name);
  if (skin) {
    for (const [name, value] of Object.entries(skin.vars)) svg.style.setProperty(name, value);
    svg.dataset.skin = skin.id;
    svg.appendChild(el("rect", { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, class: "kb__case" }));
  } else delete svg.dataset.skin;
  /* A key's rim, in its keycap color, under the key. */
  const rim = (g, x, y, w, h, kind) => { if (skin) g.appendChild(el("rect", { x: x - 1.5, y: y - 1.5, width: w + 3, height: h + 3, rx: 5, class: `kb__rim kb__rim--${kind}` })); };
  /* One key the page can reach with Tab: the one asked for, or the first
     drawn (keyGroup, below). */
  let tabbed = null;
  const keyGroup = (ch) => {
    const g = el("g", { class: "kb__keygroup", role: "button", tabindex: "-1", "data-ch": ch });
    if (status[ch]) g.setAttribute("data-status", status[ch]);
    if (tabbed == null && (opts.focusKey == null || opts.focusKey === ch)) { tabbed = g; g.setAttribute("tabindex", "0"); }
    return g;
  };
  /* A key's tone in the mastery coloring is its data-status, in CSS
     (stats-summary.css); the other colorings paint a fill inline. */
  const tone = (rect, ch) => { if (metric === "mastery" && status[ch]) rect.setAttribute("data-status", status[ch]); };

  if (isNumpad) {
    // The pad is drawn from its physical geometry rather than from the
    // derived row strings: the 0 cap is two columns wide, + and Enter
    // are two rows tall, and the top row starts in column 1. A numpad
    // has no spacebar, so none is drawn.
    for (const k of NUMPAD_KEYS) {
      const w = (k.w || 1) * (KEY_W + GAP) - GAP;
      const h = (k.h || 1) * (KEY_H + GAP) - GAP;
      const x = GAP + k.col * (KEY_W + GAP);
      const y = GAP + k.row * (KEY_H + GAP);
      const v = scores[k.ch];
      const g = keyGroup(k.ch);
      const rect = el("rect", { x, y, width: w, height: h, class: "kb__key", "data-ch": k.ch });
      if (v != null) rect.style.fill = mix(max > 0 ? Math.min(1, v / max) : 0);
      tone(rect, k.ch);
      const lbl = el("text", { x: x + w / 2, y: y + h / 2, class: "kb__keylabel" });
      lbl.textContent = k.label || k.ch;
      rim(g, x, y, w, h, "a");
      g.appendChild(rect);
      g.appendChild(lbl);
      g.setAttribute("data-tip", tipFor(k.label || k.ch, perKey[k.ch]));
      svg.appendChild(g);
    }
    if (!tabbed) { const first = svg.querySelector(".kb__keygroup"); if (first) first.setAttribute("tabindex", "0"); }
    return;
  }

  rows.forEach((row, ri) => {
    row.forEach((cell) => {
      const ch = cell.ch;
      const x = cell.x * (KEY_W + GAP) + GAP;
      const y = ri * (KEY_H + GAP) + GAP;
      const v = scores[ch];
      let fill = null;
      if (v != null) {
        // Even when max is 0 (perfect run), tint with the low-end "good"
        // color so users see the heatmap is actually populated.
        const t = max > 0 ? Math.min(1, v / max) : 0;
        fill = mix(t);
      }
      const g = keyGroup(ch);
      const rect = el("rect", {
        x, y, width: KEY_W, height: KEY_H,
        class: "kb__key",
        "data-ch": ch,
        "data-code": cell.code,
      });
      // Inline style beats the .kb__key CSS rule's fill, which would
      // otherwise override an SVG fill attribute.
      if (fill) rect.style.fill = fill;
      tone(rect, ch);
      const lbl = el("text", { x: x + KEY_W / 2, y: y + KEY_H / 2, class: "kb__keylabel" });
      lbl.textContent = ch;
      rim(g, x, y, KEY_W, KEY_H, "a");
      g.appendChild(rect);
      g.appendChild(lbl);
      // Tooltip via data-tip so the site's tippy.js layer renders
      // it instead of the browser's native SVG <title> chrome.
      g.setAttribute("data-tip", tipFor(ch === " " ? "space" : ch, perKey[ch]));
      svg.appendChild(g);
    });
  });

  if (!spaceRow) {
    if (!tabbed) { const first = svg.querySelector(".kb__keygroup"); if (first) first.setAttribute("tabindex", "0"); }
    return;
  }
  // Space bar
  const spaceY = rows.length * (KEY_H + GAP) + GAP;
  const spaceW = (KEY_W + GAP) * 5 - GAP;
  const spaceX = layered ? (W - spaceW) / 2 : (KEY_W + GAP) * 4 + GAP;
  const spV = scores[" "];
  const spaceFill = spV != null && max > 0 ? mix(Math.min(1, spV / max)) : null;
  const sg = keyGroup(" ");
  const sp = el("rect", { x: spaceX, y: spaceY, width: spaceW, height: KEY_H, class: "kb__key", "data-ch": " " });
  if (spaceFill) sp.style.fill = spaceFill;
  sg.setAttribute("data-tip", tipFor("space", perKey[" "]));
  rim(sg, spaceX, spaceY, spaceW, KEY_H, "s");
  sg.appendChild(sp);
  const splbl = el("text", { x: spaceX + spaceW / 2, y: spaceY + KEY_H / 2, class: "kb__keylabel" });
  splbl.textContent = "space";
  sg.appendChild(splbl);
  svg.appendChild(sg);
  if (!tabbed) { const first = svg.querySelector(".kb__keygroup"); if (first) first.setAttribute("tabindex", "0"); }
}

function tipFor(label, e) {
  if (!e) return `<strong>${label}</strong><br>No samples yet`;
  const parts = [
    `${e.n.toLocaleString()} ${e.n === 1 ? "sample" : "samples"}`,
    `${e.errors.toLocaleString()} ${e.errors === 1 ? "error" : "errors"} (${(e.errorRate * 100).toFixed(1)}%)`,
  ];
  if (e.avgMs > 0) parts.push(`${e.avgMs} ms on average`);
  const one = (name, c) => `${name}: ${c ? c.n.toLocaleString() : 0} ${c && c.n === 1 ? "sample" : "samples"}${c && c.avgMs > 0 ? `, ${c.avgMs} ms` : ""}`;
  const split = e.cases ? `<br>${one(label, e.cases.lower)}<br>${one(`${label.toUpperCase()} with Shift`, e.cases.upper)}` : "";
  return `<strong>${label}</strong><br>${parts.join(" · ")}${split}`;
}

function mix(t) {
  /* 0 = clean, 1 = the worst key on the board, painted as ink mixed
     into the inset paper tone. The old three-stop sage -> persimmon ->
     red gradient was hard-coded RGB, so it ignored the theme and
     carried the pre-2026-10 palette. The top of the ramp stops at 78%
     ink: the key's label sits on top of this fill (.kb__keylabel in
     keyboard.css draws a paper halo behind it) and a 100% fill would
     swallow it. */
  const k = Math.max(0, Math.min(1, t));
  return inkMix(6 + k * 72);
}
function el(tag, attrs = {}) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  return e;
}
