/* check-shop-previews: every thing the Shop shows opens its sheet with a
   proper picture of that thing (the owner, December 15, 2026: "make sure
   all shop items show a proper preview when clicked on").

   The Shop is /you/shop/ (src/you-depot.njk). Its three parts, You,
   Keyboards and Quarters, are opened shelf by shelf, See all included,
   and every card is pressed, in the light and the dark theme, at 390 and
   1440 px. The flags sheet's every country is pressed too. For each sheet:

     A. It opens without a page error or a console error.
     B. Its title is the card's name: the sheet shows the thing pressed.
     C. Its picture is drawn: the pixels that differ from the sheet's own
        background are counted in a screenshot of the picture's box, and
        a picture with almost none is blank.
     D. The drawing fills its box: the box around the drawn pixels is at
        least MIN_SPAN of the picture's long side, and covers at least
        MIN_AREA of its area. A small thing lost in the middle fails.
     E. A thing worn on your picture, tried on, shows on it: the tried-on
        picture differs from your picture without it.
     G. Every color the picture names is defined where it is drawn: a
        fill or a stroke of var(--x) with no value there is drawn black,
        which turned every pet in the sheet into a black shape.
     F. Every card's own drawing and every earned one is drawn
        (an svg with a box of some size), so a card is never empty.
     I. A drawing whose file is lost once is asked for again.
     H. Every thing not on sale today, or earned, is a
        button, and its sheet is held to A to G like a card's (release 531).

   Run against a built site served locally:
     python3 -m http.server 8765 -d _site
     BASE_URL=http://127.0.0.1:8765 node scripts/check-shop-previews.mjs
   SHOP_PREVIEW_SHOTS=<dir> saves each failing picture, and SHOP_PREVIEW_ALL=1
   every picture, to that directory. SHOP_PREVIEW_QUICK=1 runs light at
   390 px alone. Without BASE_URL it says so and passes. */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = process.env.SHOP_PREVIEW_SHOTS ? resolve(process.env.SHOP_PREVIEW_SHOTS) : "";
const ALL_SHOTS = !!process.env.SHOP_PREVIEW_ALL;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

/* The measures. A pixel is drawn when it differs from the background by
   more than DIFF in the sum of its three channels. */
const DIFF = 48;
const MIN_DRAWN = 0.03;   /* C: under 3% of the box drawn is blank */
const MIN_SPAN = 0.6;     /* D: the drawing's long side, against the box's */
/* D: the drawing's box, against the picture's box. A long, low thing (a
   cot, a rug, a nameplate) is right at about a fifth of a square box;
   a thing lost in the middle of its box is under a tenth. */
const MIN_AREA = 0.15;
const MIN_WORN = 0.004;   /* E: a tried-on thing changes at least this share of the picture */

let fails = 0;
const failLines = [];
const chk = (ok, name, extra = "") => {
  if (!ok) { fails++; failLines.push(`${name}${extra ? `  ${extra}` : ""}`); console.log(`  FAIL  ${name}${extra ? `  ${String(extra).slice(0, 300)}` : ""}`); }
  return ok;
};

if (!B) {
  console.log("check-shop-previews: no BASE_URL, so the browser checks are skipped.");
  process.exit(0);
}
if (!existsSync(join(SITE, "index.html"))) {
  console.log("check-shop-previews: no _site; build first (npm run build).");
  process.exit(1);
}
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(join(SITE, "index.html"), "utf8"));
console.log(`check-shop-previews (accounts ${API ? "on, against a stand-in service" : "off"})`);

const { chromium, THIRD_PARTY_HOSTS } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
const ME = "QuietOtter";
const now = Date.now();
const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });

