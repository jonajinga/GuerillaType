#!/usr/bin/env node
/* check-cursor-options: the cursor options of 2 November 2026
   (Settings > Look > Cursor; util/cursor-look.js; notes/cursor-options.md)
   do what Settings says they do.

     A. Shapes: each of the sixteen draws as intended on the practice
        page: its class, its box and where it sits against the next
        character; None draws nothing.
     B. Color: accent, text and error take the theme's colors; my own
        color is used as picked where it is easy to see, and moved to
        3:1 on the page where it is not, on a light and a dark theme
        and over a background picture; every theme keeps its own three
        at 3:1. Settings says which.
     C. Blink: normal, slow, fast, fade and off each animate as named;
        the cursor holds still while keys arrive and blinks again a
        second after the last one.
     D. Thickness and height reach the shapes they are for, and leave
        the others alone.
     E. Color the next character marks the character under the cursor,
        in a color that reads at 4.5:1, and follows it.
     F. Show a mistake in the cursor: the error color while the word
        holds a mistake, back when it is fixed; off, never.
     G. Cursor trail leaves fading copies; the tape stop moves where the
        tape slides; the pace cursor takes its own shape.
     H. The first paint (every module blocked) draws the cursor the
        loaded page keeps, for each field, from the practice page's own
        record and from a change made in Settings.
     I. Reduced motion: no blink and no trail. Forced colors: the cursor
        and the pace cursor stay visible, a filled cell as an outline.
     J. The settings persist, reset, travel in a settings file and in a
        preset, and settle field by field in the sync merge; every row is
        labeled, and search finds them.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-cursor-options.mjs
          (npm run cursor-options; needs _site served, an OG_SKIP=1 build is fine)
   CURSOR_SHOTS=<dir> also saves a picture of every shape on a light and a
   dark theme there. */
import { chromium } from "./lib/gate-browser.mjs";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findsSetting } from "./lib/settings-pages.mjs";

const BASE = process.env.BASE_URL || "http://localhost:8765";
const SHOTS = process.env.CURSOR_SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const SHAPES = ["line", "thin", "thick", "ibeam", "double", "block", "half", "outline", "box", "bracket", "glow", "underline", "dot", "wedge", "spark", "none"];

const browser = await chromium.launch();
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  return page;
}
let page = await newPage();

async function fresh(p = page) {
  await p.goto(BASE + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, p = page) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
  await p.evaluate(async ([pr, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => {
      prof.preferences = prof.preferences || {};
      prof.settings = prof.settings || {};
      Object.assign(prof.preferences, pr);
      Object.assign(prof.settings, s);
      return prof;
    });
  }, [prefs, settings]);
}
/* Settings has bound its controls once the tape slider shows its value
   (pages/settings-cursor.js) and the line width shows its own. */
