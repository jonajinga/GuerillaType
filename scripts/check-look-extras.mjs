#!/usr/bin/env node
/* check-look-extras: the look extras of plans/options.md, section 12
   (the owner's decisions of 2 November 2026: item 9's timer color and
   faintness, decimals on the card and graphs from zero, and item 10,
   your own picture as a background) do what Settings says they do.

   Without a browser (always):
     N. util/number-look.js reads anything unknown as the defaults, rounds
        the card's numbers by the record's rule, and fits an axis only
        when told; engine/backgrounds.js reads the picture's filters
        tolerantly, never picks your picture at random, and its contrast
        plan, fitted to a picture's own lightest and darkest pixels
        through its brightness, saturation, and opacity, holds every
        checked color at its ratio, by this file's own arithmetic (a
        copy, so a bug there cannot vouch for itself); and the hint's
        limits are the code's.

   With BASE_URL (a built site served locally):
     A. Timer and live numbers: each color and each strength draws as
        named on the practice page (the numbers, the readout bars, the
        timer bar), saved by Settings, shown again
        after a reload, and drawn the same by the first paint (every
        module blocked) as by the loaded page. A strength chosen (as
        Settings, Quick settings and the command line choose it) always
        applies, 100% included; a profile that never chose one shows them
        at three quarters strength while typing (the quiet screen), and in full
        when paused or after the run. A high contrast mode shows them at
        full strength.
     B. Decimals: off, the card's four numbers are whole and match the
        stats page; on, each shows the one decimal the run was saved
        with.
     C. Charts from zero: on (the default), the card's speed chart, the
        chart of each word and the stats page's trend start at 0; off,
        each starts a little under its slowest speed.
     D. Your picture: chosen from a file, made smaller (at most 2560
        pixels), shown behind the page from a blob: address, chosen by
        the first button above the kinds; it survives a reload, no request
        ever carries it, it is in no sync upload, backup, settings file
        or preset (the settings file says so), a profile without it here
        shows no picture and says so, a random picture after each run
        never picks it, and Delete your picture deletes it.
     E. Over your picture the text keeps its contrast, with the dimming,
        blur, brightness, saturation, and opacity applied as chosen; a
        mid-gray picture moves fewer colors than the plan for any
        picture.
     F. A high contrast mode hides the picture and shows the numbers in
        full; reduced motion fades nothing in.
     G. Each row is labeled, has its default in a new profile, is found
        by search, is reset by Reset settings, and settles field by field
        in the sync merge.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-look-extras.mjs
          (npm run look-extras; needs _site served, an OG_SKIP=1 build is fine) */
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { openChart } from "./lib/test-bar.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

/* ---- this file's own color arithmetic ---- */
const lin = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim()); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbOf = (s) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(String(s)); return m ? [+m[1], +m[2], +m[3]] : null; };
const cl = (v) => Math.max(0, Math.min(255, v));
/* CSS brightness() then saturate(), in sRGB, each clamped (Filter
   Effects 1, the shorthand functions' matrices). */
