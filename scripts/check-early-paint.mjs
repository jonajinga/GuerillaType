#!/usr/bin/env node
/* The first frame shows the person's theme and background picture (the
   owner's report of December 11, 2026: "when I first open the app it is
   light mode and no background and it flashes to my settings about a
   second or two later").

   The theme, a theme built in Settings and the picture live in the
   profile, which only the page's modules read. util/paint-mirror.js
   keeps a copy of what is on screen in tt:paint, and the script at the
   top of base.njk puts it on before the first frame. This gate opens
   pages with every module of the site held back (a route that answers
   them only when the checks are done), so what it sees is what the
   first frame can show, and holds that:

     1. a dark theme and a picture that reached the profile the way a
        sync leaves them (no tt:theme, no copy) show from the first
        frame of the page after the first one: <html> dark, the page
        color and the status bar's color dark, the picture's layer the
        first thing in <body> with its image drawn;
     2. a picture chosen on another device while a page is open (the
        profile changed, then gt:synced) is the one the next page opens
        with;
     3. a picture turned off elsewhere comes off once the modules run,
        and the copy forgets it;
     4. a theme built in Settings, dark on the light base, paints from
        the first frame;
     5. a copy taken on another theme than tt:theme names is not used;
     6. a damaged or hostile copy (a style with url(), a picture on
        another site, a broken value, a soft copy of the wrong kind or
        size) changes nothing, throws nothing and fetches nothing from
        another host;
     7. a picture of your own shows as its small soft copy (a data: URL
        of at most 4 KB) from the first frame, and the picture itself
        fades in over it once the modules run;
     8. the test's text, drawn by the page before the engine loads, adds
        nothing to the page's height: at 390 and 1440 px the home page
        does not scroll with the engine held back, and the text and its
        stage stand where the engine then leaves them.
     9. keys typed before the engine loads show at once, each letter right
        or wrong with a wrong key under it, Backspace taking one back and
        the cursor moving on, at 390 and 1280 px; once the engine loads
        and types the same keys, every mark and the cursor are where they
        were; a phone keyboard that names no key loses no letter; a rule
        this script does not know (Hide mistakes) shows no mark; and keys
        the site translates (another layout, one's own, a step of the
        bridge, a dead key) count as the letters they are there, with
        the Shift that was held.
    10. a lesson whose words are made from its keys (lesson 1, and one
        late in the course) has them before the engine loads, from
        engine/lesson-text.js alone; the engine types those very words,
        with the keys typed early in them and every mark, the cursor and
        the text's place as they were; Restart makes new ones; keys the
        site translates count as the letters they are; the modules asked
        for first are ones the page loads anyway; and where the words
        cannot be had early, the page makes its own once it has loaded.

   Run it against each build; with accounts on (GT_ACCOUNTS=1) the
   account code loads too and must not undo any of it.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-early-paint.mjs
          (npm run early-paint; an OG_SKIP=1 build is fine) */

import { getLayout, keyCellFor } from "../src/assets/js/engine/layouts.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
import { chromium } from "./lib/gate-browser.mjs";
import { ownKeyboard } from "./lib/own-keyboard.mjs";
import { holdScript } from "./lib/hold-script.mjs";

const BASE = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const PAGES = ["/", "/privacy/", "/practice/", "/settings/"];
let fails = 0;
let passes = 0;
function chk(ok, label, detail) {
  if (ok) { passes++; console.log(`  ok   ${label}`); }
  else { fails++; console.log(`  FAIL ${label}${detail !== undefined ? ": " + (typeof detail === "string" ? detail : JSON.stringify(detail)) : ""}`); }
}

const lum = (hex) => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(String(hex || ""));
  if (!m) return null;
  return (0.2126 * parseInt(m[1], 16) + 0.7152 * parseInt(m[2], 16) + 0.0722 * parseInt(m[3], 16)) / 255;
};

const browser = await chromium.launch();

async function freshContext() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "light", deviceScaleFactor: 1 });
  return ctx;
}

/* A page opened with the site's modules running, to set things up. */
async function openLive(ctx, path = "/") {
  const p = await ctx.newPage();
  await p.goto(BASE + path, { waitUntil: "load" });
  await p.waitForFunction(() => typeof window.setTheme === "function", null, { timeout: 15000 });
  return p;
}

async function setPrefs(p, prefs) {
  await p.evaluate(async (pr) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((q) => { q.preferences = q.preferences || {}; Object.assign(q.preferences, pr); return q; });
  }, prefs);
}

/* Wait until the copy the next page paints from holds what `want` says. */
async function copyReady(p, want) {
  try {
    await p.waitForFunction((w) => {
      let c = null;
      try { c = JSON.parse(localStorage.getItem("tt:paint") || "null"); } catch {}
      if (!c) return false;
      if (w.theme && c.theme !== w.theme) return false;
      if (w.pic === null && c.p) return false;
      if (w.pic && (!c.p || c.p.id !== w.pic)) return false;
      if (w.ph && !(c.p && /^data:image\/(jpeg|webp);base64,/.test(c.p.ph || "") && c.p.ph.length <= 4200)) return false;
      if (w.bg0 && (!c.c || c.c["--bg-0"] !== w.bg0)) return false;
      return true;
    }, want, { timeout: 15000 });
    return true;
  } catch { return false; }
}

