#!/usr/bin/env node
/* check-cursor-fit: every cursor stands where the letters stand, in every
   typing font and at every text size (the owner's report of December 7,
   2026: "Some cursors look too small and too low when using different
   size fonts and different font styles").

   Fonts differ in where their capitals, ascenders and descenders sit in
   the box a letter is given, and the text size and the line height move
   that box, so cursor shapes placed by fixed em numbers landed low or
   short in some fonts. engine/cursor-fit.js now measures the font and
   typing-surface.css places every shape from it. This gate measures the
   other way round, without that module's arithmetic: the baseline comes
   from the page itself (a zero-size inline-block probe in the letter's
   line), the ink of the letters from a canvas ("Hdgp": the tallest
   letters to the lowest), and the cursor's box from its own rect.

   For every typing font the site offers (the registry behind Settings'
   picker), at the smallest, the default and the largest text size, at
   1440 and 390 wide, and for the line, block, outline and underline
   cursors and a Supply Depot cursor (the pencil):
     - the line cursor's top is within 8 percent of the font size of the
       top of the letters, and its bottom within 8 percent of their bottom;
     - the block and the outline are the same box;
     - the underline sits within 8 percent of the baseline;
     - the pencil's drawing (its inked rows, not the empty cell around
       them) spans the same box.
   Then in three fonts the line height at its two ends moves nothing; the
   pace cursor takes the same box; the tape's cursor does; and the
   cursor's height options keep their meaning (a capital's height resting
   on the baseline, the whole line). Last, in both themes, every shape
   Settings offers, standing on the first letter before a key is pressed,
   lies inside what the words box and its ancestors let show, and on a
   Pixel 7 and an iPhone 14 as Playwright describes them, the left edge of
   every shape that has ink there is painted, compared on the screen. And
   on a phone with its keyboard open, the cursor's line and the next line
   stay whole in view, and one cursor shows (F). And at the start of the
   text, in every font and every cursor height, no shape is cut (G). A cursor from the Shop
   stands in one place and whole over every shape (H).

   A family from fonts.bunny.net that the machine cannot reach is drawn
   in the fallback stack, and is measured as drawn; the count of faces
   that really loaded is printed.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-cursor-fit.mjs
          (npm run cursor-fit; needs _site served, an OG_SKIP=1 build is fine)
   CURSOR_FIT_ONLY=a,b limits it to those font ids. */
import { chromium } from "./lib/gate-browser.mjs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";
import { TYPING_FONTS } from "../src/assets/js/engine/typing-fonts.js";
import { CURSOR_SHAPES, CURSOR_HEIGHTS } from "../src/assets/js/util/cursor-look.js";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const ONLY = (process.env.CURSOR_FIT_ONLY || "").split(",").filter(Boolean);
const TOL = 0.08;
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const SIZES = [1.2, 1.8, 3.2];     // Settings' slider: its smallest, its default, its largest (rem)
const WIDTHS = [1440, 390];
const fonts = TYPING_FONTS.filter((f) => !ONLY.length || ONLY.includes(f.id));

const browser = await chromium.launch();

/* In the page: wear a font and a size, wait for them to settle, then
   measure every shape against the letters. */
async function settle(p, id, rem, lh) {
  await p.evaluate(async ([id, rem, lh]) => {
    window.applyTypingFont(id);
    const root = document.documentElement.style;
    root.setProperty("--fs-typing", rem + "rem");
    if (lh) root.setProperty("--text-lh", String(lh)); else root.removeProperty("--text-lh");
    const t = document.getElementById("tt-text");
    const cs = getComputedStyle(t);
    try { await Promise.race([document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, "Hdgp"), new Promise((r) => setTimeout(r, 12000))]); } catch {}
    try { await document.fonts.ready; } catch {}
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => setTimeout(r, 60));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    /* A face arriving late re-measures the page a frame or two on; wait
       until the cursor's box and the fit numbers hold still. */
    const seen = () => { const c = t.querySelector(".tt-caret"); const q = c.getBoundingClientRect(); return [t.style.getPropertyValue("--tt-gh"), t.style.getPropertyValue("--tt-gt"), q.top, q.height, getComputedStyle(t).fontFamily].join("|"); };
    let last = "", still = 0;
    for (let i = 0; i < 160 && still < 5; i++) {
      await new Promise((r) => setTimeout(r, 50));
      const now = seen();
      still = now === last ? still + 1 : 0;
      last = now;
    }
  }, [id, rem, lh || 0]);
}

