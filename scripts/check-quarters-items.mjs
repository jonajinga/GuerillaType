/* Every thing your quarters can hold, drawn, in its place, moving where
   it is meant to, in both themes (the owner, November 30, 2026: "run a
   full test of the quarters system and the items we can place in the
   quarters to ensure they all animate properly and appear properly").

   Node:
     A. The list comes from the data: every thing on sale for every place
        (engine/quarters.js THINGS), the trophies earned on the shelf, the
        thirteen kinds with their five steps (the Airship and the
        Submarine earned) and the twelve styles. Each thing on sale has
        its drawing, and what the catalog says moves has a part that the
        drawings' motion rules move; a part drawn to move has a rule.
        Every outside place (Door, Roof, Yard and Country flag) is drawn
        at every step of every kind and in every style (release 261: the
        owner's acceptance of December 1, 2026), its spot inside the
        scene: a door, a roof, and a yard from the kind's own drawing, and
        a pole or a staff for the country flag (kinds.js COUNTRY_FLAG).
   Browser (BASE_URL), in the build served there, accounts on or off:
     B. Inside, at every step (and at the first step of every shelter and
        with every window shape at the last), every thing of every place,
        placed in rounds so each place holds one of its things at once:
          (a) it draws: its group is there, its box is not empty, nothing
              hides it, and some of it is painted;
          (b) it sits right: inside the scene, over or beside its place's
              spot, and not covered by another thing, the wall or the
              desk (hit-tested at a grid of points over its box: where it
              paints, the top paint is its own or see-through); the
              trophies, the open book, the lamp, the book stack and your
              picture are not covered either;
        a place the step does not draw yet (the Tent has no window) draws
        nothing there, and its sheet says from which step it shows.
     C. Outside, every kind at every step and every style, every thing of
        the Door, Roof and Yard, and the country flag: the same (a) and
        (b), and the kind's own flag or pennant, the scaffolding and the
        country flag are never covered (the owner: "the birdhouse covers
        my flag"). Every place has its spot in every scene and its thing
        drawn there (release 261), the country flag on its pole or staff.
     D. Each thing alone, at the last step: (c) a thing that moves moves
        (two pictures of its box 600 ms apart differ) and stands still
        with reduced motion; (d) it draws in light and in dark, about as
        much of it in each.
     E. The note that something was placed is said to a screen reader
        (politely) and shown as a toast with the scene, not above it; a
        place's choices open beside its spot and stay inside the scene at
        every width from 640 to 1600 px.
     F. The Art place (release 253): at every step and kind above, a
        painting hangs in its frame in its spot from the Hut, drawn,
        uncovered and covering nothing (B measures it with the rest, a
        frame a round); each of the frames draws in light and in dark;
        with several pieces and Each visit (the clock set by ?qtime and
        ?qdate), the visit's piece fades in over the last one, changing
        the picture's pixels; with reduced motion it is there at once,
        with no fade. A contact sheet of the frames goes with the others.
   A contact sheet of every thing, light and dark side by side and named,
   goes to $QUARTERS_ITEMS_LOGS (default ../gt-qitems-logs, beside this
   checkout), for a person to look over by eye.

   Run: node scripts/check-quarters-items.mjs
        BASE_URL=http://127.0.0.1:8880 node scripts/check-quarters-items.mjs */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { QUARTERS_SHOWN } from "./lib/help-switch.mjs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/engine/quarters.js";