/* A cold open with every module held: the state of the first frame. */
async function openHeld(ctx, path) {
  const held = [];
  const outside = [];
  const errors = [];
  const handler = (route) => { held.push(route); };
  await ctx.route(/\/assets\/js\/.*\.js(\?.*)?$/, handler);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e && e.message || e)));
  p.on("request", (r) => { try { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin && /image/.test(r.resourceType())) outside.push(u.href); } catch {} });
  await p.goto(BASE + path, { waitUntil: "commit" });
  await p.waitForFunction(() => document.readyState !== "loading", null, { timeout: 15000 });
  const release = async () => {
    await ctx.unroute(/\/assets\/js\/.*\.js(\?.*)?$/, handler);
    for (const r of held) await r.continue().catch(() => {});
  };
  return { p, release, errors, outside, held };
}

async function firstFrame(p, { waitImage = false } = {}) {
  if (waitImage) {
    await p.waitForFunction(() => {
      const img = document.querySelector("body > .backdrop img.backdrop__img");
      return !img || (img.complete && img.naturalWidth > 0);
    }, null, { timeout: 15000 }).catch(() => {});
  }
  const s = await p.evaluate(() => {
    const r = document.documentElement;
    const layer = document.body && document.body.firstElementChild;
    const img = document.querySelector("body > .backdrop img.backdrop__img");
    const meta = (n) => { const m = document.querySelector(`meta[name="${n}"]`); return m ? m.getAttribute("content") : null; };
    const probe = document.createElement("i");
    probe.style.cssText = "display:none;color:var(--bg-0)";
    document.head.appendChild(probe);
    const bg = getComputedStyle(probe).color;
    probe.remove();
    const hex = (rgb) => "#" + (String(rgb).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, "0")).join("");
    return {
      theme: r.getAttribute("data-theme"),
      scheme: getComputedStyle(r).colorScheme,
      bg: hex(bg),
      htmlBg: hex(getComputedStyle(r).backgroundColor),
      themeColor: meta("theme-color"),
      colorScheme: meta("color-scheme"),
      backdrop: r.getAttribute("data-backdrop"),
      firstIsLayer: !!(layer && layer.classList.contains("backdrop")),
      imgSrc: img ? img.currentSrc || img.getAttribute("src") : null,
      imgDrawn: !!(img && img.complete && img.naturalWidth > 0),
      imgOpacity: img ? +getComputedStyle(img).opacity : 0,
      inlineBg0: r.style.getPropertyValue("--bg-0").trim(),
      modulesRan: typeof window.setTheme === "function",
    };
  });
  return s;
}

/* The picture's pixels show through at None: the screenshot's corner is
   not the bare page color. */
async function pictureShows(p, bgHex) {
  const buf = await p.screenshot({ clip: { x: 0, y: 760, width: 40, height: 40 } });
  const sharp = (await import("sharp")).default;
  const { data } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const png = { data: Uint8Array.from({ length: data.length / 3 * 4 }, (_, i) => (i % 4 === 3 ? 255 : data[(i >> 2) * 3 + (i % 4)])) };
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(bgHex);
  const want = m ? [1, 2, 3].map((i) => parseInt(m[i], 16)) : [0, 0, 0];
  let diff = 0;
  for (let i = 0; i < png.data.length; i += 4) diff += Math.abs(png.data[i] - want[0]) + Math.abs(png.data[i + 1] - want[1]) + Math.abs(png.data[i + 2] - want[2]);
  return diff / (png.data.length / 4) / 3;
}