const MEASURE = async ({ shapes, depot, pace }) => {
  const t = document.getElementById("tt-text");
  const stage = document.getElementById("tt-stage");
  const r = window.__tt.renderer;
  const chars = [...t.querySelectorAll(".tt-char")];
  const ch = chars[Math.min(window.__tt.cursor || 0, chars.length - 1)];
  const cs = getComputedStyle(t);
  const fs = parseFloat(cs.fontSize);
  /* The letters' own ink, from the font actually in use. */
  const g = document.createElement("canvas").getContext("2d");
  g.font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = g.measureText("Hdgp");
  /* The baseline of the letter's line, from the layout itself. */
  const probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
  ch.parentNode.insertBefore(probe, ch);
  const baseline = probe.getBoundingClientRect().bottom;
  probe.remove();
  const box = { top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent, base: baseline, fs, cap: g.measureText("H").actualBoundingBoxAscent };
  const rect = (el) => { const q = el.getBoundingClientRect(); return { top: q.top, bottom: q.bottom, h: q.height, left: q.left }; };
  const caret = () => t.querySelector(".tt-caret:not(.tt-caret--trail)");
  const out = { box, shapes: {}, face: document.fonts.check(`${cs.fontSize} ${cs.fontFamily}`) };
  for (const s of shapes) {
    r.setCaretStyle(s);
    await new Promise((q) => requestAnimationFrame(q));
    out.shapes[s] = rect(caret());
  }
  if (pace) {
    const e = document.createElement("span");
    e.className = "tt-pace-caret tt-pace-caret--" + pace;
    e.style.cssText = "opacity:1";
    t.appendChild(e);
    const k = (window.__tt.cursor || 0) * 4;
    e.style.transform = `translate(${r._innerOffX + r._pos[k]}px, ${r._innerOffY + r._pos[k + 1] - (r.scrollPx || 0)}px)`;
    out.pace = rect(e);
    e.remove();
  }
  if (depot) {
    r.setCaretStyle("line");
    const D = await import("/assets/js/util/depot-cursor.js");
    D.showDepotCursor(stage, depot);
    for (let i = 0; i < 80 && !(stage.hasAttribute("data-depot-cursor") && stage.style.getPropertyValue("--dc-k")); i++) await new Promise((q) => setTimeout(q, 50));
    await new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q)));
    const q = rect(caret());
    const k = parseFloat(stage.style.getPropertyValue("--dc-k")), tt = parseFloat(stage.style.getPropertyValue("--dc-t"));
    out.depot = { drawn: stage.hasAttribute("data-depot-cursor"), top: q.top + q.h * tt, bottom: q.top + q.h * tt + q.h / k, k, t: tt };
    D.showDepotCursor(stage, "");
    r.setCaretStyle("line");
    await new Promise((q2) => requestAnimationFrame(q2));
  }
  return out;
};

/* The verdicts, in the node side, so one rule reads the same everywhere. */
function verdict(m, { depot = true, pace = false } = {}) {
  const tol = TOL * m.box.fs, bad = [];
  const top = (name, y, want) => { if (!(Math.abs(y - want) <= tol)) bad.push(`${name} top ${(y - want).toFixed(1)}px off`); };
  const bot = (name, y, want) => { if (!(Math.abs(y - want) <= tol)) bad.push(`${name} bottom ${(y - want).toFixed(1)}px off`); };
  for (const s of ["line", "block", "outline"]) {
    const q = m.shapes[s];
    if (!q) continue;
    top(s, q.top, m.box.top);
    bot(s, q.bottom, m.box.bottom);
  }
  if (m.shapes.underline) top("underline", m.shapes.underline.top, m.box.base);
  if (depot && m.depot) {
    if (!m.depot.drawn) bad.push("the pencil was not drawn");
    else { top("pencil", m.depot.top, m.box.top); bot("pencil", m.depot.bottom, m.box.bottom); }
  }
  if (pace && m.pace) { top("pace", m.pace.top, m.box.top); bot("pace", m.pace.bottom, m.box.bottom); }
  return bad;
}