import * as QA from "../src/assets/js/engine/quarters-art.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const LOGS = resolve(process.env.QUARTERS_ITEMS_LOGS || join(ROOT, "..", "gt-qitems-logs"));
let fails = 0, passes = 0;
const failed = [];
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 5000) : ""}`);
  if (ok) passes++; else { fails++; failed.push(name); }
};

/* ---------------------------------------------------------------- A */
console.log("\n## A. Everything quarters can hold, from the data");
const I = await import("../art/quarters/items.mjs");
const R = await import("../art/quarters/room.mjs");
const K = await import("../art/quarters/kit.mjs");
const KD = await import("../art/quarters/kinds.mjs");
await K.loadMark();
const BYID = Object.fromEntries(I.ITEMS.map((i) => [i.id, i]));
/* the wallpapers and floorings are drawn by the room (release 288) */
const FINISH = Object.fromEntries([...R.WALLPAPERS, ...R.FLOORINGS].map((i) => [i.id, i]));
/* the Wallpaper and Flooring are the walls and floor as a whole, not things standing in the room: checked below, not placed and measured one by one */
const INSIDE = Q.PLACES.map((p) => p.id).filter((id) => !["wallpaper", "flooring"].includes(id)), OUTSIDE = Q.OUTSIDE.map((p) => p.id);
const FLAG = OUTSIDE.includes("flag");
/* pets and their homes are drawn by the pets' own code (pets/art; scripts/check-pets.mjs) */
const DRAWN = Q.THINGS.filter((t) => t.kind !== "pet" && t.kind !== "home");
const THINGS = (place) => DRAWN.filter((t) => t.place === place).map((t) => t.id);
const placesWithThings = [...INSIDE, "wallpaper", "flooring", ...OUTSIDE].filter((p) => THINGS(p).length);
chk(DRAWN.length >= 50 && DRAWN.every((t) => (BYID[t.id] || FINISH[t.id]) && (BYID[t.id] || FINISH[t.id]).place === t.place), `${DRAWN.length} things on sale in ${placesWithThings.length} places, each with its drawing in its own place`);
/* Wallpaper and flooring (release 288): each of the 14 changes the room's
   drawing when placed, in the Tent and above, and a room with none placed
   is the room as it was. */
{
  /* the drawing numbers its clip paths as it goes; the numbers are not what is drawn */
  const body = (o) => R.roomBody(o).replace(/\bq[a-z]*\d[\w-]*/g, "qx");
  const base = body({ step: 3, w: 400 }), same = body({ step: 3, w: 400, places: {} });
  const bad = [];
  if (base !== same) bad.push("none placed differs");
  for (const f of Object.values(FINISH)) {
    for (const step of [1, 3]) {
      const a = body({ step, w: 400 }), b = body({ step, w: 400, places: { [f.place]: f.id } });
      if (a === b && f.id !== "floor-planks" && !(step === 1 && f.place === "wallpaper")) bad.push(`${f.id} at step ${step} draws nothing new`);
    }
    if (!f.place || !["wallpaper", "flooring"].includes(f.place) || !Q.THINGS.some((t) => t.id === f.id && t.grade === f.grade)) bad.push(`${f.id} is not on sale at its grade`);
  }
  chk(Object.keys(FINISH).length === 14 && !bad.length && Q.PLACES.some((p) => p.id === "wallpaper") && Q.PLACES.some((p) => p.id === "flooring"), `${Object.keys(FINISH).length} wallpapers and floorings, each changing the room when placed, none placed leaving it as it was`, bad.join("; "));
}
const EARNED_TROPHIES = I.ITEMS.filter((i) => i.fam === "trophies" && i.grade === "earned").map((i) => i.id);
chk(EARNED_TROPHIES.length >= 6, `${EARNED_TROPHIES.length} trophies earned on the shelf, as many as the step holds (${Q.STEPS.map((s) => s.trophies).join(", ")})`);
const FR = await import("../art/quarters/frames.mjs");
chk(Q.FRAMES.length === FR.FRAMES.length && Q.FRAMES.every((f) => FR.FRAMES.some((a) => a.id === f.id)) && [2, 3, 4, 5].every((n) => FR.ART_SPOT[n]) && !FR.ART_SPOT[1] && (R.PLACE_FROM || {}).art === 2,
  `${Q.FRAMES.length} frames for the Art place, each drawn, with a spot at every step from the Hut`);
chk(Q.KINDS.length === KD.KINDS.length && Q.STYLES.length === KD.STYLES.length && Q.KINDS.every((k) => KD.KINDS.some((a) => a.id === k.id)), `${Q.KINDS.length} kinds (${Q.KINDS.filter((k) => k.earn).map((k) => k.name).join(" and ")} earned) and ${Q.STYLES.length} styles, each drawn`);
/* Every outside place at every step of every kind and in every style
   (release 261): the kind's drawing returns a door, a roof, and a yard
   inside the scene, COUNTRY_FLAG has a pole or a staff for it, and
   outsideSpots gives each place its spot inside the scene. */
{
  /* the site's drawing code imports /assets/js/og/, which the build
     copies from lib/og; in node it is read from there */
  const { register } = await import("node:module");
  const { pathToFileURL } = await import("node:url");
  const { realpathSync } = await import("node:fs");
  const OGU = pathToFileURL(join(realpathSync(join(ROOT, "src")), "assets/js/og/")).href, LIBU = pathToFileURL(realpathSync(join(ROOT, "lib/og")) + "/").href;
  register(`data:text/javascript,${encodeURIComponent(`export async function resolve(s, c, next) { const u = c.parentURL && /^\\.{1,2}\\//.test(s) ? new URL(s, c.parentURL).href : ""; return next(u.startsWith(${JSON.stringify(OGU)}) ? ${JSON.stringify(LIBU)} + u.slice(${JSON.stringify(OGU)}.length) : s, c); }`)}`);
  const SP = await import("../src/assets/js/quarters/spots.js").catch((e) => { console.log(`    (spots.js: ${e.message})`); return null; });
  const scenes = [...KD.KINDS.flatMap((k) => [1, 2, 3, 4, 5].map((n) => ({ art: k, n, where: `${k.id} step ${n}` }))), ...KD.STYLES.map((s) => ({ art: s, n: s.step, where: s.id }))];
  const inScene = (x, y, w = 0, h = 0) => x >= 0 && y >= 0 && x + w <= KD.W && y + h <= KD.H;
  const gaps = [];
  for (const { art, n, where } of scenes) {
    const r = art.fam === "styles" ? art.draw({}) : art.draw(n, {});
    if (!r.door || !inScene(...r.door)) gaps.push(`${where}: door ${JSON.stringify(r.door)}`);
    if (!r.roof || !inScene(...r.roof)) gaps.push(`${where}: roof ${JSON.stringify(r.roof)}`);
    if (!r.yard || !inScene(...r.yard)) gaps.push(`${where}: yard ${JSON.stringify(r.yard)}`);
    const cf = KD.countryFlagAt(art, n), h = cf && (cf[2] || KD.FLAG_POLE);
    if (!cf || !inScene(cf[0] - 1, cf[1] - h - 2, KD.FLAG_W + 2, h + 2)) gaps.push(`${where}: country flag ${JSON.stringify(cf)}`);
    if (SP) {
      const ids = SP.outsideSpots(art, n, {}).spots;
      for (const pl of OUTSIDE) { const sp = ids.find((x) => x.id === pl); if (!sp || !inScene(sp.cx - sp.w / 2, sp.cy - sp.h / 2, sp.w, sp.h)) gaps.push(`${where}: ${pl} spot ${JSON.stringify(sp)}`); }
    }
  }
  chk(!gaps.length && !!SP && Object.keys(KD.COUNTRY_FLAG).length === scenes.length, `every outside place (${OUTSIDE.join(", ")}) is drawn, with its spot inside the scene, in all ${scenes.length} kinds, steps and styles`, gaps.join("; ") || (SP ? "COUNTRY_FLAG does not list every scene" : "quarters/spots.js does not load in node"));
}
/* What moves: the drawings' looping rules (kit.mjs MOTION_RULES), not
   the one-time plays (the lamp lighting, a page turning, a shine). */
const LOOPS = new Set();
/* and the page's own (quarters.css: a pet breathing, a page turning) */
const PAGE_CSS = readFileSync(join(ROOT, "src/assets/css/partials/pages/quarters.css"), "utf8");
for (const m of PAGE_CSS.matchAll(/\.qscene \.([a-z][\w-]*)\{animation:[^}]*infinite/g)) LOOPS.add(m[1]);
for (const r of K.MOTION_RULES) if (/infinite/.test(r)) for (const m of r.slice(0, r.indexOf("@keyframes")).matchAll(/\.([a-z][\w-]*)\s*[{,]/g)) LOOPS.add(m[1]);
const NOT_MOTION = new Set(["glow", "qv", "lamp-light", "lamp-bulb", "page-turn", "shine-host", "steam-host"]);
const classesOf = (svg) => new Set([...svg.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
const moves = {};
const noRule = [], declaredStill = [];
for (const t of Q.THINGS.filter((x) => BYID[x.id])) {
  const it = BYID[t.id], cls = classesOf(it.draw({ band: "teal" }));
  const loops = [...cls].filter((c) => LOOPS.has(c));
  const unknown = [...cls].filter((c) => !LOOPS.has(c) && !NOT_MOTION.has(c) && !K.MOTION_RULES.some((r) => r.includes(`.${c}{`) || r.includes(`.${c},`)) && !PAGE_CSS.includes(`.${c}{`));
  if (unknown.length) noRule.push(`${t.id}: ${unknown.join(" ")}`);
  if (t.motion && !loops.length) declaredStill.push(`${t.id} (${t.motion})`);
  moves[t.id] = loops.length > 0;
}
chk(!declaredStill.length, "every thing the catalog says moves has a part the motion rules move", declaredStill.join(", "));
chk(!noRule.length, "every part drawn to move (a class in a drawing) has a motion rule", noRule.join("; "));
console.log(`    ${Object.values(moves).filter(Boolean).length} things move: ${Object.keys(moves).filter((k) => moves[k]).join(", ")}`);

/* ---------------------------------------------------------------- B-E */
const built = existsSync(join(SITE, "you/room/index.html"));
/* site.quarters.shown (put away on December 20, 2026): with it off the room page is a short note, so its browser half waits until the room is shown again. */
if (!B || !built || !QUARTERS_SHOWN) {
  console.log(`\n(browser half skipped: ${!B ? "no BASE_URL" : !built ? "no built page at _site/you/room/" : "the room is put away, site.quarters.shown is off"})`);
} else {
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const mm = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = mm ? (mm[1] ?? mm[2] ?? mm[3]).replace(/\/$/, "") : null;
  console.log(`\n## B to E. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const sharp = (await import("sharp")).default;
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  /* A fixed day, so the sky is the same in every picture. */
  const PAGE = "/you/room/?qtime=12:00&qdate=2026-06-15";
  async function open({ width = 1280, theme = "light", reduced = true } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`console: ${c.text().slice(0, 200)}`); });
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/inbox/count") return json(r, { unseen: 0, groups: 0 });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await state(p, { step: 1 }, false);
    await p.goto(B + PAGE, { waitUntil: "load" });
    await p.waitForSelector(".quarters-room__svg", { state: "attached", timeout: 15000 });
    /* the spots' dots and tags would sit in every picture */
    await p.addStyleTag({ content: ".qscene__spots{visibility:hidden!important}" });
    return { ctx, p };
  }
  /* Everything in the profile at once: the step, the kind and style, what
     is owned and where it stands, trophies, and a country flag worn. */
  async function state(p, s, repaint = true) {
    await p.evaluate(async ({ s, repaint }) => {
      const m = await import("/assets/js/profiles.js");
      const at = new Date(Date.now() - 86400000).toISOString();
      m.updateActive((x) => {
        const bought = {};
        for (let n = 2; n <= (s.step || 1); n++) bought[`q:step-${n}`] = { at, price: 1 };
        for (const id of s.own || []) bought[id.startsWith("flag-cc-") ? id : `q:${id}`] = { at, price: 50 };
        for (const id of s.frames || []) bought[`q:${id}`] = { at, price: 50 };
        if (s.kind && s.kind !== "field") bought[`q:kind-${s.kind}`] = { at, price: 150 };
        if (s.style) bought[`q:${s.style}`] = { at, price: 50 };
        x.daily = { [new Date().toISOString().slice(0, 10)]: { sessions: 1, timeMs: 60000, chars: 300 } };
        x.lifetime = { ...(x.lifetime || {}), sessions: 1 };
        x.achievements = ["wpm-100", "streak-365", "days-10", "days-30", "days-100", "days-250", "time-5h", "time-25h", "time-100h"].slice(0, Math.max(2, s.trophies ?? 9));
        x.testBests = s.testBests || {};
        x.reading = s.reading || {};
        x.depot = { bought, banked: {}, drops: {} };
        const q = { places: s.places || {}, kind: s.kind || "field" };
        if (s.style) q.style = { [s.styleStep]: s.style };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", outfit: s.outfit || [], quarters: q };
        return x;
      });
      if (repaint) window.dispatchEvent(new CustomEvent("gt:quarters"));
    }, { s, repaint });
    /* until the drawing has stopped being drawn again (the wall picture's
       gear loads on its own and repaints once) */
    if (repaint) await p.evaluate(() => new Promise((r) => {
      let t = 0; const o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(done, 120); });
      const done = () => { o.disconnect(); r(); };
      for (const el of document.querySelectorAll("[data-quarters-art],[data-quarters-outside-art]")) o.observe(el, { childList: true });
      requestAnimationFrame(() => requestAnimationFrame(() => { t = setTimeout(done, 120); }));
    }));
    /* and the room waits for the pet's and the keyboard's drawings, then draws once (pages/quarters-page.js roomNeeds) */
    if (repaint && await p.evaluate(() => !!document.querySelector("[data-quarters-art][data-waiting]"))) {
      await p.waitForFunction(() => !document.querySelector("[data-quarters-art][data-waiting]"), null, { timeout: 15000 }).catch(() => {});
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
    }
  }
  async function view(p, v) {
    await p.evaluate((v) => { if (v === "inside" && location.hash !== "#inside") location.hash = "#inside"; if (v === "outside" && location.hash) location.hash = ""; }, v);
    await p.waitForFunction((v) => document.querySelector("[data-quarters-scene]").dataset.view === v && !document.querySelector(".qscene.is-moving"), v, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(40);
  }
  /* Measure what is drawn in the view's picture: each placed thing and
     each part that must never be covered. In the page, by hit-testing:
     at a grid of points over a part's box, the paint stacked there,
     top first; paint lighter than half (a glow, a shadow, glass) is
     seen through. */
  const measure = (p, which, protect) => p.evaluate(({ which, protect }) => {
    const view = document.querySelector(which === "inside" ? "[data-quarters-room]" : "[data-quarters-outside]");
    const svg = view.querySelector(".qscene__art svg");
    const sr = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = sr.width / vb.width;
    const alphaOf = (el) => {
      let a = 1;
      for (let e = el; e && e !== svg; e = e.parentElement) { const cs = getComputedStyle(e); a *= Number(cs.opacity); if (cs.visibility === "hidden" || cs.display === "none") return 0; }
      const cs = getComputedStyle(el);
      const fill = cs.fill, paint = fill && fill !== "none" ? fill : cs.stroke;
      /* a radial gradient is a glow of light (kit.mjs glow), seen through */
      const ref = /url\("?#([^")]+)/.exec(paint || "");
      if (ref) { const g = document.getElementById(ref[1]); if (g && g.tagName === "radialGradient") return 0.3; }
      const po = Number(fill && fill !== "none" ? cs.fillOpacity : cs.strokeOpacity);
      const m = /rgba?\(([^)]+)\)/.exec(paint || ""); const ca = m && m[1].split(",").length === 4 ? Number(m[1].split(",")[3]) : 1;
      return a * po * ca;
    };
    const ownerOf = (el) => { const g = el.closest("[data-q-item],[data-q-fixed],[data-q-trophy]"); return g ? (g.dataset.qItem ? `item:${g.dataset.qItem}` : g.dataset.qTrophy != null ? `trophy:${g.dataset.qTrophy}` : `fixed:${g.dataset.qFixed}`) : "scene"; };
    const N = 11;
    function look(g, key) {
      const r = g.getBoundingClientRect();
      const out = { key, box: [r.left - sr.left, r.top - sr.top, r.width, r.height].map((v) => Math.round((v / k) * 10) / 10), hidden: false, painted: 0, covered: 0, by: {} };
      for (let e = g; e && e !== svg; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) < 0.05) out.hidden = true; }
      if (r.width < 0.5 || r.height < 0.5) return out;
      /* at least 11 points a side, and one every 4 px or so on a long
         thin thing (a string of lights) */
      const NX = Math.min(90, Math.max(N, Math.round(r.width / 4))), NY = Math.min(90, Math.max(N, Math.round(r.height / 4)));
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
        const x = r.left + (r.width * (i + 0.5)) / NX, y = r.top + (r.height * (j + 0.5)) / NY;
        if (x < sr.left || y < sr.top || x > sr.right || y > sr.bottom) continue;
        const stack = document.elementsFromPoint(x, y).filter((e) => svg.contains(e) && e !== svg);
        const solid = stack.filter((e) => alphaOf(e) >= 0.5);
        const mine = solid.findIndex((e) => g.contains(e));
        if (mine < 0) continue;
        out.painted++;
        if (mine > 0) { out.covered++; const who = ownerOf(solid[0]); out.by[who] = (out.by[who] || 0) + 1; }
      }
      return out;
    }
    const items = [...svg.querySelectorAll("[data-q-item]")].map((g) => ({ id: g.dataset.qItem, place: g.dataset.qPlace, ...look(g, `item:${g.dataset.qItem}`) }));
    const fixed = [...svg.querySelectorAll(protect.map((f) => (f === "trophy" ? "[data-q-trophy]" : f === "scaffold" ? ".qscaffold" : `[data-q-fixed="${f}"]`)).join(","))].map((g) => look(g, g.classList.contains("qscaffold") ? "scaffold" : g.dataset.qTrophy != null ? `trophy:${g.dataset.qTrophy}` : `fixed:${g.dataset.qFixed}`));
    const spots = [...view.querySelectorAll(".qspot[data-place]")].map((b) => ({ place: b.dataset.place, cx: Number(b.dataset.cx), cy: Number(b.dataset.cy), w: parseFloat(b.style.getPropertyValue("--w")) / 100 * vb.width, h: parseFloat(b.style.getPropertyValue("--h")) / 100 * vb.height }));
    return { items, fixed, spots, vb: [vb.width, vb.height] };
  }, { which, protect });
  const COVER = 0.12;
  /* (a) and (b) for one view's measure. `want`: { place: id } placed;
     `where`: words for the report. */
  const issues = new Map();
  const note = (k, v) => { if (!issues.has(k)) issues.set(k, []); issues.get(k).push(v); };
  function judge(m, want, where, { drawn = (pl) => true } = {}) {
    for (const [place, id] of Object.entries(want)) {
      const tagName = `${id} in ${place}`;
      const els = m.items.filter((x) => x.id === id && x.place === place);
      if (!drawn(place)) { if (els.length) note(`${tagName}: drawn where the step has no ${place}`, where); continue; }
      if (!els.length) { note(`${tagName}: not drawn`, where); continue; }
      for (const e of els) {
        const [x, y, w, h] = e.box;
        if (e.hidden || w < 1 || h < 1 || !e.painted) note(`${tagName}: draws nothing to see`, `${where} ${JSON.stringify(e.box)} painted ${e.painted}`);
        if (x < -1 || y < -1 || x + w > m.vb[0] + 1 || y + h > m.vb[1] + 1) note(`${tagName}: runs out of the scene`, `${where} ${JSON.stringify(e.box)}`);
        const sp = m.spots.find((s) => s.place === place);
        if (sp) {
          /* the Door place's button stands beside the way in, over the door */
          const pad = place === "door" ? 26 : 12, sx0 = sp.cx - sp.w / 2 - pad, sx1 = sp.cx + sp.w / 2 + pad, sy0 = sp.cy - sp.h / 2 - pad, sy1 = sp.cy + sp.h / 2 + pad;
          if (x > sx1 || x + w < sx0 || y > sy1 || y + h < sy0) note(`${tagName}: away from its place's spot`, `${where} item ${JSON.stringify(e.box)} spot ${[sp.cx, sp.cy, sp.w, sp.h].map(Math.round)}`);
        }
        /* what stands on a thing by design: the trophies on a shelf */
        const by = Object.entries(e.by).filter(([who]) => !(place === "shelf" && who.startsWith("trophy:")));
        const cov = by.reduce((n, [, v]) => n + v, 0);
        if (e.painted && cov / e.painted > COVER) note(`${tagName}: covered`, `${where} ${Math.round((100 * cov) / e.painted)}% by ${JSON.stringify(Object.fromEntries(by))}`);
      }
    }
    for (const f of m.fixed) if (f.painted && f.covered / f.painted > COVER) {
      const by = Object.keys(f.by).filter((b) => b !== f.key);
      if (by.length) note(`${f.key.replace(/^fixed:/, "the ")}: covered by ${by.join(", ")}`, `${where} ${Math.round((100 * f.covered) / f.painted)}%`);
    }
  }
  function report(title) {
    chk(!issues.size, title, [...issues].map(([k, v]) => `\n      ${k} (${v.length}: ${[...new Set(v)].slice(0, 4).join("; ")}${v.length > 4 ? "; ..." : ""})`).join(""));
    const n = issues.size; issues.clear(); return n;
  }
  /* Rounds: each place holds its r-th thing (wrapping), so every thing is
     placed once a step and every place is full. */
  const rounds = (places) => { const n = Math.max(...places.map((p) => THINGS(p).length)); return Array.from({ length: n }, (_, r) => Object.fromEntries(places.filter((p) => THINGS(p).length).map((p) => [p, THINGS(p)[r % THINGS(p).length]]))); };
  const INSIDE_THINGS = INSIDE.filter((p) => THINGS(p).length);
  const OUT_THINGS = OUTSIDE.filter((p) => THINGS(p).length);
  const shelterKinds = [...new Map(KD.KINDS.map((k) => [(k.room && k.room.shelter) || "tent", k])).values()];
  const windowKinds = [...new Map(KD.KINDS.map((k) => [(k.room && k.room.win) || "square", k])).values()];
  const FROM = R.PLACE_FROM || {};
  const shows = (step) => (pl) => step >= (FROM[pl] || 1);

  {
    const { ctx, p } = await open({ theme: "light" });
    await view(p, "inside");
    const PROTECT_IN = ["trophy", "book", "lamp", "books", "cup", "picture", "calendar", "mission", "best", "ribbon"];
    /* B. inside */
    let states = 0;
    const stepsIn = [1, 2, 3, 4, 5].map((n) => ({ kind: "field", step: n })).concat(shelterKinds.filter((k) => k.id !== "field").map((k) => ({ kind: k.id, step: 1 }))).concat(windowKinds.filter((k) => k.id !== "field").map((k) => ({ kind: k.id, step: 5 })));
    /* the Art place (release 253): a painting in each round, the frames
       in turn, two pieces so a frame is never empty */
    const FRAME_IDS = Q.FRAMES.map((f) => f.id), PIECES = QA.ART_PIECES.slice(0, 2).map((b) => b.id);
    for (const st of stepsIn) {
      for (const [r, places] of rounds(INSIDE_THINGS).entries()) {
        const frame = FRAME_IDS[r % FRAME_IDS.length];
        await state(p, { ...st, own: Object.values(places), frames: [frame], places: { ...places, art: { pieces: PIECES, frame, every: "never" } } });
        judge(await measure(p, "inside", PROTECT_IN), { ...places, art: frame }, `${st.kind} step ${st.step}`, { drawn: shows(st.step) });
        states++;
      }
    }
    report(`inside: every thing of ${INSIDE_THINGS.length} places and the Art place's frames drawn, in its place and uncovered, at ${stepsIn.length} steps and kinds (${states} rooms)`);
    /* The calendar and the mission card (release 299): fixed parts, drawn
       from the Tent and from the Bungalow, painted, whole and inside the
       room, whatever kind and step; the rounds above judge that no thing
       covers them. */
    const fixedOwn = [];
    for (const st of stepsIn) {
      await state(p, { ...st, own: [], places: {} });
      const m = await measure(p, "inside", ["calendar", "mission"]);
      const cal = m.fixed.filter((f) => f.key === "fixed:calendar"), mis = m.fixed.filter((f) => f.key === "fixed:mission");
      const whole = (f) => f.painted > 20 && !f.hidden && f.box[0] >= 0 && f.box[1] >= 0 && f.box[0] + f.box[2] <= m.vb[0] && f.box[1] + f.box[3] <= m.vb[1];
      if (cal.length !== 1 || !whole(cal[0])) fixedOwn.push(`${st.kind} step ${st.step}: calendar ${JSON.stringify(cal)}`);
      if (st.step < 3 ? mis.length !== 0 : (mis.length !== 1 || !whole(mis[0]))) fixedOwn.push(`${st.kind} step ${st.step}: mission ${JSON.stringify(mis)}`);
    }
    chk(!fixedOwn.length, `the calendar hangs at every step and kind, drawn whole and in the room, the mission card only from step 3 (${stepsIn.length} kinds and steps)`, fixedOwn.slice(0, 3).join("; "));
    /* The bests' plaques and the reading ribbon (release 300): drawn
       painted, whole and inside the room, each plaque in the row of the
       trophy shelf and nothing covering them, at every step from the Hut
       up and with each library; the Tent draws neither. */
    {
      const TB = { "time:15|en-1k|-|standard|qwerty": { wpm: 81, acc: 96, at: "2026-12-01T10:00:00Z" }, "time:60|en-1k|-|standard|qwerty": { wpm: 72, acc: 97, at: "2026-12-01T10:00:00Z" }, "words:10|en-1k|-|standard|qwerty": { wpm: 70, acc: 97, at: "2026-12-01T10:00:00Z" }, "words:25|en-1k|-|standard|qwerty": { wpm: 64, acc: 98, at: "2026-12-01T10:00:00Z" }, "words:50|en-1k|-|standard|qwerty": { wpm: 60, acc: 98, at: "2026-12-01T10:00:00Z" }, "time:120|en-1k|-|standard|qwerty": { wpm: 66, acc: 98, at: "2026-12-01T10:00:00Z" } };
      const RD = { "book:pride-and-prejudice": { at: "2026-12-02T10:00:00Z", ch: 3, para: 4 } };
      const sizes = [];
      for (const step of [2, 3, 4, 5]) for (const lib of ["", "lib-crate"]) {
        const st = { kind: "field", step, trophies: 2, own: lib ? [`q:${lib}`] : [], places: lib ? { library: lib } : {}, testBests: TB, reading: RD };
        await state(p, st);
        const m = await measure(p, "inside", PROTECT_IN);
        const best = m.fixed.filter((f) => f.key === "fixed:best"), rib = m.fixed.filter((f) => f.key === "fixed:ribbon");
        const whole = (f) => f.painted > 8 && !f.hidden && f.box[0] >= 0 && f.box[1] >= 0 && f.box[0] + f.box[2] <= m.vb[0] && f.box[1] + f.box[3] <= m.vb[1];
        const want = Math.min(6, [3, 4, 6, 8][step - 2] - 2);
        if (best.length !== want || !best.every(whole)) sizes.push(`step ${step} ${lib || "case"}: ${best.length} plaques of ${want}, ${JSON.stringify(best.filter((f) => !whole(f)).slice(0, 1))}`);
        if (rib.length !== 1 || !whole(rib[0])) sizes.push(`step ${step} ${lib || "case"}: ribbon ${JSON.stringify(rib)}`);
        judge(m, {}, `bests and ribbon, step ${step} ${lib || "case"}`);
      }
      report("the bests' plaques and the reading ribbon: drawn whole in the room and uncovered at every step from the Hut up, with each library");
      chk(!sizes.length, "a plaque stands in each place the trophies leave free (2 trophies, 6 bests: 1, 2, 4, 6 plaques) and one ribbon hangs from a book of the library, at every step and library", sizes.slice(0, 3).join("; "));
      await state(p, { kind: "field", step: 1, testBests: TB, reading: RD });
      const t = await measure(p, "inside", ["best", "ribbon"]);
      chk(!t.fixed.length, "the Tent draws neither plaque nor ribbon", JSON.stringify(t.fixed.map((f) => f.key)));
    }
    /* A place the Tent does not draw yet says so in its sheet. */
    const notYet = [];
    for (const [pl, from] of Object.entries(FROM)) {
      if (!THINGS(pl).length || pl === "wallpaper") continue; // the Wallpaper has a row in List view, not a spot (release 288)
      await state(p, { kind: "field", step: from - 1, own: [THINGS(pl)[0]], places: { [pl]: THINGS(pl)[0] } });
      await p.evaluate((pl) => { const b = document.querySelector(`.qspot[data-place="${pl}"]`); b.click(); }, pl);
      await p.waitForSelector("#quarters-sheet[open]", { timeout: 3000 }).catch(() => {});
      /* said in the sheet's lead line, over the grid of cards (release 230) */
      const t = await p.locator("#quarters-sheet [data-quarters-sheet-lead]").textContent().catch(() => "");
      if (!new RegExp(`from the ${Q.STEPS[from - 1].name}`, "i").test(t || "")) notYet.push(`${pl}: "${t}"`);
      await p.keyboard.press("Escape");
    }
    chk(!notYet.length, `a place a step does not draw yet says from which step it shows (${Object.keys(FROM).join(", ")})`, notYet.join("; "));
    if (FLAG) {
      /* The Country flag's sheet: Your flag as a card, drawn, beside
         Nothing; with no flag worn, the lead line and its link instead. */
      await view(p, "outside");
      const fl = [];
      for (const worn of [true, false]) {
        await state(p, { kind: "field", step: 3, own: worn ? ["flag-cc-fr"] : [], outfit: worn ? ["flag-cc-fr"] : [], places: {} });
        await p.evaluate(() => document.querySelector('.qspot[data-place="flag"]').click());
        await p.waitForSelector("#quarters-sheet[open]", { timeout: 3000 }).catch(() => {});
        const r = await p.evaluate(() => {
          const d = document.getElementById("quarters-sheet");
          return { cards: [...d.querySelectorAll(".qcard")].map((c) => c.querySelector(".qcard__name").textContent), flag: !!d.querySelector('.qcard input[value="flag-cc-fr"]:checked') && !!d.querySelector('.qcard [data-q-fixed="country-flag"] use'), lead: d.querySelector("[data-quarters-sheet-lead]").textContent, link: (d.querySelector("[data-quarters-sheet-lead] a") || {}).href || "" };
        });
        if (worn && !(r.cards.join() === "Nothing,Your flag" && r.flag && /the flag of France/.test(r.lead))) fl.push(`worn: ${JSON.stringify(r)}`);
        if (!worn && !(r.cards.length === 0 && /Wear a country flag/.test(r.lead) && /\/you\/shop\/#depot-sec-flag$/.test(r.link))) fl.push(`none: ${JSON.stringify(r)}`);
        await p.keyboard.press("Escape");
      }
      chk(!fl.length, "the Country flag's sheet: Your flag, drawn, up from the first wear; with none worn, a line to the Shop", fl.join("; "));
      await view(p, "inside");
    }
    /* The trophies earned: as many as the step holds, each on the shelf. */
    const tro = [];
    for (const n of [2, 3, 4, 5]) for (const shelf of [null, ...THINGS("shelf")]) {
      await state(p, { kind: "field", step: n, own: shelf ? [shelf] : [], places: shelf ? { shelf } : {}, trophies: 9 });
      const m = await measure(p, "inside", ["trophy"]);
      const t = m.fixed.filter((f) => f.key.startsWith("trophy:"));
      if (t.length !== Q.STEPS[n - 1].trophies) tro.push(`step ${n} ${shelf || "plain"}: ${t.length} trophies`);
      const sh = shelf ? m.items.find((x) => x.place === "shelf") : null;
      for (const f of t) {
        if (!f.painted) tro.push(`step ${n} ${shelf || "plain"}: ${f.key} draws nothing`);
        if (sh) { const [x, y, w, h] = f.box, [sx, sy, sw, shh] = sh.box; if (x < sx - 2 || x + w > sx + sw + 2 || y + h > sy + shh + 2) tro.push(`step ${n} ${shelf}: ${f.key} stands off its shelf ${JSON.stringify(f.box)} in ${JSON.stringify(sh.box)}`); }
        if (f.painted && f.covered / f.painted > COVER) tro.push(`step ${n} ${shelf || "plain"}: ${f.key} covered by ${Object.keys(f.by).join()}`);
      }
    }
    chk(!tro.length, "the trophies earned stand on every shelf, as many as each step holds, none covered or off its shelf", tro.join("; "));

    /* C. outside */
    await view(p, "outside");
    const PROTECT_OUT = ["flag-cloth", "scaffold", ...(FLAG ? ["country-flag"] : [])];
    const scenes = [];
    for (const k of Q.KINDS) for (let n = 1; n <= 5; n++) scenes.push({ kind: k.id, step: n, where: `${k.id} step ${n}` });
    for (const s of Q.STYLES) scenes.push({ kind: "field", step: s.step, style: s.id, styleStep: s.step, where: `${s.id}` });
    let outStates = 0;
    const flagCases = FLAG ? [{ outfit: ["flag-cc-fr"], own: ["flag-cc-fr"] }, {}] : [{}];
    for (const sc of scenes) for (const [r, places] of rounds(OUT_THINGS).entries()) for (const fc of r === 0 ? flagCases : flagCases.slice(0, 1)) {
      await state(p, { ...sc, own: [...Object.values(places), ...(fc.own || [])], places, outfit: fc.outfit });
      const m = await measure(p, "outside", PROTECT_OUT);
      /* every place has its spot at every kind and step (release 261) */
      for (const pl of OUTSIDE) if (!m.spots.some((x) => x.place === pl)) note(`the ${pl} place: no spot`, sc.where);
      judge(m, places, `${sc.where}${fc.outfit ? ", with a flag" : ""}`);
      if (FLAG) {
        const cf = m.fixed.find((f) => f.key === "fixed:country-flag");
        if (fc.outfit && (!cf || !cf.painted)) note("the country flag: not drawn with a flag worn", sc.where);
        if (!fc.outfit && cf) note("the country flag: drawn with no flag worn", sc.where);
        if (cf) { const [x, y, w, h] = cf.box; if (x < 0 || y < 0 || x + w > m.vb[0] || y + h > m.vb[1]) note("the country flag: runs out of the scene", `${sc.where} ${JSON.stringify(cf.box)}`); }
      }
      outStates++;
    }
    report(`outside: every thing of ${OUT_THINGS.length} places, the kind's own flag, the scaffolding${FLAG ? " and the country flag" : ""} uncovered, in ${scenes.length} kinds, steps and styles (${outStates} scenes)`);
    await ctx.close();
  }

  /* D. Each thing alone: moving, still, light and dark, and its picture
     for the contact sheet. */
  mkdirSync(LOGS, { recursive: true });
  const shots = {};
  const canon = (id) => {
    const place = BYID[id].place, inside = INSIDE.includes(place);
    return { view: inside ? "inside" : "outside", s: { kind: "field", step: 5, own: [id], places: { [place]: id } } };
  };
  async function alone(p, id, place, { full = false } = {}) {
    return p.evaluate(({ id, place, full }) => {
      const view = document.querySelector(`[data-quarters-scene]`).dataset.view === "inside" ? document.querySelector("[data-quarters-room]") : document.querySelector("[data-quarters-outside]");
      const svg = view.querySelector(".qscene__art svg");
      const g = svg.querySelector(`[data-q-item="${id}"][data-q-place="${place}"]`) || (id === "country-flag" ? svg.querySelector('[data-q-fixed="country-flag"]') : null);
      for (const c of svg.children) c.style.visibility = full || !g || c === g || c.contains(g) ? "" : "hidden";
      /* alone, on a plain ground no drawing uses, so pale steam or a
         firefly shows against it in either theme */
      svg.style.background = full ? "" : "#ff00ff";
      svg.dataset.alone = full ? "" : "1";
      if (!g) return null;
      const r = g.getBoundingClientRect(), pad = full ? 14 : 2;
      return { x: Math.max(0, Math.floor(r.left - pad)), y: Math.max(0, Math.floor(r.top - pad + scrollY)), width: Math.ceil(r.width + 2 * pad), height: Math.ceil(r.height + 2 * pad) };
    }, { id, place, full });
  }
  /* The ink of a thing alone. A late repaint (the account's sync or the
     wall picture's gear, in the build with accounts) draws the room
     again between hiding the rest and the picture, and the whole box
     reads as the thing: so the picture counts only while the drawing it
     was taken of is still the one on the page. */
  /* A mark of a fresh color at the picture's corner, put on the page
     after the rest is hidden: a picture that shows the mark in its own
     color shows a frame painted after the hiding. A picture taken of an
     older frame (a loaded machine paints late) lacks it and is taken
     again; so is one whose drawing was redrawn in the meantime. */
  let markN = 0;
  async function aloneInk(p, id, place) {
    for (let k = 0; k < 40; k++) {
      const a = await alone(p, id, place);
      if (!a) return 0;
      const g = 40 + (markN++ % 200);
      await p.evaluate(({ a, g }) => {
        let m = document.getElementById("qi-mark");
        if (!m) { m = document.createElement("div"); m.id = "qi-mark"; m.style.cssText = "position:absolute;width:2px;height:2px;z-index:2147483647;pointer-events:none"; document.body.append(m); }
        m.style.left = `${a.x}px`; m.style.top = `${a.y}px`; m.style.background = `rgb(0,${g},0)`;
      }, { a, g });
      const buf = await p.screenshot({ clip: a });
      const same = await p.evaluate(() => { const v = document.querySelector("[data-quarters-scene]").dataset.view === "inside" ? document.querySelector("[data-quarters-room]") : document.querySelector("[data-quarters-outside]"); const svg = v.querySelector(".qscene__art svg"); return !!svg && svg.dataset.alone === "1"; });
      const { data, info } = await raw(buf), c = info.channels, W = info.width;
      const marked = [0, 1, W, W + 1].every((q) => data[q * c] < 8 && Math.abs(data[q * c + 1] - g) < 4 && data[q * c + 2] < 8);
      if (same && marked) { await p.evaluate(() => document.getElementById("qi-mark")?.remove()); return inked(buf, true); }
      await p.waitForTimeout(100);
    }
    await p.evaluate(() => document.getElementById("qi-mark")?.remove());
    return 0;
  }
  const raw = async (buf) => { const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true }); return { data, info }; };
  async function differ(a, b) {
    const A = await raw(a), Bb = await raw(b);
    if (A.data.length !== Bb.data.length) return 1e9;
    let n = 0;
    for (let i = 0; i < A.data.length; i += A.info.channels) { const d = Math.abs(A.data[i] - Bb.data[i]) + Math.abs(A.data[i + 1] - Bb.data[i + 1]) + Math.abs(A.data[i + 2] - Bb.data[i + 2]); if (d > 30) n++; }
    return n;
  }
  /* Where two pictures differ: the box of the changed pixels, for a failure's detail. */
  async function differBox(a, b) {
    const A = await raw(a), Bb = await raw(b);
    if (A.data.length !== Bb.data.length) return "sizes differ";
    const W = A.info.width, ch = A.info.channels;
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let i = 0, k = 0; i < A.data.length; i += ch, k++) { const d = Math.abs(A.data[i] - Bb.data[i]) + Math.abs(A.data[i + 1] - Bb.data[i + 1]) + Math.abs(A.data[i + 2] - Bb.data[i + 2]); if (d > 30) { const x = k % W, y = (k / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    return x1 < 0 ? "none" : `x ${x0} to ${x1}, y ${y0} to ${y1} of ${W} by ${A.info.height}`;
  }
  /* The painted part of an alone picture: pixels unlike the page's
     ground at the picture's corner. */
  async function inked(buf, mark = false) {
    const { data, info } = await raw(buf); const c = info.channels, W = info.width;
    const bg = [255, 0, 255];
    let n = 0;
    for (let i = 0, k = 0; i < data.length; i += c, k++) if (!(mark && k % W < 2 && k < 2 * W) && (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 40)) n++;
    return n;
  }
  const allIds = [...Q.THINGS.filter((t) => BYID[t.id]).map((t) => t.id), ...(FLAG ? ["country-flag"] : [])];
  const stateFor = (id) => (id === "country-flag" ? { view: "outside", s: { kind: "field", step: 5, own: ["flag-cc-fr"], outfit: ["flag-cc-fr"], places: {} } } : canon(id));
  const ink = { light: {}, dark: {} };
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open({ theme });
    for (const id of allIds) {
      const c = stateFor(id), place = id === "country-flag" ? "flag" : BYID[id].place;
      await view(p, c.view);
      await state(p, c.s);
      const box = await alone(p, id, place, { full: true });
      if (box) { (shots[id] ||= {})[theme] = await p.screenshot({ clip: box }); }
      ink[theme][id] = await aloneInk(p, id, place);
      await alone(p, id, place, { full: true });
    }
    await ctx.close();
  }
    /* nothing of it lost to a theme: a part drawn in the theme's ink or a
     dark tone that vanishes leaves far less of it in one theme (a quarter
     or less); the contact sheet is for the eye */
  const pale = allIds.filter((id) => !(ink.light[id] > 20 && ink.dark[id] > 20 && ink.dark[id] / ink.light[id] > 0.25 && ink.dark[id] / ink.light[id] < 4));
  chk(!pale.length, `each of ${allIds.length} things draws in light and in dark, about as much of it in each`, pale.map((id) => `${id} (light ${ink.light[id]}, dark ${ink.dark[id]})`).join(", "));
  for (const reduced of [false, true]) {
    const { ctx, p } = await open({ theme: "light", reduced });
    const wrong = [];
    for (const id of allIds) {
      const should = id === "country-flag" ? true : moves[id];
      if (!should && reduced) continue;
      const c = stateFor(id), place = id === "country-flag" ? "flag" : BYID[id].place;
      await view(p, c.view);
      await state(p, c.s);
      await p.waitForTimeout(150);
      const a = await alone(p, id, place);
      if (!a) { wrong.push(`${id}: not drawn`); continue; }
      const s0 = await p.screenshot({ clip: a });
      await p.waitForTimeout(600);
      const s1 = await p.screenshot({ clip: a });
      let d = await differ(s0, s1);
      /* A loop of 0.9 s (the flicker) seen at 0.6 and 0.3 s apart, with a
         slow screenshot under load, can land on the same phase twice:
         look again at uneven steps before calling it still. */
      for (let prev = s1, k = 0; !reduced && should && d < 4 && k < 4; k++) { await p.waitForTimeout([230, 370, 410, 170][k]); const nx = await p.screenshot({ clip: a }); d = Math.max(d, await differ(prev, nx)); prev = nx; }
      /* a change once, from the sky's minute or a late repaint, is not
         motion: ask again */
      if (reduced && d > 0) { await p.waitForTimeout(200); const b2 = await alone(p, id, place); const t0 = await p.screenshot({ clip: b2 }); await p.waitForTimeout(600); d = await differ(t0, await p.screenshot({ clip: b2 })); }
      if (reduced && d > 0) wrong.push(`${id}: moves with reduced motion (${d} px)`);
      if (!reduced && should && d < 4) wrong.push(`${id}: does not move (${d} px)`);
      if (!reduced && !should && d > 40) wrong.push(`${id}: moves, though nothing says it should (${d} px)`);
    }
    chk(!wrong.length, reduced ? "with reduced motion every thing stands still" : `every thing that moves moves, and nothing else does (${allIds.filter((id) => id === "country-flag" || moves[id]).length} that move)`, wrong.join("; "));
    await ctx.close();
  }

  /* The contact sheet: each thing, light beside dark, named. */
  {
    const CELL_W = 300, CELL_H = 150, LABEL = 22, COLS = 5;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    for (const [name, ids] of [["inside", allIds.filter((id) => id !== "country-flag" && INSIDE.includes(BYID[id].place))], ["outside", allIds.filter((id) => id === "country-flag" || OUTSIDE.includes(BYID[id].place))]]) {
      const rows = Math.ceil(ids.length / COLS);
      const comps = [];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i], x0 = (i % COLS) * CELL_W, y0 = Math.floor(i / COLS) * (CELL_H + LABEL);
        for (const [j, theme] of ["light", "dark"].entries()) {
          const b = shots[id] && shots[id][theme];
          if (!b) continue;
          const img = await sharp(b).resize({ width: CELL_W / 2 - 6, height: CELL_H - 6, fit: "contain", background: theme === "dark" ? "#111" : "#fff" }).png().toBuffer();
          comps.push({ input: img, left: x0 + j * (CELL_W / 2) + 3, top: y0 + 3 });
        }
        const label = id === "country-flag" ? "Country flag (flag)" : `${BYID[id].name} (${BYID[id].place})`;
        comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CELL_W}" height="${LABEL}"><text x="6" y="15" font-family="sans-serif" font-size="12" fill="#222">${esc(label)}</text></svg>`), left: x0, top: y0 + CELL_H });
      }
      const out = join(LOGS, `quarters-items-${name}${API ? "-accounts" : ""}.png`);
      await sharp({ create: { width: COLS * CELL_W, height: rows * (CELL_H + LABEL), channels: 3, background: "#e8e8e8" } }).composite(comps).png().toFile(out);
      console.log(`    contact sheet: ${out}`);
    }
  }

  /* F. The Art place (release 253): each frame in light and dark, its
     picture for the contact sheet; the crossfade of Each visit; and no
     fade with reduced motion. */
  {
    const FRAME_IDS = Q.FRAMES.map((f) => f.id), PIECES = QA.ART_PIECES.slice(0, 3).map((b) => b.id);
    const artState = (frame, every = "never", pieces = PIECES) => ({ kind: "field", step: 5, frames: [frame], places: { art: { pieces, frame, every } } });
    const fshots = {}, fink = { light: {}, dark: {} };
    for (const theme of ["light", "dark"]) {
      const { ctx, p } = await open({ theme });
      await view(p, "inside");
      for (const id of FRAME_IDS) {
        await state(p, artState(id));
        await p.waitForFunction(() => [...document.querySelectorAll("[data-quarters-room] [data-art-piece]")].every((i) => i.getBBox().width > 0), null, { timeout: 3000 }).catch(() => {});
        await p.waitForTimeout(150);
        const box = await alone(p, id, "art", { full: true });
        if (box) (fshots[id] ||= {})[theme] = await p.screenshot({ clip: box });
        fink[theme][id] = await aloneInk(p, id, "art");
        await alone(p, id, "art", { full: true });
      }
      await ctx.close();
    }
    const paleF = FRAME_IDS.filter((id) => !(fink.light[id] > 20 && fink.dark[id] > 20 && fink.dark[id] / fink.light[id] > 0.5 && fink.dark[id] / fink.light[id] < 2));
    chk(!paleF.length, `each of the ${FRAME_IDS.length} frames draws with its picture in light and in dark`, paleF.map((id) => `${id} (light ${fink.light[id]}, dark ${fink.dark[id]})`).join(", "));
    /* Each visit: the clock is the page's own ?qtime and ?qdate, so the
       piece of this visit and of the last are known; the last shows
       first and the visit's fades in over it. */
    const fade = [];
    for (const reduced of [false, true]) {
      const { ctx, p } = await open({ theme: "light", reduced });
      await state(p, artState("frame-gilt", "visit"), false);
      /* A whole new load: from the page itself, a goto to its own
         address with #inside only changes the hash, and the page would
         never read the state just set. */
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.goto(`${B}${PAGE}#inside`, { waitUntil: "load" });
      await p.waitForSelector("[data-quarters-room] [data-art-piece]", { state: "attached", timeout: 15000 }).catch(() => {});
      await p.addStyleTag({ content: ".qscene__spots{visibility:hidden!important}" });
      const clip = await p.evaluate(() => { const g = document.querySelector('[data-quarters-room] [data-q-place="art"] [data-art-layers]'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: Math.floor(r.left), y: Math.floor(r.top + scrollY), width: Math.ceil(r.width), height: Math.ceil(r.height) }; });
      if (!clip) { fade.push(`${reduced ? "reduced" : "motion"}: no picture in the frame`); await ctx.close(); continue; }
      const first = await p.evaluate(() => [...document.querySelectorAll("[data-quarters-room] [data-art-piece]")].map((x) => x.dataset.artPiece));
      const boxNow = () => p.evaluate(() => { const r = document.querySelector('[data-quarters-room] [data-q-place="art"] [data-art-layers]').getBoundingClientRect(); return `${(r.left + scrollX).toFixed(2)},${(r.top + scrollY).toFixed(2)} ${r.width.toFixed(2)}x${r.height.toFixed(2)}`; }).catch(() => "gone");
      const b0 = await boxNow();
      const s0 = await p.screenshot({ clip });
      let ran = 0;
      for (let k = 0; k < 12 && !reduced; k++) { ran = Math.max(ran, await p.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.matches && a.effect.target.matches("[data-art-piece]")).length)); if (ran) break; await p.waitForTimeout(50); }
      await p.waitForTimeout(1400);
      const last = await p.evaluate(() => [...document.querySelectorAll("[data-quarters-room] [data-art-piece]")].map((x) => x.dataset.artPiece));
      const s1 = await p.screenshot({ clip });
      await p.waitForTimeout(700);
      const s2 = await p.screenshot({ clip });
      const visit = await p.evaluate(() => { const q = new URLSearchParams(location.search); return `${q.get("qdate")}T${q.get("qtime")}`; });
      const [Y, M, Dd] = visit.slice(0, 10).split("-").map(Number), [h, mi] = visit.slice(11).split(":").map(Number);
      const at = new Date(Y, M - 1, Dd, h, mi);
      const want = QA.pieceNow({ pieces: PIECES, every: "visit" }, at, at);
      const d01 = await differ(s0, s1), d12 = await differ(s1, s2);
      if (!reduced && !(first.length >= 1 && first[0] !== want && last.join() === want && ran > 0 && d01 > 40 && d12 <= 4)) fade.push(`motion: first ${first} last ${last} want ${want}, ${ran} running, ${d01} px changed, then ${d12}`);
      if (reduced && !(first.join() === want && last.join() === want && ran === 0 && d01 <= 4 && d12 <= 4)) fade.push(`reduced: first ${first} last ${last} want ${want}, ${d01} and ${d12} px changed; changed at ${await differBox(s0, s1)}; the frame's box ${b0} then ${await boxNow()}`);
      await ctx.close();
    }
    chk(!fade.length, "Each visit: the visit's piece fades in over the last one (the picture's pixels change, then rest); with reduced motion it is there at once, with no fade", fade.join("; "));
    /* the frames' contact sheet */
    const CELL_W = 300, CELL_H = 150, LABEL = 22, COLS = 3;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const comps = [];
    FRAME_IDS.forEach((id, i) => {
      const x0 = (i % COLS) * CELL_W, y0 = Math.floor(i / COLS) * (CELL_H + LABEL);
      comps.push({ id, i, x0, y0 });
    });
    const parts = [];
    for (const c of comps) {
      for (const [j, theme] of ["light", "dark"].entries()) {
        const b = fshots[c.id] && fshots[c.id][theme];
        if (!b) continue;
        parts.push({ input: await sharp(b).resize({ width: CELL_W / 2 - 6, height: CELL_H - 6, fit: "contain", background: theme === "dark" ? "#111" : "#fff" }).png().toBuffer(), left: c.x0 + j * (CELL_W / 2) + 3, top: c.y0 + 3 });
      }
      const f = Q.FRAMES.find((x) => x.id === c.id);
      parts.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CELL_W}" height="${LABEL}"><text x="6" y="15" font-family="sans-serif" font-size="12" fill="#222">${esc(`${f.name} (${f.grade})`)}</text></svg>`), left: c.x0, top: c.y0 + CELL_H });
    }
    const outF = join(LOGS, `quarters-items-frames${API ? "-accounts" : ""}.png`);
    await sharp({ create: { width: COLS * CELL_W, height: Math.ceil(FRAME_IDS.length / COLS) * (CELL_H + LABEL), channels: 3, background: "#e8e8e8" } }).composite(parts).png().toFile(outF);
    console.log(`    contact sheet: ${outF}`);
  }

  /* E. The note and the popover. */
  {
    const { ctx, p } = await open({ theme: "light", reduced: true, width: 1280 });
    await state(p, { kind: "field", step: 2, own: ["desk-mug", "lib-ladder"], places: {} });
    await view(p, "inside");
    await p.evaluate(() => document.querySelector('.qspot[data-place="desk"]').click());
    await p.waitForSelector("#quarters-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator('#quarters-sheet label.qcard:has(input[value="desk-mug"])').click();
    await p.waitForTimeout(120);
    const n = await p.evaluate(() => {
      const st = document.getElementById("quarters-status"), scene = document.querySelector("[data-quarters-scene]").getBoundingClientRect();
      const t = document.querySelector("[data-quarters-toast]");
      const tr = t && t.getBoundingClientRect();
      return { said: st.textContent, polite: st.getAttribute("role") === "status" || st.getAttribute("aria-live") === "polite", srOnly: st.classList.contains("visually-hidden"), toast: t ? t.textContent : "", shown: !!t && !t.hidden && tr.width > 0, inScene: !!tr && tr.left >= scene.left - 1 && tr.right <= scene.right + 1 && tr.top >= scene.top - 1 && tr.bottom <= scene.bottom + 1, aria: t ? t.getAttribute("aria-hidden") : null };
    });
    chk(/^Tin mug stands in the desk place\.$/.test(n.said) && n.polite && n.srOnly, "the note is said politely to a screen reader, and not shown above the scene", JSON.stringify(n));
    chk(n.shown && n.inScene && n.toast === n.said && n.aria === "true", "and shown as a toast with the scene", JSON.stringify(n));
    await p.keyboard.press("Escape");
    await ctx.close();
    const out = [];
    for (const width of [640, 800, 1024, 1280, 1600]) {
      const { ctx, p } = await open({ theme: "light", reduced: true, width });
      await state(p, { kind: "field", step: 5, own: ["lib-ladder", "wall-clock"], places: {} });
      for (const v of ["inside", "outside"]) {
        await view(p, v);
        const ids = await p.evaluate((v) => [...document.querySelectorAll(`${v === "inside" ? "[data-quarters-room]" : "[data-quarters-outside]"} .qspot[data-place]`)].map((b) => b.dataset.place), v);
        for (const pl of ids) {
          await p.evaluate(({ v, pl }) => document.querySelector(`${v === "inside" ? "[data-quarters-room]" : "[data-quarters-outside]"} .qspot[data-place="${pl}"]`).click(), { v, pl });
          await p.waitForSelector("#quarters-sheet[open]", { timeout: 3000 }).catch(() => {});
          await p.waitForTimeout(60);
          const r = await p.evaluate(() => {
            const d = document.getElementById("quarters-sheet"), s = document.querySelector("[data-quarters-scene]").getBoundingClientRect(), b = d.getBoundingClientRect();
            const box = { l: Math.max(s.left, 0), r: Math.min(s.right, innerWidth), t: Math.max(s.top, 0), b: Math.min(s.bottom, innerHeight) };
            const tall = b.height > box.b - box.t;
            return { pop: d.classList.contains("is-pop"), ok: b.left >= box.l - 1 && b.right <= box.r + 1 && (tall ? b.top >= 0 && b.bottom <= innerHeight + 1 : b.top >= box.t - 1 && b.bottom <= box.b + 1), b: [b.left, b.top, b.right, b.bottom].map(Math.round), s: [box.l, box.t, box.r, box.b].map(Math.round) };
          });
          if (r.pop && !r.ok) out.push(`${width} px ${v} ${pl}: ${JSON.stringify(r.b)} outside ${JSON.stringify(r.s)}`);
          await p.keyboard.press("Escape");
          await p.waitForTimeout(30);
        }
      }
      await ctx.close();
    }
    chk(!out.length, "every place's choices open beside its spot and stay inside the scene, 640 to 1600 px", out.join("; "));
  }
  chk(!errors.length, "no page or console error", [...new Set(errors)].slice(0, 6).join(" | "));
  await browser.close();
}

console.log(`\nquarters-items: ${passes} passed, ${fails} failed`);
if (fails) { console.log(failed.map((f) => `  - ${f}`).join("\n")); process.exit(1); }