try {
  console.log(`early paint: ${BASE}`);

  /* 1. Dark and a picture, arrived as a sync leaves them. */
  {
    console.log("\n1. a dark theme and a picture from the profile alone");
    const ctx = await freshContext();
    const live = await openLive(ctx);
    await setPrefs(live, { themePreset: "dark", background: "twilight", backgroundDim: "none" });
    await live.evaluate(() => { localStorage.removeItem("tt:theme"); localStorage.removeItem("tt:paint"); });
    await live.reload({ waitUntil: "load" });
    chk(await copyReady(live, { theme: "dark", pic: "twilight" }), "the page with modules keeps a copy of the dark theme and the picture");
    await live.close();
    for (const path of PAGES) {
      const { p, release, errors } = await openHeld(ctx, path);
      const s = await firstFrame(p, { waitImage: true });
      chk(!s.modulesRan, `${path}: no module has run while the first frame is checked`);
      chk(s.theme === "dark" && s.scheme === "dark", `${path}: <html> is dark before any module runs`, s);
      chk(lum(s.bg) < 0.3 && lum(s.htmlBg) < 0.3, `${path}: the page color is dark`, { bg: s.bg, html: s.htmlBg });
      chk(lum(s.themeColor) !== null && lum(s.themeColor) < 0.3 && s.colorScheme === "dark", `${path}: the status bar's color and color-scheme are dark`, { themeColor: s.themeColor, colorScheme: s.colorScheme });
      chk(s.backdrop === "twilight" && s.firstIsLayer, `${path}: the picture's layer is the first thing in <body>`, s);
      chk(/\/assets\/img\/backgrounds\/twilight-/.test(s.imgSrc || "") && s.imgDrawn && s.imgOpacity > 0.5, `${path}: the picture is drawn`, { src: s.imgSrc, drawn: s.imgDrawn, opacity: s.imgOpacity });
      if (path === "/") {
        const d = await pictureShows(p, s.bg);
        chk(d > 6, "the picture's pixels show on the screen, not the bare page color", d);
      }
      await release();
      await p.waitForFunction(() => typeof window.setTheme === "function", null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(600);
      const after = await firstFrame(p);
      chk(after.theme === "dark" && after.backdrop === "twilight" && after.firstIsLayer, `${path}: once the modules run, the theme and the picture stay`, after);
      chk(await p.evaluate(() => document.querySelectorAll("body > .backdrop").length) === 1, `${path}: one layer, taken over by the modules`);
      chk(!errors.length, `${path}: no error`, errors);
      await p.close();
    }

    /* 2. A picture chosen on another device while a page is open. */
    console.log("\n2. a picture changed by a sync while a page is open");
    const open = await openLive(ctx);
    await setPrefs(open, { background: "alps" });
    await open.evaluate(() => window.dispatchEvent(new CustomEvent("gt:synced", { detail: { changed: 1 } })));
    chk(await copyReady(open, { theme: "dark", pic: "alps" }), "the copy follows the picture the sync brought");
    await open.close();
    {
      const { p, release } = await openHeld(ctx, "/");
      const s = await firstFrame(p);
      chk(s.backdrop === "alps" && /alps-/.test(s.imgSrc || ""), "the next page opens with the new picture", s);
      await release();
      await p.close();
    }

    /* 3. The picture turned off elsewhere: the profile says none, the
       copy still holds one. */
    console.log("\n3. a picture turned off elsewhere");
    const off = await openLive(ctx);
    await off.evaluate(async () => {
      const keep = localStorage.getItem("tt:paint");
      const m = await import("/assets/js/profiles.js");
      m.updateActive((q) => { q.preferences.background = null; return q; });
      localStorage.setItem("tt:paint", keep);
    });
    await off.close();
    {
      const p = await ctx.newPage();
      await p.goto(BASE + "/", { waitUntil: "load" });
      await p.waitForTimeout(1200);
      const s = await firstFrame(p);
      chk(!s.backdrop && !s.firstIsLayer && await p.evaluate(() => !document.querySelector(".backdrop")), "the picture comes off once the modules run", s);
      chk(await copyReady(p, { theme: "dark", pic: null }), "the copy forgets the picture");
      await p.close();
    }
    await ctx.close();
  }

  /* 4. A theme built in Settings: dark tokens on the light base. */
  {
    console.log("\n4. a theme built in Settings");
    const ctx = await freshContext();
    const live = await openLive(ctx);
    const tokens = { "--bg-0": "#14161a", "--bg-1": "#1c1f24", "--bg-2": "#262a31", "--fg-0": "#e8e6e1", "--fg-2": "#a9a59c", "--accent": "#e0a040", "--good": "#7cc47f", "--bad": "#e06c5a" };
    await live.evaluate(() => localStorage.setItem("tt:theme", "light"));
    await setPrefs(live, { themePreset: null, theme: "custom:gate", customThemes: [{ id: "gate", name: "Gate", tokens }] });
    await live.reload({ waitUntil: "load" });
    chk(await copyReady(live, { theme: "light", bg0: "#14161a" }), "the copy holds the built theme's colors");
    await live.close();
    const { p, release, errors } = await openHeld(ctx, "/privacy/");
    const s = await firstFrame(p);
    chk(s.inlineBg0 === "#14161a" && lum(s.bg) < 0.3 && lum(s.themeColor) < 0.3, "the built theme paints from the first frame", s);
    await release();
    await p.waitForTimeout(800);
    chk(!errors.length, "no error", errors);
    /* Choosing a preset takes every token of the built theme off. */
    await p.waitForFunction(() => typeof window.setTheme === "function", null, { timeout: 15000 });
    await p.evaluate(async () => { const m = await import("/assets/js/util/theme-choose.js"); m.putOnTheme("light"); });
    chk(await p.evaluate(() => !document.documentElement.style.getPropertyValue("--bg-0")), "a preset chosen after it takes the built theme's tokens off");
    await p.close();
    await ctx.close();
  }

  /* 7. A picture of your own: its small soft copy from the first frame,
     the picture itself fading in over it once the modules run. */
  {
    console.log("\n7. a picture of your own");
    const ctx = await freshContext();
    const live = await openLive(ctx);
    await live.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 640; c.height = 400;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 640, 400);
      grad.addColorStop(0, "#d03020"); grad.addColorStop(0.5, "#f0c020"); grad.addColorStop(1, "#2050d0");
      g.fillStyle = grad; g.fillRect(0, 0, 640, 400);
      const blob = await new Promise((r) => c.toBlob(r, "image/png"));
      const own = await import("/assets/js/own-picture.js");
      const prof = await import("/assets/js/profiles.js");
      await own.saveOwnPicture(prof.getActiveId(), new File([blob], "mine.png", { type: "image/png" }));
    });
    await setPrefs(live, { themePreset: "dark", background: "own", backgroundDim: "none" });
    await live.evaluate(() => localStorage.setItem("tt:theme", "dark"));
    await live.reload({ waitUntil: "load" });
    chk(await copyReady(live, { theme: "dark", pic: "own", ph: true }), "the copy keeps a soft copy of the picture, at most 4 KB");
    await live.close();
    const { p, release, errors, outside } = await openHeld(ctx, "/");
    const s = await firstFrame(p);
    const ph = await p.evaluate(() => {
      const img = document.querySelector("body > .backdrop img.backdrop__ph");
      return img ? { data: /^data:image\/(jpeg|webp);base64,/.test(img.getAttribute("src") || ""), drawn: img.complete && img.naturalWidth > 0, opacity: +getComputedStyle(img).opacity } : null;
    });
    chk(s.theme === "dark" && s.backdrop === "own" && s.firstIsLayer, "the layer of your own picture is the first thing in <body>", s);
    chk(ph && ph.data && ph.drawn && ph.opacity > 0.5, "its soft copy is drawn before any module runs", ph);
    const d = await pictureShows(p, s.bg);
    chk(d > 6, "the soft copy's colors show on the screen, not the bare page color", d);
    await release();
    const done = await p.waitForFunction(() => {
      const img = document.querySelector("body > .backdrop img.backdrop__img:not(.backdrop__ph)");
      return !!(img && /^blob:/.test(img.getAttribute("src") || "") && img.classList.contains("is-loaded"));
    }, null, { timeout: 15000 }).then(() => true, () => false);
    chk(done, "the picture itself loads over it");
    await p.waitForTimeout(900);
    chk(await p.evaluate(() => !document.querySelector("body > .backdrop img.backdrop__ph") && document.querySelectorAll("body > .backdrop").length === 1), "the soft copy is taken away after the fade, and one layer stays");
    chk(!errors.length && !outside.length, "no error and nothing fetched from another host", { errors, outside });
    await p.close();
    await ctx.close();
  }

  /* 5. A copy taken on another theme than tt:theme names. */
  {
    console.log("\n5. a copy from another theme");
    const ctx = await freshContext();
    await ctx.addInitScript(() => {
      if (sessionStorage.getItem("gate-seeded")) return;
      sessionStorage.setItem("gate-seeded", "1");
      localStorage.setItem("tt:theme", "light");
      localStorage.setItem("tt:paint", JSON.stringify({ v: 1, theme: "dark", bg: "#101010", cs: "dark", c: { "--bg-0": "#101010" }, p: null }));
    });
    const { p, release } = await openHeld(ctx, "/");
    const s = await firstFrame(p);
    chk(s.theme === "light" && lum(s.bg) > 0.7 && !s.inlineBg0, "tt:theme decides the theme; the other theme's copy is not used", s);
    await release();
    await p.close();
    await ctx.close();
  }

  /* 6. A damaged or hostile copy. */
  {
    console.log("\n6. a damaged or hostile copy");
    const bad = [
      "{not json",
      JSON.stringify({ v: 1, theme: "dark", bg: "red;background:url(https://example.com/x.png)", cs: "dark", c: { "--bg-0": "url(https://example.com/y.png)" }, p: null }),
      JSON.stringify({ v: 1, theme: "dark", bg: "#111111", cs: "dark", p: { id: "twilight", key: "twilight", src: "https://example.com/z.jpg", s: [], d: "0", b: "", f: 0, fit: "", css: "html[data-backdrop]{--backdrop-dim:0}" } }),
      JSON.stringify({ v: 1, theme: "dark", bg: "#111111", cs: "dark", p: { id: "twilight", key: "twilight", src: "/assets/img/backgrounds/twilight-1-wide.jpg", s: [["image/avif", "", "//example.com/w.avif"]], d: "0", b: "", f: 0, fit: "", css: "html[data-backdrop]{background:url(https://example.com/v.png)}" } }),
      JSON.stringify({ v: 1, theme: "dark", p: { id: "x\"><script>", key: 5, src: null, css: 7 } }),
      JSON.stringify({ v: 1, theme: "dark", bg: "#111111", cs: "dark", p: { id: "own", key: "own:x", src: "", ph: "data:image/svg+xml;base64,PHN2Zy8+", s: [], d: "0", b: "", f: 0, fit: "", css: "html[data-backdrop]{--backdrop-dim:0}" } }),
      JSON.stringify({ v: 1, theme: "dark", bg: "#111111", cs: "dark", p: { id: "own", key: "own:x", src: "", ph: "data:image/webp;base64," + "A".repeat(5000), s: [], d: "0", b: "", f: 0, fit: "", css: "html[data-backdrop]{--backdrop-dim:0}" } }),
    ];
    for (const [i, value] of bad.entries()) {
      const ctx = await freshContext();
      await ctx.addInitScript((v) => {
        if (sessionStorage.getItem("gate-seeded")) return;
        sessionStorage.setItem("gate-seeded", "1");
        localStorage.setItem("tt:theme", "dark");
        localStorage.setItem("tt:paint", v);
      }, value);
      const { p, release, errors, outside } = await openHeld(ctx, "/");
      const s = await firstFrame(p);
      chk(s.theme === "dark" && !s.backdrop && !s.firstIsLayer && !s.inlineBg0, `copy ${i + 1}: nothing of it is used`, s);
      await release();
      await p.waitForTimeout(500);
      chk(!errors.length && !outside.length, `copy ${i + 1}: no error and nothing fetched from another host`, { errors, outside });
      await p.close();
      await ctx.close();
    }
  }

  /* 8. The first drawing of the test's text. */
  console.log("\n8. the test's text before the engine");
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const look = async (held) => {
      const ctx = await browser.newContext({ viewport, hasTouch: viewport.width < 768, serviceWorkers: "block" });
      const p = await ctx.newPage();
      /* Held, not failed: a script of ours that fails sets the page's recovery off, which loads the page again (lib/hold-script.mjs). */
      if (held) await holdScript(p, /\/assets\/js\/pages\/practice-boot\.js/);
      await p.goto(BASE + "/", { waitUntil: "load" });
      await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
      if (!held) await p.waitForFunction(() => window.__tt && window.__tt.renderer, null, { timeout: 15000 });
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        window.scrollTo(0, 240);
        const box = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(","); };
        return { engine: !!window.__tt, y: Math.round(scrollY), h: document.documentElement.scrollHeight, main: box("#main"), stage: box("#tt-stage"), text: box("#tt-text") };
      });
      await ctx.close();
      return r;
    };
    const early = await look(true), late = await look(false);
    chk(!early.engine && early.y === 0 && early.h === viewport.height, `${viewport.width} px: the page does not scroll before the engine loads`, early);
    chk(late.engine && ["y", "h", "main", "stage", "text"].every((k) => early[k] === late[k]), `${viewport.width} px: the text and its stage stand where the engine leaves them`, { early, late });
  }
} finally {
  /* 9. The keys typed before the engine loads. */
{
  const look = (p) => p.evaluate(() => {
    const c = document.querySelector("#tt-text .tt-caret").getBoundingClientRect(), t = document.getElementById("tt-text").getBoundingClientRect();
    return { marks: [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 24).map((e) => (e.classList.contains("tt-char--correct") ? "y" : e.classList.contains("tt-char--incorrect") ? `n${e.getAttribute("data-typed") || ""}` : ".")).join(" "),
      x: Math.round(c.left - t.left), y: Math.round(c.top - t.top), text: [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") };
  });
  const loaded = (p) => p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "running" && !window.__ttEarlyTyped, null, { timeout: 20000 });
  for (const phone of [false, true]) {
    const at = phone ? "390 px" : "1280 px";
    const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, colorScheme: "light", serviceWorkers: "block", reducedMotion: "reduce" });
    const { p, release, errors } = await openHeld(ctx, "/");
    await p.waitForSelector("#tt-text .tt-char");
    if (phone) await p.tap("#tt-text");
    /* The words are drawn by chance: the wrong key falls on a letter, never on a space. */
    const t = (await look(p)).text, i = [4, 5, 6].find((k) => t[k] !== " "), wrong = t[i] === "x" ? "q" : "x";
    /* Some right, one wrong, one more, one taken back, then on. */
    await p.keyboard.type(t.slice(0, i) + wrong + t[i + 1], { delay: 40 });
    await p.keyboard.press("Backspace");
    await p.keyboard.type(t.slice(i + 1, i + 5), { delay: 40 });
    const early = await look(p);
    const want = Array.from({ length: 24 }, (_, k) => (k === i ? `n${wrong}` : k < i + 5 ? "y" : ".")).join(" ");
    chk(early.marks === want, `9. ${at}: with the engine held back, each key typed shows right or wrong`, { got: early.marks, want });
    await release();
    await loaded(p);
    await p.waitForTimeout(400);
    const after = await look(p);
    chk(after.marks === early.marks && Math.abs(after.x - early.x) <= 1 && Math.abs(after.y - early.y) <= 1, `9. ${at}: and the engine leaves every mark and the cursor where they were`, { early: [early.marks, early.x, early.y], after: [after.marks, after.x, after.y] });
    chk(await p.evaluate((i) => window.__tt.cursor === i + 5 && window.__tt.totalKeystrokes === i + 6, i), `9. ${at}: with every key counted once`);
    chk(errors.length === 0, `9. ${at}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  /* A letter past a word's end, or a Space inside a word, is marked by the
     engine alone: the first copy stops marking and says nothing untrue. */
  for (const past of [true, false]) {
    const ctx = await freshContext();
    const { p, release } = await openHeld(ctx, "/");
    await p.waitForSelector("#tt-text .tt-char");
    const t = (await look(p)).text, end = t.indexOf(" ");
    const right = past ? end : t[1] === " " ? 2 : 1;
    await p.keyboard.type(t.slice(0, right) + (past ? "xq" : " "), { delay: 40 });
    const early = (await look(p)).marks;
    await release();
    await loaded(p);
    await p.waitForTimeout(300);
    const after = (await look(p)).marks, n = Math.min(right, 24), head = (m) => m.split(" ").slice(0, n).join(" ");
    chk(!/n/.test(early) && head(early) === head(after) && (!past || after.split(" ")[right] === "."), `9. ${past ? "a letter past a word's end" : "a Space inside a word"} is left to the engine to mark`, { early, after });
    await ctx.close();
  }
  {
    /* A phone keyboard whose keys have no name: the letters come in the field alone. */
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    await ownKeyboard(ctx, BASE);
    const { p, release } = await openHeld(ctx, "/");
    await p.waitForSelector("#tt-text .tt-char");
    await p.tap("#tt-text");
    const t = (await look(p)).text;
    const cdp = await ctx.newCDPSession(p);
    for (const ch of t.slice(0, 3)) await cdp.send("Input.insertText", { text: ch });
    const early = (await look(p)).marks;
    await release();
    await loaded(p);
    chk(early.startsWith("y y y .") && await p.evaluate(() => window.__tt.cursor === 3), "9. letters a phone puts in the field with no key named show, and count", early);
    await ctx.close();
  }
  {
    const ctx = await freshContext();
    const live = await openLive(ctx, "/practice/");
    await setPrefs(live, { blindMode: true });
    await live.reload({ waitUntil: "load" });
    await live.waitForFunction(() => /"nm":1/.test(localStorage.getItem("tt:first-test") || ""), null, { timeout: 15000 }).catch(() => {});
    await live.close();
    const { p, release } = await openHeld(ctx, "/");
    await p.waitForSelector("#tt-text .tt-char");
    const t = (await look(p)).text;
    const i = t[2] === " " ? 3 : 2;
    await p.keyboard.type(t.slice(0, i) + (t[i] === "x" ? "q" : "x"), { delay: 40 });
    const early = (await look(p)).marks;
    await release();
    await loaded(p);
    chk(!/[yn]/.test(early) && await p.evaluate((i) => window.__tt.cursor === i + 1, i), "9. with Hide mistakes on, nothing is marked early, and the keys still count", early);
    await ctx.close();
  }
  /* The site translates the keys into another layout: each counts as the
     letter it is there, a slip as a slip, and a dead key with its letter. */
  const strokes = (ch, layout) => {
    if (ch === " ") return ["Space"];
    const at = (c) => { const { codes } = getLayout(layout), code = Object.keys(codes).find((k) => codes[k].base === c || codes[k].shift === c); return code && `${codes[code].base === c ? "" : "Shift+"}${code}`; };
    const own = at(ch);
    if (own) return [own];
    const [letter, mark] = [...ch.normalize("NFD")];
    return [at({ "\u0301": "\u00B4", "\u0308": "\u00A8", "\u0300": "`" }[mark]), at(letter)];
  };
  for (const [name, layout, prefs, path = "/"] of [
    ["another layout", "dvorak", { layoutEmulate: true }],
    ["a layout of one's own", "qwerty~own~adfj", {}],
    ["a step of the bridge", "qwerty~dvorak~3", {}],
    ["a dead key and its letter", "spanish", { layoutEmulate: true }, "/practice/?mode=quote&quote=id&qid=q-lewis-a-man-alone-at-a-cafe-table-in-the-more"],
  ]) {
    const ctx = await freshContext();
    const live = await openLive(ctx, "/practice/");
    await setPrefs(live, prefs);
    await live.evaluate(async (set) => (await import("/assets/js/profiles.js")).updateActive((x) => { x.settings = { ...(x.settings || {}), ...set }; return x; }), { layout });
    await live.reload({ waitUntil: "load" });
    await live.waitForFunction(() => /"te":1/.test(localStorage.getItem("tt:first-test") || ""), null, { timeout: 15000 }).catch(() => {});
    await live.close();
    const { p, release, errors } = await openHeld(ctx, path);
    await p.waitForSelector("#tt-text .tt-char");
    const t = (await look(p)).text, i = [4, 5, 6].find((k) => t[k] !== " "), mark = t.search(/[\u00E0-\u00FF]/), n = mark < 0 ? 12 : mark + 3;
    const press = async (ch) => { for (const k of strokes(ch, layout)) await p.keyboard.press(k, { delay: 20 }); };
    for (const ch of t.slice(0, i)) await press(ch);
    await press(t[i] === "x" ? "q" : "x");
    await p.keyboard.press("Backspace");
    for (const ch of t.slice(i, n)) await press(ch);
    const early = (await look(p)).marks;
    await release();
    await loaded(p);
    await p.waitForTimeout(300);
    const got = await p.evaluate(() => ({ cursor: window.__tt.cursor, errors: window.__tt.errors, keys: window.__tt.totalKeystrokes })), after = (await look(p)).marks;
    chk((path === "/" || mark >= 0) && !/[yn]/.test(early) && got.cursor === n && got.errors === 1 && got.keys === n + 1 && !/n/.test(after), `9. ${name}: each key typed early counts as the letter it is there`, { text: t.slice(0, n), early, after, got });
    chk(errors.length === 0, `9. ${name}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  /* The Shift of the same hand is a mistake where Opposite-hand Shift is
     on, early as later. */
  for (const same of [true, false]) {
    const ctx = await freshContext();
    const live = await openLive(ctx, "/practice/");
    await setPrefs(live, { oppositeShift: true });
    await live.close();
    const { p, release } = await openHeld(ctx, "/practice/?mode=quote");
    await p.waitForSelector("#tt-text .tt-char");
    const t = (await look(p)).text, i = t.search(/[A-Z]/), hand = keyCellFor(t[i].toLowerCase(), "qwerty").finger <= 4 ? "Left" : "Right", other = hand === "Left" ? "Right" : "Left";
    const press = async (ch, shift) => { const cell = keyCellFor(ch.toLowerCase(), "qwerty"); await p.keyboard.down(shift); await p.keyboard.press(cell.code); await p.keyboard.up(shift); };
    for (const ch of t.slice(0, i)) await p.keyboard.type(keyFor(ch, true));
    await press(t[i], `Shift${same ? hand : other}`);
    await release();
    await loaded(p);
    await p.waitForTimeout(300);
    const got = await p.evaluate(() => ({ judged: window.__tt.shiftJudged, wrong: window.__tt.wrongShift, errors: window.__tt.errors }));
    chk(got.judged === 1 && got.wrong === (same ? 1 : 0) && got.errors === (same ? 1 : 0), `9. a capital typed early with the Shift of ${same ? "the same hand is a mistake" : "the other hand is right"}, with Opposite-hand Shift on`, { letter: t[i], ...got });
    await ctx.close();
  }
  /* Where a modifier reads the keys its own way, no words are drawn early,
     so there is nothing to type too soon. */
  for (const mods of ["mirrorKeys", "layouts_dvorak_colemak_10"]) {
    const ctx = await freshContext();
    const { p } = await openHeld(ctx, `/practice/?mods=${mods}`);
    await p.waitForTimeout(500);
    chk(await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char").length) === 0, `9. with ${mods === "mirrorKeys" ? "mirrored keys" : "layout cycling"} on, no words show before the engine`);
    await ctx.close();
  }
}

  /* 10. A lesson whose words are made. */
{
  console.log("\n10. a lesson's made words before the engine");
  const look = (p) => p.evaluate(() => {
    const c = document.querySelector("#tt-text .tt-caret").getBoundingClientRect(), t = document.getElementById("tt-text").getBoundingClientRect();
    const all = [...document.querySelectorAll("#tt-text .tt-char")];
    return { text: all.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""), x: Math.round(c.left - t.left), y: Math.round(c.top - t.top), box: [t.x, t.y, t.width, t.height].map(Math.round).join(","), h: document.documentElement.scrollHeight,
      under: ["#tt-live-keyboard", "#tt-hands"].map((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(); return e.hidden ? "none" : `${Math.round(r.y)}/${Math.round(r.height)}`; }).join(" "),
      marks: all.slice(0, 20).map((e) => (e.classList.contains("tt-char--correct") ? "y" : e.classList.contains("tt-char--incorrect") ? "n" : ".")).join("") };
  });
  const loaded = (p) => p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "running" && !window.__ttEarlyTyped, null, { timeout: 20000 });
  /* The page's own script held, and the files of the lesson's words let through. */
  const openLesson = async (ctx, id, { noWords = false } = {}) => {
    const p = await ctx.newPage(), errors = [], held = [];
    let on = true, words = 0;
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route(/\/assets\/js\/pages\/practice-boot\.js/, (r) => (on ? held.push(r) : r.continue()));
    if (noWords) await p.route(/\/data\/words\/en-1k\.json/, (r) => (words++ ? r.continue() : r.abort()));
    await p.goto(`${BASE}/practice/?lesson=${id}`, { waitUntil: "commit" });
    return { p, errors, release: async () => { on = false; for (const r of held.splice(0)) await r.continue().catch(() => {}); } };
  };
  for (const id of [1, 33]) for (const phone of [false, true]) {
    const at = `lesson ${id}, ${phone ? "390" : "1280"} px`;
    const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, colorScheme: "light", serviceWorkers: "block", reducedMotion: "reduce" });
    const { p, release, errors } = await openLesson(ctx, id);
    await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 }).catch(() => {});
    const t = await p.evaluate(() => !window.__tt && document.querySelectorAll("#tt-text .tt-word").length);
    chk(t >= 30, `10. ${at}: its words show with the engine held back`, String(t));
    if (!t) { await ctx.close(); continue; }
    const file = await p.evaluate((n) => fetch(`/data/lessons/${n}.json`).then((r) => r.json()), id);
    if (phone) await p.tap("#tt-text");
    const { text } = await look(p), wrong = text[1] === "x" ? "q" : "x";
    chk([...text.replace(/ /g, "")].every((c) => file.keys.includes(c)), `10. ${at}: made of the lesson's own keys`, text.slice(0, 40));
    await p.keyboard.type(text[0] + (text[1] === " " ? text[1] : wrong) + text.slice(2, 8), { delay: 40 });
    await p.waitForTimeout(300);
    const early = await look(p);
    await release();
    await loaded(p);
    await p.waitForTimeout(400);
    const after = await look(p);
    const typed = await p.evaluate(() => [window.__tt.cursor, window.__tt.totalKeystrokes]);
    chk(after.text === early.text, `10. ${at}: the engine types the very words drawn first`, { early: early.text.slice(0, 40), after: after.text.slice(0, 40) });
    chk(typed[0] === 8 && typed[1] === 8 && after.marks === early.marks && /y/.test(early.marks), `10. ${at}: every key typed early counts once, marked as it was`, { typed, early: early.marks, after: after.marks });
    chk(Math.abs(after.x - early.x) <= 1 && Math.abs(after.y - early.y) <= 1 && after.box === early.box && after.under === early.under && after.h === early.h, `10. ${at}: the cursor, the text, and the keyboard and hands under it stay where they were`, { early: [early.x, early.y, early.box, early.under, early.h], after: [after.x, after.y, after.box, after.under, after.h] });
    await p.evaluate(() => document.getElementById("tt-restart").click());
    await p.waitForFunction((was) => { const n = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""); return n && n !== was; }, after.text, { timeout: 8000 }).catch(() => {});
    chk((await look(p)).text !== after.text, `10. ${at}: Restart makes new words`);
    chk(errors.length === 0, `10. ${at}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  for (const [name, layout, prefs] of [["another layout", "dvorak", { layoutEmulate: true }], ["a layout of one's own", "qwerty~own~adfj", {}], ["a step of the bridge", "qwerty~dvorak~3", {}]]) {
    const ctx = await freshContext();
    const live = await openLive(ctx, "/practice/");
    await setPrefs(live, prefs);
    await live.evaluate(async (l) => (await import("/assets/js/profiles.js")).updateActive((x) => { x.settings = { ...(x.settings || {}), layout: l }; return x; }), layout);
    await live.reload({ waitUntil: "load" });
    await live.waitForFunction(() => /"te":1/.test(localStorage.getItem("tt:first-test") || ""), null, { timeout: 15000 }).catch(() => {});
    await live.close();
    const { p, release, errors } = await openLesson(ctx, 1);
    await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    const { text } = await look(p), { codes } = getLayout(layout);
    for (const ch of text.slice(0, 9)) await p.keyboard.press(ch === " " ? "Space" : Object.keys(codes).find((k) => codes[k].base === ch), { delay: 20 });
    await release();
    await loaded(p);
    await p.waitForTimeout(300);
    const got = await p.evaluate(() => ({ cursor: window.__tt.cursor, errors: window.__tt.errors }));
    chk((await look(p)).text === text && got.cursor === 9 && got.errors === 0, `10. ${name}: the keys typed early into lesson 1 count as the letters they are there`, { text: text.slice(0, 9), ...got });
    chk(errors.length === 0, `10. ${name}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  {
    const ctx = await freshContext();
    const { p, release, errors } = await openLesson(ctx, 1, { noWords: true });
    await p.waitForFunction(() => /Lesson/.test((document.getElementById("tt-lesson-header") || {}).textContent || ""), null, { timeout: 15000 });
    await p.waitForTimeout(700);
    const none = await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char").length);
    await release();
    await p.waitForFunction(() => window.__tt && document.querySelectorAll("#tt-text .tt-char").length > 0, null, { timeout: 20000 });
    const { text } = await look(p);
    chk(none === 0 && /^[fj ]{40,}$/.test(text), "10. where the words cannot be had early, the page makes its own once it has loaded", { none, text: text.slice(0, 30) });
    chk(errors.length === 0, "10. and nothing is thrown", errors.join(" | "));
    const lists = await p.evaluate(() => fetch(location.pathname).then((r) => r.text())).then((h) => { const all = JSON.parse(h.match(/data-late-modules[^>]*>.*?var m=(\[[^\]]*\])/)[1]), lm = JSON.parse((h.match(/\["\/assets\/js\/engine\/lesson-text\.js\?v=[^\]]*\]/) || ["[]"])[0]).map((x) => x.replace(/\?.*/, "")); return { lm: lm.length, not: lm.filter((x) => !all.includes(x)) }; });
    chk(lists.lm > 5 && lists.lm <= 20 && lists.not.length === 0, "10. the files asked for first are few, and ones the page loads anyway", lists);
    await ctx.close();
  }
}

await browser.close();
}

console.log(`\nearly paint: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