async function openPractice(width, url = "/practice/?mode=words&words=30", opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, serviceWorkers: "block", ...opts });
  await ctx.addInitScript(() => { try { localStorage.setItem("tt:theme", "dark"); } catch {} });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.renderer && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.waitForTimeout(150);
  return { ctx, p };
}

/* A. every font, every size, both widths. */
console.log(`A. Every typing font (${fonts.length}) at ${SIZES.join(", ")} rem, ${WIDTHS.join(" and ")} px wide`);
const worst = new Map();
let faces = 0;
for (const width of WIDTHS) {
  const { ctx, p } = await openPractice(width);
  for (const f of fonts) {
    const bad = [];
    let face = false;
    for (const rem of SIZES) {
      await settle(p, f.id, rem);
      const m = await p.evaluate(MEASURE, { shapes: ["line", "block", "outline", "underline"], depot: "cursor-pencil" });
      face = face || m.face;
      for (const b of verdict(m)) bad.push(`${width}px ${rem}rem ${b}`);
    }
    if (face && width === WIDTHS[0]) faces++;
    if (bad.length) worst.set(f.id, [...(worst.get(f.id) || []), ...bad]);
  }
  await ctx.close();
}
for (const f of fonts) {
  const bad = worst.get(f.id) || [];
  chk(!bad.length, `A. ${f.id}: the line, block, outline, underline and pencil cursors stand on the letters`, bad.slice(0, 4).join("; "));
}
console.log(`  (${faces} of ${fonts.length} families drawn in their own face on this machine; the rest in the fallback stack)`);

/* B. the line height, the pace cursor and the tape. */
console.log("B. Line height, the pace cursor and the tape");
for (const id of ["jetbrains-mono", "inter", "eb-garamond"].filter((x) => fonts.some((f) => f.id === x) || !ONLY.length)) {
  for (const width of WIDTHS) {
    const { ctx, p } = await openPractice(width);
    const bad = [];
    for (const lh of [1, 1.55, 2.6]) {
      await settle(p, id, 1.8, lh);
      const m = await p.evaluate(MEASURE, { shapes: ["line", "block", "underline"], depot: "cursor-pencil", pace: "thick" });
      for (const b of verdict(m, { pace: true })) bad.push(`line height ${lh} ${b}`);
    }
    chk(!bad.length, `B. ${id} at ${width}px: the line height moves no cursor off the letters, the pace cursor included`, bad.slice(0, 4).join("; "));
    await ctx.close();
  }
}
for (const id of ["jetbrains-mono", "inter"].filter((x) => fonts.some((f) => f.id === x) || !ONLY.length)) {
  const { ctx, p } = await openPractice(1440);
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { prof.preferences = prof.preferences || {}; prof.preferences.tapeDisplay = true; prof.preferences.tapeMargin = 40; return prof; });
  });
  await p.goto(BASE + "/practice/?mode=time&duration=60");
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.renderer && window.__tt.target);
  await p.waitForTimeout(200);
  const tape = await p.evaluate(() => document.getElementById("tt-text").classList.contains("tt-text--tape"));
  await settle(p, id, 1.8);
  const m = await p.evaluate(MEASURE, { shapes: ["line", "block", "outline", "underline"], depot: "cursor-pencil" });
  const bad = tape ? verdict(m) : ["the tape was not on"];
  chk(!bad.length, `B. ${id}: the tape's cursors stand on the letters`, bad.slice(0, 4).join("; "));
  await ctx.close();
}

/* H. a cursor from the Shop is worn over a shape, and that shape passes
   nothing on: not its shift down, its cut or mask, nor None's hiding (the
   owner's report of December 22, 2026: the Brass cursor hung almost a line
   low over Underline). Every shape, in lines and on the tape. */