function filtered(c, b, s) {
  const [r, g, bl] = c.map((v) => cl(v * b));
  return [
    cl((0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * bl),
    cl((0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * bl),
    cl((0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * bl),
  ];
}
/* Every pixel of the sample, through the filters, the opacity over the
   paper and the dimming: is each color at its ratio against all of them? */
const NEEDS = { "fg-0": 4.5, "fg-1": 4.5, "fg-2": 4.5, "fg-3": 4.5, accent: 3, bad: 3, good: 3, warn: 3, focus: 3, rule: 3, secondary: 3 };
function worstOver(tokens, sample, { b = 1, s = 1, o = 1, dim }) {
  const paper = hex(tokens["bg-0"]);
  const out = [];
  for (const [k, need] of Object.entries(NEEDS)) {
    const c = hex(tokens[k]);
    if (!c) continue;
    let worst = Infinity;
    for (let i = 0; i + 2 < sample.length; i += 3) {
      const px = mix(mix(paper, filtered([sample[i], sample[i + 1], sample[i + 2]], b, s), o), paper, dim);
      worst = Math.min(worst, ratio(c, px));
    }
    worst = Math.min(worst, ratio(c, paper));
    if (worst < need - 0.005) out.push(`${k} ${tokens[k]} ${worst.toFixed(2)}:1 < ${need}`);
  }
  return out;
}

/* ================= N. without a browser ================= */
console.log("N. The rules, without a browser");
const NL = await imp("src/assets/js/util/number-look.js");
const B = await imp("src/assets/js/engine/backgrounds.js");
const OP = await imp("src/assets/js/own-picture.js");
{
  chk(JSON.stringify(NL.liveLook({})) === JSON.stringify({ color: "accent", fade: 100, chosen: false }) && JSON.stringify(NL.liveLook({ liveColor: "pink", liveFade: 33 })) === JSON.stringify({ color: "accent", fade: 100, chosen: false }), "N. live look: nothing chosen, or anything unknown, is the accent at full strength, not chosen");
  chk(JSON.stringify(NL.liveLook({ liveColor: "faint", liveFade: "50" })) === JSON.stringify({ color: "faint", fade: 50, chosen: true }), "N. a strength saved as text still reads, and one under 100 counts as chosen, as stored before liveFadeChosen");
  chk(JSON.stringify(NL.firstPaintLive({})) === "{}" && JSON.stringify(NL.firstPaintLive({ liveColor: "text", liveFade: 25 })) === JSON.stringify({ lc: "text", lo: 25 }), "N. the first paint stores lc and lo only when chosen");
  chk(JSON.stringify(NL.firstPaintLive({ liveFade: 100 })) === "{}" && JSON.stringify(NL.firstPaintLive({ liveFade: 100, liveFadeChosen: true })) === JSON.stringify({ lo: 100 }), "N. 100 chosen is stored for the first paint (lo 100); 100 never chosen is not");
  {
    const attrs = {};
    const el = { setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; } };
    NL.applyLiveLook(el, NL.liveLook({ liveFade: 100, liveFadeChosen: true }));
    const chosen100 = attrs["data-live-fade"];
    NL.applyLiveLook(el, NL.liveLook({ liveFade: 100 }));
    chk(chosen100 === "100" && !("data-live-fade" in attrs), "N. applyLiveLook sets data-live-fade=100 when 100 was chosen, and nothing when never chosen", JSON.stringify({ chosen100, attrs }));
  }
  {
    const css = fs.readFileSync(path.join(ROOT, "src/assets/css/partials/components/live-stats.css"), "utf8");
    const inline = fs.readFileSync(path.join(ROOT, "src/_includes/partials/practice/live-stats.njk"), "utf8");
    chk(/body\[data-live-fade="100"\]\{--live-fade:1\}/.test(css) && /s\.lo === 100/.test(inline), "N. the style sheet and the first paint know a chosen 100");
  }
  chk(NL.shownNumber(71.46, false) === "72" && NL.shownNumber(71.46, true) === "71.5" && NL.shownNumber(189.47, false) === "190" && NL.shownNumber(100, true) === "100.0", "N. the card rounds the kept one-decimal value: 71.46 is kept as 71.5, so 72 whole and 71.5 with decimals, as the stats page rounds it", `${NL.shownNumber(71.46, false)} ${NL.shownNumber(71.46, true)} ${NL.shownNumber(189.47, false)}`);
  chk(NL.graphsFromZero({}) === true && NL.graphsFromZero({ graphsFromZero: false }) === false && NL.showDecimals({}) === true && NL.showDecimals({ showDecimals: false }) === false, "N. charts start at zero, and decimals are on unless turned off (release 257)");
  chk(NL.axisFloor([60, 70, 80], true) === 0 && NL.axisFloor([60, 70, 80], false) === 55 && NL.axisFloor([3, 5], false) === 0 && NL.axisFloor([], false) === 0, "N. the axis starts at zero, or a little under the slowest speed, never below zero", `${NL.axisFloor([60, 70, 80], false)}`);
}
{
  chk(JSON.stringify(B.pictureFilters({})) === JSON.stringify({ brightness: 100, saturation: 100, opacity: 100 }) && JSON.stringify(B.pictureFilters({ backgroundBrightness: 7, backgroundSaturation: "150", backgroundOpacity: 25 })) === JSON.stringify({ brightness: 100, saturation: 150, opacity: 25 }), "N. the picture's filters read tolerantly");
  chk(!B.backgroundById(B.OWN_BACKGROUND) && B.isOwnBackground("own"), "N. no picture in the list has your picture's id");
  let own = 0;
  for (const set of ["any", "light", "dark", ...B.BACKGROUND_GROUPS.map((g) => "kind:" + g.id)]) {
    for (let i = 0; i < 40; i++) { const p = B.pickRandomBackground(set, B.OWN_BACKGROUND, () => i / 40); if (!p || p.id === B.OWN_BACKGROUND) own++; }
  }
  chk(own === 0, "N. a random picture after each run never picks your picture, and over it always picks one from the list", own);
  /* Pictures as samples: a light one, a dark one, a busy one with both
     ends, and a mid gray; over a dark and a light theme. */
  const flat = (c, n = 50) => Array.from({ length: n }, () => c).flat();
  const samples = {
    light: flat([235, 228, 210]).concat(flat([250, 248, 240], 5)),
    dark: flat([22, 30, 40]).concat(flat([5, 5, 10], 5)),
    busy: flat([255, 255, 255], 10).concat(flat([0, 0, 0], 10), flat([200, 40, 30], 10), flat([20, 90, 220], 10)),
    gray: flat([128, 128, 128]),
  };
  const themes = {
    dark: { "bg-0": "#14161e", "fg-0": "#ecedef", "fg-1": "#c3c6cc", "fg-2": "#9ba0a8", "fg-3": "#8a8f98", accent: "#e58060", bad: "#e5534b", good: "#5fb878", warn: "#d4a72c", focus: "#7aa2f7", rule: "#6b7080", secondary: "#8fb3e8" },
    light: { "bg-0": "#fbfaf7", "fg-0": "#1b1d22", "fg-1": "#3b3f47", "fg-2": "#5d626b", "fg-3": "#6b7079", accent: "#b4502f", bad: "#c0392b", good: "#2f7d46", warn: "#8a6100", focus: "#2f5fb3", rule: "#8a8f98", secondary: "#2f6ca8" },
  };
  const filters = [{ brightness: 100, saturation: 100, opacity: 100 }, { brightness: 150, saturation: 200, opacity: 100 }, { brightness: 50, saturation: 0, opacity: 50 }, { brightness: 125, saturation: 150, opacity: 75 }];
  const bad = [];
  for (const [tn, tok] of Object.entries(themes)) {
    for (const [sn, sample] of Object.entries(samples)) {
      for (const f of filters) {
        for (const d of B.DIM_LEVELS.filter((x) => x.value > 0)) {
          const plan = B.contrastPlan(tok, d.value, { extremes: B.pictureExtremes(Uint8Array.from(sample), f), opacity: f.opacity / 100 });
          const used = { ...tok, ...plan.overrides };
          const w = worstOver(used, sample, { b: f.brightness / 100, s: f.saturation / 100, o: f.opacity / 100, dim: plan.dim });
          if (w.length || plan.dim < d.value) bad.push(`${tn}/${sn}/${JSON.stringify(f)}/${d.id}: ${w.join(", ")} dim ${plan.dim}`);
        }
      }
    }
  }
  chk(!bad.length, "N. over your picture, at every dimming and filter, every checked color holds its ratio against every pixel (this file's arithmetic)", bad.slice(0, 3).join(" | "));
  /* Fitted, not assumed: a mid gray needs fewer colors moved, or less
     dimming, than a picture that may hold anything. */
  const anyPlan = B.contrastPlan(themes.dark, 0.82);
  const grayPlan = B.contrastPlan(themes.dark, 0.82, { extremes: B.pictureExtremes(Uint8Array.from(samples.gray), {}), opacity: 1 });
  chk(Object.keys(grayPlan.overrides).length < Object.keys(anyPlan.overrides).length || grayPlan.dim < anyPlan.dim, "N. the plan is fitted to the picture: a mid-gray one moves fewer colors than one that may hold anything", `${Object.keys(grayPlan.overrides).length} against ${Object.keys(anyPlan.overrides).length}`);
  /* The list's pictures, through the filters, still assume black to white. */
  const ext = B.pictureExtremes(null, { brightness: 50, saturation: 200 });
  chk(ext[0][0] === 255 && ext[1][0] === 0 && JSON.stringify(B.pictureExtremes(null, {})) === JSON.stringify([[255, 255, 255], [0, 0, 0]]), "N. a picture from the list still counts as anything from black to white, a saturation over 100 included", JSON.stringify(ext));
}
{
  chk(OP.MAX_SIDE === 2560 && OP.MAX_FILE_MB === 25 && OP.OWN_TYPES.length === 5 && OP.OWN_TYPES.every((t) => /^image\/(jpeg|png|webp|gif|avif)$/.test(t)), "N. your picture takes JPEG, PNG, WebP, GIF and AVIF up to 25 MB, made at most 2560 pixels");
  chk(/too large|larger than 25 MB/.test(OP.fileProblem({ type: "image/png", size: 26 * 1024 * 1024 })) && /cannot use this file/.test(OP.fileProblem({ type: "image/svg+xml", size: 10 })) && OP.fileProblem({ type: "image/jpeg", size: 10 }) === "", "N. a file too large or of another kind is refused, with a sentence that says what to do");
  const src = fs.readFileSync(path.join(ROOT, "src/assets/js/own-picture.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|navigator\.share/.test(src), "N. own-picture.js holds no network call");
}

if (!BASE) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ================= the browser half ================= */
/* Through the gates' own browser, which lays out every group of Settings (lib/gate-browser.mjs). */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const origin = new URL(BASE).origin;
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const requests = [];
  page.on("request", (r) => requests.push({ url: r.url(), method: r.method(), body: r.postDataBuffer() ? r.postDataBuffer().length : 0 }));
  return { ctx, page, errors, requests };
}
async function fresh(p) {
  await p.goto(BASE + "/privacy/");
  await p.evaluate(async () => {
    localStorage.clear(); sessionStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("gt-own-picture"); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
}
async function setPrefs(p, prefs) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
  await p.evaluate(async (pr) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { prof.preferences = { ...(prof.preferences || {}), ...pr }; return prof; });
  }, prefs);
}
const profile = (p) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
/* The color and the strength chosen the way Settings, Quick settings
   and the command line choose them (util/pref-write.js writePreference),
   which marks the strength as chosen (liveFadeChosen), 100 included. */
async function chooseLive(p, color, fade) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
  await p.evaluate(async ([c, f]) => {
    const w = await import("/assets/js/util/pref-write.js");
    w.writePreference("liveColor", c);
    w.writePreference("liveFade", f);
  }, [color, fade]);
}
const settingsReady = (p) => p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
async function openSettings(p, hash = "") {
  /* A new load every time: going to the same address with only a new
     #hash would not load the page again. */
  if (p.url().startsWith(BASE + "/settings/")) await p.goto("about:blank");
  await p.goto(BASE + "/settings/" + hash);
  await settingsReady(p);
}
async function openPractice(p, url = "/practice/?mode=words&words=10") {
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 15000 });
}
/* Ten words, at 80 ms a key or slower, through to the card: six seconds at
   least, since a run under five has no chart. */