async function settingsReady(p = page) {
  await p.waitForFunction(() => (document.getElementById("pref-tapeMargin-out") || {}).textContent && (document.getElementById("pref-maxLineWidth-out") || {}).textContent, null, { timeout: 15000 }).catch(() => {});
}
const profile = (p = page) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
async function openPractice(url = "/practice/?mode=words&words=30", p = page) {
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.waitForTimeout(150);
}
const target = (p = page) => p.evaluate(() => window.__tt.target);
/* Everything the eye sees of the cursor and the first character. */
const caretState = (p = page) => p.evaluate(() => {
  /* Any CSS color (an oklab mix included) as rgba(), through a canvas. */
  const cv = document.createElement("canvas"); cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (col) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = col; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(3)})`; };
  const t = document.getElementById("tt-text");
  const c = t.querySelector(".tt-caret:not(.tt-caret--trail)");
  const chars = [...t.querySelectorAll(".tt-char")];
  const cur = window.__tt && window.__tt.engine ? window.__tt.engine.cursor : 0;
  const ch = chars[Math.min(cur || 0, chars.length - 1)];
  const cs = getComputedStyle(c);
  const rc = c.getBoundingClientRect(), rch = ch.getBoundingClientRect();
  const fs = parseFloat(getComputedStyle(t).fontSize);
  const root = getComputedStyle(document.documentElement);
  const stage = document.getElementById("tt-stage");
  const marked = t.querySelector(".tt-char--cursor");
  return {
    cls: c.className, fs,
    /* The letters' own box in em, which the font's measures give the page (engine/cursor-fit.js). */
    gh: parseFloat(t.style.getPropertyValue("--tt-gh")) || 1.2, gcap: parseFloat(t.style.getPropertyValue("--tt-gcap")) || 0.76, gct: parseFloat(t.style.getPropertyValue("--tt-gct")) || 0.27, gt: parseFloat(t.style.getPropertyValue("--tt-gt")) || 0,
    w: rc.width, h: rc.height, dx: rc.left - rch.left, dy: rc.top - rch.top, chW: rch.width, chH: rch.height, chBottom: rch.bottom - rch.top,
    bg: rgba(cs.backgroundColor), bgImage: cs.backgroundImage, border: cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor, borderBottom: cs.borderBottomWidth,
    clip: cs.clipPath, mask: cs.maskImage || cs.webkitMaskImage, vis: cs.visibility, radius: cs.borderTopLeftRadius,
    anim: cs.animationName, dur: cs.animationDuration, typing: c.hasAttribute("data-typing"), outline: cs.outlineStyle + " " + cs.outlineColor,
    marginTop: cs.marginTop, look: stage.getAttribute("data-cursor-look") || "", ink: stage.style.getPropertyValue("--tt-cursor-ink"), letterInk: stage.style.getPropertyValue("--tt-cursor-letter"),
    marked: marked ? chars.indexOf(marked) : -1, markedColor: marked ? rgba(getComputedStyle(marked).color) : "",
    accent: root.getPropertyValue("--accent").trim(), fg0: root.getPropertyValue("--fg-0").trim(), bad: root.getPropertyValue("--bad").trim(), bg0: root.getPropertyValue("--bg-0").trim(), bg2: root.getPropertyValue("--bg-2").trim(),
  };
});
/* Colors, as the browser reports them and as hex. */
const rgb = (s) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(String(s)); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
const hexRgb = (h) => { const x = String(h).trim(); let m = /^#?([0-9a-f]{3})$/i.exec(x); const v = m ? m[1].replace(/./g, "$&$&") : ((m = /^#?([0-9a-f]{6})$/i.exec(x)) ? m[1] : null); if (!v) return null; const n = parseInt(v, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const same = (cssColor, hex) => { const a = rgb(cssColor), b = hexRgb(hex); return !!a && !!b && a.slice(0, 3).every((v, i) => Math.abs(v - b[i]) <= 1); };

/* ---- A. Shapes ---- */
console.log("A. Shapes");
{
  await fresh();
  for (const shape of SHAPES) {
    await setPrefs({ cursorBlink: "off" }, { caret: shape });
    await openPractice();
    const s = await caretState();
    const em = s.fs;
    const cls = s.cls.includes("tt-caret--" + shape);
    let ok = cls, why = "";
    const near = (a, b, tol = 2) => Math.abs(a - b) <= tol;
    switch (shape) {
      case "line": ok = ok && near(s.w, 2, 0.5) && near(s.h, s.gh * em, 2) && near(s.dx, 0, 1); why = "a 2px bar, as tall as the letters, at the character's left edge"; break;
      case "thin": ok = ok && near(s.w, 1, 0.5) && near(s.h, s.gh * em, 2); why = "a 1px bar"; break;
      case "thick": ok = ok && near(s.w, 4, 0.5) && near(s.h, s.gh * em, 2); why = "a 4px bar"; break;
      case "ibeam": ok = ok && near(s.w, 0.4 * em, 2) && near(s.dx, -0.2 * em, 2) && /linear-gradient/.test(s.bgImage) && (s.bgImage.match(/linear-gradient/g) || []).length === 3; why = "a .4em I-beam of three strokes, centred on the gap"; break;
      case "double": ok = ok && (s.bgImage.match(/linear-gradient/g) || []).length === 2 && near(s.w, 4 + 0.1 * em, 2) && s.dx < 0; why = "two bars, centred on the gap"; break;
      case "block": ok = ok && near(s.w, s.chW + 0.1 * em, 2) && rgb(s.bg)[3] > 0.3 && rgb(s.bg)[3] < 0.7; why = "one cell, half see-through"; break;
      case "half": ok = ok && near(s.w, s.chW + 0.1 * em, 2) && near(s.h, s.gh * em / 2, 2) && near(s.dy, (s.gt + s.gh / 2) * em, 2); why = "the lower half of the cell"; break;
      case "outline": ok = ok && near(s.w, s.chW + 0.1 * em, 2) && /^2px solid/.test(s.border) && rgb(s.bg)[3] === 0; why = "a hollow cell with a 2px edge"; break;
      case "box": ok = ok && s.borderBottom === "2px" && rgb(s.bg)[3] > 0.1 && rgb(s.bg)[3] < 0.4; why = "a tinted cell with a 2px underline"; break;
      case "bracket": ok = ok && /^2px solid/.test(s.border) && /linear-gradient/.test(s.mask) && near(s.w, s.chW + 0.2 * em, 2); why = "an outline masked into two brackets"; break;
      case "glow": ok = ok && /radial-gradient/.test(s.bgImage) && s.w > s.chW + 0.3 * em && s.dx < 0; why = "a soft radial pool wider than the cell"; break;
      case "underline": ok = ok && near(s.h, 2, 0.5) && s.dy > s.chH * 0.7; why = "a 2px bar on the baseline, under the character"; break;
      case "dot": ok = ok && near(s.w, 0.35 * em, 1.5) && s.radius === "50%" && s.dy > s.chH * 0.8; why = "a round dot under it"; break;
      case "wedge": ok = ok && /polygon/.test(s.clip) && s.dy > s.chH * 0.75 && near(s.w, 0.5 * em, 1.5); why = "a triangle under it"; break;
      case "spark": ok = ok && /^polygon/.test(s.clip) && (s.clip.match(/,/g) || []).length === 7 && s.dy > s.chH * 0.7; why = "a four-pointed star (eight points) under it"; break;
      case "none": ok = ok && s.vis === "hidden"; why = "nothing drawn"; break;
    }
    chk(ok, `A. ${shape}: ${why}`, JSON.stringify({ w: +s.w.toFixed(1), h: +s.h.toFixed(1), dx: +s.dx.toFixed(1), dy: +s.dy.toFixed(1), cls: s.cls }));
  }
  if (SHOTS) {
    for (const scheme of ["light", "dark"]) {
      const p = await newPage({ colorScheme: scheme, deviceScaleFactor: 2, viewport: { width: 900, height: 700 } });
      await fresh(p);
      for (const shape of SHAPES) {
        await setPrefs({ cursorBlink: "off" }, { caret: shape }, p);
        await openPractice("/practice/?mode=words&words=10", p);
        await p.keyboard.type((await target(p)).slice(0, 2), { delay: 40 });
        await p.waitForTimeout(350);
        const b = await p.evaluate(() => { const r = document.getElementById("tt-text").getBoundingClientRect(); return { x: r.left, y: r.top }; });
        await p.screenshot({ path: join(SHOTS, `cursor-${scheme}-${shape}.png`), clip: { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: 260, height: 76 } });
      }
      await p.context().close();
    }
    console.log(`  (pictures of every shape saved in ${SHOTS})`);
  }
}

/* ---- B. Color ---- */
console.log("B. Color");
{
  await fresh();
  for (const [kind, token] of [["accent", "accent"], ["text", "fg0"], ["error", "bad"]]) {
    await setPrefs({ cursorColor: kind, cursorBlink: "off" }, { caret: "line" });
    await openPractice();
    const s = await caretState();
    chk(same(s.bg, s[token]), `B. ${kind}: the cursor is the theme's ${kind} color`, `${s.bg} vs ${s[token]}`);
  }
  /* Every theme keeps the three at 3:1 against its page (src/_data/themes.js,
     the expanded tokens the stylesheets are built from). */
  const themes = (await import(new URL("../src/_data/themes.js", import.meta.url))).default
    .map((t) => ({ id: t.id, bg: t.tokens["bg-0"], accent: t.tokens.accent, fg: t.tokens["fg-0"], bad: t.tokens.bad }));
  const weak = themes.filter((t) => ["accent", "fg", "bad"].some((k) => hexRgb(t[k]) && hexRgb(t.bg) && ratio(hexRgb(t[k]), hexRgb(t.bg)) < 3));
  chk(themes.length >= 40 && !weak.length, `B. on all ${themes.length} themes, the accent, text and error colors reach 3:1 on the page`, weak.map((t) => t.id).join(", "));

  for (const scheme of ["light", "dark"]) {
    const p = await newPage({ colorScheme: scheme });
    await fresh(p);
    const easy = scheme === "light" ? "#1d4ed8" : "#facc15";
    const hard = scheme === "light" ? "#fff6e0" : "#1a1c22";
    await setPrefs({ cursorColor: "custom", cursorColorCustom: easy, cursorBlink: "off" }, { caret: "line" }, p);
    await openPractice(undefined, p);
    let s = await caretState(p);
    chk(same(s.bg, easy), `B. ${scheme}: my own color, easy to see, is used as picked`, `${s.bg} vs ${easy}`);
    await setPrefs({ cursorColorCustom: hard }, {}, p);
    await openPractice(undefined, p);
    s = await caretState(p);
    const r = ratio(rgb(s.bg), hexRgb(s.bg0));
    chk(!same(s.bg, hard) && r >= 3, `B. ${scheme}: my own color, hard to see, is moved to 3:1 on the page`, `${s.bg} on ${s.bg0}: ${r.toFixed(2)}`);
    /* Settings says so. */
    await p.goto(BASE + "/settings/#cursor");
    await settingsReady(p);
    await p.waitForSelector("#pref-cursorColorCustom-row:not([hidden])");
    const note = await p.textContent("#pref-cursorColorCustom-check");
    chk(/^Hard to see on this theme: [\d.]+:1/.test(note), `B. ${scheme}: Settings says the color is hard to see, with its ratio`, note);
    await p.fill("#pref-cursorColorCustom", easy).catch(async () => { await p.evaluate((v) => { const el = document.getElementById("pref-cursorColorCustom"); el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, easy); });
    const note2 = await p.textContent("#pref-cursorColorCustom-check");
    chk(/^Easy to see on this theme/.test(note2) && (await profile(p)).preferences.cursorColorCustom === easy, `B. ${scheme}: and that a good one is easy to see, and saves it`, note2);
    /* Over a picture, dimmed: 3:1 against the page mixed with white and
       with black, as backdrop.js holds the text. */
    await setPrefs({ cursorColor: "custom", cursorColorCustom: scheme === "light" ? "#c8a040" : "#7a5a20", background: "strawberry-thief", backgroundDim: "light" }, {}, p);
    const bgId = await p.evaluate(async () => { const m = await import("/assets/js/engine/backgrounds.js"); return (m.BACKGROUNDS || m.default || [])[0]?.id || null; });
    if (bgId) await setPrefs({ background: bgId }, {}, p);
    await openPractice(undefined, p);
    await p.waitForFunction(() => document.documentElement.hasAttribute("data-backdrop-dim"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    s = await caretState(p);
    const dim = await p.evaluate(() => Number(document.documentElement.getAttribute("data-backdrop-dim")));
    const paper = hexRgb(s.bg0);
    const worst = [[255, 255, 255], [0, 0, 0]].map((e) => e.map((v, i) => Math.round(v + (paper[i] - v) * dim)));
    const c = rgb(s.bg);
    const rs = [paper, ...worst].map((b) => ratio(c, b));
    chk(dim > 0 && rs.every((x) => x >= 2.95), `B. ${scheme}: over a picture dimmed to ${dim}, my own color keeps 3:1 on every paper it can meet`, rs.map((x) => x.toFixed(2)).join(" "));
    await setPrefs({ cursorColor: "accent" }, {}, p);
    await openPractice(undefined, p);
    await p.waitForTimeout(300);
    s = await caretState(p);
    const ra = [paper, ...worst].map((b) => ratio(rgb(s.bg), b));
    chk(ra.every((x) => x >= 2.95), `B. ${scheme}: and the accent, moved by backdrop.js, keeps it too`, ra.map((x) => x.toFixed(2)).join(" "));
    await setPrefs({ backgroundDim: "none" }, {}, p);
    await openPractice(undefined, p);
    await p.waitForFunction(() => document.documentElement.getAttribute("data-backdrop-dim") === "0", null, { timeout: 8000 }).catch(() => {});
    const edge = await p.evaluate(() => getComputedStyle(document.querySelector("#tt-text .tt-caret")).boxShadow);
    chk(/rgb/.test(edge) && edge !== "none", `B. ${scheme}: with no dimming, the cursor gets an edge of the page color`, edge);
    await p.context().close();
  }
}

/* ---- C. Blink ---- */
console.log("C. Blink");
{
  await fresh();
  for (const [blink, name, dur] of [["normal", "tt-blink", "1.05s"], ["slow", "tt-blink", "1.6s"], ["fast", "tt-blink", "0.6s"], ["fade", "tt-blink-fade", "1.2s"], ["off", "none", null]]) {
    await setPrefs({ cursorBlink: blink }, { caret: "line" });
    await openPractice();
    const s = await caretState();
    chk(s.anim === name && (dur == null || s.dur === dur), `C. ${blink}: ${name === "none" ? "no blink" : name + " every " + dur}`, `${s.anim} ${s.dur}`);
  }
  await setPrefs({ cursorBlink: "normal" });
  await openPractice();
  const t = await target();
  await page.keyboard.type(t.slice(0, 3), { delay: 60 });
  let s = await caretState();
  chk(s.typing && s.anim === "none", "C. while keys arrive, the cursor holds still", `${s.typing} ${s.anim}`);
  await page.keyboard.type(t.slice(3, 5), { delay: 250 });
  await page.waitForTimeout(500);
  s = await caretState();
  chk(s.typing && s.anim === "none", "C. and through a short pause", `${s.typing} ${s.anim}`);
  await page.waitForTimeout(800);
  s = await caretState();
  chk(!s.typing && s.anim === "tt-blink", "C. a second after the last key, it blinks again", `${s.typing} ${s.anim}`);
}

/* ---- D. Thickness and height ---- */
console.log("D. Thickness and height");
{
  await fresh();
  const cases = [
    ["line", "3", "text", (s) => Math.abs(s.w - 3) < 0.5, "a line 3px wide"],
    ["thin", "6", "text", (s) => Math.abs(s.w - 6) < 0.5, "a hairline made 6px"],
    ["underline", "4", "text", (s) => Math.abs(s.h - 4) < 0.5, "an underline 4px high"],
    ["outline", "1", "text", (s) => /^1px solid/.test(s.border), "an outline with a 1px edge"],
    ["box", "4", "text", (s) => s.borderBottom === "4px", "a box with a 4px underline"],
    ["bracket", "3", "text", (s) => /^3px solid/.test(s.border), "brackets 3px wide"],
    ["block", "6", "text", (s) => Math.abs(s.w - (s.chW + 0.1 * s.fs)) < 2, "a block keeps its width"],
    ["dot", "6", "text", (s) => Math.abs(s.w - 0.35 * s.fs) < 1.5, "a dot keeps its size"],
    ["line", "shape", "line", (s) => Math.abs(s.h - 1.55 * s.fs) < 2 && s.dy < 0, "full line: 1.55em, from above the text"],
    ["line", "shape", "letter", (s) => Math.abs(s.h - s.gcap * s.fs) < 2 && s.dy > 0.2 * s.fs, "letter: a capital's height, resting low"],
    ["block", "shape", "line", (s) => Math.abs(s.h - 1.55 * s.fs) < 2, "a full-line block"],
    ["outline", "shape", "letter", (s) => Math.abs(s.h - s.gcap * s.fs) < 2, "a letter-high outline"],
    ["half", "shape", "line", (s) => Math.abs(s.h - 0.775 * s.fs) < 2, "a half block of the full line"],
    ["underline", "shape", "line", (s) => Math.abs(s.h - 2) < 0.5 && s.dy > s.chH * 0.7, "the underline ignores the height"],
  ];
  for (const [shape, w, h, test, name] of cases) {
    await setPrefs({ cursorThickness: w, cursorHeight: h, cursorBlink: "off" }, { caret: shape });
    await openPractice();
    const s = await caretState();
    chk(test(s), `D. ${name}`, JSON.stringify({ w: +s.w.toFixed(1), h: +s.h.toFixed(1), dy: +s.dy.toFixed(1), border: s.border, look: s.look }));
  }
  await setPrefs({ cursorThickness: "shape", cursorHeight: "text" });
}

/* ---- E. Color the next character ---- */
console.log("E. Color the next character");
{
  await fresh();
  for (const [kind, scheme] of [["accent", "light"], ["error", "dark"], ["custom", "light"], ["text", "dark"]]) {
    const p = await newPage({ colorScheme: scheme });
    await fresh(p);
    await setPrefs({ cursorLetter: true, cursorColor: kind, cursorColorCustom: "#ffd400", cursorBlink: "off" }, { caret: "none" }, p);
    await openPractice(undefined, p);
    let s = await caretState(p);
    const col = rgb(s.markedColor);
    const r = Math.min(ratio(col, hexRgb(s.bg0)), ratio(col, hexRgb(s.bg2)));
    chk(s.marked === 0 && r >= 4.45, `E. ${kind} on ${scheme}: the first character is marked, at 4.5:1 on the page and the word band`, `${s.markedColor} ${r.toFixed(2)}`);
    if (kind === "text") chk(same(s.markedColor, s.fg0), "E. text: in the text color", s.markedColor);
    await p.keyboard.type((await target(p)).slice(0, 2), { delay: 40 });
    s = await caretState(p);
    chk(s.marked === 2, `E. ${kind}: it follows the cursor`, s.marked);
    await p.context().close();
  }
  await setPrefs({ cursorLetter: false }, { caret: "line" });
  await openPractice();
  chk((await caretState()).marked === -1, "E. off, no character is marked");
}

/* ---- F. Show a mistake in the cursor ---- */
console.log("F. Show a mistake in the cursor");
{
  await fresh();
  await setPrefs({ cursorShowsErrors: true, cursorBlink: "off" }, { caret: "line", freedom: true });
  await openPractice();
  const t = await target();
  await page.keyboard.type(t[0], { delay: 40 });
  let s = await caretState();
  chk(!/tt-caret--wrong/.test(s.cls) && same(s.bg, s.accent), "F. after a right key, the usual color");
  const wrongKey = t[1] === "q" ? "z" : "q";
  await page.keyboard.type(wrongKey, { delay: 40 });
  s = await caretState();
  chk(/tt-caret--wrong/.test(s.cls) && same(s.bg, s.bad), "F. after a wrong key, the error color", `${s.cls} ${s.bg}`);
  await page.keyboard.press("Backspace");
  s = await caretState();
  chk(!/tt-caret--wrong/.test(s.cls) && same(s.bg, s.accent), "F. fixed, back to the usual color", s.cls);
  await setPrefs({ cursorShowsErrors: false });
  await openPractice();
  const t2 = await target();
  await page.keyboard.type(t2[0] === "q" ? "z" : "q", { delay: 40 });
  s = await caretState();
  chk(!/tt-caret--wrong/.test(s.cls), "F. off, a wrong key leaves the cursor alone");
}

/* ---- G. Trail, tape stop, pace cursor ---- */
console.log("G. Trail, tape stop, pace cursor");
{
  await fresh();
  await setPrefs({ cursorTrail: true, cursorBlink: "off" }, { caret: "block" });
  await openPractice();
  await page.keyboard.type((await target()).slice(0, 4), { delay: 50 });
  const trail = await page.evaluate(() => [...document.querySelectorAll("#tt-text .tt-caret--trail")].map((t) => ({ cls: t.className, anims: t.getAnimations().length, left: t.style.left })));
  chk(trail.length >= 3 && trail.every((t) => /tt-caret--block/.test(t.cls)) && trail.some((t) => t.anims > 0 || t.left), "G. the trail leaves copies of the cursor, in its shape, fading", JSON.stringify(trail.slice(0, 2)));
  await setPrefs({ cursorTrail: false });
  await openPractice();
  await page.keyboard.type((await target()).slice(0, 4), { delay: 50 });
  chk(await page.evaluate(() => document.querySelectorAll("#tt-text .tt-caret--trail").length) === 0, "G. off, no trail");

  for (const margin of [30, 60, 10]) {
    await setPrefs({ tapeMargin: margin, tapeDisplay: true });
    await openPractice("/practice/?mode=time&duration=60");
    const where = () => page.evaluate(() => { const tx = document.getElementById("tt-text"), c = tx.querySelector(".tt-caret"); const a = tx.getBoundingClientRect(), b = c.getBoundingClientRect(); return (b.left - a.left) / a.width; });
    const start = await where();
    const t = await target();
    await page.keyboard.type(t.slice(0, 120), { delay: 5 });
    await page.waitForTimeout(700);
    const at = await where();
    chk(Math.abs(start - margin / 100) < 0.02 && Math.abs(at - margin / 100) < 0.04, `G. tape stop at ${margin}%: the words start there and the cursor stays there`, `${start.toFixed(3)} then ${at.toFixed(3)}`);
  }
  await setPrefs({ tapeMargin: 30, tapeDisplay: false });

  for (const shape of ["line", "block", "underline", "dot"]) {
    await setPrefs({ paceCaret: "custom", paceCaretWpm: 300, paceCaretStyle: shape });
    await openPractice();
    await page.keyboard.type((await target()).slice(0, 1));
    await page.waitForFunction(() => { const e = document.querySelector(".tt-pace-caret"); return e && e.dataset.on === "true"; }, null, { timeout: 5000 }).catch(() => {});
    const pc = await page.evaluate(() => { const e = document.querySelector(".tt-pace-caret"); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { cls: e.className, w: r.width, h: r.height, bg: cs.backgroundColor, mt: cs.marginTop, radius: cs.borderTopLeftRadius }; });
    const ok = shape === "line" ? pc.cls === "tt-pace-caret" && Math.abs(pc.w - 2) < 0.5
      : shape === "block" ? /tt-pace-caret--block/.test(pc.cls) && pc.w > 15
      : shape === "underline" ? /tt-pace-caret--underline/.test(pc.cls) && Math.abs(pc.h - 2) < 0.5 && parseFloat(pc.mt) > 30
      : /tt-pace-caret--dot/.test(pc.cls) && pc.radius === "50%";
    chk(ok, `G. pace cursor style ${shape}`, JSON.stringify(pc));
  }
  await setPrefs({ paceCaret: "off", paceCaretStyle: "line" });
}

/* ---- H. The first paint ---- */
console.log("H. The first paint matches the loaded page");
{
  /* What the eye sees, without the position (the loaded page measures
     the first character with the real font; the first paint too). */
  const seen = (s) => ({ at: s.at, cls: s.cls.replace(/\s*tt-caret--wrong/, ""), bg: s.bg, w: Math.round(s.w), h: Math.round(s.h), border: s.border, anim: s.anim, dur: s.dur, marginTop: s.marginTop, look: s.look, ink: s.ink, letterInk: s.letterInk, marked: s.marked, markedColor: s.markedColor });
  const firstState = (p) => p.evaluate(() => {
    const t = document.getElementById("tt-text"), c = t.querySelector(".tt-caret");
    const ch = t.querySelector(".tt-char"), cs = getComputedStyle(c), rc = c.getBoundingClientRect();
    const stage = document.getElementById("tt-stage"), marked = t.querySelector(".tt-char--cursor");
    const rt = t.getBoundingClientRect();
    return { at: Math.round(((rc.left - rt.left) / rt.width) * 100), cls: c.className, bg: cs.backgroundColor, w: rc.width, h: rc.height, border: cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor, anim: cs.animationName, dur: cs.animationDuration, marginTop: cs.marginTop, look: stage.getAttribute("data-cursor-look") || "", ink: stage.style.getPropertyValue("--tt-cursor-ink"), letterInk: stage.style.getPropertyValue("--tt-cursor-letter"), marked: marked ? [...t.querySelectorAll(".tt-char")].indexOf(marked) : -1, markedColor: marked ? getComputedStyle(marked).color : "" };
  });
  const combos = [
    ["shape", { cursorBlink: "normal" }, { caret: "spark" }],
    ["color", { cursorColor: "error" }, { caret: "line" }],
    ["own color, moved", { cursorColor: "custom", cursorColorCustom: "#fdfcf8" }, { caret: "thick" }],
    ["blink", { cursorBlink: "fade" }, { caret: "line" }],
    ["thickness", { cursorThickness: "6" }, { caret: "outline" }],
    ["height", { cursorHeight: "letter" }, { caret: "block" }],
    ["next character", { cursorLetter: true, cursorColor: "accent" }, { caret: "underline" }],
    ["all at once", { cursorColor: "custom", cursorColorCustom: "#33aa55", cursorBlink: "slow", cursorThickness: "3", cursorHeight: "line", cursorLetter: true }, { caret: "ibeam" }],
    ["tape stop", { tapeDisplay: true, tapeMargin: 55 }, { caret: "line" }],
  ];
  for (const [name, prefs, settings] of combos) {
    const p = await newPage({ colorScheme: "light" });
    await fresh(p);
    await setPrefs({ cursorColor: "accent", cursorBlink: "normal", cursorThickness: "shape", cursorHeight: "text", cursorLetter: false, tapeDisplay: false, tapeMargin: 30, ...prefs }, settings, p);
    await openPractice("/practice/", p);   // the practice page keeps its record
    await p.route("**/assets/js/**", (r) => r.abort());
    await p.goto(BASE + "/practice/", { waitUntil: "load" });
    await p.waitForSelector("#tt-text .tt-caret");
    const a = seen(await firstState(p));
    await p.unroute("**/assets/js/**");
    await openPractice("/practice/", p);
    await p.waitForTimeout(1200);   // past the blink pause of the first draw
    const b = seen(await firstState(p));
    const diff = Object.keys(a).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    chk(!diff.length, `H. ${name}: the first paint draws the cursor the page keeps`, diff.map((k) => `${k}: ${JSON.stringify(a[k])} -> ${JSON.stringify(b[k])}`).join("; "));
    await p.context().close();
  }
  /* A change made in Settings reaches the next first paint at once. */
  const p = await newPage();
  await fresh(p);
  await openPractice("/practice/", p);
  await p.goto(BASE + "/settings/#cursor");
  await p.waitForSelector("#set-caret");

  await settingsReady(p);
  await p.selectOption("#set-caret", "bracket");
  await p.selectOption("#pref-cursorColor", "text");
  await p.selectOption("#pref-cursorBlink", "off");
  /* The rest of the cursor's settings sit one level down now (the
     sub-page #cursor-more), with no fold to open. */
  await p.selectOption("#pref-cursorThickness", "4");
  /* The switch is a grouped-list row now: its label covers the whole
     row (.glist__hit), so the press goes to the label. */
  await p.click("label:has(> #pref-cursorLetter)");
  await p.waitForTimeout(100);
  const rec = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(rec.c === "bracket" && /color-text/.test(rec.x) && /blink-off/.test(rec.x) && /w4/.test(rec.x) && /letter/.test(rec.x), "H. Settings keeps the first paint's record told", JSON.stringify(rec));
  await p.route("**/assets/js/**", (r) => r.abort());
  await p.goto(BASE + "/practice/", { waitUntil: "load" });
  const a = await firstState(p);
  chk(/tt-caret--bracket/.test(a.cls) && a.anim === "none" && /^4px/.test(a.border) && a.marked === 0, "H. so the next practice page draws it before any module loads", JSON.stringify(a));
  await p.unroute("**/assets/js/**");
  /* Nothing chosen, nothing stored. */
  await fresh(p);
  await p.goto(BASE + "/settings/#cursor");
  await p.waitForSelector("#set-caret");

  await settingsReady(p);
  await p.selectOption("#pref-cursorBlink", "slow");
  await p.selectOption("#pref-cursorBlink", "normal");
  await p.waitForTimeout(100);
  const rec2 = await p.evaluate(() => localStorage.getItem("tt:first-test"));
  chk(rec2 == null || rec2 === "{}", "H. a choice put back leaves no first-paint record behind", rec2);
  await p.context().close();
}

/* ---- I. Reduced motion and forced colors ---- */
console.log("I. Reduced motion and forced colors");
{
  const rm = await newPage({ reducedMotion: "reduce" });
  await fresh(rm);
  await setPrefs({ cursorBlink: "fast", cursorTrail: true }, { caret: "line" }, rm);
  await openPractice(undefined, rm);
  let s = await caretState(rm);
  chk(s.anim === "none", "I. reduced motion: no blink, whatever Cursor blink says", s.anim);
  await rm.keyboard.type((await target(rm)).slice(0, 4), { delay: 50 });
  chk(await rm.evaluate(() => document.querySelectorAll("#tt-text .tt-caret--trail").length) === 0, "I. reduced motion: no trail");
  await rm.context().close();

  const fc = await newPage({ forcedColors: "active" });
  await fresh(fc);
  for (const shape of ["line", "block", "underline", "dot", "outline", "glow"]) {
    await setPrefs({ cursorBlink: "off", paceCaret: "custom", paceCaretWpm: 200 }, { caret: shape }, fc);
    await openPractice(undefined, fc);
    s = await caretState(fc);
    const filled = ["block", "glow"].includes(shape);
    const visible = s.w > 0 && s.h > 0 && s.vis === "visible" && (filled ? /^solid/.test(s.outline) : (rgb(s.bg)[3] > 0 || /solid/.test(s.border)));
    chk(visible, `I. forced colors: ${shape} stays visible${filled ? ", as an outline" : ""}`, JSON.stringify({ bg: s.bg, outline: s.outline, border: s.border }));
  }
  await fc.keyboard.type((await target(fc)).slice(0, 1));
  await fc.waitForTimeout(400);
  const pace = await fc.evaluate(() => { const e = document.querySelector(".tt-pace-caret"); return e ? getComputedStyle(e).backgroundColor : null; });
  chk(pace && rgb(pace) && rgb(pace)[3] > 0, "I. forced colors: the pace cursor stays visible", pace);
  await fc.context().close();
}

/* ---- J. Settings: persist, reset, file, preset, sync, labels, search ---- */
console.log("J. Settings");
{
  await fresh();
  await page.goto(BASE + "/settings/#cursor");
  await page.waitForSelector("#set-caret");
  await settingsReady(page);
  const rows = ["set-caret", "pref-cursorColor", "pref-cursorBlink", "pref-cursorThickness", "pref-cursorHeight", "pref-cursorLetter", "pref-cursorShowsErrors", "pref-cursorTrail", "pref-tapeMargin", "pref-paceCaretStyle", "pref-cursorColorCustom"];
  const labels = await page.evaluate((ids) => ids.map((id) => {
    const el = document.getElementById(id);
    const by = el.getAttribute("aria-labelledby");
    const name = by ? by.split(" ").map((x) => (document.getElementById(x) || {}).textContent || "").join(" ").trim() : (el.labels && el.labels[0] ? el.labels[0].textContent.trim() : "");
    return [id, name];
  }), rows);
  chk(labels.every(([, n]) => n.length > 3), "J. every new control has a label", JSON.stringify(labels.filter(([, n]) => n.length <= 3)));
  const shapeOpts = await page.evaluate(() => [...document.querySelectorAll("#set-caret option")].map((o) => o.value));
  chk(JSON.stringify(shapeOpts) === JSON.stringify(SHAPES), "J. Cursor style offers the sixteen shapes in order", shapeOpts.join(" "));

  await page.selectOption("#set-caret", "half");
  await page.selectOption("#pref-cursorColor", "custom");
  await page.waitForSelector("#pref-cursorColorCustom-row:not([hidden])");
  await page.evaluate(() => { const el = document.getElementById("pref-cursorColorCustom"); el.value = "#3366cc"; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.selectOption("#pref-cursorBlink", "fade");
  await page.selectOption("#pref-cursorThickness", "3");
  await page.selectOption("#pref-cursorHeight", "line");
  for (const id of ["pref-cursorLetter", "pref-cursorShowsErrors", "pref-cursorTrail"]) await page.evaluate((i) => { const el = document.getElementById(i); el.checked = true; el.dispatchEvent(new Event("change", { bubbles: true })); }, id);
  await page.evaluate(() => { const el = document.getElementById("pref-tapeMargin"); el.value = "55"; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.selectOption("#pref-paceCaretStyle", "outline");
  await page.waitForTimeout(100);
  let pr = await profile();
  const want = { cursorColor: "custom", cursorColorCustom: "#3366cc", cursorBlink: "fade", cursorThickness: "3", cursorHeight: "line", cursorLetter: true, cursorShowsErrors: true, cursorTrail: true, tapeMargin: 55, paceCaretStyle: "outline" };
  const off = Object.keys(want).filter((k) => pr.preferences[k] !== want[k]);
  chk(!off.length && pr.settings.caret === "half", "J. each control saves its value", off.map((k) => `${k}=${JSON.stringify(pr.preferences[k])}`).join(" "));
  chk(!!(pr.preferencesAt && Object.keys(want).every((k) => pr.preferencesAt[k])), "J. and each is stamped, so sync carries it");
  const preview = await page.evaluate(() => { const b = document.getElementById("settings-preview-text"); const c = b.querySelector(".tt-caret"); return { cls: c.className, look: b.getAttribute("data-cursor-look"), ink: b.style.getPropertyValue("--tt-cursor-ink") }; });
  chk(/tt-caret--half/.test(preview.cls) && /color-custom/.test(preview.look) && /blink-fade/.test(preview.look) && /w3/.test(preview.look) && /h-line/.test(preview.look) && /letter/.test(preview.look) && preview.ink, "J. the preview shows the cursor as chosen", JSON.stringify(preview));
  await page.reload();
  await page.waitForSelector("#set-caret");
  await settingsReady(page);
  const shown = await page.evaluate(() => ({ caret: document.getElementById("set-caret").value, color: document.getElementById("pref-cursorColor").value, own: document.getElementById("pref-cursorColorCustom").value, blink: document.getElementById("pref-cursorBlink").value, w: document.getElementById("pref-cursorThickness").value, h: document.getElementById("pref-cursorHeight").value, letter: document.getElementById("pref-cursorLetter").checked, wrong: document.getElementById("pref-cursorShowsErrors").checked, trail: document.getElementById("pref-cursorTrail").checked, tape: document.getElementById("pref-tapeMargin").value, tapeOut: document.getElementById("pref-tapeMargin-out").textContent, pace: document.getElementById("pref-paceCaretStyle").value }));
  chk(JSON.stringify(shown) === JSON.stringify({ caret: "half", color: "custom", own: "#3366cc", blink: "fade", w: "3", h: "line", letter: true, wrong: true, trail: true, tape: "55", tapeOut: "55%", pace: "outline" }), "J. after a reload, every control shows its saved value", JSON.stringify(shown));
  const changed = await page.evaluate(() => [...document.querySelectorAll("#cursor .settings__row[data-changed], #cursor-more .settings__row[data-changed], #pace-cursor .settings__row[data-changed]")].length);
  chk(changed >= 11, "J. each changed row carries the changed marker", changed);

  /* A settings file carries them, and brings them back. */
  const file = await page.evaluate(async () => (await import("/assets/js/profiles.js")).settingsFile());
  chk(Object.keys(want).every((k) => file.preferences[k] === want[k]) && file.settings.caret === "half", "J. Export settings writes them");
  /* A preset keeps them, the color included. */
  const preset = await page.evaluate(async () => { const s = await import("/assets/js/engine/social.js"); const m = await import("/assets/js/profiles.js"); return s.capturePreset(m.getActive(), "time-30", false, new Date().toISOString()); });
  chk(preset && Object.keys(want).every((k) => preset.preferences[k] === want[k]) && preset.settings.caret === "half", "J. a preset keeps them, my own color included", JSON.stringify(preset && preset.preferences).slice(0, 200));

  /* Reset settings puts the defaults back. */
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).resetSettings());
  pr = await profile();
  const dflt = { cursorColor: "accent", cursorBlink: "normal", cursorThickness: "shape", cursorHeight: "text", cursorLetter: false, cursorShowsErrors: false, cursorTrail: false, tapeMargin: 30, paceCaretStyle: "line" };
  chk(Object.keys(dflt).every((k) => pr.preferences[k] === dflt[k]) && pr.settings.caret === "line", "J. Reset settings puts every default back", JSON.stringify(Object.keys(dflt).filter((k) => pr.preferences[k] !== dflt[k])));
  const tmp = mkdtempSync(join(tmpdir(), "gt-cursor-"));
  const fp = join(tmp, "settings.json");
  writeFileSync(fp, JSON.stringify(file));
  await page.reload();
  await page.waitForSelector("#settings-import", { state: "attached" });
  await page.setInputFiles("#settings-import", fp);
  await page.waitForTimeout(1500);
  pr = await profile();
  chk(Object.keys(want).every((k) => pr.preferences[k] === want[k]) && pr.settings.caret === "half", "J. Import settings brings them back");

  /* The sync merge settles them field by field: the newer stamp wins
     for each one, whichever device it came from. */
  const merged = await page.evaluate(async () => {
    const m = await import("/assets/js/sync/merge.js");
    const a = { cursorColor: "custom", cursorColorCustom: "#112233", cursorBlink: "fast", cursorTrail: true };
    const b = { cursorColor: "text", cursorColorCustom: "#445566", cursorBlink: "off", cursorTrail: false };
    const ta = { cursorColor: "2026-11-02T10:00:00Z", cursorColorCustom: "2026-11-02T12:00:00Z", cursorBlink: "2026-11-02T09:00:00Z", cursorTrail: "2026-11-02T13:00:00Z" };
    const tb = { cursorColor: "2026-11-02T11:00:00Z", cursorColorCustom: "2026-11-02T08:00:00Z", cursorBlink: "2026-11-02T10:00:00Z", cursorTrail: "2026-11-02T07:00:00Z" };
    return m.lwwFields(a, b, ta, tb, m.DEVICE_PREFERENCES).values || m.lwwFields(a, b, ta, tb, m.DEVICE_PREFERENCES);
  });
  const mv = merged.values || merged;
  chk(mv.cursorColor === "text" && mv.cursorColorCustom === "#112233" && mv.cursorBlink === "off" && mv.cursorTrail === true, "J. the sync merge takes the newer of each cursor field", JSON.stringify(mv));

  /* Find a setting (on /settings/ since release 128) finds them by other names. */
  for (const [q, id] of [["caret color", "pref-cursorColor"], ["blink", "pref-cursorBlink"], ["afterimage", "pref-cursorTrail"], ["tape margin", "pref-tapeMargin"], ["pace caret style", "pref-paceCaretStyle"]]) {
    chk(await findsSetting(page, q, id), `J. searching "${q}" finds it`);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