console.log("H. A Shop cursor over every shape");
for (const tapeOn of [false, true]) {
  const { ctx, p } = await openPractice(1440);
  await settle(p, "jetbrains-mono", 1.8);
  const got = await p.evaluate(async ([shapes, tapeOn]) => {
    const stage = document.getElementById("tt-stage"), t = document.getElementById("tt-text");
    if (tapeOn) t.classList.add("tt-text--tape");
    const D = await import("/assets/js/util/depot-cursor.js");
    D.showDepotCursor(stage, "cursor-brass");
    for (let i = 0; i < 80 && !(stage.hasAttribute("data-depot-cursor") && stage.style.getPropertyValue("--dc-k")); i++) await new Promise((q) => setTimeout(q, 50));
    const out = {};
    for (const s of shapes) {
      window.__tt.renderer.setCaretStyle(s);
      await new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q)));
      const e = t.querySelector(".tt-caret:not(.tt-caret--trail)"), q = e.getBoundingClientRect(), cs = getComputedStyle(e);
      const at = [...t.querySelectorAll(".tt-char")][window.__tt.cursor || 0].getBoundingClientRect().left;
      out[s] = { off: (q.left + q.right) / 2 - at, x: q.left, y: q.top, w: q.width, h: q.height, seen: cs.visibility === "visible" && cs.display !== "none", cut: cs.clipPath !== "none" || (cs.maskImage || "none") !== "none", img: /url\(/.test(cs.backgroundImage) };
    }
    return out;
  }, [CURSOR_SHAPES, tapeOn]);
  const want = got.line, bad = [];
  for (const s of CURSOR_SHAPES) {
    const q = got[s];
    if (["x", "y", "w", "h"].some((k) => Math.abs(q[k] - want[k]) > 0.5)) bad.push(`over ${s} it is ${(q.y - want.y).toFixed(1)}px down and ${(q.x - want.x).toFixed(1)}px across`);
    if (Math.abs(q.off) > 1) bad.push(`over ${s} its middle is ${q.off.toFixed(1)}px from the letter's edge`);
    if (!q.seen) bad.push(`over ${s} it is hidden`);
    if (q.cut) bad.push(`over ${s} it is cut`);
    if (!q.img) bad.push(`over ${s} its drawing is not there`);
  }
  chk(!bad.length, `H. the Brass cursor stands in one place, whole, over each of the ${CURSOR_SHAPES.length} shapes${tapeOn ? ", on the tape" : ""}`, bad.join("; "));
  await ctx.close();
}

/* C. the height options keep their meaning: a capital's height resting on
   the baseline, and the whole line. */
console.log("C. The height options");
for (const id of ["jetbrains-mono", "inter"].filter((x) => fonts.some((f) => f.id === x) || !ONLY.length)) {
  for (const width of WIDTHS) {
    const { ctx, p } = await openPractice(width);
    await p.evaluate(async () => {
      document.getElementById("tt-stage").setAttribute("data-cursor-look", "h-letter");
    });
    await settle(p, id, 1.8);
    const m = await p.evaluate(MEASURE, { shapes: ["line", "block"], depot: null });
    const tol = TOL * m.box.fs, bad = [];
    for (const s of ["line", "block"]) {
      const q = m.shapes[s];
      if (Math.abs(q.bottom - m.box.base) > tol) bad.push(`${s} bottom ${(q.bottom - m.box.base).toFixed(1)}px off the baseline`);
      if (Math.abs(q.h - m.box.cap) > tol) bad.push(`${s} is ${q.h.toFixed(1)}px high, a capital is ${m.box.cap.toFixed(1)}`);
    }
    await p.evaluate(() => document.getElementById("tt-stage").setAttribute("data-cursor-look", "h-line"));
    await p.waitForTimeout(80);
    const l = await p.evaluate(MEASURE, { shapes: ["line"], depot: null });
    const lh = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById("tt-text")).lineHeight));
    const q = l.shapes.line, mid = (l.box.top + l.box.bottom) / 2;
    if (Math.abs(q.h - lh) > tol) bad.push(`the line cursor is ${q.h.toFixed(1)}px high, the line ${lh.toFixed(1)}`);
    if (Math.abs((q.top + q.bottom) / 2 - mid) > tol) bad.push(`the line cursor's middle is ${((q.top + q.bottom) / 2 - mid).toFixed(1)}px off the letters'`);
    chk(!bad.length, `C. ${id} at ${width}px: Letter height and Full line keep their meaning`, bad.join("; "));
    await ctx.close();
  }
}