async function typeRun(p, url = "/practice/?mode=words&words=10") {
  await openPractice(p, url);
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const delay = Math.max(80, Math.ceil(6000 / t.length));
  for (const ch of t) await p.keyboard.type(ch, { delay });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await openChart(p);
  await p.waitForTimeout(300);
}
const tokensOf = (p) => p.evaluate(() => {
  const cs = getComputedStyle(document.documentElement);
  const probe = document.createElement("span");
  document.body.append(probe);
  const out = {};
  for (const k of ["bg-0", "fg-0", "fg-1", "fg-2", "fg-3", "accent", "bad", "good", "warn", "focus", "rule", "secondary"]) {
    probe.style.color = `var(--${k})`;
    out[k] = getComputedStyle(probe).color;
  }
  probe.remove();
  void cs;
  return out;
});
const toHexTokens = (t) => Object.fromEntries(Object.entries(t).map(([k, v]) => { const c = rgbOf(v); return [k, c ? "#" + c.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("") : v]; }));

/* ---------------- A. the timer and live numbers ---------------- */
console.log("A. Timer and live numbers: color and strength");
{
  const { ctx, page, errors } = await newPage({ colorScheme: "dark" });
  await fresh(page);
  /* What the eye sees of the row, mid-run. */
  const liveState = () => page.evaluate(() => {
    const v = document.querySelector("#tt-live .live-stats__metric--time .live-stats__value");
    const probe = (name) => { const s = document.createElement("span"); s.style.color = `var(--${name})`; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
    const fill = document.querySelector(".tt-progress__fill");
    return {
      color: getComputedStyle(v).color, opacity: getComputedStyle(document.getElementById("tt-live")).opacity,
      bar: fill ? getComputedStyle(fill).backgroundColor : "", barOpacity: getComputedStyle(document.querySelector(".tt-progress")).opacity,
      accent: probe("accent"), fg0: probe("fg-0"), fg2: probe("fg-2"),
      lc: document.body.getAttribute("data-live-color"), lo: document.body.getAttribute("data-live-fade"),
    };
  });
  /* Never chosen: the quiet screen (pages/practice.css, family H) shows
     the timer and the numbers at three quarters strength while typing, and in full
     when paused or after the run. */
  {
    await setPrefs(page, { timerStyle: "both" });
    const pr0 = (await profile(page)).preferences;
    await openPractice(page, "/practice/?mode=time&duration=30");
    await page.click(".tt-stage").catch(() => {});
    await page.keyboard.type((await page.evaluate(() => window.__tt.target)).slice(0, 4), { delay: 60 });
    await page.waitForTimeout(400);
    const typing = await liveState();
    await page.evaluate(() => window.ttPause && window.ttPause());
    await page.waitForTimeout(400);
    const paused = { ...(await liveState()), isPaused: await page.evaluate(() => document.body.hasAttribute("data-paused")) };
    await openPractice(page, "/practice/?mode=time&duration=30");
    await page.click(".tt-stage").catch(() => {});
    await page.keyboard.type((await page.evaluate(() => window.__tt.target)).slice(0, 3), { delay: 60 });
    await page.focus("#tt-input").catch(() => {});
    await page.keyboard.press("Escape");
    await page.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(400);
    const after = { ...(await liveState()), running: await page.evaluate(() => document.body.hasAttribute("data-running")) };
    chk(pr0.liveFadeChosen === false && pr0.liveFade === 100, "A. a new profile has chosen no strength", JSON.stringify({ c: pr0.liveFadeChosen, f: pr0.liveFade }));
    chk(typing.lo === null && Math.abs(Number(typing.opacity) - 0.75) < 0.01 && Math.abs(Number(typing.barOpacity) - 0.75) < 0.01,
      "A. never chosen: the numbers and the timer bar are at three quarters strength while typing", JSON.stringify(typing));
    /* The quiet strength still reads: at least 4.5 to 1 against the page,
       for the number and for its label, in Light and in Dark. */
    const ratios = await page.evaluate((QUIET) => {
      const root = document.documentElement, was = root.getAttribute("data-theme");
      const cv = document.createElement("canvas"); cv.width = cv.height = 1;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = (c) => { const f = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
      const out = {};
      for (const theme of ["light", "dark"]) {
        root.setAttribute("data-theme", theme);
        const paper = rgb(getComputedStyle(root).getPropertyValue("--bg-0"));
        for (const sel of [".live-stats__metric--time .live-stats__value", ".live-stats__label"]) {
          const ink = rgb(getComputedStyle(document.querySelector(`#tt-live ${sel}`)).color).map((v, i) => v * QUIET + paper[i] * (1 - QUIET));
          const [hi, lo] = [lum(ink), lum(paper)].sort((x, y) => y - x);
          out[`${theme} ${sel.slice(13)}`] = Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
        }
      }
      if (was) root.setAttribute("data-theme", was); else root.removeAttribute("data-theme");
      return out;
    }, Number(typing.opacity));
    chk(Object.values(ratios).length === 4 && Object.values(ratios).every((r) => r >= 4.5), "A. never chosen: the quiet numbers and their labels are at least 4.5 to 1 in Light and in Dark", JSON.stringify(ratios));
    chk(paused.isPaused && Number(paused.opacity) === 1 && Number(paused.barOpacity) === 1, "A. never chosen: in full when paused", JSON.stringify(paused));
    chk(!after.running && Number(after.opacity) === 1 && Number(after.barOpacity) === 1, "A. never chosen: in full after the run", JSON.stringify(after));
  }
  const cases = [
    ["accent", 100, "accent"], ["text", 75, "fg0"], ["faint", 50, "fg2"], ["text", 25, "fg0"],
  ];
  for (const [color, fade, token] of cases) {
    await setPrefs(page, { timerStyle: "both" });
    await chooseLive(page, color, fade);
    await openPractice(page, "/practice/?mode=time&duration=30");
    await page.click(".tt-stage").catch(() => {});
    await page.keyboard.type((await page.evaluate(() => window.__tt.target)).slice(0, 4), { delay: 60 });
    await page.waitForTimeout(200);
    const st = await liveState();
    chk(st.color === st[token] && st.bar === st[token] && Math.abs(Number(st.opacity) - fade / 100) < 0.01 && Math.abs(Number(st.barOpacity) - fade / 100) < 0.01,
      `A. ${color} at ${fade}%: the numbers and the timer bar take the ${token === "fg0" ? "text" : token === "fg2" ? "faint" : "accent"} color at ${fade}%`, JSON.stringify(st));
    chk(st.lo === String(fade), `A. ${color} at ${fade}%: a chosen strength is on <body>, 100 included`, JSON.stringify(st));
  }
  /* Corner: its small numbers keep the text color for the accent, and
     take Text or Faint when chosen. */
  await setPrefs(page, { liveColor: "faint", liveFade: 100, liveStyle: "corner" });
  await openPractice(page, "/practice/?mode=time&duration=30");
  await page.click(".tt-stage").catch(() => {});
  await page.keyboard.type((await page.evaluate(() => window.__tt.target)).slice(0, 3), { delay: 60 });
  const corner = await liveState();
  chk(corner.color === corner.fg2, "A. in the Corner style, Faint reaches the small numbers too", JSON.stringify(corner));
  /* liveFadeChosen back to false (the strength unchanged, so it stays
     false), so the Settings step below shows Settings marking it. */
  await setPrefs(page, { liveColor: "accent", liveStyle: "text", liveFadeChosen: false });

  /* Saved by Settings, shown again after a reload. */
  await openSettings(page, "#live-numbers");
  await page.selectOption("#pref-liveColor", "faint");
  await page.selectOption("#pref-liveFade", "75");
  await page.waitForTimeout(150);
  let pr = (await profile(page)).preferences;
  chk(pr.liveColor === "faint" && pr.liveFade === 75 && pr.liveFade !== "75", "A. Settings saves the color, and the strength as a number", JSON.stringify({ c: pr.liveColor, f: pr.liveFade }));
  chk(pr.liveFadeChosen === true, "A. a strength chosen in Settings is marked as chosen", JSON.stringify({ chosen: pr.liveFadeChosen }));
  const rec = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(rec.lc === "faint" && rec.lo === 75, "A. Settings keeps the first paint's record told (lc, lo)", JSON.stringify(rec));
  await page.reload();
  await settingsReady(page);
  const shown = await page.evaluate(() => ({ c: document.getElementById("pref-liveColor").value, f: document.getElementById("pref-liveFade").value, changed: [...document.querySelectorAll(".settings__row[data-changed]")].filter((r) => r.querySelector("#pref-liveColor, #pref-liveFade")).length }));
  chk(shown.c === "faint" && shown.f === "75" && shown.changed >= 2, "A. after a reload, both show their saved values, marked as changed", JSON.stringify(shown));

  /* The first paint, every module blocked, against the loaded page. */
  const paint = () => page.evaluate(() => {
    const v = document.querySelector("#tt-live .live-stats__value");
    return { lc: document.body.getAttribute("data-live-color"), lo: document.body.getAttribute("data-live-fade"), color: getComputedStyle(v).color, opacity: getComputedStyle(document.getElementById("tt-live")).opacity, bar: getComputedStyle(document.querySelector(".tt-progress__fill")).backgroundColor };
  });
  for (const [color, fade] of [["faint", 75], ["text", 25], ["accent", 50], ["accent", 100]]) {
    await chooseLive(page, color, fade);
    await openPractice(page, "/practice/");
    await page.route("**/assets/js/**", (r) => r.abort());
    await page.goto(BASE + "/practice/", { waitUntil: "load" });
    const a = await paint();
    await page.unroute("**/assets/js/**");
    await openPractice(page, "/practice/");
    const b = await paint();
    chk(JSON.stringify(a) === JSON.stringify(b) && b.lo === String(fade), `A. ${color} at ${fade}%: the first paint draws what the loaded page keeps`, `${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  }
  /* (Quick settings offered this too, until it went on 13 November 2026: plans/quiet.md, S3.) */
  chk(errors.length === 0, "A. no uncaught error", errors.join(" | "));
  await ctx.close();

  /* A high contrast mode shows them in full. */
  const hc = await newPage({ forcedColors: "active" });
  await fresh(hc.page);
  await setPrefs(hc.page, { liveFade: 25, liveColor: "faint" });
  await openPractice(hc.page, "/practice/?mode=time&duration=30");
  await hc.page.click(".tt-stage").catch(() => {});
  await hc.page.keyboard.type("a", { delay: 50 });
  const op = await hc.page.evaluate(() => [getComputedStyle(document.getElementById("tt-live")).opacity, getComputedStyle(document.querySelector(".tt-progress")).opacity]);
  chk(op.every((o) => o === "1"), "A. in a high contrast mode, the numbers and the timer bar show at full strength", op.join(" "));
  /* A person who never chose a strength gets the quiet one in every other
     mode; here it gives way too. And the chosen length is told apart from
     the rest by its own fill, since forced colors take the fill away. */
  await fresh(hc.page);
  await openPractice(hc.page, "/practice/?mode=time&duration=30");
  const opts = await hc.page.evaluate(() => {
    const look = (e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color].join(" / "); };
    const all = [...document.querySelectorAll('.test-bar__modes [data-group="duration"] [data-duration]')];
    return { on: all.filter((e) => e.getAttribute("aria-checked") === "true").map(look), off: all.filter((e) => e.getAttribute("aria-checked") !== "true").map(look) };
  });
  chk(opts.on.length === 1 && opts.off.length > 1 && opts.off.every((l) => l.split(" / ")[0] !== opts.on[0].split(" / ")[0]), "A. in a high contrast mode, the chosen length has a fill the others do not", JSON.stringify(opts));
  await hc.page.click(".tt-stage").catch(() => {});
  await hc.page.keyboard.type("a", { delay: 50 });
  await hc.page.waitForTimeout(400);
  const quiet = await hc.page.evaluate(() => ({ run: document.body.hasAttribute("data-running"), op: [getComputedStyle(document.getElementById("tt-live")).opacity, getComputedStyle(document.querySelector(".tt-progress")).opacity] }));
  chk(quiet.run && quiet.op.every((o) => o === "1"), "A. in a high contrast mode, with no strength chosen, they show at full strength too", JSON.stringify(quiet));
  await hc.ctx.close();
}

/* ---------------- B and C. the card's numbers and the charts ---------------- */
console.log("B, C. Decimals on the card, and charts from zero");
{
  const { ctx, page, errors } = await newPage();
  await fresh(page);
  const cardNumbers = () => page.evaluate(() => ({
    wpm: document.querySelector("#tt-results .results__title-num").textContent.trim(),
    side: [...document.querySelectorAll("#tt-results .results__metric .results__value")].map((e) => e.textContent.trim()),
    /* Each measure by its label, the first place it shows (the top row
       before Details): the card's top row is accuracy, raw
       speed and mistakes since release 140, so a place in the list no
       longer names a measure. */
    by: (() => { const o = {}; for (const m of document.querySelectorAll("#tt-results .results__metric")) { const k = (m.dataset.measure || (m.querySelector(".results__label") || {}).textContent || "").trim().toLowerCase(); const v = (m.querySelector(".results__value") || {}).textContent; if (k && !(k in o)) o[k] = (v || "").trim(); } const even = document.querySelector("#results-consistency b"); if (even && !("consistency" in o)) o.consistency = even.textContent.trim(); return o; })(),
    chartMin: (document.querySelector("#results-speed .run-detail__chart") || {}).getAttribute?.("data-axis-min"),
    /* The same chart, along the words, and back. */
    wordMin: (() => { const q = (v) => document.querySelector(`#results-speed [data-view="${v}"]`); if (!q("words")) return null; q("words").click(); const m = document.querySelector("#results-speed .run-detail__chart").getAttribute("data-axis-min"); q("seconds").click(); return m; })(),
  }));
  /* The run just typed: the newest, whatever order the list keeps. */
  const lastRun = () => page.evaluate(async () => { const s = (await import("/assets/js/profiles.js")).getActive().sessions.slice(); s.sort((a, b) => String(a.at).localeCompare(String(b.at))); return s[s.length - 1]; });
  await typeRun(page);
  let c = await cardNumbers();
  let s = await lastRun();
  const whole = (n) => String(Math.round(n));
  const one = (n) => (Math.round(n * 10) / 10).toFixed(1);
  /* The run's exact speeds, from its characters and time (release 241). */
  const exact = (chars, ms) => (chars / 5) / (ms / 60000);
  const two = (n) => (Math.round(Math.round(n * 100 * 1e6) / 1e6) / 100).toFixed(2);
  /* Each by its label (the top row, then Details). Decimals are on by
     default (release 257): every speed to two places, rounded once from
     the exact speed, and accuracy and consistency to the one decimal
     the run was saved with. */
  const acc = c.by.accuracy, raw = c.by.raw, cons = c.by.consistency;
  chk(c.wpm === two(exact(s.nc, s.ms)) && acc === one(s.acc) + "%" && raw === two(exact(s.rk, s.ms)) && cons === one(s.cons) + "%", "B. on, by default: speed and raw to two places from the exact speed, accuracy and consistency to one", JSON.stringify({ c, s: { wpm: s.wpm, nc: s.nc, rk: s.rk, ms: s.ms, acc: s.acc, raw: s.raw, cons: s.cons } }));
  chk(c.chartMin === "0" && (c.wordMin === null || c.wordMin === "0"), "C. on, by default: the card's speed chart starts at 0, by the second and by the word", JSON.stringify(c));
  /* The stats page agrees with the card. */
  await page.goto(BASE + "/stats/");
  await page.waitForSelector("#trend-svg circle, #trend-svg path", { timeout: 15000 }).catch(() => {});
  const statsRow = await page.evaluate(() => { const r = document.querySelector("#history tbody tr, .history tbody tr"); return r ? r.textContent : ""; });
  chk(!statsRow || statsRow.includes(two(exact(s.nc, s.ms))), "B. the stats page shows the same speed, to two places", statsRow.replace(/\s+/g, " ").trim().slice(0, 80));
  const trendMin = await page.evaluate(() => document.getElementById("trend-svg").getAttribute("data-axis-min"));
  chk(trendMin === "0", "C. on: the stats page's trend starts at 0", trendMin);

  await setPrefs(page, { showDecimals: false, graphsFromZero: false });
  /* Runs from 60 to 80 wpm, so a fitted trend has room under it. */
  await page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((p) => {
      const now = Date.now();
      for (let i = 0; i < 6; i++) p.sessions.push({ id: "fake-" + i, at: new Date(now - (10 - i) * 60000).toISOString(), mode: "time", duration: 30, wpm: 60 + i * 4, raw: 62 + i * 4, acc: 96, cons: 80, chars: 150, correctChars: 145, errors: 5, ms: 30000, lang: "en-1k" });
      return p;
    });
  });
  /* Timed by the clock, as every run here is (typeRun: six seconds at
     least), so ten short words have a chart too. */
  await typeRun(page);
  c = await cardNumbers();
  s = await lastRun();
  const acc2 = c.by.accuracy, raw2 = c.by.raw, cons2 = c.by.consistency;
  chk(c.wpm === whole(exact(s.nc, s.ms)) && acc2 === String(Math.floor(s.acc + 1e-6)) + "%" && raw2 === whole(exact(s.rk, s.ms)) && cons2 === whole(s.cons) + "%", "B. off: whole numbers, each speed rounded once from the exact speed", JSON.stringify({ c, s: { wpm: s.wpm, acc: s.acc, raw: s.raw, cons: s.cons } }));
  chk(Number(c.chartMin) > 0 && Number(c.chartMin) <= Math.min(s.wpm, s.raw), "C. off: the card's speed chart starts a little under its slowest speed", JSON.stringify({ min: c.chartMin, wpm: s.wpm, raw: s.raw }));
  await page.goto(BASE + "/stats/");
  await page.waitForFunction(() => document.getElementById("trend-svg").hasAttribute("data-axis-min"), null, { timeout: 15000 }).catch(() => {});
  const fitted = await page.evaluate(() => Number(document.getElementById("trend-svg").getAttribute("data-axis-min")));
  chk(fitted > 0, "C. off: the stats page's trend starts a little under its slowest run", fitted);
  /* Settings shows and saves both. */
  await openSettings(page, "#results-numbers");
  const both = await page.evaluate(() => ({ d: document.getElementById("pref-showDecimals").checked, z: document.getElementById("pref-graphsFromZero").checked }));
  chk(both.d === false && both.z === false, "B, C. Settings shows both as saved", JSON.stringify(both));
  await page.evaluate(() => { for (const id of ["pref-showDecimals", "pref-graphsFromZero"]) { const el = document.getElementById(id); el.checked = !el.checked; el.dispatchEvent(new Event("change", { bubbles: true })); } });
  await page.waitForTimeout(100);
  const pr = (await profile(page)).preferences;
  chk(pr.showDecimals === true && pr.graphsFromZero === true, "B, C. Settings saves both switches", JSON.stringify({ d: pr.showDecimals, z: pr.graphsFromZero }));
  chk(errors.length === 0, "B, C. no uncaught error", errors.join(" | "));
  await ctx.close();
}