async function open(width, theme) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
  /* Less motion: an effect plays by itself as its sheet opens, and what is
     measured here is its picture. check-depot holds the playing. */
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch { /* storage off */ } }, theme);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  /* A load the stand-in service does not answer (it has no sync) is the
     stand-in's, not the Shop's; every other console error counts. */
  p.on("console", (m) => {
    const at = (m.location() && m.location().url) || "";
    if (m.type() === "error" && !(API && at.startsWith(API))) errors.push(`${m.text().slice(0, 160)}${at ? ` (${at})` : ""}`);
  });
  if (API) {
    /* Routing the page turns off gate-browser's empty answers for the
       third-party hosts, so they are answered here. */
    await p.route((u) => THIRD_PARTY_HOSTS.has(u.hostname) && !(API && u.href.startsWith(API)), (r) => r.fulfill({ status: 204, body: "" }));
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
      if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
      if (u.pathname === "/keyboards/partners") return json(r, { keyboards: [] });
      if (req.method() !== "GET") return json(r, { ok: true });
      return json(r, { error: "not_found" }, 404);
    });
  }
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  if (API) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
  /* Coins to spare and nothing bought, so every thing on sale is a card. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => {
      x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", outfit: [] };
      x.depot = { bought: {}, banked: {}, drops: {}, trades: { tr0000: { at: "2026-11-01T00:00:00Z", in: [], out: [], coins: 100000 } } };
      return x;
    });
  });
  await p.goto(`${B}/you/shop/`, { waitUntil: "load" });
  await p.waitForSelector("[data-depot] [data-part]", { timeout: 15000 });
  return { ctx, p, errors };
}

/* The picture box's pixels against the sheet's background. */
async function measure(p, file) {
  const box = p.locator("#item-sheet [data-item-pic]");
  const bg = await p.evaluate(() => {
    let el = document.querySelector("#item-sheet [data-item-pic]");
    while (el) {
      const c = getComputedStyle(el).backgroundColor;
      const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
      if (m && (m[4] === undefined || +m[4] > 0.5)) return [+m[1], +m[2], +m[3]];
      el = el.parentElement;
    }
    return [255, 255, 255];
  });
  const png = await box.screenshot({ animations: "disabled" });
  if (file) writeFileSync(file, png);
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  let drawn = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    if (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > DIFF) {
      drawn++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const bw = x1 >= x0 ? x1 - x0 + 1 : 0, bh = y1 >= y0 ? y1 - y0 + 1 : 0;
  return { W, H, png, raw: data, drawn: drawn / (W * H), span: Math.max(bw / W, bh / H), area: (bw * bh) / (W * H) };
}
/* The share of pixels that differ between two pictures of one size. */
function differ(a, b) {
  if (a.W !== b.W || a.H !== b.H) return 1;
  let d = 0;
  for (let i = 0; i < a.raw.length; i += 3) if (Math.abs(a.raw[i] - b.raw[i]) + Math.abs(a.raw[i + 1] - b.raw[i + 1]) + Math.abs(a.raw[i + 2] - b.raw[i + 2]) > DIFF) d++;
  return d / (a.W * a.H);
}

/* The sheet's picture, once it has finished drawing: an svg in the box
   that has stopped changing. The time is counted in looks, not only seconds: a page that a busy
   machine has let look only a few times has not failed yet. `unsettled`
   says what it saw last. */
const LOOKS = 140, LOOK_MS = 60;
const unsettled = new WeakMap();
async function settled(p) {
  await p.evaluate(() => { window.__looks = 0; });
  const r = await p.evaluate(({ ms, most }) => new Promise((done) => {
      const look = () => {
        const d = document.getElementById("item-sheet"), pic = d && d.open && d.querySelector("[data-item-pic]");
        window.__looks++;
        if (pic && pic.querySelector("svg")) {
          const h = pic.innerHTML.length;
          if (window.__picLen === h) window.__picN = (window.__picN || 0) + 1; else { window.__picLen = h; window.__picN = 0; }
          if (window.__picN >= 2) { done({ ok: true }); return; }
        }
        if (window.__looks >= most) { done({ ok: false, why: !d || !d.open ? "the sheet is not open" : !pic.querySelector("svg") ? `the sheet of "${d.querySelector("#item-sheet-title").textContent}" has no drawing` : "the drawing kept changing" }); return; }
        setTimeout(look, ms);
      };
      look();
    }), { ms: LOOK_MS, most: LOOKS }).catch((e) => ({ ok: false, why: String(e).slice(0, 120) }));
  unsettled.set(p, r.ok ? "" : r.why);
  return r.ok;
}
/* A dialog's close event comes a moment after close(), and the sheet
   clears its picture then; the next card is pressed only after it. */
async function closeSheet(p) {
  await p.evaluate(() => new Promise((done) => {
    window.__picLen = -1; window.__picN = 0;
    const d = document.getElementById("item-sheet");
    if (!d || !d.open) { done(); return; }
    d.addEventListener("close", () => setTimeout(done, 0), { once: true });
    d.close();
  }));
}

/* Every shelf of the part on show, to its last card, and every drawing
   made: a drawing is made as its card comes near the window, so the
   window is made tall for a moment. */
async function openPart(p, part) {
  await p.evaluate((part) => { const b = document.querySelector(`[data-depot] [data-part="${part}"]`); if (b) b.click(); }, part);
  for (let k = 0; k < 60; k++) if (!(await p.evaluate(() => { const b = document.querySelector('[data-depot-panel]:not([hidden]) [data-shelf-all][aria-expanded="false"]'); if (b) b.click(); return !!b; }))) break;
  const size = p.viewportSize();
  await p.setViewportSize({ width: size.width, height: 60000 });
  await p.waitForFunction((part) => {
    const pnl = document.querySelector(`[data-depot-panel="${part}"]`);
    if (!pnl) return true;
    for (const sec of pnl.querySelectorAll(".depot-sec")) { const c = sec.querySelector(".depot-sec__count"); if (c && sec.querySelectorAll(".depot-item").length !== Number(c.textContent.replace(/,/g, ""))) return false; }
    return [...pnl.querySelectorAll("[data-art], .depot-item__art")].every((a) => a.querySelector("svg, img"));
  }, part, { timeout: 60000, polling: 200 }).catch(() => {});
  await p.setViewportSize(size);
}

/* F. Every card's drawing. */
async function cardsDrawn(p, part) {
  return p.evaluate((part) => {
    const pnl = document.querySelector(`[data-depot-panel="${part}"]`);
    const out = [];
    for (const li of pnl ? pnl.querySelectorAll("li") : []) {
      const art = li.querySelector(".depot-item__art, [data-art]");
      if (!art || li.closest("[hidden]")) continue;
      const name = (li.querySelector(".depot-item__name") || {}).textContent || li.id;
      const svg = art.querySelector("svg, img");
      const r = svg ? svg.getBoundingClientRect() : null;
      let inner = 0;
      if (svg && svg.tagName.toLowerCase() === "svg") { try { const bb = svg.getBBox(); inner = bb.width * bb.height; } catch { inner = 0; } }
      else if (svg) inner = svg.naturalWidth || 0;
      if (!svg || !r || r.width < 8 || r.height < 8 || !inner) out.push(name.trim());
    }
    return out;
  }, part);
}

/* The buttons that open a sheet in the part on show, one per thing. */
async function pressables(p, part) {
  return p.evaluate((part) => {
    const pnl = document.querySelector(`[data-depot-panel="${part}"]`);
    const seen = new Set(), out = [];
    for (const b of pnl ? pnl.querySelectorAll("[data-try], [data-see-q], [data-see-k]") : []) {
      const k = b.dataset.try ? "try" : b.dataset.seeQ ? "see-q" : "see-k";
      const id = b.dataset.try || b.dataset.seeQ || b.dataset.seeK;
      if (seen.has(id)) continue;
      seen.add(id);
      const li = b.closest("li");
      const name = ((li && li.querySelector(".depot-item__name, [class*=__name]")) || b).textContent.trim();
      out.push({ sel: `[data-${k}="${CSS.escape(id)}"]`, id, name });
    }
    return out;
  }, part);
}

const tally = { checked: 0, byKind: {} };
const kindOf = (id) => (/^flag-cc-/.test(id) ? "country flag" : id.split(/[-:]/)[0]);
const fault = (kind, what) => { (tally.byKind[kind] ||= {})[what] = ((tally.byKind[kind] || {})[what] || 0) + 1; };

/* G. The CSS variables a picture's colors name and that have no value
   where they are drawn. */
const UNDEFINED_VARS = () => {
  const pic = document.querySelector("#item-sheet [data-item-pic]");
  const out = new Set();
  for (const el of pic ? pic.querySelectorAll("*") : []) {
    for (const a of ["fill", "stroke", "stop-color", "style"]) {
      const v = el.getAttribute(a);
      if (!v || !v.includes("var(")) continue;
      for (const m of v.matchAll(/var\((--[\w-]+)\s*\)/g)) if (!getComputedStyle(el).getPropertyValue(m[1]).trim()) out.add(m[1]);
    }
  }
  return [...out].slice(0, 6);
};

/* The drawing in the sheet, its ids left out: each copy has its own. */
const PIC_HTML = () => document.querySelector("#item-sheet [data-item-pic]").innerHTML.replace(/\b(id="|url\(#|href="#)[^")]*/g, "$1");
async function checkSheet(p, errors, where, it, pressJs) {
  tally.checked++;
  if (tally.checked % 200 === 0) console.log(`  … ${tally.checked} sheets, last ${where}: ${it.name}`);
  const kind = kindOf(it.id);
  const before = errors.length;
  await closeSheet(p);
  await p.evaluate(pressJs.fn, pressJs.arg);
  const ok = await settled(p);
  const label = `${where}: ${it.name} (${it.id})`;
  const safe = `${where}-${it.id}`.replace(/[^a-z0-9-]+/gi, "_");
  if (!chk(ok, `C. ${label} draws a picture in its sheet`, unsettled.get(p))) { fault(kind, "blank"); return null; }
  const title = await p.evaluate(() => document.getElementById("item-sheet-title").textContent.trim());
  if (!chk(it.flag ? title.toLowerCase().includes(it.name.toLowerCase()) : title.toLowerCase() === it.name.toLowerCase(), `B. ${label}: the sheet's title is the card's name`, `"${title}"`)) fault(kind, "wrong item");
  const missing = await p.evaluate(UNDEFINED_VARS);
  if (!chk(!missing.length, `G. ${label}: every color of its picture is defined in the sheet`, missing.join(", "))) fault(kind, "colors missing");
  const scene = await p.evaluate(() => document.querySelector("#item-sheet [data-item-pic]").classList.contains("item-sheet__pic--scene"));
  const m = await measure(p, SHOTS && ALL_SHOTS ? join(SHOTS, `${safe}.png`) : "");
  const bad = [];
  if (m.drawn < MIN_DRAWN) bad.push("blank");
  else if (!scene && (m.span < MIN_SPAN || m.area < MIN_AREA)) bad.push("small");
  if (chk(!bad.length, `C/D. ${label}: the picture fills its box`, `drawn ${(m.drawn * 100).toFixed(1)}%, long side ${(m.span * 100).toFixed(0)}%, area ${(m.area * 100).toFixed(0)}%`) === false) {
    for (const b of bad) fault(kind, b);
    if (SHOTS) writeFileSync(join(SHOTS, `${safe}.png`), m.png);
  }
  /* E. Tried on: the picture with it differs from the picture without. */
  const tryBtn = await p.$("#item-sheet [data-act=try]");
  if (tryBtn) {
    await p.evaluate(() => { window.__picLen = -1; window.__picN = 0; document.querySelector("#item-sheet [data-act=try]").click(); });
    /* The picture of the thing alone stays until yours is drawn (release
       707), so wait for yours: it says who it is of. */
    await p.waitForFunction(() => document.querySelector("#item-sheet .item-sheet__pic--try svg[data-outfit]"), null, { timeout: 8000 }).catch(() => {});
    const tried = await settled(p);
    const withIt = tried ? await measure(p) : null;
    const triedHtml = await p.evaluate(PIC_HTML);
    /* Your picture without it, drawn into the same box by the same code. */
    await p.evaluate(async () => {
      const pic = document.querySelector("#item-sheet [data-item-pic]");
      const lazy = await import("/assets/js/og/outfit-lazy.js");
      pic.innerHTML = await lazy.outfitSvgLoaded({ who: "gorilla", face: "grin", band: "teal", cut: "head", worn: [], size: 200, seed: "base" });
    });
    const bareHtml = await p.evaluate(PIC_HTML);
    let without = await measure(p), d = withIt ? differ(withIt, without) : 0;
    /* Two different drawings that look the same: the second was photographed
       before it was painted, so it is photographed again. The same drawing
       twice is the page's own fault, and fails. */
    const same = bareHtml === triedHtml;
    if (withIt && d < MIN_WORN && !same) { await p.waitForTimeout(400); without = await measure(p); d = differ(withIt, without); }
    if (!chk(!!withIt && d >= MIN_WORN, `E. ${label}: tried on, it shows on your picture`, `changes ${(d * 100).toFixed(2)}% of the picture${!tried ? "; it was never drawn" : same ? "; drawn without it" : ""}`)) {
      fault(kind, "not on the picture");
      if (SHOTS && withIt) writeFileSync(join(SHOTS, `${safe}-worn.png`), withIt.png);
    }
  }
  const errs = errors.slice(before);
  if (!chk(!errs.length, `A. ${label}: no error`, errs.join(" | "))) fault(kind, "error");
  return m;
}

/* And a whole file of portraits, lost once: the next portrait asks for it again. */
for (const [file, one] of [["gear", "head-boonie"], ["keyboards", "keyboard-form-60"]]) {
  const { ctx, p } = await open(390, "light");
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  let lost = 0;
  await p.route(new RegExp(`/shop-art/${file}\\.js`), (r) => (lost++ ? r.continue() : r.abort()));
  const got = await p.evaluate(async ([f, id]) => { const m = await import(f === "gear" ? "/assets/js/util/shop-portrait.js" : "/assets/js/keyboards/draw.js"); const a = await m.portraitSvg(id, 96), b = await m.portraitSvg(id, 96); return [a.length, b.length]; }, [file, one]);
  chk(got[0] === 0 && got[1] > 200, `I. the portraits' file (${file}) lost once is asked for again`, JSON.stringify([got, lost]));
  await ctx.close();
}

/* I. A drawing whose file is lost once on the way is asked for again: the
   picture is never left without the thing tried on. */
{
  const { ctx, p } = await open(390, "light");
  let lost = 0;
  await p.route(/\/depot-items\/head-boonie\.js/, (r) => (lost++ ? r.continue() : r.abort()));
  await p.evaluate(async () => { const lazy = await import("/assets/js/og/outfit-lazy.js"); const o = { who: "gorilla", face: "grin", band: "teal", cut: "head", size: 200, seed: "lost" }; window.__with = await lazy.outfitSvgLazy({ ...o, worn: ["head-boonie"] }); window.__bare = await lazy.outfitSvgLazy({ ...o, worn: [] }); });
  chk(lost > 1 && (await p.evaluate(() => window.__with.length > window.__bare.length + 500)), "I. a drawing lost once on the way is asked for again, and is in the picture", `asked ${lost} times`);
  await ctx.close();
}

const PRESS = { fn: (sel) => { const b = document.querySelector(`[data-depot] ${sel}`); if (b) b.click(); }, arg: "" };
const combos = process.env.SHOP_PREVIEW_QUICK ? [["light", 390]] : [["light", 390], ["dark", 390], ["light", 1440], ["dark", 1440]];
/* The four views run side by side, each in its own page (December 15, 2026: one after another, 2,337 sheets in each build took more than 15 minutes on a loaded machine). */
await Promise.all(combos.map(async ([theme, width]) => {
  const where = `${theme} ${width}`;
  const { ctx, p, errors } = await open(width, theme);
  chk(!errors.length, `A. ${where}: the Shop opens without an error`, errors.join(" | "));
  /* site.quarters.shown (put away on December 20, 2026): the room's part is read only while it is in the page. */
  for (const part of QUARTERS_SHOWN ? ["you", "typing", "keyboards", "quarters"] : ["you", "typing", "keyboards"]) {
    await openPart(p, part);
    const flat = await p.evaluate((part) => [...document.querySelectorAll(`[data-depot-panel="${part}"] .depot-item, [data-depot-panel="${part}"] .depot-later__item`)].filter((li) => !li.querySelector("button")).map((li) => li.textContent.trim().slice(0, 40)), part);
    if (!chk(!flat.length, `H. ${where}, ${part}: every card opens its sheet`, flat.join(", "))) for (const n of flat) fault(part, "no sheet");
    const later = await p.evaluate((part) => document.querySelectorAll(`#depot-sec-earned-${part} .depot-item__btn, [data-depot-panel="${part}"] .depot-later__btn`).length, part);
    chk(later > 0, `H. ${where}, ${part}: what is earned has things to press`, String(later));
    const empty = await cardsDrawn(p, part);
    if (!chk(!empty.length, `F. ${where}, ${part}: every card's drawing is drawn`, empty.join(", "))) for (const n of empty) fault(part, "card blank");
    const all = await pressables(p, part);
    const flags = all.filter((x) => /^flag-cc-/.test(x.id));
    if (part === "you") chk(flags.length > 200, `${where}: the country flags are all here`, String(flags.length));
    /* A quick run opens the first twenty flags; a full one opens them all. */
    const items = [...all.filter((x) => !flags.includes(x)), ...(process.env.SHOP_PREVIEW_QUICK ? flags.slice(0, 20) : flags).map((x) => ({ ...x, flag: true }))];
    chk(items.length > 0, `${where}, ${part}: the part has things to press`, String(items.length));
    for (const it of items) await checkSheet(p, errors, `${where} ${part}`, it, { fn: PRESS.fn, arg: it.sel });
    await closeSheet(p);
  }
  /* What is out of season today, under Holiday. */
  for (const part of ["you", "typing"]) {
    await p.evaluate(() => { const x = document.getElementById("depot-show"); x.value = "holiday"; x.dispatchEvent(new Event("change", { bubbles: true })); });
    await openPart(p, part);
    const empty = await cardsDrawn(p, part);
    chk(!empty.length, `F. ${where}, ${part}, Holiday: every card's drawing is drawn`, empty.join(", "));
    const hol = await pressables(p, part);
    chk(hol.length > 0, `${where}, ${part}: Holiday has things to press`, String(hol.length));
    for (const it of hol) await checkSheet(p, errors, `${where} ${part} holiday`, it, { fn: PRESS.fn, arg: it.sel });
    await closeSheet(p);
  }
  await ctx.close();
}));
await browser.close();

console.log(`\nchecked ${tally.checked} sheets`);
for (const [k, v] of Object.entries(tally.byKind)) console.log(`  ${k}: ${Object.entries(v).map(([a, b]) => `${a} ${b}`).join(", ")}`);
console.log(fails ? `\ncheck-shop-previews: ${fails} failed` : "\ncheck-shop-previews: all passed");
process.exit(fails ? 1 : 0);