/* D. The cursor at the first letter is seen whole (the owner's report of
   December 10, 2026: before the first key, an I-beam at the start of the
   text showed as a thin bracket, its left half cut off by the words box).
   The first letter stands on the box's left edge, and the shapes centred
   on the gap before a letter reach past it. For every shape Settings
   offers, in both themes, the cursor's box must lie inside what every
   ancestor lets show: an ancestor that clips an axis (overflow other than
   visible) bounds the cursor on that axis, and a mask bounds it where the
   mask is clipped to the box (any mask-clip but no-clip) or not tiled
   along that axis. A mask counts as a clip on both axes whatever its
   mask-clip says, since Safari ignores no-clip. */
console.log("D. The cursor at the first letter is seen whole, every shape");
const SHAPES = CURSOR_SHAPES.filter((s) => s !== "none");
const SEEN = async (shapes) => {
  const t = document.getElementById("tt-text");
  const R = window.__tt.renderer;
  const caret = () => t.querySelector(".tt-caret:not(.tt-caret--trail)");
  const bounds = (el) => {
    const b = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity };
    for (let a = el.parentElement; a; a = a.parentElement) {
      const cs = getComputedStyle(a), q = a.getBoundingClientRect();
      const mask = (cs.maskImage || cs.webkitMaskImage || "none") !== "none";
      /* A mask clips to its box on both axes in every browser that
         ignores mask-clip:no-clip, Safari among them, and so every
         browser on an iPhone (release 383 relied on no-clip, and the
         owner's iPhone still cut the cursor): count it as a clip. */
      const x = cs.overflowX !== "visible" || mask;
      const y = cs.overflowY !== "visible" || mask;
      if (x && a !== document.documentElement && a !== document.body) { b.left = Math.max(b.left, q.left); b.right = Math.min(b.right, q.right); }
      if (y && a !== document.documentElement && a !== document.body) { b.top = Math.max(b.top, q.top); b.bottom = Math.min(b.bottom, q.bottom); }
      /* A clip-path inset bounds every side by its own amount (the words
         box leaves room above its first line this way, release 432). Any
         other clip-path counts as the box. */
      if (cs.clipPath && cs.clipPath !== "none") {
        const m = /^inset\(([^)]*?)(?:\s+round[^)]*)?\)$/.exec(cs.clipPath.trim());
        const px = (v, size) => (/%$/.test(v) ? parseFloat(v) / 100 * size : parseFloat(v));
        let t = 0, r = 0, bt = 0, l = 0;
        if (m) {
          const v = m[1].trim().split(/\s+/);
          const [v0, v1 = v0, v2 = v0, v3 = v1] = v;
          t = px(v0, q.height); r = px(v1, q.width); bt = px(v2, q.height); l = px(v3, q.width);
          if ([t, r, bt, l].some((n) => !Number.isFinite(n))) t = r = bt = l = 0;
        }
        b.top = Math.max(b.top, q.top + t); b.bottom = Math.min(b.bottom, q.bottom - bt);
        b.left = Math.max(b.left, q.left + l); b.right = Math.min(b.right, q.right - r);
      }
    }
    /* The page's own sides: html and body clip at the window. */
    b.left = Math.max(b.left, 0); b.right = Math.min(b.right, document.documentElement.clientWidth);
    return b;
  };
  const out = [];
  for (const s of shapes) {
    R.setCaretStyle(s);
    await new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q)));
    const c = caret(), q = c.getBoundingClientRect(), b = bounds(c);
    const off = [];
    if (q.left < b.left - 0.5) off.push(`${(b.left - q.left).toFixed(1)}px cut on the left`);
    if (q.right > b.right + 0.5) off.push(`${(q.right - b.right).toFixed(1)}px cut on the right`);
    if (q.top < b.top - 0.5) off.push(`${(b.top - q.top).toFixed(1)}px cut at the top`);
    if (q.bottom > b.bottom + 0.5) off.push(`${(q.bottom - b.bottom).toFixed(1)}px cut at the bottom`);
    if (off.length) out.push(`${s}: ${off.join(", ")}`);
  }
  R.setCaretStyle("line");
  return { cursor: window.__tt.cursor || 0, out };
};
for (const theme of ["dark", "light"]) {
  for (const width of WIDTHS) {
    const { ctx, p } = await openPractice(width, "/practice/?mode=words&words=30", {});
    if (theme === "light") {
      await ctx.addInitScript(() => { try { localStorage.setItem("tt:theme", "light"); } catch {} });
      await p.reload();
      await p.waitForSelector('#tt-stage[data-state="ready"]');
      await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.renderer);
      await p.waitForTimeout(150);
    }
    const bad = [];
    for (const id of ["jetbrains-mono", "inter", "eb-garamond"].filter((x) => fonts.some((f) => f.id === x))) {
      for (const rem of [SIZES[1], SIZES[2]]) {
        await settle(p, id, rem);
        const m = await p.evaluate(SEEN, SHAPES);
        if (m.cursor !== 0) bad.push(`the cursor was at ${m.cursor}, not the first letter`);
        for (const o of m.out) bad.push(`${id} ${rem}rem ${o}`);
      }
    }
    chk(!bad.length, `D. ${theme}, ${width}px: every cursor shape (${SHAPES.length}) at the first letter lies inside what its box lets show`, bad.slice(0, 4).join("; "));
    await ctx.close();
  }
}