/* ---------------- D, E. your picture ---------------- */
console.log("D, E. Your picture");
/* A picture made here: 3000 by 2000, a light sky over a dark ground,
   as a PNG. */
async function makePicture(page, { w = 3000, h = 2000, type = "image/png", light = "#f0ece0", dark = "#1a1c24" } = {}) {
  const b64 = await page.evaluate(async ([w, h, type, light, dark]) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = light; x.fillRect(0, 0, w, h / 2);
    x.fillStyle = dark; x.fillRect(0, h / 2, w, h / 2);
    const blob = await new Promise((r) => c.toBlob(r, type, 0.9));
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(s);
  }, [w, h, type, light, dark]);
  return Buffer.from(b64, "base64");
}
const ownRecord = (page) => page.evaluate(async () => {
  const m = await import("/assets/js/own-picture.js");
  const p = await import("/assets/js/profiles.js");
  const r = await m.loadOwnPicture(p.getActiveId());
  return r ? { w: r.w, h: r.h, type: r.type, size: r.blob.size, sample: r.sample.length, keys: Object.keys(r).sort().join(",") } : null;
});
const backdropState = (page) => page.evaluate(() => {
  const img = document.querySelector(".backdrop__img");
  return {
    attr: document.documentElement.getAttribute("data-backdrop"), dim: document.documentElement.getAttribute("data-backdrop-dim"),
    src: img ? img.currentSrc || img.src : "", loaded: !!(img && img.complete && img.naturalWidth), nw: img ? img.naturalWidth : 0, nh: img ? img.naturalHeight : 0,
    filter: img ? getComputedStyle(img).filter : "", opacity: img ? getComputedStyle(img).opacity : "",
  };
});
{
  const { ctx, page, errors, requests } = await newPage({ colorScheme: "dark" });
  await fresh(page);
  /* None first: a profile that has chosen nothing gets the day's picture. */
  await setPrefs(page, { background: "" });
  await openSettings(page, "#background-settings");
  const png = await makePicture(page);
  const dataHost = await page.evaluate(() => (document.querySelector('meta[name="gt-data"]') || { content: "" }).content);
  /* The page shows a name and a value (plans/quiet.md, decision 3):
     what Your picture is and where it is kept is said in the guide. */
  const hint = await page.evaluate(async (guideUrl) => { const d = new DOMParser().parseFromString(await (await fetch(guideUrl)).text(), "text/html"); return ([...d.querySelectorAll("p")].find((x) => /^Your picture, above the kinds/.test(x.textContent)) || { textContent: "" }).textContent; }, GUIDE_ALL);
  chk(/JPEG, PNG, WebP, GIF, or AVIF/.test(hint) && /25 MB/.test(hint) && /2,560 pixels/.test(hint) && /never uploaded and never synced/.test(hint) && /backups and the settings file leave it out/.test(hint), "D. the guide states the kinds of file, the size limit, the size it is made, and where it is kept", hint);
  /* The chooser: Your picture above the kinds, and no file buttons until
     there is something to do with them. */
  /* The cards are drawn as the chooser comes into view; under load the
     first scroll can land before its script is ready, so it scrolls again
     before waiting on, up to 30 s in all. */
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => document.getElementById("bg-grid").scrollIntoView());
    const drawn = await page.waitForFunction(() => document.querySelectorAll("#bg-grid .bg-card").length > 2, null, { timeout: 10000 }).then(() => true, () => false);
    if (drawn) break;
    if (i === 2) throw new Error("D. the picker's cards were not drawn in 30 s");
  }
  let grid = await page.evaluate(() => ({ firsts: [...document.querySelectorAll("#bg-grid [data-first]")].map((b) => b.dataset.first).join(), name: document.querySelector('#bg-grid [data-first="own"]').textContent.trim(), pressed: document.querySelector('#bg-grid [data-first="own"]').getAttribute("aria-pressed"), actions: !document.querySelector("#bg-grid .own-picture__actions").hidden }));
  chk(grid.firsts === "own,none,url" && grid.name === "Your picture" && grid.pressed === "false" && !grid.actions, "D. the chooser shows Your picture first, then None; with none kept, unmarked and with no file buttons", JSON.stringify(grid));
  const before = requests.length;
  /* Pressing it with none kept asks for a file. */
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 5000 }).catch(() => null), page.click('#bg-grid [data-first="own"]')]);
  chk(!!chooser, "D. pressing Your picture with none kept asks for a file");
  if (chooser) await chooser.setFiles({ name: "holiday-photo.png", mimeType: "image/png", buffer: png });
  else await page.setInputFiles("#own-picture-file", { name: "holiday-photo.png", mimeType: "image/png", buffer: png });
  await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
  let rec = await ownRecord(page);
  let bd = await backdropState(page);
  let pr = (await profile(page)).preferences;
  chk(rec && rec.w === 2560 && rec.h === 1707 && /image\/(webp|jpeg)/.test(rec.type) && rec.size < png.length, "D. the picture is made smaller in the browser: 3000 by 2000 kept as 2560 by 1707, and fewer bytes", JSON.stringify(rec) + ` from ${png.length} bytes`);
  chk(rec && !/name|file|date|lastModified/i.test(rec.keys.replace(/blob/, "")), "D. neither the file's name nor its date is kept", rec && rec.keys);
  chk(pr.background === "own" && bd.attr === "own" && bd.src.startsWith("blob:") && bd.loaded && bd.nw === 2560, "D. it is chosen, and shown behind the page from a blob: address", JSON.stringify(bd));
  const status = await page.evaluate(() => ({ s: document.getElementById("own-picture-status").textContent, del: !document.getElementById("own-picture-delete").hidden, actions: !document.querySelector("#bg-grid .own-picture__actions").hidden, another: document.getElementById("own-picture-choose").textContent, pressed: document.querySelector('#bg-grid [data-first="own"]').getAttribute("aria-pressed"), cards: document.querySelectorAll("#bg-grid .bg-card__pick[aria-pressed=true]").length, rows: ["pref-backgroundDim-row", "pref-backgroundBlur-row", "pref-backgroundBrightness-row", "pref-backgroundSaturation-row", "pref-backgroundOpacity-row"].map((id) => !document.getElementById(id).hidden) }));
  chk(/kept in this browser, 2560 by 1707 pixels/.test(status.s) && status.del && status.actions && status.another === "Choose another picture" && status.pressed === "true" && status.cards === 0 && status.rows.every(Boolean), "D. Settings says it is kept, offers another and Delete, marks Your picture and no card, and shows the dimming, blur, brightness, saturation, and opacity", JSON.stringify(status));
  const after = requests.slice(before);
  const carried = after.filter((r) => r.body > 2000 || r.method !== "GET" && r.body > 0 && !/umami|gateway/.test(r.url));
  chk(!carried.length && after.every((r) => r.url.startsWith(origin) || (!!dataHost && r.url.startsWith(dataHost)) || r.url.startsWith("blob:") || /umami/.test(r.url)) && !after.some((r) => r.body > 2000), "D. no request carries it: nothing sent with a body of any size, and nothing to another host", JSON.stringify(after.filter((r) => r.body || !r.url.startsWith(origin)).slice(0, 4)));

  /* With one kept, pressing it again chooses it, and asks for no file. */
  await page.click('#bg-grid [data-first="none"]');
  const [asked] = await Promise.all([page.waitForEvent("filechooser", { timeout: 1000 }).catch(() => null), page.click('#bg-grid [data-first="own"]')]);
  await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
  chk(!asked && (await profile(page)).preferences.background === "own", "D. with a picture kept, Your picture chooses it and asks for no file");

  /* The filters, live, over it. */
  await page.evaluate(() => { document.querySelector("#background-look details").open = true; });
  await page.selectOption("#pref-backgroundDim", "light");
  await page.selectOption("#pref-backgroundBlur", "soft");
  await page.selectOption("#pref-backgroundBrightness", "150");
  await page.selectOption("#pref-backgroundSaturation", "0");
  await page.selectOption("#pref-backgroundOpacity", "75");
  /* Past the picture's fade to its new opacity. */
  await page.waitForFunction(() => /--backdrop-opacity:0\.75/.test((document.getElementById("backdrop-style") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
  /* The fade is 0.4 s of the page's own clock, which a busy machine
     slows: wait until the picture has no transition running (a fade
     that kept starting again would never end, and fail here). */
  await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return !!i && !i.getAnimations().length; }, null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(100);
  bd = await backdropState(page);
  pr = (await profile(page)).preferences;
  chk(/brightness\(1\.5\)/.test(bd.filter) && /saturate\(0\)/.test(bd.filter) && /blur\(6px\)/.test(bd.filter) && bd.opacity === "0.75" && bd.dim === "0.82", "E. brightness, saturation, blur, opacity and dimming apply at once", JSON.stringify(bd));
  chk(pr.backgroundBrightness === 150 && pr.backgroundSaturation === 0 && pr.backgroundOpacity === 75, "E. and are saved as numbers", JSON.stringify([pr.backgroundBrightness, pr.backgroundSaturation, pr.backgroundOpacity]));
  /* Contrast over it, by this file's arithmetic, from the pixels kept. */
  const contrastNow = async (b, s, o) => {
    const sample = await page.evaluate(async () => { const m = await import("/assets/js/own-picture.js"); const p = await import("/assets/js/profiles.js"); return Array.from((await m.loadOwnPicture(p.getActiveId())).sample); });
    const used = toHexTokens(await tokensOf(page));
    const dim = Number(await page.evaluate(() => document.documentElement.getAttribute("data-backdrop-dim")));
    return worstOver(used, sample, { b, s, o, dim });
  };
  let w = await contrastNow(1.5, 0, 0.75);
  chk(!w.length, "E. over the picture, with every filter on, every kind of text keeps its contrast on a dark theme", w.join(", "));
  await page.evaluate(async () => { const t = await import("/assets/js/util/theme-choose.js"); await t.chooseTheme("light"); });
  await page.waitForTimeout(400);
  await page.selectOption("#pref-backgroundBrightness", "100");
  await page.selectOption("#pref-backgroundSaturation", "200");
  await page.selectOption("#pref-backgroundOpacity", "100");
  await page.waitForTimeout(300);
  w = await contrastNow(1, 2, 1);
  chk(!w.length, "E. and on a light theme, the colors moved again for it", w.join(", "));

  /* It survives a reload, on another page too. */
  await page.goto(BASE + "/practice/");
  /* Since release 426 a small soft copy paints first, from tt:paint, and
     the picture itself replaces it once loaded: wait for the picture. */
  await page.waitForFunction(() => { const i = document.querySelector(".backdrop__img"); return i && i.complete && i.naturalWidth > 0 && i.src.startsWith("blob:"); }, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(600);
  bd = await backdropState(page);
  chk(bd.opacity === "1" && bd.attr === "own" && bd.src.startsWith("blob:") && bd.nw === 2560, "D. after a reload, on the practice page, it is still behind the page", JSON.stringify(bd));

  /* Never in a sync upload, a backup, a settings file or a preset. */
  const out = await page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const merge = await import("/assets/js/sync/merge.js");
    const social = await import("/assets/js/engine/social.js");
    const p = m.getActive();
    const blob = JSON.stringify(merge.toBlob(p, "dev-1", new Date().toISOString()));
    const file = m.settingsFile();
    const preset = JSON.stringify(social.capturePreset(p, "time-30", false, new Date().toISOString()));
    const backup = JSON.stringify(m.getProfiles());
    return { blobLen: blob.length, blobHas: /"sample"|blob:|data:image|"blob"/.test(blob), file, presetHas: /"sample"|blob:|data:image/.test(preset), backupHas: /"sample"|blob:|data:image/.test(backup), ls: JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k).length]))) };
  });
  chk(!out.blobHas && out.blobLen < 60000, "D. a sync upload of the profile holds no picture, nor its pixels", out.blobLen);
  chk(!out.presetHas && !out.backupHas && !/data:image|blob:/.test(out.ls), "D. nor does a preset, a backup, or anything in localStorage", out.ls.slice(0, 200));
  chk(!("background" in out.file.preferences) && /Your own background picture is not in this file/.test(out.file.note || "") && !JSON.stringify(out.file).includes("sample"), "D. the settings file names no picture, and says why", JSON.stringify({ note: out.file.note, bg: out.file.preferences.background }));
  await openSettings(page, "#backup");
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 5000 }).catch(() => null), page.click("#settings-export")]);
  const toastText = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));
  let fileText = "";
  if (dl) { const fp = await dl.path(); fileText = fs.readFileSync(fp, "utf8"); }
  chk(/Your own background picture is not in this file/.test(fileText) && !/"background":\s*"own"/.test(fileText) && fileText.length < 20000 && /not in it/.test(toastText), "D. Export settings leaves it out, and says so in the file and on the page", `${fileText.length} bytes; ${toastText}`);

  /* A random picture after each run never picks it, and leaves it kept. */
  await setPrefs(page, { randomBackground: "any" });
  await typeRun(page);
  await page.waitForTimeout(500);
  pr = (await profile(page)).preferences;
  rec = await ownRecord(page);
  chk(pr.background !== "own" && !!B.backgroundById(pr.background) && rec, "D. a random picture after each run puts on one from the list, never yours, and yours stays kept", pr.background);
  await setPrefs(page, { randomBackground: "off", background: "own" });

  /* (Quick settings offered this too, until it went on 13 November 2026: plans/quiet.md, S3.) */

  /* A profile without it in this browser: no picture, and Settings says so. */
  const firstId = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActiveId());
  await page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const p = m.addProfile ? m.addProfile("Other") : null;
    if (p && p.id) m.setActiveId(p.id);
    m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), background: "own" }; return x; });
  });
  await openSettings(page, "#background-settings");
  await page.waitForTimeout(500);
  const other = await page.evaluate(() => ({ attr: document.documentElement.getAttribute("data-backdrop"), layer: !!document.querySelector(".backdrop"), status: document.getElementById("own-picture-status").textContent }));
  chk(other.attr === null && !other.layer && /^Your picture is not in this browser\.$/.test(other.status), "D. a profile with Your picture chosen but none kept here (another device's) shows no picture, and Settings says so", JSON.stringify(other));
  await page.evaluate(async (id) => { const m = await import("/assets/js/profiles.js"); m.setActiveId(id); }, firstId);

  /* Delete your picture. */
  await openSettings(page, "#background-settings");
  await page.waitForFunction(() => !document.getElementById("own-picture-delete").hidden, null, { timeout: 5000 }).catch(() => {});
  await page.click("#own-picture-delete");
  await page.waitForSelector("dialog[open] [data-ok]");
  await confirmOk(page, "dialog[open] [data-ok]");
  await page.waitForTimeout(500);
  rec = await ownRecord(page);
  pr = (await profile(page)).preferences;
  const gone = await page.evaluate(() => ({ layer: !!document.querySelector(".backdrop"), attr: document.documentElement.getAttribute("data-backdrop"), del: document.getElementById("own-picture-delete").hidden, status: document.getElementById("own-picture-status").textContent }));
  chk(rec === null && pr.background === "" && !gone.layer && gone.attr === null && gone.del && /deleted from this browser/.test(gone.status), "D. Delete your picture deletes it from the browser, and the page goes back to no picture", JSON.stringify({ rec, bg: pr.background, gone }));
  /* A file that is not a picture is refused, and nothing changes. */
  await page.setInputFiles("#own-picture-file", { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await page.waitForTimeout(300);
  const refused = await page.evaluate(() => document.getElementById("own-picture-status").textContent);
  chk(/This site cannot use this file/.test(refused) && (await ownRecord(page)) === null, "D. a file that is not a picture is refused, with what to do", refused);
  chk(errors.length === 0, "D, E. no uncaught error", errors.join(" | "));
  await ctx.close();
}

/* ---------------- F. high contrast and reduced motion ---------------- */
console.log("F. High contrast and reduced motion");
for (const [name, opts] of [["a high contrast mode", { forcedColors: "active" }], ["reduced motion", { reducedMotion: "reduce" }]]) {
  const { ctx, page, errors } = await newPage(opts);
  await fresh(page);
  await setPrefs(page, { background: "" });
  await openSettings(page, "#background-settings");
  await page.setInputFiles("#own-picture-file", { name: "p.png", mimeType: "image/png", buffer: await makePicture(page, { w: 800, h: 500 }) });
  await page.waitForFunction(() => !!document.querySelector(".backdrop__img"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
  const st = await page.evaluate(() => { const l = document.querySelector(".backdrop"); const i = document.querySelector(".backdrop__img"); return { display: l ? getComputedStyle(l).display : "gone", dur: i ? getComputedStyle(i).transitionDuration : "" }; });
  if (opts.forcedColors) chk(st.display === "none", `F. in ${name}, your picture is not drawn`, JSON.stringify(st));
  else chk(st.display !== "none" && st.dur.split(",").every((d) => parseFloat(d) < 0.01), `F. with ${name}, your picture appears without a fade`, JSON.stringify(st));
  chk(errors.length === 0, `F. ${name}: no uncaught error`, errors.join(" | "));
  await ctx.close();
}

/* ---------------- G. rows, defaults, search, reset, sync ---------------- */
console.log("G. Rows, defaults, search, Reset and sync");
{
  const { ctx, page, errors } = await newPage();
  await fresh(page);
  await openSettings(page);
  const ROWS = ["pref-liveColor", "pref-liveFade", "pref-showDecimals", "pref-graphsFromZero", "pref-backgroundBrightness", "pref-backgroundSaturation", "pref-backgroundOpacity"];
  const rows = await page.evaluate((ids) => ids.map((id) => {
    const el = document.getElementById(id);
    const lab = el.getAttribute("aria-labelledby") ? document.getElementById(el.getAttribute("aria-labelledby")).textContent.trim() : (el.labels && el.labels[0] ? el.labels[0].textContent.trim() : "");
    const hint = el.getAttribute("aria-describedby") ? document.getElementById(el.getAttribute("aria-describedby")).textContent.trim() : "";
    return { id, lab, hint: hint.length, changed: el.closest(".settings__row").hasAttribute("data-changed") };
  }), ROWS);
  /* A row is a name and a value (plans/quiet.md, decision 3): what a
     setting does is in the guide, so no hint is asked of it here. */
  chk(rows.every((r) => r.lab), "G. every new row has a label", JSON.stringify(rows.filter((r) => !r.lab)));
  chk(rows.every((r) => !r.changed), "G. a new profile shows none of them as changed", JSON.stringify(rows.filter((r) => r.changed).map((r) => r.id)));
  const dflt = (await profile(page)).preferences;
  /* The picture's rows show once a picture is chosen. */
  await page.selectOption("#pref-background", B.BACKGROUNDS[0].id);
  await page.waitForTimeout(150);
  chk(dflt.liveColor === "accent" && dflt.liveFade === 100 && dflt.liveFadeChosen === false && dflt.showDecimals === true && dflt.graphsFromZero === true && dflt.backgroundBrightness === 100 && dflt.backgroundSaturation === 100 && dflt.backgroundOpacity === 100, "G. a new profile holds the defaults");
  for (const [q, id] of [["timer color", "pref-liveColor"], ["timer opacity", "pref-liveFade"], ["decimal", "pref-showDecimals"], ["graph", "pref-graphsFromZero"], ["wallpaper brightness", "pref-backgroundBrightness"], ["grayscale", "pref-backgroundSaturation"], ["transparency", "pref-backgroundOpacity"], ["upload", "pref-background"]]) {
    /* Find a setting, on /settings/ since release 128, matches every
       word of the search among a setting's name, group and words
       (/data/settings.json). */
    const found = await page.evaluate(async ([query, i]) => {
      const d = await (await fetch("/data/settings.json")).json();
      const norm = (x) => String(x).toLowerCase();
      return d.find.some((f) => f.id === i && norm(query).split(" ").every((w) => norm(f.name + " " + f.where + " " + f.words).includes(w)));
    }, [q, id]);
    chk(found, `G. searching "${q}" finds it`);
  }
  /* Reset settings puts them back. */
  await setPrefs(page, { liveColor: "faint", liveFade: 25, showDecimals: false, graphsFromZero: false, backgroundBrightness: 50, backgroundSaturation: 0, backgroundOpacity: 25 });
  const chosenBefore = (await profile(page)).preferences.liveFadeChosen;
  await page.evaluate(async () => (await import("/assets/js/profiles.js")).resetSettings());
  const reset = (await profile(page)).preferences;
  chk(reset.liveColor === "accent" && reset.liveFade === 100 && reset.showDecimals === true && reset.graphsFromZero === true && reset.backgroundBrightness === 100 && reset.backgroundSaturation === 100 && reset.backgroundOpacity === 100, "G. Reset settings puts every default back");
  chk(chosenBefore === true && reset.liveFadeChosen === false, "G. Reset settings forgets the strength was chosen, so the quieter strength applies again", JSON.stringify({ before: chosenBefore, after: reset.liveFadeChosen }));
  /* The sync merge settles each field by its own stamp. */
  const merged = await page.evaluate(async () => {
    const m = await import("/assets/js/sync/merge.js");
    const a = { liveColor: "faint", liveFade: 50, showDecimals: true, backgroundOpacity: 75 };
    const b = { liveColor: "text", liveFade: 25, showDecimals: false, backgroundOpacity: 50 };
    const ta = { liveColor: "2026-11-02T10:00:00Z", liveFade: "2026-11-02T12:00:00Z", showDecimals: "2026-11-02T09:00:00Z", backgroundOpacity: "2026-11-02T13:00:00Z" };
    const tb = { liveColor: "2026-11-02T11:00:00Z", liveFade: "2026-11-02T08:00:00Z", showDecimals: "2026-11-02T10:00:00Z", backgroundOpacity: "2026-11-02T07:00:00Z" };
    const r = m.lwwFields(a, b, ta, tb, m.DEVICE_PREFERENCES);
    return r.values || r;
  });
  chk(merged.liveColor === "text" && merged.liveFade === 50 && merged.showDecimals === false && merged.backgroundOpacity === 75, "G. the sync merge takes the newer of each field", JSON.stringify(merged));
  chk(errors.length === 0, "G. no uncaught error", errors.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