/* E. On a phone, as painted (the owner's report of December 10, 2026,
   after release 383: still cut on a phone). Each phone as Playwright
   describes it (its size, scale, touch), the home page, both themes, and
   every shape with ink on its left edge: the strip of the screen under
   the cursor's first two pixels is captured with the cursor drawn and
   again with it hidden, and the two must differ, which they cannot if
   anything cut that edge away. Blinking is held still for it. */
console.log("E. On a phone, the cursor's left edge is painted at the first letter");
const { devices } = await import("playwright");
const INKED = ["line", "thin", "thick", "ibeam", "double", "block", "half", "outline", "box", "bracket", "underline"];
for (const name of ["Pixel 7", "iPhone 14"]) {
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...devices[name], serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
    await p.goto(BASE + "/");
    await p.waitForSelector('#tt-stage[data-state="ready"]');
    await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.renderer && document.fonts.status === "loaded");
    await p.waitForTimeout(300);
    const bad = [];
    for (const s of INKED) {
      const box = await p.evaluate(async (s) => {
        window.__tt.renderer.setCaretStyle(s);
        const c = document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)");
        c.style.animation = "none"; c.style.opacity = "1"; c.style.visibility = "visible";
        await new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q)));
        const r = c.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height, cursor: window.__tt.cursor || 0 };
      }, s);
      if (box.cursor !== 0) { bad.push(`the cursor was at ${box.cursor}`); break; }
      const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(2, box.w), height: Math.max(1, box.h) };
      const shown = await p.screenshot({ clip });
      await p.evaluate(() => { document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)").style.visibility = "hidden"; });
      await p.evaluate(() => new Promise((q) => requestAnimationFrame(() => requestAnimationFrame(q))));
      const hidden = await p.screenshot({ clip });
      await p.evaluate(() => { const c = document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)"); c.style.visibility = ""; c.style.animation = ""; c.style.opacity = ""; });
      if (shown.equals(hidden)) bad.push(`${s}: nothing painted at its left edge (x ${box.x.toFixed(1)})`);
    }
    chk(!bad.length, `E. ${name}, ${theme}: every shape with a left edge paints it at the first letter (${INKED.length} shapes)`, bad.slice(0, 5).join("; "));
    await ctx.close();
  }
}

/* F. The next line in view (the owner's report of December 11, 2026, an
   iPhone with its keyboard open: "Users need to be able to see the next
   line at all times"). A headless browser opens no keyboard, so the
   visual viewport is made shorter by a keyboard's height, as the phone's
   is, and told it changed. At 320x568, 375x667 and 390x844 with a
   keyboard of 300 px, and at 320x568 with one of 380 (the keyboard and
   Safari's bar above it), in a word test, a quote, a poem (a stanza's
   gap) and zen, before the first
   key and after four lines typed:
     - the cursor's line lies whole below the header, inside the box and
       above the keyboard;
     - the next line lies whole inside the box, above the fade over its
       last line, and above the keyboard;
     - no line is cut by the box's top: the box's top falls between two
       lines (the lines slide by a whole line, not by a letter's height);
     - the typist's cursor shows once (a ghost or pace cursor is a second
       cursor by choice and not counted), and no ancestor of it carries a
       mask. */
console.log("F. With the phone's keyboard open, the cursor's line and the next are in view");
const F_CASES = [[320, 568, 300], [375, 667, 300], [390, 844, 300], [320, 568, 380]];
const F_MODES = [["words", "/practice/?mode=time&duration=60"], ["quote", "/practice/?mode=quote"], ["poem", "/practice/?mode=poem"], ["zen", "/practice/?mode=zen"]];
for (const [w, h, kb] of F_CASES) {
  for (const [mode, url] of F_MODES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await ownKeyboard(ctx, BASE);
    await ctx.addInitScript(() => {
      const real = window.visualViewport;
      const fake = new EventTarget();
      let vh = null;
      Object.defineProperty(fake, "height", { get: () => (vh == null ? real.height : vh) });
      Object.defineProperty(fake, "width", { get: () => real.width });
      Object.defineProperty(fake, "offsetTop", { get: () => 0 });
      Object.defineProperty(fake, "offsetLeft", { get: () => 0 });
      Object.defineProperty(fake, "scale", { get: () => 1 });
      Object.defineProperty(window, "visualViewport", { get: () => fake });
      window.__setVV = (x) => { vh = x; fake.dispatchEvent(new Event("resize")); };
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
    await p.goto(BASE + url);
    await p.waitForSelector(".tt-char");
    await p.waitForFunction(() => window.__tt && typeof window.__tt.target === "string" && window.__tt.target.length > 0, null, { timeout: 15000 });
    await p.focus("#tt-input");
    await p.evaluate((kb) => window.__setVV(window.innerHeight - kb), kb);
    await p.waitForTimeout(500);
    const look = () => p.evaluate(() => {
      const vvh = window.visualViewport.height;
      /* The lines show inside the still layer that holds them (the box
         keeps room above it for a tall cursor). */
      const box = (document.querySelector("#tt-text .tt-text__view") || document.querySelector("#tt-text")).getBoundingClientRect();
      const head = document.querySelector(".site-header");
      const hb = head ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
      const caret = document.querySelector("#tt-text .tt-caret:not(.tt-caret--trail)");
      const kr = caret.getBoundingClientRect();
      const rects = [...document.querySelectorAll("#tt-text .tt-char")].map((c) => c.getBoundingClientRect()).filter((r) => r.height > 0);
      const lines = [];
      for (const r of rects) {
        const l = lines.find((x) => Math.abs(x.top - r.top) < 3);
        if (l) l.bottom = Math.max(l.bottom, r.bottom); else lines.push({ top: r.top, bottom: r.bottom });
      }
      lines.sort((a, b) => a.top - b.top);
      const mid = kr.top + kr.height / 2;
      const ci = lines.findIndex((l) => mid >= l.top - 4 && mid <= l.bottom + 4);
      const cur = lines[ci], next = lines[ci + 1];
      const fadeTop = box.top + box.height * 0.75;
      /* The typist's own cursor: a ghost or pace cursor, a second cursor
         racing by choice, is not counted (the owner, December 11, 2026). */
      const seen = [...document.querySelectorAll(".tt-stage .tt-caret:not(.tt-caret--trail)")]
        .filter((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; });
      let masked = false;
      for (let a = caret.parentElement; a; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if ((cs.maskImage || cs.webkitMaskImage || "none") !== "none") masked = true;
      }
      /* The box's top between two lines: no line straddles it. */
      const cut = lines.find((l) => l.top < box.top - 1 && l.bottom > box.top + 1);
      const r = (x) => Math.round(x);
      return {
        cur: cur && { top: r(cur.top), bottom: r(cur.bottom) }, next: next && { top: r(next.top), bottom: r(next.bottom) },
        curOk: !!cur && cur.top >= Math.max(hb, box.top) - 1 && cur.bottom <= Math.min(vvh, box.bottom) + 1,
        /* On the text's last line there is no next line to show. */
        nextOk: ci >= 0 && (!next ? ci === lines.length - 1 : next.top >= box.top - 1 && next.bottom <= Math.min(vvh, box.bottom, fadeTop) + 1),
        cut: cut ? r(cut.top) : null, shown: seen.length, masked,
        where: `header ${r(hb)}, box ${r(box.top)} to ${r(box.bottom)}, fade from ${r(fadeTop)}, keyboard from ${r(vvh)}`,
      };
    });
    const name = `F. ${w}x${h}, keyboard ${kb}, ${mode}`;
    let o = await look();
    chk(o.curOk && o.nextOk, `${name}, before the first key: the cursor's line and the next lie whole in view`, JSON.stringify({ cur: o.cur, next: o.next }) + "; " + o.where);
    chk(o.shown === 1 && !o.masked, `${name}, before the first key: the typist's cursor shows once, with no mask above it`, `${o.shown} shown, masked ${o.masked}`);
    const target = await p.evaluate(() => window.__tt.target);
    const lineLen = Math.max(12, Math.floor((w - 32) / 14));
    const typeN = Math.min(target.length - 2, lineLen * 4);
    await p.keyboard.type(target.slice(0, typeN), { delay: 4 });
    await p.waitForTimeout(700);
    o = await look();
    chk(o.curOk && o.nextOk, `${name}, after ${typeN} letters: the cursor's line and the next lie whole in view`, JSON.stringify({ cur: o.cur, next: o.next }) + "; " + o.where);
    chk(o.cut == null, `${name}, after ${typeN} letters: no line is cut by the box's top`, `a line from ${o.cut}; ${o.where}`);
    chk(o.shown === 1 && !o.masked, `${name}, after ${typeN} letters: the typist's cursor shows once, with no mask above it`, `${o.shown} shown, masked ${o.masked}`);
    await ctx.close();
  }
}

/* G. At the start of the text, in every height (the owner's report of the
   cursor cut off at its starting position; the audit of December 11,
   2026, F12: with Cursor height at the whole line, the cursor and the
   glow reached above the first line's top, where the box clipped them).
   For every typing font the site offers, at the default size, 390 and
   1440 wide, and each height Settings offers (text, letter, whole line),
   every shape standing on the first letter lies inside what the words
   box and its ancestors let show, by the rule of D. */
console.log(`G. At the start of the text, every font (${fonts.length}), every cursor height`);
for (const width of WIDTHS) {
  const { ctx, p } = await openPractice(width, "/practice/?mode=words&words=30", {});
  const bad = [];
  for (const f of fonts) {
    await settle(p, f.id, SIZES[1]);
    for (const hgt of CURSOR_HEIGHTS) {
      await p.evaluate((hgt) => {
        const st = document.getElementById("tt-stage");
        const toks = (st.getAttribute("data-cursor-look") || "").split(/\s+/).filter((t) => t && !/^h-/.test(t));
        if (hgt !== "text") toks.push("h-" + hgt);
        if (toks.length) st.setAttribute("data-cursor-look", toks.join(" ")); else st.removeAttribute("data-cursor-look");
      }, hgt);
      const m = await p.evaluate(SEEN, SHAPES);
      if (m.cursor !== 0) bad.push(`the cursor was at ${m.cursor}, not the first letter`);
      for (const o of m.out) bad.push(`${f.id}, height ${hgt}, ${o}`);
    }
  }
  chk(!bad.length, `G. ${width}px: in every font and every cursor height, every shape (${SHAPES.length}) at the first letter lies inside what its box lets show`, `${bad.length} cut: ` + bad.slice(0, 5).join("; "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
