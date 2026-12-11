/* Your quarters (plans/quarters.md, phase Q1).

   Node:
     A. The drawings in the site are the approved ones: the art copy,
        the catalog and the tokens are current (scripts/quarters-art.mjs).
     B. The rules (engine/quarters.js): the steps and their prices, a
        step needs coins and its achievements, asking twice builds or
        buys once, the Depot's ledger counts every quarters purchase at
        the table's price, places hold only what is owned and belongs
        there, sync keeps every purchase from either device.
     C. The build: the page, its menu row, its help in both builds.
   Browser (BASE_URL), in the build served there, accounts on or off:
     D. /you/quarters/ in light and dark at 390 and 1280 px: no console
        error, the room drawn and named, Build the Hut works and stays.
     E. The Supply Depot sells quarters beside the gear, a section a
        place, the kinds and the styles; a thing bought there is placed in the
        room through its row's sheet, from the keyboard, and the room's
        name says so; Escape gives the focus back to the row.
     F. Reduced motion: nothing in a drawing moves.
     G. At 360 px every row, label, button and caption shows all its
        words, wrapping rather than cut off.
     Release 230: the choice sheets are grids of picture cards (D and
        E check the Kind's and the shelf's); an empty place shows what
        the Depot sells for it and a button there; Hide spots.
     K. The house, the inside (WQ10, plans/wq10-phase45.md and phase 7): the grid
        of places, one Tab stop, its keys, its sheet and the focus coming
        back, the turn, the Room menu, Describe, List view and Hide
        spots, reduced motion; and the outside view fetching nothing
        under /quarters/iso/ until Inside is opened. In node, A4: the description, the markup
        and how the page reaches iso/.
   The living sky (QW2, quarters/sky.js):
     I. Node: the moon's phase on published dates, counted here again
        from a known new moon and the synodic month; dawn, day, dusk and
        night at their hours on a fixed date in a fixed time zone.
     J. Browser: the sky at four hours (?qtime, ?qdate), the moon's phase
        on three dates, the window's sky inside at night, a shooting star
        at night, motion paused while the page is hidden or the scene
        is off screen, and a still frame with reduced motion.

   Run: node scripts/check-quarters.mjs
        BASE_URL=http://127.0.0.1:8880 node scripts/check-quarters.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as Q from "../src/assets/js/engine/quarters.js";
import * as D from "../src/assets/js/engine/depot.js";
import { mergeDepot } from "../src/assets/js/engine/depot.js";
import { expected, isoSizes, isoChunkFiles, isoOutsideFiles, ISO_GZIP_MAX, ISO_KEYBOARDS_MAX, ISO_PETS_MAX, ISO_OUTSIDE_NATURE_MAX, ISO_OUTSIDE_FIELD_MAX, ISO_OUTSIDE_THINGS_MAX, ISO_OUTSIDE_SHARED_MAX, ISO_OUTSIDE_TREE_MAX, ISO_OUTSIDE_BOAT_MAX, ISO_OUTSIDE_SHARED18_MAX, ISO_OUTSIDE_MOUNTAIN_MAX, ISO_OUTSIDE_DESERT_MAX, outsideGroups } from "./quarters-art.mjs";
import { PLACE_FROM as R_PLACE_FROM } from "../art/quarters/room.mjs";
import { more, openMore, pickRoom } from "./lib/world-page.mjs";
const QP0 = await import("../src/assets/js/engine/quarters-public.js");

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fails = 0, passes = 0;
/* GT_TIMING=1 stamps every section's heading with the seconds since the gate began, to see where a long run goes. */
if (process.env.GT_TIMING) {
  const t0 = Date.now(), log = console.log.bind(console);
  console.log = (...a) => log(typeof a[0] === "string" && /^\n## /.test(a[0]) ? `${a[0]}  [t=${Math.round((Date.now() - t0) / 1000)} s]` : a[0], ...a.slice(1));
  globalThis.__gtT = () => `  [t=${Math.round((Date.now() - t0) / 1000)}]`;
  process.on("exit", () => log(`[t=${Math.round((Date.now() - t0) / 1000)} s] end`));
}
/* Run fn over items, at most n at a time. Each task opens its own context, so only the order of the output changes. */
const PAR = Math.max(1, +process.env.GT_PAR || 4);
const par = async (items, n, fn) => { const q = [...items]; await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { for (let it = q.shift(); it !== undefined; it = q.shift()) await fn(it); })); };
const cross = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${globalThis.__gtT ? globalThis.__gtT() : ""}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (ok) passes++; else fails++;
};

/* ---------------------------------------------------------------- A */
console.log("\n## A. The drawings and the catalog");
const files = await expected();
const stale = Object.entries(files).filter(([p, t]) => !existsSync(p) || readFileSync(p, "utf8") !== t).map(([p]) => p.replace(ROOT + "/", ""));
chk(!stale.length, "the site's drawing code, catalog and tokens are art/quarters's own, current (node scripts/quarters-art.mjs)", stale.join(", "));
/* The copy is checked current above, so its source draws the same. */
const I = await import("../art/quarters/items.mjs").catch((e) => ({ err: e }));
const RM = await import("../art/quarters/room.mjs").catch((e) => ({ err: e }));
/* the wallpapers and floorings are drawn by the room itself (release 288) */
const FINISHES = RM.err ? [] : [...RM.WALLPAPERS, ...RM.FLOORINGS];
chk(!I.err && !RM.err && Q.THINGS.filter((t) => t.kind !== "pet" && t.kind !== "home").every((t) => [...I.ITEMS, ...FINISHES].some((it) => it.id === t.id && it.place === t.place)), "every thing on sale has its drawing, in its place", I.err || RM.err);
chk(Q.THINGS.length >= 50 && Q.THINGS.every((t) => ["standard", "rare", "unique"].includes(t.grade) || (t.kind === "pet" && t.earn)), `Standard, Rare and Unique things, all sold but three earned pets (D1): ${Q.THINGS.length}`);
chk(!Q.THINGS.some((t) => t.id === "desk-lamp"), "the desk lamp comes with the desk and is not sold (the owner, November 28, 2026)");
chk(!Q.THINGS.some((t) => /beret/i.test(t.id + t.name)), "no beret among quarters things");
const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/quarters-art.css"), "utf8");
chk(/prefers-reduced-motion:reduce\)\{\.qart \*\{animation:none!important\}/.test(css), "the drawings' motion stops when the device asks for less");
chk(/\.qart\{--q-ink:var\(--fg-0\);--q-paper:var\(--bg-0\)/.test(css) && /\[data-theme="dark"\]/.test(css), "ink and paper are the theme's, and a dark theme takes the dark tones");

/* The isometric inside (WQ10, plans/wq10-build.md phase 1): its copy is
   current (above), small, and draws in node from the site's own files. */
console.log("\n## A2. The isometric inside's copy");
const isoSize = isoSizes();
chk(isoSize.total <= ISO_GZIP_MAX, `the inside's code is ${(isoSize.total / 1024).toFixed(1)} KB gzipped, at most ${ISO_GZIP_MAX / 1024} KB`, isoSize.per.map(([n, b]) => `${n} ${b}`).join(", "));
{
  /* the keyboards and the pets are chunks of their own (plans/wq10-phase6.md), each held to its own size */
  const chunks = isoChunkFiles(), kz = isoSizes(chunks.keyboards), pz = isoSizes(chunks.pets);
  chk(kz.total <= ISO_KEYBOARDS_MAX, `the keyboards' chunk is ${(kz.total / 1024).toFixed(1)} KB gzipped, at most ${ISO_KEYBOARDS_MAX / 1024} KB`, kz.per.map(([n, b]) => `${n} ${b}`).join(", "));
  const oAll = isoOutsideFiles(), oG = outsideGroups(oAll), oNat = isoSizes(oG.nature), oRest = isoSizes(oG.rest), oThings = isoSizes(oG.things);
  chk(oRest.total <= ISO_OUTSIDE_FIELD_MAX && oNat.total <= ISO_OUTSIDE_NATURE_MAX, `Field's outside is ${(oRest.total / 1024).toFixed(1)} KB gzipped, at most ${ISO_OUTSIDE_FIELD_MAX / 1024} KB, and its nature kit ${(oNat.total / 1024).toFixed(1)} KB, at most ${ISO_OUTSIDE_NATURE_MAX / 1024} KB`, oRest.per.map(([n, b]) => `${n} ${b}`).join(", "));
  chk(oThings.per.length === 1 && oThings.total <= ISO_OUTSIDE_THINGS_MAX && ISO_OUTSIDE_THINGS_MAX <= 12 * 1024, `the outside's things are a chunk of their own, ${(oThings.total / 1024).toFixed(1)} KB gzipped, at most ${(ISO_OUTSIDE_THINGS_MAX / 1024).toFixed(1)} KB`, oThings.per.map(([n, b]) => `${n} ${b}`).join(", "));
  {
    /* the Treehouse village's and the Houseboat's outsides: a small shared part and one chunk each, each held to its own size, and
       each module imports only the shared part (never the other kind's, never the things' chunk) */
    const sz = isoSizes(oG.shared), tz = isoSizes(oG.tree), bz = isoSizes(oG.boat), imp = (g) => Object.values(g).map((t) => (t.match(/^import [^\n]*/gm) || []).join("\n")).join("\n");
    chk(sz.per.length === 1 && sz.total <= ISO_OUTSIDE_SHARED_MAX && tz.per.length === 1 && tz.total <= ISO_OUTSIDE_TREE_MAX && bz.per.length === 1 && bz.total <= ISO_OUTSIDE_BOAT_MAX && ISO_OUTSIDE_TREE_MAX <= 40 * 1024 && ISO_OUTSIDE_BOAT_MAX <= 40 * 1024,
      `the Treehouse village's outside is ${tz.total} bytes gzipped (at most ${ISO_OUTSIDE_TREE_MAX}), the Houseboat's ${bz.total} (at most ${ISO_OUTSIDE_BOAT_MAX}), over a shared part of ${sz.total} (at most ${ISO_OUTSIDE_SHARED_MAX}), each a chunk of its own`, "");
    const s18 = isoSizes(oG.shared18), mz = isoSizes(oG.mountain), dz = isoSizes(oG.desert);
    chk(s18.per.length === 1 && s18.total <= ISO_OUTSIDE_SHARED18_MAX && mz.per.length === 1 && mz.total <= ISO_OUTSIDE_MOUNTAIN_MAX && dz.per.length === 1 && dz.total <= ISO_OUTSIDE_DESERT_MAX && ISO_OUTSIDE_MOUNTAIN_MAX <= 40 * 1024 && ISO_OUTSIDE_DESERT_MAX <= 40 * 1024,
      `the Mountain cabin's outside is ${mz.total} bytes gzipped (at most ${ISO_OUTSIDE_MOUNTAIN_MAX}), the Desert outpost's ${dz.total} (at most ${ISO_OUTSIDE_DESERT_MAX}), over a shared part of ${s18.total} (at most ${ISO_OUTSIDE_SHARED18_MAX}), each a chunk of its own`, "");
    chk(!/outside-(boat|tree|desert)/.test(imp(oG.mountain)) && !/outside-(boat|tree|mountain)/.test(imp(oG.desert)) && !/outside-(things|tree|boat|mountain|desert)/.test(imp(oG.shared18)), "the Mountain cabin's and the Desert outpost's outsides import only the shared parts, never each other, the Treehouse or Houseboat, or the things' chunk");
    chk(!/outside-boat/.test(imp(oG.tree)) && !/outside-tree/.test(imp(oG.boat)) && !/outside-(things|tree|boat)/.test(imp(oG.shared)), "the two kinds' outsides never import each other, and the shared part imports neither");
  }
  chk(!/outside-things/.test(Object.entries(oG.rest).map(([, t]) => (t.match(/^import [^\n]*/gm) || []).join("\n")).join("\n")), "the outside's own modules never import the things' chunk (the page fetches it only when one is placed)");
  {
    const mod = readFileSync(join(ROOT, "src/assets/js/quarters/iso/outside.js"), "utf8"), page = readFileSync(join(ROOT, "src/assets/js/pages/quarters-page.js"), "utf8");
    const steps = (t, re) => ((t.match(re) || [])[1] || "").replace(/\s/g, "");
    chk(steps(mod, /NEW_STEPS = \[([^\]]*)\]/) === "1,2,3,4,5" && steps(page, /OUTSIDE_NEW = \{[^}]*field: \[([^\]]*)\]/) === "1,2,3,4,5" && steps(page, /OUTSIDE_NEW = \{[^}]*tree: \[([^\]]*)\]/) === "1,2,3,4,5" && steps(page, /OUTSIDE_NEW = \{[^}]*boat: \[([^\]]*)\]/) === "1,2,3,4,5" && steps(page, /OUTSIDE_NEW = \{[^}]*mountain: \[([^\]]*)\]/) === "1,2,3,4,5" && steps(page, /OUTSIDE_NEW = \{[^}]*desert: \[([^\]]*)\]/) === "1,2,3,4,5", "the steps with the new outside are 1 to 5 for Field, the Treehouse village, the Houseboat, the Mountain cabin and the Desert outpost, in the module and in the page that asks for it");
    const imports = [...Object.values(oAll)].join("\n").match(/(?:from|import\()\s*"[^"]+"/g) || [];
    chk(!imports.some((m) => /figures|inside\.js|paint-hq|house\.js|\.mjs"/.test(m)), "Field's outside imports neither the figures, the inside house nor any .mjs file");
  }
  chk(pz.total <= ISO_PETS_MAX, `the pets' chunk is ${(pz.total / 1024).toFixed(1)} KB gzipped, at most ${ISO_PETS_MAX / 1024} KB`, pz.per.map(([n, b]) => `${n} ${b}`).join(", "));
}
{
  /* The site serves lib/og/ at /assets/js/og/ (eleventy.config.js), so the copy's import of it
     has no file in src; a resolver turns that path into lib/og/ for this check only. */
  const { register } = await import("node:module");
  register("data:text/javascript," + encodeURIComponent(`
    export async function resolve(spec, ctx, next) {
      const r = await next(spec, ctx).catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND" || !ctx.parentURL) throw e; return null; });
      if (r) return r;
      const u = new URL(spec, ctx.parentURL);
      if (!u.pathname.includes("/src/assets/js/og/")) return next(spec, ctx);
      return next(new URL("file://" + u.pathname.replace("/src/assets/js/og/", "/lib/og/")).href, ctx);
    }`));
  const ISO = join(ROOT, "src/assets/js/quarters/iso/art");
  const IR = await import(join(ISO, "room.js")).catch((e) => ({ err: e }));
  const IK = await import(join(ISO, "kit.js")).catch((e) => ({ err: e }));
  chk(!IR.err && !IK.err && Array.isArray(IR.STEPS) && IR.STEPS.length === 5, "the site copy of the inside's room and kit load in node, with five steps", IR.err || IK.err);
  if (!IR.err && !IK.err) {
    for (const st of IR.STEPS) {
      const bad = [];
      for (let view = 0; view < 4; view++) {
        try {
          const r = IK.render(IR.buildRoom(st.id, { view }), { view, S: 32 });
          if (typeof r.svg !== "string" || !/^<svg[\s\S]*<\/svg>\s*$/.test(r.svg) || r.svg.length < 500) bad.push(`view ${view}: not a drawing`);
        } catch (e) { bad.push(`view ${view}: ${e.message}`); }
      }
      chk(!bad.length, `step ${st.id} draws in all four views from the site copy`, bad.join("; "));
    }
  }
}

/* The house for a person (WQ10 phase 3): scripts/check-quarters-house.mjs prints its own heading, A3. */
{
  const { checkHouse } = await import("./check-quarters-house.mjs");
  await checkHouse(chk, { registered: true });
}


/* The grid of the house and the page (WQ10, plans/wq10-phase45.md), in node. */
{
  console.log("\n## A4. The grid of the house, in node");
  const H = await import(join(ROOT, "src/assets/js/quarters/iso/house.js"));
  const G = await import(join(ROOT, "src/assets/js/quarters/iso/grid.js"));
  const nameOfPlace = Object.fromEntries(Q.PLACES.map((pl) => [pl.id, pl.name]));
  const labelOf = (h) => `${nameOfPlace[h.place]}: nothing yet`;
  const lead = "Your quarters, the test.";
  const missing = [], strays = [], badMark = [];
  for (const step of [1, 2, 3, 4, 5]) for (const view of [0, 1, 2, 3]) {
    const house = H.buildHouse({ step, view, places: {}, state: {} });
    const text = G.describeHouse(house, { lead, labelOf });
    if (!text.startsWith(lead)) strays.push(`${step}/${view}: the lead is not first`);
    for (const h of house.hits) if (!text.toLowerCase().includes(`${nameOfPlace[h.place].toLowerCase()}, nothing yet`)) missing.push(`${step}/${view}: ${h.place}`);
    for (const r of house.rooms) if (house.hits.some((h) => h.room === r.id) && !text.includes(`${r.name}: `)) missing.push(`${step}/${view}: room ${r.id}`);
    const mark = G.gridMarkup(house, { labelOf, opensOf: () => "quarters-sheet", name: "test", mode: "light" });
    const paths = [...mark.matchAll(/<path class="hgrid__hit"([^>]*)\/>/g)].map((m) => m[1]);
    const attr = (a, k) => (a.match(new RegExp(`${k}="([^"]*)"`)) || [])[1];
    const stops = paths.filter((a) => attr(a, "tabindex") === "0").length, others = paths.filter((a) => attr(a, "tabindex") === "-1").length;
    if (stops !== 1 || others !== house.hits.length - 1 || paths.length !== house.hits.length) badMark.push(`${step}/${view}: ${stops} stop, ${others} others, ${paths.length} of ${house.hits.length}`);
    if (JSON.stringify(paths.map((a) => attr(a, "data-place"))) !== JSON.stringify(house.hits.map((h) => h.place))) badMark.push(`${step}/${view}: the order`);
    if (paths.some((a, i) => attr(a, "aria-label") !== labelOf(house.hits[i]))) badMark.push(`${step}/${view}: a label differs from its spot's`);
    if (!/role="group" aria-label="Inside the test" aria-describedby="quarters-describe" data-quarters-grid data-calm-grid/.test(mark) || !/class="hs t-day m-light hgrid quarters-house__svg"/.test(mark)) badMark.push(`${step}/${view}: the group`);
    if (!/<g class="hgrid__art" aria-hidden="true">/.test(mark)) badMark.push(`${step}/${view}: the drawing is not hidden`);
  }
  chk(!missing.length && !strays.length, "describeHouse names every open place and every room that has one, at every step and view, today's sentence first", [...missing, ...strays].slice(0, 4).join("; "));
  chk(!badMark.length, "gridMarkup has one Tab stop and N-1 others, in the order of the hits, each labelled as its spot is, in a named group with a description, the drawing hidden", badMark.slice(0, 4).join("; "));
  const lamp = H.buildHouse({ step: 3, view: 0, time: "night", places: {}, state: { lamp: 1 } }), noLamp = H.buildHouse({ step: 3, view: 0, time: "night", places: {}, state: {} }), dayLamp = H.buildHouse({ step: 3, view: 0, time: "day", places: {}, state: { lamp: 1 } });
  chk(G.describeHouse(lamp, { labelOf }).endsWith("The desk lamp is lit.") && !/lamp is lit/.test(G.describeHouse(noLamp, { labelOf })) && !/lamp is lit/.test(G.describeHouse(dayLamp, { labelOf })), "the description adds the lamp only at night, with the lamp on");
  const tent = H.buildHouse({ step: 1, view: 0, places: {}, state: {} }), hut = H.buildHouse({ step: 5, view: 0, places: {}, state: {} });
  chk(tent.hits.length === 5 && !tent.hits.some((h) => ["shelf", "wall", "window", "art", "keyboard", "wallpaper"].includes(h.place)) && hut.hits.length === 12, "the grid follows the house: five places at the Tent, twelve at Field headquarters", `${tent.hits.length}, ${hut.hits.length}`);
  /* Each hit measures at least MIN_PX on the screen at the unit given (no hull may be smaller than the least). */
  const small = G.gridMarkup(tent, { frame: tent.viewBox, unit: 0.5 });
  chk(G.MIN_PX >= 24 && /d="M[^"]*"/.test(small), "a place is never under 24 by 24 px (WCAG 2.5.8): a clear rectangle joins any hull smaller", G.MIN_PX);
  /* The page reaches iso/ only through import(). */
  const reach = (file) => {
    const src = readFileSync(join(ROOT, file), "utf8");
    const all = [...src.matchAll(/["'`][^"'`\n]*\/iso\/[^"'`\n]*["'`]/g)].map((m) => ({ at: m.index, text: m[0] }));
    const bad = all.filter((m) => !/import\(\s*$/.test(src.slice(Math.max(0, m.at - 16), m.at)) || /^\s*(import|export)[^(]*from/.test(src.slice(Math.max(0, src.lastIndexOf("\n", m.at)), m.at)));
    return { n: all.length, bad: bad.map((m) => m.text) };
  };
  const pageR = reach("src/assets/js/pages/quarters-page.js"), roomR = reach("src/assets/js/quarters/public-room.js");
  /* the inside is the room (plans/world.md, phase 2): the page reaches it, world/room-page.js, only through import() as well */
  const pageSrc = readFileSync(join(ROOT, "src/assets/js/pages/quarters-page.js"), "utf8");
  chk(!pageR.bad.length && !/^\s*import[^\n]*\/(iso|world)\//m.test(pageSrc) && /import\(\s*["'`]\.\.\/world\/room-page\.js/.test(pageSrc), "quarters-page.js reaches iso/ and the room (world/) only through import(): the default page fetches none of it", pageR.bad.join(", "));
  chk(roomR.n === 3 && !roomR.bad.length, "public-room.js reaches iso/ (the house, its keyboards and its pets) only through import(), and u-boot.js only through public-room.js", roomR.bad.join(", "));
  chk(!/\/iso\//.test(readFileSync(join(ROOT, "src/assets/js/pages/u-boot.js"), "utf8")), "u-boot.js names no file under iso/");
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. The rules");
const NOW = new Date(2026, 10, 23, 15);
const day = (n) => { const d = new Date(2026, 10, 23 - n, 10); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function practice(days = 21) {
  const p = { id: "p1", preferences: {}, daily: {}, sessions: [], achievements: [], lifetime: { sessions: 0 } };
  for (let n = days; n >= 0; n--) {
    p.daily[day(n)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
    for (let k = 0; k < 6; k++) p.sessions.unshift({ id: `s${n}_${k}`, at: new Date(2026, 10, 23 - n, 10, k).toISOString(), mode: "time", wpm: 60 + k, acc: 97, chars: 300 });
  }
  p.lifetime.sessions = p.sessions.length;
  return p;
}
const fresh = { id: "p0", preferences: {}, daily: {}, sessions: [] };
chk(Q.stepOf(fresh) === 0 && Q.nextOf(fresh, 10000) === null, "no step before the first run");
const P = practice();
chk(Q.stepOf(P) === 1, "the Tent from the first run (decision 2)");
chk(Q.STEPS.map((s) => s.coins).join() === "0,250,1000,3000,8000" && Q.STEPS.map((s) => s.trophies).join() === "1,3,4,6,8" && Q.STEPS.map((s) => s.books).join() === "3,8,14,22,30", "the steps' coins, trophies and books are the board's (decisions 2 and 4)");
const bal = D.ledgerOf(P, NOW).balance;
chk(bal >= 250, `three weeks of missions earn enough for the Hut (${bal})`);
chk(Q.build(P, bal, NOW).reason === "needs", "the Hut needs Ten days of practice, not coins alone");
const P1 = { ...P, achievements: ["days-10"] };
/* The achievement pays 10 coins itself (release 206), so the balance to
   spend from is P1's. */
const bal1 = D.ledgerOf(P1, NOW).balance;
chk(bal1 === bal + 10, "Ten days of practice, an achievement, adds its 10 coins", `${bal} ${bal1}`);
const b1 = Q.build(P1, bal1, NOW);
chk(b1.ok && Q.stepOf(b1.profile) === 2 && D.ledgerOf(b1.profile, NOW).balance === bal1 - 250, "Build the Hut: 250 coins spent once, step 2");
chk(Q.build(b1.profile, D.ledgerOf(b1.profile, NOW).balance, NOW).reason === "needs", "the Bungalow waits for its practice");
chk(Q.build({ ...P, achievements: ["days-10"] }, 100, NOW).reason === "short", "too few coins: nothing is built");
const t = Q.THINGS.find((x) => x.grade === "rare");
const r1 = Q.buyThing(b1.profile, t.id, D.ledgerOf(b1.profile, NOW).balance, NOW);
const r2 = Q.buyThing(r1.profile, t.id, D.ledgerOf(r1.profile, NOW).balance, NOW);
chk(r1.ok && r2.ok && r2.reason === "owned" && D.ledgerOf(r2.profile, NOW).balance === bal1 - 250 - 150, "a Rare thing costs 150, and asking twice buys once");
const tamper = { ...r2.profile, depot: { ...r2.profile.depot, bought: { ...r2.profile.depot.bought, [`q:${t.id}`]: { at: "x", price: 1 } } } };
chk(D.ledgerOf(tamper, NOW).balance === bal1 - 400, "the price is always the table's, never the profile's");
chk(D.ownedIds(r2.profile).every((id) => !id.startsWith("q:")) && !D.ownedIds(r2.profile).length, "quarters things are not gear: the Cache and the Trading Post never see them");
const placed = { ...r2.profile, preferences: { quarters: Q.setPlace(r2.profile, t.place, t.id) } };
chk(Q.placesOf(placed)[t.place] === t.id, "a thing you own stands in its place");
const other = Q.THINGS.find((x) => x.place !== t.place);
chk(Q.setPlace(placed, t.place, other.id) === null && Q.setPlace(placed, other.place, other.id) === null, "a thing stands only in its own place, and only once owned");
chk(!Q.placesOf({ ...placed, preferences: { quarters: { places: { [other.place]: other.id } } } })[other.place], "a place naming a thing not owned shows nothing");
const A = r2.profile.depot, Bdev = { bought: { "q:step-2": { at: "2026-11-20T00:00:00.000Z", price: 250 }, "q:floor-rug-red": { at: "2026-11-21T00:00:00.000Z", price: 50 } } };
const m = mergeDepot(A, Bdev);
chk(m.bought[`q:${t.id}`] && m.bought["q:floor-rug-red"] && m.bought["q:step-2"].at === "2026-11-20T00:00:00.000Z", "sync keeps every purchase from either device, the earlier kept");
chk(Q.typedOn(P, day(0)) && !Q.typedOn(P, "2026-01-01"), "the lamp knows a day you typed");
/* Q2: kinds and styles (decisions 49 to 58). */
chk(Q.KINDS.length === 13 && Q.KINDS.filter((k) => k.grade === "rare").map((k) => k.id).sort().join() === "boat,desert,mountain,tree" && Q.KINDS.filter((k) => k.grade === "unique").length === 6
  && Q.KINDS.filter((k) => k.grade === "revolutionary").map((k) => `${k.id}:${k.earn}`).sort().join() === "airship:wpm-100,sub:streak-365" && Q.KINDS.every((k) => k.steps.length === 5), "thirteen kinds, five steps each, at the grades of decision 53, the Airship and the Submarine earned");
chk(Q.STYLES.length === 12 && Q.STYLES.every((s) => s.step >= 1 && s.step <= 5) && Q.STYLES.find((s) => s.id === "style-lighthouse-hq").earn === "days-250", "twelve styles of the field quarters' steps (decision 57)");
const K0 = { ...b1.profile, preferences: { quarters: { kind: "tree" } } };
chk(Q.kindOf(K0).id === "field" && Q.kindOf({ ...K0, achievements: ["wpm-100"], preferences: { quarters: { kind: "airship" } } }).id === "airship", "a kind not had shows the field quarters; an earned one is yours");
const balK = D.ledgerOf(b1.profile, NOW).balance;
const kb1 = Q.buyLook(b1.profile, "kind-tree", balK, NOW), kb2 = Q.buyLook(kb1.profile, "kind-tree", balK - 150, NOW);
chk(kb1.ok && kb2.reason === "owned" && D.ledgerOf(kb2.profile, NOW).balance === balK - 150 && Q.buyLook(b1.profile, "kind-airship", 9999, NOW).reason === "not-sold", "a Rare kind costs 150 once; a Revolutionary one is never sold");
const lived = { ...kb2.profile, preferences: { quarters: Q.setKind(kb2.profile, "tree") } };
chk(Q.kindOf(lived).id === "tree" && Q.stepOf(lived) === Q.stepOf(kb2.profile), "changing kind keeps every step (decision 50)");
const sb = Q.buyLook(kb2.profile, "style-treehut", 999, NOW);
const styled = { ...sb.profile, preferences: { quarters: Q.setStyle(sb.profile, 2, "style-treehut") } };
chk(sb.ok && Q.styleOf(styled, 2).id === "style-treehut" && Q.setStyle(sb.profile, 3, "style-treehut") === null && Q.styleOf({ ...styled, preferences: { quarters: { ...styled.preferences.quarters, kind: "tree" } } }, 2) === null, "a style is for its own step of the field quarters only");
chk(Q.OUTSIDE.map((p) => p.id).join() === "door,roof,yard,flag" && !Q.THINGS.some((t) => t.place === "flag") && Q.THINGS.some((t) => t.place === "door") && Q.THINGS.some((t) => t.id === "roof-gorilla" && t.place === "roof" && t.grade === "unique"), "Door, Roof and Yard are sold, the gorilla vane among them now that the master mark is in the site (release 194); the Country flag sells nothing (release 240)");
const kitSite = readFileSync(join(ROOT, "src/assets/js/quarters/art/kit.js"), "utf8");
chk(/markSvg as SITE_MARK/.test(kitSite) && !/phase0\/mark/.test(kitSite), "the site's vane cuts the site's own mark (lib/og/picture.js markSvg), not the art's file");
const qp2 = (await import("../src/assets/js/engine/trading-post.js")).importPlan({ bought: { "q:kind-tree": {}, "q:style-treehut": {} } });
chk(qp2.spent === 150 + 50, "the Trading Post's import counts a kind and a style as spent too");
const qpage = readFileSync(join(ROOT, "src/assets/js/pages/quarters-page.js"), "utf8");
const dpage = readFileSync(join(ROOT, "src/assets/js/panels/depot-stock.js"), "utf8");
const dq = readFileSync(join(ROOT, "src/assets/js/panels/depot-quarters.js"), "utf8");
chk(/keptPurse\(\)/.test(qpage) && /buyQuartersHere\(`\$\{PREFIX\}step-/.test(qpage) && /buyQuartersHere\(PREFIX \+ e\.key\)/.test(dpage) && !/wait for a later release/.test(qpage + dpage),
  "while the Trading Post keeps an account's coins, a step, a kind, a style and a thing are bought through the account service (Q2b)");
/* The Depot sells everything for quarters beside the gear (the owner,
   November 29, 2026); Your quarters builds a step and buys nothing else,
   and the price is only ever the tables'. */
chk(!/buyQuartersLook|buyQuartersThing|data-buy-look/.test(qpage) && /buyQuartersLook/.test(dpage) && /buyQuartersThing/.test(dpage) && /priceOfKey\(PREFIX \+ e\.key\)/.test(dq) && !/PRICES\[/.test(dq + qpage),
  "things, kinds and styles are bought in the Depot alone, at the tables' price; Your quarters builds the steps");
const kb = { ...r2.profile, preferences: { quarters: { places: { keyboard: "kb-test" } } } };
chk(!Q.placesOf(kb, []).keyboard && Q.placesOf(kb, ["kb-test"]).keyboard === "kb-test" && Q.setPlace(kb, "keyboard", "kb-other", ["kb-test"]) === null, "the Keyboard place holds only a keyboard owned in the Depot (the owner, November 28, 2026)");
/* The desk draws the active build (release K7): the parts it wears over the keyboard's own, and a board of the site's own where none is chosen. */
{
  const PT = await import("../src/assets/js/keyboards/parts.js");
  const PB = await import("../src/assets/js/keyboards/public-build.js");
  const base = { id: "kb-x", form: "60", keycaps: { colorway: "retro" }, case: { material: "graphite" }, cable: "red" };
  const dressed = PT.wearDef(base, { keycaps: "olive", case: "walnut", profile: "round", artisan: "gorilla", rest: "leather", mat: "navy" });
  chk(dressed.keycaps.colorway === "olive" && dressed.case.material === "walnut" && dressed.profile === "round" && dressed.artisan.shape === "gorilla" && dressed.rest === "leather" && dressed.mat === "navy" && dressed.cable === "red" && dressed.id === "kb-x", "the desk keyboard wears the build's parts over its own, and keeps what the build does not wear");
  chk(JSON.stringify(PT.wearDef(base, {})) === JSON.stringify(base) && base.keycaps.colorway === "retro", "a build that wears nothing leaves the keyboard as it was, and the definition is not changed");
  const pub = PB.cleanPublicBuild({ name: "Everyday", settings: {}, parts: ["keyboard-caps-olive"] }, PT.partOf);
  chk(PT.wornOf(PB.buildOfPublic(pub), new Set(pub.parts)).values.keycaps === "olive", "a build on a public page wears the parts its summary names");
  const mine = QP0.withQuarters({ show: { keyboard: true, quarters: false } }, { preferences: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Sprint", parts: [], settings: { feel: "linear" } }] } } });
  chk(mine.build && mine.build.name === "Sprint", "the summary carries the active build while Show my keyboard is on");
  chk(QP0.withQuarters({ show: { keyboard: false } }, { preferences: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Sprint", parts: [], settings: {} }] } } }).build === undefined && QP0.withQuarters({ show: { keyboard: true } }, { preferences: {} }).build === undefined, "and not while it is off, nor for a person who made no build");
}

/* The Country flag place (release 240): the flag worn, free and up from
   the first wear; Nothing keeps it down through other choices; the
   public part carries it, and the account service accepts it. */
{
  const worn = { ...r2.profile, preferences: { outfit: ["flag-cc-fr"] }, depot: { ...r2.profile.depot, bought: { ...r2.profile.depot.bought, "flag-cc-fr": { at: "2026-11-20T00:00:00.000Z", price: 50 } } } };
  const cc = D.countryWorn(worn);
  const off = { ...worn, preferences: { ...worn.preferences, quarters: Q.setPlace(worn, "flag", null, [], cc) } };
  const off2 = { ...off, preferences: { ...off.preferences, quarters: Q.setPlace(off, t.place, t.id, [], cc) } };
  chk(cc === "fr" && Q.placesOf(worn, [], cc).flag === "flag-cc-fr" && !Q.placesOf(worn, [], "").flag && !Q.placesOf(off, [], cc).flag && !Q.placesOf(off2, [], cc).flag && Q.placesOf(off2, [], cc)[t.place] === t.id
    && Q.setPlace(worn, "flag", "flag-cc-de", [], cc) === null && Q.placesOf({ ...off, preferences: { ...off.preferences, quarters: Q.setPlace(off, "flag", "flag-cc-fr", [], cc) } }, [], cc).flag === "flag-cc-fr",
  "the Country flag flies the flag worn, free and up from the first wear; Nothing keeps it down until it is put up again");
  const QPf = await import("../src/assets/js/engine/quarters-public.js");
  chk((QPf.quartersPart({ ...worn, lifetime: { sessions: 1 } }) || { places: {} }).places.flag === "flag-cc-fr" && /FLAG_PLACE \? \/\^flag-cc-\[a-z\]\{2\}\$\/\.test\(id\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")),
    "the public part carries the country flag, and the account service accepts a Depot country flag there");
}

/* The Art place (release 253; the owner, November 30, 2026): the site's
   pictures in a frame, changing on their own. Six frames, the plain wood
   one free and everyone's, the rest at the quarters' grades; the place is
   one object; the piece up comes from the time and the list alone. */
{
  const QA = await import("../src/assets/js/engine/quarters-art.js");
  const F = Q.FRAMES;
  chk(F.length === 6 && F.filter((f) => f.grade === "free").map((f) => f.id).join() === Q.FREE_FRAME && ["standard", "rare", "unique"].every((g) => F.some((f) => f.grade === g))
    && F.every((f) => f.grade === "free" ? Q.priceOfKey(`q:${f.id}`) === null : Q.priceOfKey(`q:${f.id}`) === Q.PRICES[f.grade]), "six frames: the plain wood frame free, the rest Standard, Rare and Unique at the tables' prices", F.map((f) => `${f.id}:${Q.priceOfKey(`q:${f.id}`)}`).join());
  const base = { ...r2.profile };
  const fb1 = Q.buyFrame(base, "frame-gilt", 1000, NOW), fb2 = Q.buyFrame(fb1.profile, "frame-gilt", 600, NOW);
  chk(Q.ownsFrame(base, Q.FREE_FRAME) && !Q.ownsFrame(base, "frame-gilt") && fb1.ok && fb2.reason === "owned" && Q.buyFrame(base, Q.FREE_FRAME, 1000, NOW).reason === "owned" && Q.buyFrame(base, "frame-oak", 10, NOW).reason === "short"
    && Q.spentOf(fb2.profile) === Q.spentOf(base) + 400, "a frame is bought once, at its price, and the free one is everyone's already");
  const qp3 = (await import("../src/assets/js/engine/trading-post.js")).importPlan({ bought: { "q:frame-oak": {}, "q:frame-wood": {} } });
  chk(qp3.spent === 50, "the Trading Post's import counts a frame bought, never the free one", qp3.spent);
  chk(Q.PLACES.some((pl) => pl.id === "art" && pl.name === "Art") && R_PLACE_FROM.art === 2, "the Art place is a place of the room, shown from the Hut");
  const ids = QA.ART_PIECES.map((b) => b.id);
  const set = Q.setArt(fb2.profile, { pieces: [ids[0], "nope", ids[1], ids[0]], frame: "frame-gilt", every: "hour" }, QA.isPiece);
  const withArt = { ...fb2.profile, preferences: { quarters: set } };
  chk(JSON.stringify(QA.myArt(withArt)) === JSON.stringify({ pieces: [ids[0], ids[1]], frame: "frame-gilt", every: "hour" }) && Q.setArt(base, { frame: "frame-gilt" }) === null, "the place keeps the site's pictures, each once, and a frame owned", JSON.stringify(set));
  chk(JSON.stringify(Q.artOf({ preferences: { quarters: { places: { art: { pieces: ids.slice(0, 70) } } } } }).pieces) === JSON.stringify(ids.slice(0, Q.ART_MAX)) && Q.ART_MAX === 50 && Q.artOf({}).every === "day" && Q.artOf({}).frame === Q.FREE_FRAME, "at most 50 pictures; every feature starts on: the art changes each day, in the free frame, until changed");
  const moved = { ...withArt, preferences: { quarters: Q.setPlace(withArt, t.place, t.id) } };
  chk(JSON.stringify(moved.preferences.quarters.places.art) === JSON.stringify(set.places.art) && !("art" in Q.placesOf(withArt)) && Q.setPlace(withArt, "art", ids[0]) === null, "placing a thing elsewhere leaves the art as it was; the Art place is changed only as a whole");
  const art3 = { pieces: ["a", "b", "c"], every: "hour" };
  const h0 = new Date(2026, 10, 30, 9, 5), h1 = new Date(2026, 10, 30, 9, 55), h2 = new Date(2026, 10, 30, 10, 1);
  chk(Q.artIndex(art3, h0) === Q.artIndex(art3, h1) && Q.artIndex(art3, h2) === (Q.artIndex(art3, h1) + 1) % 3 && Q.artIndex({ ...art3, every: "never" }, h2) === 0 && Q.artIndex({ pieces: [] }, h2) === -1
    && Q.artIndex({ ...art3, every: "day" }, h0) === Q.artIndex({ ...art3, every: "day" }, new Date(2026, 10, 30, 23, 59)) && Q.artIndex({ ...art3, every: "day" }, new Date(2026, 11, 1, 0, 1)) === (Q.artIndex({ ...art3, every: "day" }, h0) + 1) % 3
    && Q.artIndex({ ...art3, every: "visit" }, h2, h0) === Q.artIndex({ ...art3, every: "visit" }, h1, h0) && Q.artChangesIn(art3, h1) === 5 * 60000 && Q.artChangesIn({ ...art3, every: "visit" }, h1) === null,
  "the piece up comes from the time and the list alone, so two tabs agree: by the hour, the day, the visit, and Never the first");
  const pub = QP0.quartersPart({ ...withArt, lifetime: { sessions: 3 } });
  chk(pub && JSON.stringify(pub.places.art) === JSON.stringify(set.places.art) && !("art" in (QP0.quartersPart({ ...base, lifetime: { sessions: 3 } }) || { places: {} }).places), "the public part carries the Art place whole, and nothing when no picture is chosen", JSON.stringify(pub && pub.places));
  chk(/if \(pl\.id === ART_PLACE\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")) && /cleanArt\(id\)/.test(readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8")), "the account service keeps only the site's pictures and frames in the Art place (its tests: workers/api/test/profile.test.ts)");
  chk(/buyQuartersFrame/.test(dpage) && !/buyQuartersFrame/.test(qpage), "frames are bought in the Depot alone, beside the things");
}

/* Q2b: your quarters on your public page (decisions 10, 11, 19, 26). */
const QP = await import("../src/assets/js/engine/quarters-public.js");
const PS = await import("../src/assets/js/engine/public-summary.js");
const pubP = { ...styled, lifetime: { sessions: 4, lastDay: "2026-11-28" }, preferences: { ...styled.preferences, quarters: { ...styled.preferences.quarters, places: { shelf: "shelf-brass", floor: "nope" } } } };
const part = QP.quartersPart(pubP);
chk(part && part.step === Q.stepOf(pubP) && part.kind === "field" && part.style === "style-treehut" && part.day === "2026-11-28" && Object.values(part.places).every((id) => typeof id === "string" && Q.thingById(id)), "the public part is the step, the kind, the style, what stands in each place and the days, as ids", JSON.stringify(part));
chk(QP.quartersPart({ preferences: {} }) === null && PS.SHOW_PARTS.includes("quarters") && PS.showOf({}).quarters === true, "no part before the tent; Show my quarters is a part, on from the start");
const sumOn = QP.withQuarters(PS.buildSummary(pubP), pubP), sumOff = QP.withQuarters(PS.buildSummary({ ...pubP, preferences: { ...pubP.preferences, publicShow: { quarters: false } } }), pubP);
chk(sumOn.quarters && !("quarters" in sumOff) && !("quarters" in PS.buildSummary(pubP)), "sent only while Show my quarters is on, and added by sync/publish.js, not by the summary every page loads");
chk(/withQuarters\(buildSummary\(p, now\), p\)/.test(readFileSync(join(ROOT, "src/assets/js/sync/publish.js"), "utf8")) && !/quarters/.test(readFileSync(join(ROOT, "src/assets/js/engine/public-summary.js"), "utf8").split("\n").filter((l) => /^import/.test(l)).join()), "the publisher adds the part; public-summary.js imports nothing of the quarters");
const youPageSrc = readFileSync(join(ROOT, "src/you-page.njk"), "utf8"), privacySrc = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
chk(/Show my quarters<\/span><span class="switch"><input type="checkbox" data-pub-part="quarters">/.test(youPageSrc) && /Show my quarters, on Your public page, turns the room off/.test(privacySrc), "Your public page has the switch, and the privacy page says how to turn it off");
const routesTs = readFileSync(join(ROOT, "workers/api/src/profile/routes.ts"), "utf8"), tpTs = readFileSync(join(ROOT, "workers/api/src/social/trading-post.ts"), "utf8");
const mig74 = existsSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql")) ? readFileSync(join(ROOT, "workers/api/migrations/0074_trade_quarters.sql"), "utf8") : "";
chk(/"quarters", "keyboard"(, "[a-z]+")*\] as const/.test(routesTs) && /cleanQuarters/.test(routesTs) && /CREATE TABLE IF NOT EXISTS trade_quarters/.test(mig74) && !/DROP|ALTER/i.test(mig74.replace(/--.*$/gm, "")) && /export async function buyQuarters/.test(tpTs), "the account service checks the part, and learns quarters purchases in migration 0074 (additive)");

/* ---------------------------------------------------------------- C */
const built = existsSync(join(SITE, "you/quarters/index.html"));
let API = null;
if (existsSync(join(SITE, "index.html"))) {
  console.log("\n## C. The build");
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const mm = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  API = mm ? (mm[1] ?? mm[2] ?? mm[3]).replace(/\/$/, "") : null;
  chk(built, "Your quarters is built, at /you/quarters/");
  const unq = (s) => s.replace(/="([^"\s>]*)"/g, "=$1");
  const you = unq(readFileSync(join(SITE, "menu/you/index.html"), "utf8"));
  chk(/aria-labelledby=section-group-gear>[\s\S]*?href=\/town\/depot\/[\s\S]*?href=\/town\/cache\/[\s\S]*?href=\/you\/quarters\/[\s\S]*?Your quarters/.test(you), "You's Gear group lists Your quarters after the Supply Depot and Your cache");
  if (built) {
    const page = readFileSync(join(SITE, "you/quarters/index.html"), "utf8");
    chk(API ? /reach your other devices with your profile/.test(page) && !/stay in this browser/.test(page) : /stay in this browser/.test(page) && !/Signed in/.test(page), "the help's line about other devices only with accounts");
    if (API && existsSync(join(SITE, "u/index.html"))) {
      const u = readFileSync(join(SITE, "u/index.html"), "utf8");
      chk(/data-u-part="?quarters/.test(u) && /id="?u-quarters-art/.test(u) && /Trophy shelf/.test(u) && /Library shelf/.test(u) && existsSync(join(SITE, "assets/js/quarters/public-room.js")), "with accounts, a public page has the room, the trophy shelf and the library shelf, drawn by quarters/public-room.js");
    }
    chk(/quarters-page\.js/.test(page) && existsSync(join(SITE, "assets/js/quarters/art/room.js")) && existsSync(join(SITE, "assets/js/og/outfit.js")), "the page's script and the drawing code are served");
  }
}

/* ---------------------------------------------------------------- L */
console.log("\n## L. What the room shows of your practice (release 299), in node");
const RS = await import("../src/assets/js/engine/quarters-state.js");
{
  const at = new Date(2026, 11, 15, 14);        // December 15, 2026, a Tuesday
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const mk = (daily, extra = {}) => ({ id: "rs", preferences: {}, daily, sessions: [], achievements: [], lifetime: { sessions: 0 }, ...extra });
  const none = RS.roomState(mk({}), at);
  chk(none.daysThisMonth.length === 0 && none.practicedToday === false && none.month.length === 31 && none.month.first === 1 && none.month.month === 11, "no runs: no days marked, not practiced today, December 2026 has 31 days and begins on a Tuesday (1, Monday 0)", JSON.stringify(none.month));
  const three = RS.roomState(mk({ [iso(2026, 12, 3)]: { sessions: 2 }, [iso(2026, 12, 9)]: { games: 1 }, [iso(2026, 12, 12)]: { sessions: 1 }, [iso(2026, 11, 30)]: { sessions: 4 } }), at);
  chk(JSON.stringify(three.daysThisMonth) === "[3,9,12]" && three.practicedToday === false, "runs on three days this month and one last month: those three days, in order, and last month's day is not counted", JSON.stringify(three.daysThisMonth));
  const today = RS.roomState(mk({ [iso(2026, 12, 15)]: { sessions: 1 }, [iso(2026, 12, 2)]: { sessions: 0, games: 0 }, [iso(2026, 12, 20)]: { sessions: 3 } }), at);
  chk(JSON.stringify(today.daysThisMonth) === "[15]" && today.practicedToday === true, "practiced today: today is marked and practicedToday is true; a day with no runs and a day after today are not marked", JSON.stringify(today.daysThisMonth));
  /* The same reading as the desk lamp's (engine/quarters.js typedOn), day by day. */
  const mixed = mk({ [iso(2026, 12, 1)]: { sessions: 1 }, [iso(2026, 12, 4)]: { games: 2 }, [iso(2026, 12, 5)]: { timeMs: 60000 } });
  chk(RS.roomState(mixed, at).daysThisMonth.every((d) => Q.typedOn(mixed, iso(2026, 12, d))) && JSON.stringify(RS.roomState(mixed, at).daysThisMonth) === "[1,4]", "a day counts as the desk lamp counts it: a test or a game, not time alone");
  /* February in a leap year and a Sunday start, for the grid. */
  const feb = RS.roomState(mk({}), new Date(2028, 1, 10));
  chk(feb.month.length === 29 && feb.month.first === 1, "February 2028 has 29 days and begins on a Tuesday", JSON.stringify(feb.month));
  const sun = RS.roomState(mk({}), new Date(2026, 10, 10));
  chk(sun.month.length === 30 && sun.month.first === 6, "November 2026 has 30 days and begins on a Sunday (6)", JSON.stringify(sun.month));
  /* A mission partly done: today's daily mission, with each task's state. */
  const M = await import("../src/assets/js/engine/missions.js");
  const base = mk({});
  const m0 = RS.roomState(base, at).mission;
  chk(m0 && m0.tasksTotal >= 1 && m0.tasksDone === 0 && m0.complete === false && m0.tasks.length === m0.tasksTotal && m0.line === `Today's mission: 0 of ${m0.tasksTotal} done.` && m0.id === M.periodsOf(at).daily.id, "today's mission with nothing done: 0 tasks done, its id is today's daily, and the line says so", JSON.stringify(m0));
  /* Today's daily (December 15, 2026) is two dictionary runs and ten minutes. Ten minutes typed meets the second task only. */
  const day15 = iso(2026, 12, 15);
  const part = mk({ [day15]: { timeMs: 10 * 60000 } });
  const m1 = RS.roomState(part, at).mission;
  chk(m1 && m1.tasksTotal === 2 && m1.tasksDone === 1 && m1.tasks[0].met === false && m1.tasks[1].met === true && m1.complete === false && m1.line === "Today's mission: 1 of 2 done.", "a mission partly done: ten minutes meets one of its two tasks, the line says \"1 of 2 done\", and it is not complete", JSON.stringify(m1));
  const dict = [0, 1].map((k) => ({ id: `d${k}`, at: new Date(2026, 11, 15, 9, k * 6).toISOString(), mode: "dictionary", wpm: 60, raw: 62, acc: 97, cons: 80, chars: 900, correctChars: 880, errors: 2, ms: 300000, layout: "qwerty" }));
  const full = mk({ [day15]: { sessions: 2, timeMs: 12 * 60000, chars: 1800 } }, { sessions: dict, lifetime: { sessions: 2 } });
  const m2 = RS.roomState(full, at).mission;
  chk(m2 && m2.complete === true && m2.tasksDone === 2 && m2.line === "Today's mission: done.", "a mission with every task met is complete, and its line says done", JSON.stringify(m2));
  /* Trophies and books: what the step holds, never more than earned. */
  const six = mk({}, { achievements: ["a1", "a2", "a3", "a4", "a5", "a6", 7, null], lifetime: { sessions: 1 } });
  const hut = { ...six, depot: { bought: { "q:step-2": { at: "2026-12-01T00:00:00Z", price: 250 } } } };
  const rsHut = RS.roomState(hut, at);
  chk(RS.roomState(six, at).step === 1 && RS.roomState(six, at).trophies === 1 && RS.roomState(six, at).books === 3 && rsHut.step === 2 && rsHut.trophies === 3 && rsHut.books === 8, "trophies are the achievements earned up to the step's shelf (1 at the Tent, 3 at the Hut), and books are the step's (3, 8)", JSON.stringify([RS.roomState(six, at).trophies, rsHut.trophies, rsHut.books]));
  chk(RS.roomState(null, at).daysThisMonth.length === 0 && RS.roomState(undefined, at).step === 1, "a missing profile is read as an empty one");
  /* The room's names. */
  const ART = await import("../art/quarters/room.mjs");
  await (await import("../art/quarters/kit.mjs")).loadMark();
  chk(ART.calendarName({ days: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }) === "A calendar marks 12 days practiced this month." && ART.calendarName({ days: [4] }) === "A calendar marks 1 day practiced this month." && !/miss|lost|skip/i.test(ART.calendarName({ days: [] })), "the calendar's name is a plain sentence with the count, and never speaks of a miss");
  chk(ART.missionName({ tasks: [true, true, false] }) === "Today's mission: 2 of 3 done." && ART.missionName({ tasks: [false], complete: true }) === "Today's mission: done.", "the card's name counts the tasks done");
  /* The drawings: a calendar marks exactly the practiced days and crosses nothing out; the card ticks the tasks done. */
  const cal = (days) => ART.roomBody({ step: 3, w: 800, calendar: { first: 1, length: 31, days }, mission: { tasks: [true, false, true] } });
  const body = cal([1, 2, 5]), body0 = cal([]);
  const marks = (b) => { const g = (b.match(/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/) || [""])[0]; return ((g.match(/<path d="([^"]*)" fill="var\(--vb-leaf\)"/) || [0, ""])[1].match(/M/g) || []).length; };
  chk(marks(body) === 3 && marks(body0) === 0 && body !== body0, "the calendar marks each practiced day with a leaf-green square (3 days, 3 squares), and an empty month has none", `${marks(body)} ${marks(body0)}`);
  chk(!/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/.test(body) || !/stroke="var\(--vb-red/.test((body.match(/<g data-q-fixed="calendar">[\s\S]*?<\/g><\/g>/) || [""])[0]), "no day is struck through in red");
  const has = (step, shelter) => { const b = ART.roomBody({ step, shelter, w: 800, calendar: { first: 0, length: 30, days: [1] }, mission: { tasks: [false, false] } }); return { cal: /data-q-fixed="calendar"/.test(b), mis: /data-q-fixed="mission"/.test(b) }; };
  const grid = { 1: has(1), 2: has(2), 3: has(3), 4: has(4), 5: has(5), cave: has(1, "cave"), open: has(1, "open"), bell: has(1, "bell") };
  chk([1, 2, 3, 4, 5, "cave", "open", "bell"].every((k) => grid[k].cal) && !grid[1].mis && !grid[2].mis && !grid.open.mis && grid[3].mis && grid[4].mis && grid[5].mis, "the calendar is drawn from the Tent (at every kind's tent, cave, open sides and bell), the mission card from the Bungalow (step 3) and not below", JSON.stringify(grid));
  chk(!ART.roomBody({ step: 5, w: 800 }).includes("data-q-fixed=\"calendar\"") && !ART.roomBody({ step: 5, w: 800 }).includes("data-q-fixed=\"mission\""), "a room drawn with no state shows neither (a page that has not read the profile)");
  chk(ART.FIXED_FROM.calendar === 1 && ART.FIXED_FROM.mission === Q.STEPS.findIndex((x) => x.name === "Bungalow") + 1, "the card comes from the Bungalow, step 3 of engine/quarters.js", JSON.stringify(ART.FIXED_FROM));
}

/* ---------------------------------------------------------------- N */
console.log("\n## N. Your bests and your reading on the shelves (release 300), in node");
{
  const at = new Date(2026, 11, 15, 14);
  const mk = (extra) => ({ id: "rb", preferences: {}, daily: {}, sessions: [], achievements: [], lifetime: { sessions: 0 }, ...extra });
  const tb = {
    "time:60|en-1k|-|standard|qwerty": { wpm: 72.4, acc: 97, at: "2026-12-01T10:00:00Z" },
    "time:60|en-5k|-|standard|qwerty": { wpm: 68, acc: 98, at: "2026-12-02T10:00:00Z" },
    "time:15|en-1k|-|standard|qwerty": { wpm: 80, acc: 95, at: "2026-12-01T10:00:00Z" },
    "words:25|en-1k|-|assisted|qwerty": { wpm: 99, acc: 90, at: "2026-12-01T10:00:00Z" },
    "words:25|en-1k|-|standard|qwerty": { wpm: 55, acc: 96, at: "2026-12-01T10:00:00Z" },
    "words:10|en-1k|-|standard|dvorak": { wpm: 61, acc: 99, at: "2026-12-01T10:00:00Z" },
    "quote:short|-|-|standard|qwerty": { wpm: 90, acc: 99, at: "2026-12-01T10:00:00Z" },
  };
  const none = RS.roomState(mk({}), at);
  chk(Array.isArray(none.bests) && none.bests.length === 0 && none.reading === null, "no test and no book: no bests and no reading");
  const rs = RS.roomState(mk({ testBests: tb }), at);
  chk(JSON.stringify(rs.bests.map((b) => b.key)) === '["time:15","time:60","words:10","words:25"]', "bests are one for each kind of test, the standard lengths first (15 and 60 seconds, then 10 and 25 words); a quote's best is left out", JSON.stringify(rs.bests.map((b) => b.key)));
  chk(rs.bests[1].wpm === 72.4 && rs.bests[3].wpm === 55, "a kind's best is the fastest of its setups (72.4 over 68 at 60 seconds), and an assisted run's 99 is left out of the 25-word test", JSON.stringify(rs.bests.map((b) => b.wpm)));
  chk(rs.bests[1].line === "Your best is 72.4 wpm in the 60-second test." && rs.bests[2].line === "Your best is 61 wpm in the 10-word test." && rs.bests[1].name === "60-second test", "each best has its sentence, in wpm by default", JSON.stringify(rs.bests.map((b) => b.line)));
  chk(/ wps in the 60-second test\.$/.test(RS.roomState(mk({ testBests: tb, preferences: { speedUnit: "wps" } }), at).bests[1].line), "the sentence is in the person's own unit", RS.roomState(mk({ testBests: tb, preferences: { speedUnit: "wps" } }), at).bests[1].line);
  /* the public profile counts the same bests */
  const PS = await import("../src/assets/js/engine/public-summary.js");
  const pub = PS.buildSummary(mk({ testBests: tb }), at).bests;
  chk(JSON.stringify(Object.keys(pub)) === JSON.stringify(rs.bests.map((b) => b.key)) && rs.bests.every((b) => pub[b.key].wpm === b.wpm), "the room's bests are the public profile's: the same kinds, the same order, the same speeds", JSON.stringify(pub));
  chk(RS.roomState(mk({ testBests: { "time:60|-|-|standard|qwerty": { wpm: "x" }, junk: 5, "time:30|-|-|standard|qwerty": null } }), at).bests.length === 0 && RS.roomState(mk({ testBests: [] }), at).bests.length === 0, "a damaged record is not a best");
  /* reading */
  const reading = {
    "book:alpha-one": { at: "2026-12-01T10:00:00Z", ch: 2, para: 5 },
    "book:gamma-three": { at: "2026-12-02T10:00:00Z", ch: 1, para: 3, sig: "s1" },
    "book:beta-two": { at: "2026-12-03T10:00:00Z", ch: 0, para: 1, done: "2026-12-03T10:00:00Z" },
    "book:no-place": { at: "2026-12-04T10:00:00Z" },
    "poem:ozymandias": { at: "2026-12-05T10:00:00Z", para: 2 },
  };
  const rd = RS.roomState(mk({ reading }), at).reading;
  chk(rd && rd.id === "gamma-three" && rd.ch === 1 && rd.para === 3 && rd.href === "/read/?book=gamma-three&zen=1" && rd.line === "A ribbon marks your place in the book you are reading.", "the book in progress is the latest saved place in a book not read to its end (not a finished book, a record with no place, or a poem), with the reader's address", JSON.stringify(rd));
  chk(RS.roomState(mk({ reading: { "book:beta-two": { at: "2026-12-03T10:00:00Z", para: 1, done: "2026-12-03T10:00:00Z" }, "song:x": { at: "2026-12-03T10:00:00Z", para: 0 } } }), at).reading === null && RS.roomState(mk({ reading: "no" }), at).reading === null, "with every book read to its end, or a damaged record, there is no ribbon");
  chk(RS.roomState(mk({ reading: { "book:custom:my-text": { at: "2026-12-03T10:00:00Z", para: 1 }, "book:song:wild-rover": { at: "2026-12-03T10:00:00Z", para: 1 }, "book:wiki:en:123": { at: "2026-12-03T10:00:00Z", para: 1 } } }), at).reading === null, "your texts, songs and articles are not a book on the library's shelf, so they leave no ribbon");
  /* the drawings */
  const ART = await import("../art/quarters/room.mjs");
  await (await import("../art/quarters/kit.mjs")).loadMark();
  const count = (b, k) => (b.match(new RegExp(`data-q-fixed="${k}"`, "g")) || []).length;
  const B4 = rs.bests;
  const grid = [1, 2, 3, 4, 5].map((step) => ({ step, plaques: count(ART.roomBody({ step, w: 800, trophies: 1, bests: B4 }), "best"), full: count(ART.roomBody({ step, w: 800, trophies: ART.STEP[step].trophies, bests: B4 }), "best"), none: count(ART.roomBody({ step, w: 800, trophies: 1 }), "best") }));
  chk(JSON.stringify(grid.map((g) => g.plaques)) === "[0,2,3,4,4]" && grid.every((g) => g.full === 0 && g.none === 0), "a plaque stands in each place the trophies leave free (none at the Tent, which has no shelf; 2, 3, 4 and 4 of the four with one trophy), none on a shelf full of trophies, none without the state", JSON.stringify(grid));
  const eight = ART.roomBody({ step: 5, w: 800, trophies: 0, bests: Array.from({ length: 12 }, (_, i) => ({ key: `time:${i + 1}`, mode: "time", length: i + 1, wpm: 50 })) });
  chk(count(eight, "best") === 8, "never more plaques than the shelf has room for (8 at the Estate)", count(eight, "best"));
  const titled = (b) => [...b.matchAll(/<g data-q-fixed="best" data-q-best="([^"]*)"><title>([^<]*)<\/title>/g)].map((m) => [m[1], m[2]]);
  chk(JSON.stringify(titled(ART.roomBody({ step: 4, w: 800, trophies: 1, bests: B4 }))) === JSON.stringify(B4.map((b) => [b.key, b.line])), "each plaque is named by its sentence", JSON.stringify(titled(ART.roomBody({ step: 4, w: 800, trophies: 1, bests: B4 }))));
  const timeP = ART.roomBody({ step: 3, w: 800, trophies: 0, bests: [B4[1]] }), wordsP = ART.roomBody({ step: 3, w: 800, trophies: 0, bests: [B4[3]] });
  chk(timeP !== wordsP && count(timeP, "best") === 1 && count(wordsP, "best") === 1, "a timed test's plaque and a words test's plaque are drawn differently");
  const ribs = {};
  for (const step of [1, 2, 3, 4, 5]) for (const lib of ["", "lib-crate", "lib-case"]) ribs[`${step}${lib ? " " + lib : ""}`] = count(ART.roomBody({ step, w: 800, places: lib ? { library: lib } : {}, reading: rd }), "ribbon");
  chk(Object.entries(ribs).every(([k, n]) => n === (k[0] === "1" ? 0 : 1)), "the ribbon hangs from a book of the library at every step from the Hut up, with the wall shelf, the bookcase and the crate bookcase, and not at the Tent", JSON.stringify(ribs));
  chk(count(ART.roomBody({ step: 4, w: 800 }), "ribbon") === 0 && ART.FIXED_FROM.best === 2 && ART.FIXED_FROM.ribbon === 2, "no ribbon without a book in progress, and both come from the Hut");
  const ribT = (ART.roomBody({ step: 4, w: 800, reading: rd }).match(/<g data-q-fixed="ribbon"><title>([^<]*)<\/title>/) || [])[1];
  chk(ribT === rd.line, "the ribbon is named by its sentence", ribT);
}

/* ---------------------------------------------------------------- I */
console.log("\n## I. The living sky, in node");
const SKY = await import("../src/assets/js/quarters/sky.js");
/* The moon counted here again, not with the page's code: the age in
   days since the new moon of January 6, 2000, 18:14 UTC, over the mean
   synodic month, and its lit part. */
const SYN = 29.530588853, REF = Date.UTC(2000, 0, 6, 18, 14);
const ageAt = (ms) => ((((ms - REF) / 864e5) % SYN) + SYN) % SYN;
const litAt = (ms) => (1 - Math.cos((2 * Math.PI * ageAt(ms)) / SYN)) / 2;
/* Published moments (UTC): the full moon of December 4, 2025, 23:14,
   the new moon of December 20, 2025, 01:43, and the first quarter of
   November 28, 2025, 06:59. */
const MOONS = [
  { name: "full moon", ms: Date.UTC(2025, 11, 4, 23, 14), ok: (l) => l > 0.97 },
  { name: "new moon", ms: Date.UTC(2025, 11, 20, 1, 43), ok: (l) => l < 0.03 },
  { name: "first quarter", ms: Date.UTC(2025, 10, 28, 6, 59), ok: (l) => l > 0.38 && l < 0.62 },
];
for (const m of MOONS) {
  const mine = litAt(m.ms), page = SKY.moonPhase(new Date(m.ms));
  chk(m.ok(mine) && Math.abs(page.lit - mine) < 1e-9 && page.name === m.name && (m.name !== "first quarter" || page.waxing), `the moon on ${new Date(m.ms).toISOString().slice(0, 16)} UTC: ${m.name} (${(mine * 100).toFixed(1)} percent lit)`, `${page.name} ${page.lit}`);
}
chk(SKY.SYNODIC === SYN, "the page counts the synodic month as 29.530588853 days");
/* The hours, in New York on December 25, 2026 (40 degrees north by the
   clock's summer time; noon at 12:00 standard time). */
const TZ0 = process.env.TZ;
process.env.TZ = "America/New_York";
const XMAS = (h, m) => new Date(2026, 11, 25, h, m);
const sunNY = SKY.sunTimes(XMAS(12, 0));
const HOURS = [["dawn", "07:20"], ["day", "12:00"], ["dusk", "16:40"], ["night", "21:30"]];
const nodeSky = Object.fromEntries(HOURS.map(([want, t]) => [want, SKY.skyAt(XMAS(+t.slice(0, 2), +t.slice(3)))]));
chk(sunNY.hemi === "north" && Math.abs(sunNY.rise - 442) < 15 && Math.abs(sunNY.set - 998) < 15, `New York on December 25: sunrise ${Math.floor(sunNY.rise / 60)}:${String(Math.round(sunNY.rise % 60)).padStart(2, "0")}, sunset ${Math.floor(sunNY.set / 60)}:${String(Math.round(sunNY.set % 60)).padStart(2, "0")} (published 7:17 and 4:35)`, JSON.stringify(sunNY));
chk(HOURS.every(([want]) => nodeSky[want].phase === want), `dawn, day, dusk and night at ${HOURS.map((h) => h[1]).join(", ")}`, HOURS.map(([w]) => nodeSky[w].phase).join());
chk(nodeSky.day.moon.show === 0 && nodeSky.night.light === 0 && nodeSky.day.light === 1 && nodeSky.dawn.light > 0 && nodeSky.dawn.light < 1, "the moon is gone by day; the light blends at dawn");
chk(nodeSky.night.season === "winter" && SKY.seasonOf(new Date(2026, 9, 10), "north") === "autumn" && SKY.seasonOf(new Date(2026, 11, 25), "south") === "summer", "the season by month and half of the world");
const sum = SKY.sunTimes(new Date(2026, 5, 21, 12));
chk(sum.set - sum.rise > nodeSky.day.set - nodeSky.day.rise + 300 && sum.noon === 780, "a June day is five hours longer, its noon at 13:00 summer time");
if (TZ0 === undefined) delete process.env.TZ; else process.env.TZ = TZ0;
chk(SKY.clockFrom("?qtime=21:30&qdate=2026-12-25").getHours() === 21 && SKY.clockFrom("") === null && SKY.clockFrom("?qtime=nope") === null, "?qtime and ?qdate set the clock, and nothing else does");

/* ---------------------------------------------------------------- D-G */
if (B && built) {
  console.log(`\n## D to G. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  /* Twelve supply drops of 25 coins (the run's own earning, engine/depot.js)
     leave the profile enough after the Hut for the Treehouse village (150).
     The missions' share changes with the date (which daily missions the
     seeded runs happen to meet): on December 8, 2026 it came to 150, so
     four drops left exactly the Hut's 250 and nothing for the village. */
  async function seed(p, { own = [], achievements = ["days-10"], testBests = null, reading = null, places = {}, keyboard = null, pets = null, quarters = {} } = {}) {
    await p.evaluate(async ({ own, achievements, testBests, reading, places, keyboard, pets, quarters }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        for (let n = 21; n >= 0; n--) {
          const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9);
          x.daily[f.localDayIso(d)] = { sessions: 6, timeMs: 20 * 60000, chars: 6000 };
          for (let k = 0; k < 6; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(Math.min(d.getTime() + k * 60000, now.getTime() - 60000 * (k + 1))).toISOString(), mode: "time", wpm: 40 + k, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" });
        }
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length };
        x.achievements = achievements;
        if (testBests) x.testBests = testBests;
        if (reading) x.reading = reading;
        x.depot = { bought: Object.fromEntries(own.map((id) => [id, { at: new Date(now.getTime() - 86400000).toISOString(), price: 50 }])), banked: {}, drops: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => [f.localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9)), { n: 25, at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 9).toISOString() }])) };
        x.preferences = { ...(x.preferences || {}), picture: "m:head:grin:teal", quarters: { places, ...(pets ? { pets } : {}), ...quarters }, ...(keyboard ? { keyboard } : {}) };
        return x;
      });
    }, { own, achievements, testBests, reading, places, keyboard, pets, quarters });
  }
  async function open(path, { width = 390, theme = "light", reduced = false, seedWith = {}, reseed = true, tz = undefined } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", ...(tz ? { timezoneId: tz } : {}) });
    await ctx.addInitScript((th) => { try { localStorage.setItem("tt:theme", th); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errors.push(`${path}: console: ${c.text().slice(0, 200)}`); });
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
    if (reseed) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await seed(p, seedWith);
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }
  const stepText = (p) => p.locator("[data-quarters-step]").textContent();
  /* The inside is the house (WQ10, phase 7): a grid of places, drawn when the door is pressed or the address says #inside, and
     said in words by its description, whose first sentence is the room's name (pages/quarters-page.js roomLabel). */
  /* the inside is the room on its canvas (plans/world.md, phase 2), its words the Describe the room paragraph; what it has
     painted is listed on it (data-world-drawn) */
  const HOUSE = "[data-quarters-room] .qworld";
  /* the room is up once it has painted (data-world-drawn), which is when its name is set */
  const inHouse = (p, ms = 15000) => p.waitForFunction((sel) => { const e = document.querySelector(sel); return !!(e && e.dataset.worldDrawn != null && e.querySelector("canvas")); }, HOUSE, { timeout: ms }).catch(() => {});
  const goIn = async (p) => { await p.locator("[data-quarters-in]").click(); await inHouse(p); };
  const said = (p) => p.evaluate(() => (document.getElementById("quarters-describe") || {}).textContent || "");
  const drawnIn = (p, id, ms = 15000) => p.waitForFunction((id) => new RegExp(`(^| )${id}( |$)`).test(((document.querySelector(".qworld") || {}).dataset || {}).worldDrawn || ""), id, { timeout: ms }).then(() => true, () => false);
  /* a place's choices open from its row in List view (the room on its canvas has no places to press) */
  const row = (place) => `[data-quarters-places] [data-place="${place}"]`;
  const pressPlace = async (p, place) => {
    if (await p.locator("[data-quarters-scene]").isVisible().catch(() => false)) await more(p, "[data-quarters-listview]");
    await p.locator(row(place)).click();
  };

  /* D. The page, light and dark, phone and computer. */
  for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
    const where = `${theme}, ${width} px`;
    const { ctx, p } = await open("/you/quarters/", { width, theme });
    await p.waitForSelector(".quarters-outside__svg", { state: "attached", timeout: 10000 }).catch(() => {});
    await goIn(p);
    const label = await said(p);
    chk(/^Your quarters, the Tent\./.test(label || "") && await p.locator(HOUSE).getAttribute("aria-label") === "Inside the Tent", `${where}: the inside is the house, drawn, named and described`, label);
    await p.locator("[data-quarters-out]").click();
    await p.waitForTimeout(700);
    chk((await stepText(p)) === "Step 1 of 5: Tent", `${where}: its step under it`);
    chk(await p.locator(".quarters-outside__svg").count() === 1, `${where}: the quarters from outside`);
    const rows = await p.locator("[data-quarters-places] button").count();
    chk(rows === 12, `${where}: the twelve places of the room, the desk's Keyboard, the Art place, the Wallpaper and the Flooring among them`, rows);
    chk(await p.locator("[data-quarters-outside-list] button").count() === 6 && await p.locator('#quarters-more-menu [data-look="kind"]').count() === 1, `${where}: outside, the Kind, Outside, Door, Roof, Yard and Country flag rows`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    chk(over <= 0, `${where}: nothing runs off the page sideways`, over);
    if (theme === "light" && width === 390) {
      await p.locator("[data-quarters-scaffold]").click();
      await p.waitForSelector("#quarters-next-sheet[open]", { timeout: 3000 }).catch(() => {});
      const build = p.locator("#quarters-next-sheet [data-quarters-build]");
      chk(!(await build.isDisabled()), "the scaffolding opens the next step: Build the Hut is ready, coins and Ten days of practice");
      await build.click();
      await p.waitForTimeout(150);
      chk((await stepText(p)) === "Step 2 of 5: Hut" && /^Built: the Hut\./.test(await p.locator("#quarters-status").textContent()), "Build the Hut: step 2, and the page says so");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-outside__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Hut", "the Hut stays after a reload");
      await goIn(p);
      chk(await drawnIn(p, "tile-picture"), "your own picture hangs on the wall from the Hut up");
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(700);
      /* Q2: buy a kind and live in it. */
      await p.keyboard.press("Escape");
      await more(p, '[data-look="kind"]');
      await p.waitForTimeout(100);
      chk(await p.locator("#quarters-look[open]").count() === 1 && await p.locator('#quarters-look input[value="field"]:checked').count() === 1, "the Kind button opens every kind, the field quarters yours and chosen");
      /* Release 230: a grid of picture cards (the owner, November 30,
         2026), each the drawing and only the name, never cut; a row's
         cards one height; what you own a radio, with a ring and a check;
         what you do not, a price on the picture and a lock, or an award. */
      const g = await p.evaluate(() => {
        const cards = [...document.querySelectorAll("#quarters-look .qgrid > .qcard")];
        const rows = new Map();
        for (const c of cards) { const r = c.getBoundingClientRect(), k = Math.round(r.top); rows.set(k, [...(rows.get(k) || []), Math.round(r.height)]); }
        const cs = getComputedStyle(document.querySelector("#quarters-look .qgrid"));
        return {
          n: cards.length, cols: cs.gridTemplateColumns.split(" ").length,
          art: cards.every((c) => c.querySelector(".qcard__pic svg path")),
          cut: cards.map((c) => c.querySelector(".qcard__name")).filter((l) => { const s = getComputedStyle(l); return s.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1 || l.scrollHeight > l.clientHeight + 1; }).map((l) => l.textContent),
          extra: cards.filter((c) => c.querySelectorAll(".qcard__name").length !== 1 || /at your step|Supply Depot|Earned with/.test(c.textContent)).length,
          even: [...rows.values()].every((h) => Math.max(...h) - Math.min(...h) <= 1),
          ring: (() => { const c = document.querySelector('#quarters-look input[value="field"]').closest(".qcard"); return getComputedStyle(c).boxShadow !== "none" && getComputedStyle(c.querySelector(".qcard__check")).display !== "none"; })(),
          radios: document.querySelectorAll("#quarters-look fieldset input[type=radio]").length,
          price: [...document.querySelectorAll("#quarters-look [data-q-see]")].map((b) => ({ k: b.dataset.qSee, badge: (b.querySelector(".qcard__badge") || {}).textContent || "", coin: !!b.querySelector(".qcard__badge svg.coin"), award: !!b.querySelector(".qcard__badge .icon--award"), lock: !!b.querySelector(".qcard__lock .icon--lock"), label: b.getAttribute("aria-label") })),
        };
      });
      const sale = Q.KINDS.filter((k) => k.grade !== "free" && !k.earn), earned = Q.KINDS.filter((k) => k.earn);
      chk(g.n === Q.KINDS.length && g.art && !g.cut.length && !g.extra && g.cols === 2, "each kind is a card in two columns at 390 px: its drawing and its whole name, nothing more", JSON.stringify(g).slice(0, 300));
      chk(g.even, "cards in a row are the same height");
      chk(g.ring && g.radios === 1, "the kind you have is a radio, chosen with a ring and a check");
      chk(sale.every((k) => g.price.some((x) => x.k === `kind-${k.id}` && x.coin && x.lock && x.badge.trim() === String(Q.priceOfKey(`q:kind-${k.id}`)) && x.label === `${k.name}, ${Q.GRADE_NAMES[k.grade]}, ${Q.priceOfKey(`q:kind-${k.id}`)} GuerillaCoin in the Supply Depot`)), "a kind on sale shows its price with the coin and a lock, and says so to a screen reader", JSON.stringify(g.price.slice(0, 3)));
      chk(earned.every((k) => g.price.some((x) => x.k === `kind-${k.id}` && x.award && x.lock && !x.coin && /^.+, earned with .+$/.test(x.label))), "an earned kind shows an award and a lock in place of a price", JSON.stringify(g.price.filter((x) => x.award)));
      /* The card of a kind not yours: drawn large, its grade and price,
         and Get it in the Supply Depot, at its own card there. */
      await p.locator('[data-q-see="kind-tree"]').click();
      await p.waitForSelector("#item-sheet[open] [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
      const sheetNow = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), a = d.querySelector("[data-item-buttons] a"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), focus: document.activeElement && document.activeElement.id === "item-sheet-title", meta: t("[data-item-meta]"), price: t("[data-item-price]"), coin: !!d.querySelector("[data-item-price] svg.coin"), art: !!d.querySelector("[data-item-pic] svg path"), where: t("[data-item-where]"), state: t("[data-item-state]"), href: a && a.getAttribute("href"), go: a && a.textContent.trim(), primary: a && a.classList.contains("btn--primary"), look: document.getElementById("quarters-look").open }; });
      const det = await sheetNow();
      chk(det.open && det.name === "Treehouse village" && det.focus && det.art && det.coin && det.meta === "Rare" && det.price === "150" && det.state === "Not yours yet" && /^At your step, the .+\.$/.test(det.where) && det.look, "pressing a kind on sale opens the one sheet over the choices, the focus on its name: drawn large, Rare, 150 coins, where it goes, its state", JSON.stringify(det));
      chk(det.href === "/town/depot/#item-q-kind-tree" && det.go === "Get it in the Supply Depot" && det.primary, "its one button, Get it in the Supply Depot, goes to its own card there", JSON.stringify(det));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(100);
      chk(await p.evaluate(() => document.getElementById("quarters-look").open && !document.getElementById("item-sheet").open && document.activeElement && document.activeElement.dataset.qSee === "kind-tree"), "Escape goes back one step, to the grid and the card pressed");
      await p.locator('[data-q-see="kind-airship"]').click();
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      const ea = await sheetNow();
      chk(/^Earned with Triple digits$/.test(ea.price) && !ea.coin && ea.meta === "" && ea.href === "/stats/#achievements" && ea.go === "See achievements", "an earned kind's sheet names its achievement and leads to the achievements", JSON.stringify(ea));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(50);
      chk(await p.evaluate(() => document.activeElement && document.activeElement.dataset.qSee === "kind-airship"), "closing returns to the grid, on the card pressed");
      await p.keyboard.press("Escape");
      chk(await p.evaluate(() => !document.getElementById("quarters-look").open), "Escape on the grid closes the sheet");
      /* Q2 in the Depot's hall: Get it in the Supply Depot lands on its own view in the site's one sheet, with the Kinds
         and styles stand behind it; buy the kind there, and live in it. */
      await p.goto(`${B}/town/depot/#item-q-kind-tree`, { waitUntil: "load" });
      await p.waitForSelector("#item-sheet[open] [data-item-pic] svg", { timeout: 15000 }).catch(() => {});
      chk(await p.evaluate(() => { const d = document.getElementById("item-sheet"); return d.open && d.querySelector("#item-sheet-title").textContent === "Treehouse village" && !!d.querySelector("[data-item-back]") && !d.querySelector("[data-item-back]").hidden; }) && await p.locator("#item-sheet [data-item-pic] svg").count() === 1, "the card's link opens the Treehouse village's own view in the Depot's sheet, drawn, with Back to its stand");
      await p.locator("#item-sheet [data-act='buy']").click();
      await p.waitForTimeout(150);
      chk(/^Bought: Treehouse village\./.test(await p.locator("#town-status").textContent()), "buy the Treehouse village in the Depot", await p.locator("#town-status").textContent());
      await p.goto(`${B}/you/quarters/`, { waitUntil: "load" });
      await p.waitForSelector(".quarters-outside__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Tree hut", "the Hut becomes the Tree hut, every step kept");
      await p.reload({ waitUntil: "load" });
      await p.waitForSelector(".quarters-outside__svg", { state: "attached" });
      chk((await stepText(p)) === "Step 2 of 5: Tree hut" && /Tree hut/.test(await p.locator(".quarters-outside__svg").getAttribute("aria-label")), "the kind stays, inside and out");
    }
    await ctx.close();
  }

  /* E. Buy in the Depot, then place it, from the keyboard. */
  {
    const { ctx, p } = await open("/town/depot/#furniture", { width: 390, seedWith: { own: ["q:step-2"] } });
    await p.waitForSelector("#item-sheet[open] [data-stock-item^='q:']", { timeout: 15000 }).catch(() => {});
    const ledgerNow = () => p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
    /* each stand opens from its own address; Escape closes the one sheet first, so the address is read again */
    /* what the town's live region has said since now: the hall also speaks when the gorilla stands at a stand, so the sentences are read as they come */
    await p.evaluate(() => { window.__said = []; const el = document.getElementById("town-status"); new MutationObserver(() => window.__said.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); });
    const saidNow = () => p.evaluate(() => window.__said);
    const stand = async (hash) => { await p.keyboard.press("Escape"); await p.waitForTimeout(100); await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForSelector("#item-sheet[open] [data-stock-item]", { timeout: 15000 }).catch(() => {}); };
    const heads = await p.evaluate(async () => { const m = await import("/assets/js/panels/depot-stock.js"), st = await import("/assets/js/engine/depot-stands.js"); return { secs: m.standsWithCounts().filter((x) => st.standById(x.id).q).map((x) => x.name), state: m.standsWithCounts().filter((x) => st.standById(x.id).q).map((x) => x.count) }; });
    chk(JSON.stringify(heads.secs) === JSON.stringify(["Furniture", "Walls and floors", "Outside", "Pets", "Art frames", "Kinds and styles"]), "the Supply Depot sells quarters at six stands: Furniture, Walls and floors, Outside, Pets, Art frames, and Kinds and styles, and asks in the one sheet, with no confirmation of its own", JSON.stringify(heads));
    const FURNITURE = ["shelf", "library", "desk", "wall", "window", "floor", "light"];
    const sold = Q.THINGS.filter((t) => FURNITURE.includes(t.place)).length;
    chk(heads.state[0] === sold, "each stand counts what is on sale at it, from the data", heads.state[0]);
    await p.waitForSelector('[data-stock-item="q:shelf-bamboo"] .depot-item__art svg', { timeout: 15000 }).catch(() => {});
    chk(await p.locator('[data-stock-item="q:shelf-bamboo"] .depot-item__art svg').count() === 1, "each quarters card draws its thing as its stand opens");
    await stand("#outside");
    await p.waitForSelector('[data-stock-item="q:roof-gorilla"] svg', { timeout: 15000 }).catch(() => {});
    chk(await p.locator('[data-stock-item="q:roof-gorilla"] svg mask').count() >= 1, "the gorilla weather vane is sold, cut from the site's own mark");
    await stand("#furniture");
    const before = await ledgerNow();
    await p.locator('[data-stock-item="q:shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open] [data-item-pic] svg", { timeout: 5000 }).catch(() => {});
    const bam = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { meta: d.querySelector("[data-item-meta]").textContent, where: d.querySelector("[data-item-where]").textContent, state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), svg: d.querySelectorAll("[data-item-pic] svg").length, coin: !!d.querySelector("[data-item-price] svg.coin") }; });
    chk(bam.meta === "Standard" && bam.where === "For the trophy shelf place." && bam.state === "Not yours yet" && JSON.stringify(bam.buttons) === '["Buy"]' && bam.svg === 1 && bam.coin, "Buy opens the one sheet, with the thing drawn larger, its grade, its price with the coin, where it goes", JSON.stringify(bam));
    await p.locator("#item-sheet [data-act='buy']").click();
    await p.waitForTimeout(250);
    const placed = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, line: d.querySelector("[data-item-line]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((l) => l.textContent.trim()) }; });
    chk(placed.state === "Not placed" && placed.line === "Bought." && JSON.stringify(placed.buttons) === '["Place in your quarters"]' && JSON.stringify(placed.links) === JSON.stringify(API ? ["Sell back for 25 GuerillaCoin", "List on the Trading Post"] : ["Sell back for 25 GuerillaCoin"]), "bought: Not placed, with Place in your quarters alone, and under it Sell back for half its price (release 302) and, with accounts, List on the Trading Post", JSON.stringify(placed));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    const after = await ledgerNow();
    await stand("#depot-sec-q-furniture");
    chk(after === before - 50 && (await saidNow()).some((t) => /^Bought: bamboo shelf\./.test(t)) && await p.locator('[data-stock-item="q:shelf-bamboo"]').evaluate((b) => !!b.closest("[data-owned]")) === true, "buying the Bamboo shelf spends 50 and marks it owned", `${before} ${after}`);
    /* Place it from the sheet: Place in your quarters, then Move and Put away. */
    await p.locator('[data-stock-item="q:shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open] [data-act='place']", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(150);
    chk((await saidNow()).some((t) => /^Bamboo shelf stands in the trophy shelf place\.$/.test(t)), "Place in your quarters puts it in its place", JSON.stringify(await saidNow()));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await stand("#furniture");
    await p.locator('[data-stock-item="q:shelf-bamboo"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    const mv = await p.evaluate(() => { const d = document.getElementById("item-sheet"); return { state: d.querySelector("[data-item-state]").textContent, buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), href: (d.querySelector("[data-item-buttons] a") || {}).href || "" }; });
    chk(mv.state === "On your trophy shelf" && JSON.stringify(mv.buttons) === '["Move in your quarters","Put away"]' && /\/you\/quarters\/$/.test(mv.href), "a placed thing says where it is, and has Move in your quarters and Put away", JSON.stringify(mv));
    await p.locator("#item-sheet [data-act='away']").click();
    await p.waitForTimeout(150);
    chk((await saidNow()).some((t) => /^The trophy shelf place is empty\.$/.test(t)), "Put away empties the place", JSON.stringify(await saidNow()));
    await p.goto(`${B}/you/quarters/`, { waitUntil: "load" });
    await p.waitForSelector(".quarters-outside__svg", { state: "attached" });
    await goIn(p);
    /* a place's choices open from its row in List view (the room on its canvas has no places to press) */
    await more(p, "[data-quarters-listview]");
    const row = p.locator('[data-quarters-places] [data-place="shelf"]');
    await row.waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
    /* On a loaded machine the list can be redrawn after the row has the focus, and the key then goes nowhere: focus the row and press
       Enter again, up to three times. A row that never opens its choices still fails. */
    for (let tries = 0; tries < 3 && await p.locator("#quarters-sheet[open]").count() !== 1; tries++) {
      await row.focus();
      await p.keyboard.press("Enter");
      await p.waitForSelector("#quarters-sheet[open]", { timeout: 4000 }).catch(() => {});
    }
    chk(await p.locator("#quarters-sheet[open]").count() === 1, "Enter on the Trophy shelf's row in List view opens its choices");
    const radio = p.locator('#quarters-sheet input[value="shelf-bamboo"]');
    const sh = await p.evaluate(() => { const cards = [...document.querySelectorAll("#quarters-sheet .qgrid > .qcard")]; return { first: cards[0] && cards[0].querySelector('input[value=""]') && cards[0].textContent.trim(), none: cards[0] && !!cards[0].querySelector(".qcard__pic--none"), radios: document.querySelectorAll("#quarters-sheet fieldset input[type=radio][name=quarters-choice]").length, sale: [...document.querySelectorAll("#quarters-sheet [data-q-see]")].map((b) => b.dataset.qSee + ":" + b.querySelector(".qcard__badge").textContent.trim()), shop: (document.querySelector("#quarters-sheet .qsheet__shop") || {}).className || "" }; });
    const others = Q.THINGS.filter((t) => t.place === "shelf" && t.id !== "shelf-bamboo").map((t) => `${t.id}:${Q.priceOfThing(t)}`);
    chk(await radio.count() === 1 && sh.first === "Nothing" && sh.none && sh.radios === 2, "the sheet offers Nothing, an empty frame first, and the shelf you own, as radios", JSON.stringify(sh));
    chk(JSON.stringify(sh.sale) === JSON.stringify(others) && !/btn--primary/.test(sh.shop), "and the shelves you do not own, each with its price, then a plain button to the Depot", JSON.stringify(sh));
    /* The arrow keys move between the radios, as a radio group does. */
    await p.locator('#quarters-sheet input[value=""]').focus();
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(150);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.value === "shelf-bamboo"), "an arrow key moves from Nothing to the bamboo shelf");
    await p.locator('#quarters-sheet input[value=""]').focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(150);
    await radio.focus();
    await p.keyboard.press("Space");
    await p.waitForTimeout(150);
    const lab = await said(p);
    chk(/In it: bamboo shelf\./.test(lab) && (await p.locator('.glist__row[data-place="shelf"] .glist__value').textContent()) === "Bamboo shelf", "placed: the room's description and the row say so", lab);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.dataset.place === "shelf" && document.activeElement.classList.contains("glist__row")), "Escape gives the focus back to the row");
    await more(p, "[data-quarters-listview]");
    chk(await drawnIn(p, "shelf-bamboo"), "and back in the room, the bamboo shelf is drawn");
    /* Every control has a name a screen reader can say. */
    const unnamed = await p.evaluate(() => [...document.querySelectorAll("main button, main a, main input")].filter((e) => e.offsetParent || e.closest("dialog[open]")).filter((e) => {
      const n = (e.getAttribute("aria-label") || (e.labels && e.labels[0] && e.labels[0].textContent) || e.textContent || "").trim();
      return !n;
    }).map((e) => e.outerHTML.slice(0, 80)));
    chk(!unnamed.length, "every control on the page has a name", unnamed.join(" | "));
    await ctx.close();
  }

  /* H. Your cache holds your quarters things (release 302, WQ5): every
     thing, kind, style and frame you own, by the Quarters groups in
     their one order, each with where it is; the one sheet places it,
     moves it, puts it away and sells it back at half. */
  for (const width of [390, 1280]) {
    const wp = Q.THINGS.find((x) => x.place === "wallpaper");
    const own = ["q:shelf-bamboo", "q:desk-mug", "q:roof-gorilla", `q:${wp.id}`, "q:frame-oak", "q:kind-tree", "q:style-treehut"];
    const { ctx, p } = await open("/town/cache/#quarters", { width, seedWith: { own, achievements: ["days-10", "wpm-100"] } });
    /* A year's mission banked (1,000 coins), so the balance stays above zero and each change of it can be read. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.depot = { ...x.depot, banked: { ...x.depot.banked, [`annual:${new Date().getFullYear() - 1}`]: 1 } }; return x; }); });
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".cache-row, [data-cache-empty]", { timeout: 10000 }).catch(() => {});
    await p.waitForSelector('#item-sheet[open] #cache-part [data-part="quarters"][aria-pressed="true"]', { timeout: 10000 }).catch(() => {});
    await p.waitForFunction(() => { const a = document.querySelectorAll("[data-cache-quarters] .cache-row .qart"); return a.length > 0 && [...a].every((x) => x.querySelector("svg")); }, null, { timeout: 15000 }).catch(() => {});
    const g = await p.evaluate(() => ({
      groups: [...document.querySelectorAll("[data-cache-quarters] .glist__title")].map((h) => h.textContent),
      rows: [...document.querySelectorAll("[data-cache-quarters] .cache-row")].map((b) => `${b.dataset.thing}:${b.querySelector(".cache-row__name").textContent}:${b.querySelector(".cache-row__state").textContent}`),
      drawn: [...document.querySelectorAll("[data-cache-quarters] .cache-row")].filter((b) => b.querySelector(".qart svg")).length,
      empty: document.querySelector("[data-cache-quarters-empty]").hidden, youHidden: document.querySelector('[data-cache-panel="you"]').hidden,
    }));
    chk(JSON.stringify(g.groups) === JSON.stringify(["Furniture", "Walls and floors", "Outside", "Pets", "Kinds and styles", "Art frames"]) && g.empty && g.youHidden, `${width} px: Your cache's Quarters part lists the groups you own something in, in the one order`, JSON.stringify(g));
    const want = [`shelf-bamboo:Bamboo shelf:Not placed`, `desk-mug:Tin mug:Not placed`, `${wp.id}:${wp.name}:Not placed`, `roof-gorilla:${Q.thingById("roof-gorilla").name}:Not placed`, `animal-panther:${Q.thingById("animal-panther").name}:Not placed`, `home-cot:${Q.thingById("home-cot").name}:Your pet lives in it`, `kind-tree:${Q.kindById("tree").name}:Not placed`, `style-treehut:${Q.styleById("style-treehut").name}:Not placed`, `kind-airship:${Q.kindById("airship").name}:Not placed`, `frame-oak:${Q.frameById("frame-oak").name}:Not placed`];
    chk(g.rows.length === want.length && want.every((w) => g.rows.includes(w)) && g.drawn === g.rows.length, `${width} px: every thing you own is a row, with its drawing, its name and where it is`, JSON.stringify(g.rows));
    const sheet = () => p.evaluate(() => { const d = document.getElementById("item-sheet"), t = (s) => { const e = d.querySelector(s); return e && !e.hidden ? e.textContent.replace(/\s+/g, " ").trim() : ""; }; return { open: d.open, name: t("#item-sheet-title"), state: t("[data-item-state]"), line: t("[data-item-line]"), note: t("[data-item-note]"), buttons: [...d.querySelectorAll("[data-item-buttons] .btn")].map((b) => b.textContent.trim()), links: [...d.querySelectorAll("[data-item-more] .item-sheet__link")].map((l) => l.textContent.trim()) }; });
    const rowState = (key) => p.locator(`[data-thing="${key}"] .cache-row__state`).textContent();
    const ledger = () => p.evaluate(async () => (await import("/assets/js/engine/depot.js")).ledgerOf((await import("/assets/js/profiles.js")).getActive()).balance);
    /* A thing's view fills the same sheet with Back to the rows; an action that finishes closes the sheet, and the address opens the Cache's Quarters part again. */
    const again = async () => {
      if (await p.evaluate(() => document.getElementById("item-sheet").open)) {
        if (await p.evaluate(() => { const b = document.querySelector("#item-sheet [data-item-back]"); return !!b && !b.hidden; })) { await p.click("#item-sheet [data-item-back]"); await p.waitForTimeout(150); }
        return;
      }
      await p.evaluate(() => { location.hash = location.hash === "#quarters" ? "#q-shelf-bamboo" : "#quarters"; });
      await p.waitForSelector("#item-sheet[open] [data-thing]", { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(150);
    };
    /* Place, move, put away. */
    await again(); await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    const sellLinks = API ? ["Sell back for 25 GuerillaCoin", "List on the Trading Post"] : ["Sell back for 25 GuerillaCoin"];
    let sh = await sheet();
    chk(sh.name === "Tin mug" && sh.state === "Not placed" && JSON.stringify(sh.buttons) === '["Place in your quarters"]' && JSON.stringify(sh.links) === JSON.stringify(sellLinks), `${width} px: a thing not placed has Place in your quarters, and under it Sell back${API ? " and List on the Trading Post" : ""}`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(250);
    chk((await rowState("desk-mug")) === "On your desk", `${width} px: Place in your quarters, and the row says On your desk`, await rowState("desk-mug"));
    await again(); await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    sh = await sheet();
    chk(sh.state === "On your desk" && JSON.stringify(sh.buttons) === '["Move in your quarters","Put away"]', `${width} px: a thing placed has Move in your quarters and Put away`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='away']").click();
    await p.waitForTimeout(250);
    chk((await rowState("desk-mug")) === "Not placed", `${width} px: Put away, and the row says Not placed`);
    /* A kind, a style and an earned kind say why they are never sold back, in one line, and offer no link. */
    for (const [key, line] of [["kind-tree", "A kind shapes every step of your quarters, so it is never sold back."], ["style-treehut", "A style shapes the outside of a step, so it is never sold back."], ["kind-airship", "Earned things are never sold back."]]) {
      await again(); await p.locator(`[data-thing="${key}"]`).click();
      await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
      sh = await sheet();
      chk(sh.note === line && !sh.links.length, `${width} px: ${key} says in one line why it is never sold back, and offers no link`, JSON.stringify(sh));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(150);
    }
    /* Selling a placed thing takes it out of its place, pays half, and a second purchase loses coins. */
    await again(); await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='place']").click();
    await p.waitForTimeout(250);
    const before = await ledger();
    await again(); await p.locator('[data-thing="desk-mug"]').click();
    await p.waitForSelector("#item-sheet[open]", { timeout: 3000 }).catch(() => {});
    await p.locator("#item-sheet [data-act='sell']").click();
    await p.waitForTimeout(150);
    sh = await sheet();
    chk(sh.state === "Sell it back?" && sh.line === "Sell back the tin mug for 25 GuerillaCoin? It leaves your Cache and your quarters. Buying it again costs 50." && JSON.stringify(sh.buttons) === '["Sell back","Keep it"]', `${width} px: Sell back asks once, and says it leaves the quarters too`, JSON.stringify(sh));
    await p.locator("#item-sheet [data-act='sold']").click();
    await p.waitForTimeout(400);
    sh = await sheet();
    const after = await p.evaluate(async () => {
      const q = await import("/assets/js/engine/quarters.js"), { getActive } = await import("/assets/js/profiles.js");
      const me = getActive();
      return { owns: q.ownsThing(me, "desk-mug"), desk: (me.preferences.quarters && me.preferences.quarters.places || {}).desk || "", rows: document.querySelectorAll('[data-thing="desk-mug"]').length };
    });
    chk(sh.state === "Sold back" && sh.line === "Sold back the tin mug for 25 GuerillaCoin." && JSON.stringify(sh.buttons) === '["Done"]' && !after.owns && !after.desk && !after.rows && (await ledger()) === before + 25, `${width} px: sold back for half, taken out of its place, gone from the cache, the coins added`, JSON.stringify({ sh, after }));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const rebuy = await p.evaluate(async () => {
      const m = await import("/assets/js/social/my-quarters.js"), d = await import("/assets/js/engine/depot.js"), { getActive } = await import("/assets/js/profiles.js");
      const b0 = d.ledgerOf(getActive()).balance;
      const r = m.buyQuartersThing("desk-mug");
      return { ok: r.ok, lost: b0 - d.ledgerOf(getActive()).balance };
    });
    chk(rebuy.ok && rebuy.lost === 50 && (await ledger()) === before - 25, `${width} px: buying it again costs the full 50, so selling and buying again lost 25`, JSON.stringify(rebuy));
    await ctx.close();
  }

  /* F. Reduced motion. */
  {
    /* the Tent's outside is the new drawing, which moves nothing, and the room is a canvas; the Jungle hammock tent's outside is
       the flat drawing, with a part that sways, so look there (since release 396 the flat drawing is never drawn behind the room) */
    const { ctx, p } = await open("/you/quarters/", { width: 1280, reduced: true, seedWith: { own: ["q:style-hammock"] } });
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), quarters: { ...((x.preferences || {}).quarters || {}), style: { 1: "style-hammock" } } }; return x; }); window.dispatchEvent(new Event("storage")); });
    await p.waitForTimeout(800);
    const moving = await p.evaluate(() => [...document.querySelectorAll(".qart *")].filter((e) => getComputedStyle(e).animationName !== "none").length);
    const loops = await p.evaluate(() => document.querySelectorAll(".qart .sway, .qart .flicker").length);
    chk(loops > 0 && moving === 0, `with reduced motion nothing moves (${loops} looping parts drawn, ${moving} moving)`);
    await ctx.close();
  }

  /* G. Nothing cut off at 360 px (the owner, November 29, 2026: text
     never gets cut off): every label, value, button and caption shows
     all its words, wrapping where a line is too narrow, and no row runs
     past the page. */
  {
    const { ctx, p } = await open("/you/quarters/", { width: 360, seedWith: { own: ["q:wall-wheel"] } });
    await p.waitForSelector(".quarters-outside__svg", { state: "attached" });
    const cut = await p.evaluate(() => {
      const els = [...document.querySelectorAll("main .glist__label, main .glist__value, main .btn, main figcaption, main .you-title, main h1, main h2")].filter((e) => e.offsetParent && !e.closest(".visually-hidden"));
      return els.filter((e) => { const cs = getComputedStyle(e); return cs.textOverflow === "ellipsis" || e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > document.documentElement.clientWidth + 1; }).map((e) => e.textContent.trim().slice(0, 60));
    });
    chk(!cut.length, "at 360 px every label, value, button and caption shows all its words", cut.join(" | "));
    await ctx.close();
  }


  /* K. Release 230 (the owner, November 30, 2026). A place you own
     nothing for: one line, the Depot's things for it with their prices,
     and a full-width button to its section there; with one owned,
     Nothing comes back first. Hide spots: the dots go, the places to
     press stay, a spot the keyboard is on shows itself, and the choice
     is kept on reload. */
  for (const width of [390, 1440]) {
    const { ctx, p } = await open("/you/quarters/", { width });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    /* the Tent has no window to press, so its row in List view opens the choices */
    await more(p, "[data-quarters-listview]");
    await p.locator('[data-quarters-places] [data-place="window"]').click();
    await p.waitForTimeout(250);
    const w = await p.evaluate(() => {
      const d = document.getElementById("quarters-sheet"), a = d.querySelector(".qsheet__shop"), cards = [...d.querySelectorAll(".qgrid > .qcard")], r = a && a.getBoundingClientRect(), body = d.querySelector(".qsheet__main").getBoundingClientRect();
      return { lead: d.querySelector("[data-quarters-sheet-lead]").textContent, radios: d.querySelectorAll("input[type=radio]").length, cards: cards.length, badges: cards.filter((c) => c.matches("[data-q-see]") && c.querySelector(".qcard__badge svg.coin") && /^\d+$/.test(c.querySelector(".qcard__badge").textContent.trim())).length, href: a && a.getAttribute("href"), text: a && a.textContent, primary: a && a.classList.contains("btn--primary"), full: r && Math.abs(r.width - body.width) <= 1, cols: getComputedStyle(d.querySelector(".qgrid")).gridTemplateColumns.split(" ").length, inside: cards.every((c) => { const b = c.getBoundingClientRect(), o = d.getBoundingClientRect(); return b.left >= o.left + 8 && b.right <= o.right - 8; }) };
    });
    const sold = Q.THINGS.filter((t) => t.place === "window").length;
    /* at the Tent, which has no window yet, the lead says so first (release 240) */
    chk(w.lead === "The Tent has no window yet: what you choose shows from the Hut. Nothing here yet." && w.radios === 0 && w.cards === sold && w.badges === sold, `${width} px: an empty Window says Nothing here yet. and shows the ${sold} windows things on sale, each with its price`, JSON.stringify(w));
    chk(w.href === "/town/depot/#depot-sec-q-window" && w.text === "Shop windows in the Supply Depot" && w.primary && w.full, `${width} px: a full-width primary button, Shop windows in the Supply Depot, opens the Depot's Window section`, JSON.stringify(w));
    chk(w.cols === (width < 600 ? 2 : 4) && w.inside, `${width} px: the grid is ${width < 600 ? 2 : 4} across, clear of the sheet's edges`, JSON.stringify(w));
    await p.keyboard.press("Escape");
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/quarters/", { width: 390, seedWith: { own: ["q:win-curtains"] } });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await more(p, "[data-quarters-listview]");
    await p.locator('[data-quarters-places] [data-place="window"]').click();
    await p.waitForTimeout(250);
    const o = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = d.querySelector(".qsheet__shop"); return { lead: d.querySelector("[data-quarters-sheet-lead]").textContent, first: d.querySelector(".qgrid > .qcard").textContent.trim(), radios: [...d.querySelectorAll("input[type=radio]")].map((r) => r.value), primary: a && a.classList.contains("btn--primary") }; });
    chk(o.lead === "The Tent has no window yet: what you choose shows from the Hut." && o.first === "Nothing" && JSON.stringify(o.radios) === JSON.stringify(["", "win-curtains"]) && o.primary === false, "with one window owned, Nothing comes first to clear the place, then the curtains, and the Depot's button is a plain one; the Tent says the window shows from the Hut", JSON.stringify(o));
    await p.keyboard.press("Escape");
    await more(p, "[data-quarters-listview]");
    await p.waitForTimeout(300);
    /* Hide spots. */
    const t = p.locator("[data-quarters-spots-toggle]");
    const dot = () => p.evaluate(() => { const b = document.querySelector("[data-quarters-in]"); return { dot: getComputedStyle(b, "::before").display !== "none", tag: getComputedStyle(b.querySelector(".qspot__tag")).opacity }; });
    chk(await t.getAttribute("aria-pressed") === "false" && (await t.textContent()).trim() === "Hide spots" && (await dot()).dot, "spots show at first, and Hide spots is not pressed");
    await more(p, "[data-quarters-spots-toggle]");
    await p.waitForTimeout(300);
    const h = await dot();
    chk(await t.getAttribute("aria-pressed") === "true" && !h.dot && h.tag === "0", "Hide spots takes away the dots and the door's tag", JSON.stringify(h));
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    chk(await p.locator("[data-quarters-spots-toggle]").getAttribute("aria-pressed") === "true" && !(await dot()).dot, "the choice is kept on reload");
    await p.locator('.qspot[data-place="roof"]').click();
    await p.waitForTimeout(250);
    chk(await p.evaluate(() => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === "Roof"), "pressing a hidden spot still opens its place");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(100);
    await p.locator("[data-quarters-in]").focus();
    await p.keyboard.press("Shift+Tab");
    await p.keyboard.press("Tab");
    await p.waitForTimeout(300);
    const f = await p.evaluate(() => { const b = document.activeElement; return { door: b.matches("[data-quarters-in]"), dot: getComputedStyle(b, "::before").display !== "none", tag: getComputedStyle(b.querySelector(".qspot__tag")).opacity }; });
    chk(f.door && f.dot && f.tag !== "0", "Tab to a hidden spot shows it, its dot and its name", JSON.stringify(f));
    await more(p, "[data-quarters-spots-toggle]");
    await p.waitForTimeout(300);
    chk(await p.locator("[data-quarters-spots-toggle]").getAttribute("aria-pressed") === "false" && (await dot()).dot, "pressed again, the spots come back");
    await ctx.close();
  }

  /* H. The scene is the page (QW1; the owner, November 29, 2026): the
     outside first, its door a button into the room (#inside), and Back
     out again; a button over each place, lined up with the drawing at
     every width and in both themes; the choices beside the spot on a
     computer and as a sheet on a phone; List view, remembered; the
     keyboard's path; and no motion when the device asks for less. */
  const aligned = (p, sel) => p.evaluate((sel) => {
    const view = document.querySelector(sel), svg = view.querySelector(".qscene__art svg"), stage = view.closest(".qscene__stage");
    const sr = svg.getBoundingClientRect(), st = stage.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const bad = [];
    /* the stage is the window, with no fixed shape: the drawing is fit whole in it, centered (the view is its fit box) */
    const vr = view.getBoundingClientRect();
    if (Math.abs(sr.width - vr.width) > 1 || Math.abs(sr.height - vr.height) > 1) bad.push(`drawing ${sr.width}x${sr.height} in a view ${vr.width}x${vr.height}`);
    if (vr.left < st.left - 1 || vr.right > st.right + 1 || vr.top < st.top - 1 || vr.bottom > st.bottom + 1 || Math.abs((vr.left + vr.right) / 2 - (st.left + st.right) / 2) > 1.5 || Math.abs((vr.top + vr.bottom) / 2 - (st.top + st.bottom) / 2) > 1.5) bad.push(`the drawing is not centered in the stage ${st.width}x${st.height}`);
    const spots = [...view.querySelectorAll(".qspot")];
    for (const b of spots) {
      const r = b.getBoundingClientRect();
      const ux = ((r.left + r.width / 2 - sr.left) / sr.width) * vb.width, uy = ((r.top + r.height / 2 - sr.top) / sr.height) * vb.height;
      if (Math.abs(ux - Number(b.dataset.cx)) > 0.6 || Math.abs(uy - Number(b.dataset.cy)) > 0.6) bad.push(`${b.textContent} off by ${(ux - b.dataset.cx).toFixed(1)},${(uy - b.dataset.cy).toFixed(1)}`);
      if (r.width < 43.5 || r.height < 43.5) bad.push(`${b.textContent} ${r.width}x${r.height}`);
      if (!b.textContent.trim()) bad.push("a spot with no name");
    }
    /* the name a screen reader hears: words marked aria-hidden (the Hut's short "250/250" tag) are left out */
    const heard = (b) => { const c = b.cloneNode(true); for (const h of c.querySelectorAll('[aria-hidden="true"]')) h.remove(); return c.textContent; };
    return { n: spots.length, bad, names: spots.map(heard) };
  }, sel);
  for (const theme of ["light", "dark"]) for (const width of [320, 390, 768, 1440]) {
    const where = `${theme}, ${width} px`;
    const { ctx, p } = await open("/you/quarters/", { width, theme });
    await p.waitForSelector("[data-quarters-outside-art]:not([data-outside='wait']) .quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    const first = await p.evaluate(() => ({ out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden, list: !document.querySelector("[data-quarters-list]").hidden, top: document.querySelector(".qscene").getBoundingClientRect().top }));
    chk(first.out && !first.inn && !first.list && first.top < 400, `${where}: the page opens on the outside, near the top, with no list above it`, JSON.stringify(first));
    const o = await aligned(p, "[data-quarters-outside]");
    chk(!o.bad.length && o.names.some((x) => x === "Go inside the Tent") && o.names.some((x) => /^Hut: [\d,]+ of 250 coins, ten days of practice earned$/.test(x)) && ["Door", "Roof", "Yard"].every((k) => o.names.some((x) => x.startsWith(`${k}: `))), `${where}: outside, the door, the Door, Roof and Yard, and the scaffolding are named buttons on their places, 44 px at least`, o.bad.concat(o.names).join(" | "));
    await p.locator("[data-quarters-in]").click();
    await p.waitForTimeout(700);
    await inHouse(p);
    await p.waitForFunction(() => { const e = document.querySelector("[data-quarters-room] .qworld"); return e && e.dataset.worldDrawn != null; }, null, { timeout: 15000 }).catch(() => {});
    const i = await p.locator(HOUSE).evaluate((el) => { const c = el.querySelector("canvas"), s = c.getBoundingClientRect(), t = el.closest(".qscene__stage").getBoundingClientRect(); return { name: el.getAttribute("aria-label"), drawn: (el.dataset.worldDrawn || "").split(" ").filter(Boolean).length, fit: s.width > t.width * 0.5 && s.width <= t.width + 1 && s.height <= t.height + 1 }; });
    const st = await p.evaluate(() => ({ hash: location.hash, out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden }));
    chk(st.hash === "#inside" && st.inn && !st.out, `${where}: the door takes you inside, and the address says #inside`, JSON.stringify(st));
    /* the Tent's house has the five places it holds (the Hut has twelve: section K); each is a named button, and the drawing fills the stage */
    chk(i.name === "Inside the Tent" && i.drawn >= 2 && i.fit, `${where}: inside, the Tent's room on its canvas, named, its things drawn, filling the stage and inside it`, JSON.stringify(i));
    /* the desk's choices beside its spot on a computer: dropped with the SVG's spots (the room has none); a place's choices open
       from its row in List view, as a sheet on a phone (below) */
    if (theme === "light" && width === 1440) {
      await p.goBack();
      await p.waitForTimeout(700);
      const back = await p.evaluate(() => ({ hash: location.hash, out: !document.querySelector("[data-quarters-outside]").hidden, inn: !document.querySelector("[data-quarters-room]").hidden }));
      chk(back.hash === "" && back.out && !back.inn, "the browser's Back steps outside", JSON.stringify(back));
    }
    if (theme === "light" && width === 390) {
      await more(p, "[data-quarters-listview]");
      await p.locator('[data-quarters-places] [data-place="desk"]').click();
      await p.waitForTimeout(250);
      const sh = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), r = d.getBoundingClientRect(); return { open: d.open, pop: d.classList.contains("is-pop"), bottom: Math.abs(r.bottom - innerHeight) <= 2 }; });
      chk(sh.open && !sh.pop && sh.bottom, "on a phone the choices rise as a sheet", JSON.stringify(sh));
      await p.keyboard.press("Escape");
      await more(p, "[data-quarters-listview]");
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(700);
      chk(await p.evaluate(() => location.hash === "" && !document.querySelector("[data-quarters-outside]").hidden), "Step outside brings the view out again");
      /* The keyboard's path: Enter on the door, Tab through the room in
         the order it is read, Escape out to the door. */
      await p.locator("[data-quarters-in]").focus();
      await p.keyboard.press("Enter");
      await p.waitForTimeout(700);
      chk(await p.evaluate(() => document.activeElement === document.querySelector("[data-quarters-room]")), "Enter on the door goes in, the focus on the room");
      /* Tab through the house (one stop for the grid, then Step outside) is held by section K */
      await p.keyboard.press("Escape");
      await p.waitForTimeout(700);
      chk(await p.evaluate(() => !document.querySelector("[data-quarters-room]").hidden && document.activeElement && document.activeElement.matches("[data-quarters-leave]")), "Escape moves the focus to Leave and stays inside (it never leaves the page or steps outside by itself)");
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(700);
      await p.locator("[data-quarters-in]").focus();
      /* List view, remembered in this browser. */
      await more(p, "[data-quarters-listview]");
      const lv = async () => p.evaluate(() => ({ pressed: document.querySelector("[data-quarters-listview]").getAttribute("aria-pressed"), scene: !document.querySelector("[data-quarters-scene]").hidden, list: !document.querySelector("[data-quarters-list]").hidden, rows: [...document.querySelectorAll("[data-quarters-places] button")].filter((b) => b.offsetParent).length }));
      const a = await lv();
      await p.reload({ waitUntil: "load" });
      await p.waitForTimeout(300);
      const b2 = await lv();
      chk(a.pressed === "true" && !a.scene && a.list && a.rows === 12 && JSON.stringify(a) === JSON.stringify(b2), "List view shows the twelve places as rows, and stays after a reload", JSON.stringify([a, b2]));
      await more(p, "[data-quarters-listview]");
      chk((await lv()).scene, "List view off brings the scene back");
    }
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/you/quarters/", { width: 390, reduced: true });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.locator("[data-quarters-in]").click();
    const r = await p.evaluate(() => ({ inn: !document.querySelector("[data-quarters-room]").hidden, out: !document.querySelector("[data-quarters-outside]").hidden, anims: document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(".qscene")).length }));
    chk(r.inn && !r.out && r.anims === 0, "with reduced motion the door goes in at once, with nothing moving", JSON.stringify(r));
    await ctx.close();
  }

  /* J. The living sky. */
  console.log("\n## J. The living sky, in a browser");
  const skyState = (p) => p.evaluate(() => {
    const sc = document.querySelector("[data-quarters-scene]"), L = document.querySelector(".qsky");
    const op = (sel) => { const e = L && L.querySelector(sel); return e ? +getComputedStyle(e).opacity : -1; };
    const hidden = document.querySelector("[data-quarters-outside] svg [data-sky]");
    const anims = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(".qscene"));
    return {
      sky: sc.dataset.sky, moon: sc.dataset.moon, lit: +sc.dataset.moonLit, up: sc.dataset.moonUp,
      layer: !!L && !L.hidden && getComputedStyle(L).display !== "none", bg: L ? L.style.background : "",
      stars: op(".qsky__stars"), sun: op("[data-sky-sun]"), moonOp: op("[data-sky-moon]"),
      artSkyHidden: !!hidden && getComputedStyle(hidden).display === "none",
      label: (document.querySelector(".quarters-outside__svg") || { getAttribute: () => "" }).getAttribute("aria-label"),
      running: anims.filter((a) => a.playState === "running").length, all: anims.length,
      transitions: L ? getComputedStyle(L.querySelector(".qsky__track")).transitionDuration : "",
    };
  });
  const NY = "America/New_York";
  for (const theme of ["light", "dark"]) for (const [want, t] of HOURS) {
    /* the living sky shows behind an outside that has a sky of its own to hide, which the Lighthouse does; the new drawings (Field, the Treehouse village, the Houseboat, the Mountain cabin and the Desert outpost) carry their own, so this part of the page is seen at a kind that still has today's */
    const { ctx, p } = await open(`/you/quarters/?qdate=2026-12-25&qtime=${t}`, { width: theme === "light" ? 390 : 1280, theme, tz: NY, seedWith: { own: ["q:kind-lighthouse"], quarters: { kind: "lighthouse" } } });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(150);
    const s2 = await skyState(p), n2 = nodeSky[want];
    const where = `${theme}, December 25 at ${t}`;
    chk(s2.layer && s2.artSkyHidden && s2.sky === want && /color-mix/.test(s2.bg), `${where}: the sky is ${want}, drawn behind the scene from the theme's paper`, JSON.stringify(s2));
    const lightOk = want === "day" ? s2.stars < 0.02 && s2.sun > 0.9 && s2.moonOp === 0 : want === "night" ? s2.stars > 0.98 && s2.sun === 0 : s2.stars < 0.9;
    chk(lightOk && s2.moon === n2.moon.name && Math.abs(s2.lit - n2.moon.lit) < 0.002 && (want !== "night" || (n2.moon.up && s2.moonOp > 0.9)), `${where}: stars ${s2.stars.toFixed(2)}, sun ${s2.sun.toFixed(2)}, the ${s2.moon} ${s2.moonOp > 0 ? "up" : "not shown"}`, JSON.stringify(s2));
    chk(new RegExp(`, ${({ dawn: "at dawn", day: "by day", dusk: "at dusk", night: "at night" })[want]}`).test(s2.label) && /Beacon|Day mark|Harbor|Lighthouse|Light station/.test(s2.label), `${where}: the outside's name says the hour and the step`, s2.label);
    if (want === "night" && theme === "light") {
      chk(s2.running > 20, `${where}: the stars twinkle (${s2.running} running)`);
      /* Hidden: everything in the scene stops, and starts again. */
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); });
      const hid = await skyState(p);
      await p.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" }); document.dispatchEvent(new Event("visibilitychange")); });
      const back = await skyState(p);
      chk(hid.running === 0 && hid.all > 20 && back.running > 20, `while the page is hidden nothing moves (${hid.all} paused), and it moves again on return`, JSON.stringify([hid.running, back.running]));
      /* Off screen: the same. */
      await p.evaluate(() => { document.body.style.paddingBottom = "4000px"; scrollTo(0, 3500); });
      await p.waitForTimeout(400);
      const away = await skyState(p);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(400);
      const near = await skyState(p);
      chk(away.running === 0 && near.running > 20, "while the scene is off screen nothing moves, and it moves again in view", JSON.stringify([away.running, near.running]));
      /* A shooting star, now and then: the first within half a minute. */
      const shot = await p.waitForSelector(".qsky__shoot", { state: "attached", timeout: 30000 }).then(() => true).catch(() => false);
      chk(shot, "a shooting star crosses the night sky within half a minute");
    }
    await ctx.close();
  }
  /* No band behind the new outside (release 399): the drawing has no sky of its own, and its box showed the stage's ground, a
     near-black band across a phone in the dark theme. Read from the screen's own pixels: where the drawing is empty sky (its
     left corners), the pixels just inside its box match those just outside it, above, below and beside, in both themes, by day,
     at dusk and at night, at 390 by 844, 844 by 390 and 1440 by 900. */
  {
    const sharp = (await import("sharp")).default;
    for (const theme of ["light", "dark"]) for (const [want, t] of HOURS.filter(([w]) => w !== "dawn")) {
      const { ctx, p } = await open(`/you/quarters/?qdate=2026-12-25&qtime=${t}`, { width: 390, theme, tz: NY, seedWith: { own: ["q:step-2", "q:step-3"] } });
      await p.waitForFunction(() => (document.querySelector("[data-quarters-outside-art]") || { dataset: {} }).dataset.outside === "iso", null, { timeout: 20000 }).catch(() => {});
      for (const [w, h] of [[390, 844], [844, 390], [1440, 900]]) {
        await p.setViewportSize({ width: w, height: h });
        await p.waitForTimeout(400);
        const { box, sky } = await p.evaluate(() => {
          const v = document.querySelector(".qscene__view--outside"), r = v.getBoundingClientRect(), cs = getComputedStyle(v);
          return { box: [r.left, r.top, r.right, r.bottom], sky: [cs.getPropertyValue("--q-sky").trim(), cs.getPropertyValue("--q-sky-low").trim()] };
        });
        const rgb = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null);
        const { data, info } = await sharp(await p.screenshot()).raw().toBuffer({ resolveWithObject: true });
        const px = (x, y) => { const i = (Math.round(y) * info.width + Math.round(x)) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
        const on = (x, y) => x >= 0 && y >= 0 && x < info.width && y < info.height;
        /* each pair: a point just inside the box's empty corner, and its neighbor just outside, where that lies on the screen */
        const [x0, y0, , y1] = box, d = 3, pairs = [];
        for (const [ix, iy, ox, oy] of [[x0 + d, y0 + d, x0 + d, y0 - d], [x0 + d, y1 - d, x0 + d, y1 + d], [x0 + d, y0 + d, x0 - d, y0 + d], [x0 + d, y1 - d, x0 - d, y1 - d]]) {
          if (on(ix, iy) && on(ox, oy)) pairs.push({ inside: px(ix, iy), outside: px(ox, oy) });
        }
        /* and the corners themselves are the sky the page sets around the drawing (at 1440 by 900 the drawing fills the window) */
        if (rgb(sky[0]) && on(x0 + d, y0 + d)) pairs.push({ inside: px(x0 + d, y0 + d), outside: rgb(sky[0]) });
        if (rgb(sky[1]) && on(x0 + d, y1 - d)) pairs.push({ inside: px(x0 + d, y1 - d), outside: rgb(sky[1]) });
        const worst = Math.max(...pairs.map((q) => Math.max(...q.inside.map((v, i) => Math.abs(v - q.outside[i])))));
        chk(pairs.length >= 2 && worst <= 3, `${theme}, ${want}, ${w} by ${h}: no band behind the outside: its empty sky meets the page's around it`, `${pairs.length} pairs, worst ${worst}: ${JSON.stringify(pairs[0])}`);
      }
      await ctx.close();
    }
  }
  /* The moon's phase on three dates, against the count above. */
  for (const m of MOONS) {
    const d = new Date(m.ms);
    const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const hm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    const { ctx, p } = await open(`/you/quarters/?qdate=${iso}&qtime=${hm}`, { width: 390, tz: "UTC", reseed: false });
    await p.waitForSelector(".quarters-outside__svg", { timeout: 10000 }).catch(() => {});
    const s3 = await skyState(p);
    chk(s3.moon === m.name && Math.abs(s3.lit - litAt(m.ms)) < 0.002, `the page's moon on ${iso}: ${s3.moon}, ${(s3.lit * 100).toFixed(1)} percent lit`, JSON.stringify(s3));
    await ctx.close();
  }
  /* Inside at night: the window shows the hour's sky; with less motion,
     a still frame, the right moon, nothing moving. */
  for (const reduced of [false, true]) {
    /* the Beach style is today's drawing of the Bungalow's outside, with the living sky behind it (the new drawing carries its own light) */
    const { ctx, p } = await open("/you/quarters/?qdate=2026-12-25&qtime=21:30#inside", { width: 390, reduced, tz: NY, seedWith: { own: ["q:step-2", "q:step-3", "q:pet-cat", "q:style-beach"], quarters: { style: { 3: "style-beach" } } } });
    await p.evaluate(async () => { const m = await import("/assets/js/social/my-quarters.js"); m.placeThing("pet", "pet-cat"); });
    await p.waitForTimeout(250);
    await inHouse(p);
    const w = await p.evaluate(() => { const v = document.querySelector("[data-quarters-room] .qworld"); return { night: !!v && v.dataset.worldTime === "night" }; });
    const s4 = await skyState(p);
    /* the lights' glow, once a CSS variable on the SVG, is painted on the canvas (quarters-items and the night check in K) */
    if (!reduced) chk(w.night, "inside at night: the room is painted by night", JSON.stringify({ ...w, running: s4.running }));
    else {
      await p.locator("[data-quarters-out]").click();
      await p.waitForTimeout(200);
      const s5 = await skyState(p);
      await p.waitForTimeout(1200);
      chk(s5.sky === "night" && s5.moon === nodeSky.night.moon.name && s5.moonOp > 0.9 && s5.all === 0 && s5.transitions === "0s" && !(await p.locator(".qsky__shoot").count()), "with reduced motion: a still frame of the night, the right moon, nothing moving, no shooting star", JSON.stringify(s5));
    }
    await ctx.close();
  }
  /* L. The Art place (release 253): its sheet, from its spot. The
     pictures first, under one row: Frame (its swatch and name, opening
     the frames as release 230's cards in a panel of the sheet, the free
     one yours, the Depot a link away) and Change the art, starting at
     Every day; the site's pictures as check boxes, each named in full; a
     search; and what is chosen hangs in the room, in the frame chosen. On
     a phone the row and the first pictures are on the first screen. At
     the Tent the sheet says it shows from the Hut. */
  {
    const QA = await import("../src/assets/js/engine/quarters-art.js");
    const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: ["q:step-2", "q:frame-oak"] } });
    await inHouse(p);
    chk(!(await drawnIn(p, "art-center", 2500)) && await p.locator(row("art")).count() === 1, "the Art place: a row of its own, and nothing hangs there at first");
    await pressPlace(p, "art");
    await p.waitForSelector("#quarters-art[open]", { timeout: 3000 }).catch(() => {});
    const a0 = await p.evaluate(() => {
      const d = document.getElementById("quarters-art");
      return {
        lead: d.querySelector("[data-quarters-art-lead]").textContent,
        order: [...d.querySelectorAll("[data-quarters-art-frame-open], [data-quarters-art-every], [data-quarters-art-search], [data-art-piece]")].slice(0, 4).map((e) => e.matches("[data-quarters-art-frame-open]") ? "frame" : e.matches("select") ? "every" : e.matches("[type=search]") ? "search" : "piece"),
        row: (() => { const a = d.querySelector("[data-quarters-art-frame-open]").getBoundingClientRect(), b = d.querySelector("[data-quarters-art-every]").getBoundingClientRect(); return Math.abs(a.top - b.top) < a.height; })(),
        btn: d.querySelector("[data-quarters-art-frame-open]").getAttribute("aria-label"), swatch: !!d.querySelector("[data-quarters-art-frame-swatch] svg path"),
        framesHidden: d.querySelector("[data-q-frames]").hidden,
        radios: [...d.querySelectorAll('[data-quarters-art-frames] input[type=radio]')].map((r) => `${r.value}:${r.checked}`),
        locked: [...d.querySelectorAll("[data-quarters-art-frames] [data-q-see]")].map((b) => `${b.dataset.qSee}:${b.querySelector(".qcard__badge").textContent.trim()}`),
        shop: (d.querySelector("[data-quarters-art-shop] a") || {}).getAttribute?.("href") || "",
        every: [...d.querySelectorAll("[data-quarters-art-every] option")].map((o) => o.textContent), value: d.querySelector("[data-quarters-art-every]").value,
        everyName: (d.querySelector("[data-quarters-art-every]").labels[0] || {}).textContent,
        cards: d.querySelectorAll("[data-art-piece]").length, imgs: d.querySelectorAll(".qcard--piece img").length,
        named: [...d.querySelectorAll(".qcard--piece")].every((c) => c.querySelector(".qcard__name").textContent.trim() && c.querySelector("input").labels[0] === c),
        count: d.querySelector("[data-quarters-art-count]").textContent, pop: d.classList.contains("is-pop"),
      };
    });
    const sold = Q.FRAMES.filter((f) => f.grade !== "free");
    chk(JSON.stringify(a0.order) === JSON.stringify(["frame", "every", "search", "piece"]) && a0.row && a0.btn === "Frame: Plain wood frame" && a0.swatch && a0.framesHidden, "the pictures come first, under one row of Frame, with its swatch and name, and Change the art", JSON.stringify(a0));
    await p.locator("#quarters-art [data-quarters-art-frame-open]").click();
    await p.waitForTimeout(150);
    const fp = await p.evaluate(() => { const d = document.getElementById("quarters-art"); return { panel: !d.querySelector("[data-q-frames]").hidden, main: !d.querySelector("[data-q-main]").hidden, focus: document.activeElement && document.activeElement.matches(".qframes__title") }; });
    chk(fp.panel && !fp.main && fp.focus, "Frame opens the frames in the sheet, the focus on its title", JSON.stringify(fp));
    chk(a0.lead === "" && JSON.stringify(a0.radios) === JSON.stringify(["frame-wood:true", "frame-oak:false"]) && JSON.stringify(a0.locked) === JSON.stringify(sold.filter((f) => f.id !== "frame-oak").map((f) => `${f.id}:${Q.priceOfKey(`q:${f.id}`)}`)) && a0.shop === "/town/depot/#depot-sec-q-art",
      "the Art sheet opens from its row; its frames: those you own as choices, the plain wood one chosen, the rest with their prices, and the Depot's frames a link away", JSON.stringify(a0));
    await p.locator('#quarters-art label.qcard:has(input[value="frame-oak"])').click();
    await p.waitForTimeout(150);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    const fb = await p.evaluate(() => { const d = document.getElementById("quarters-art"); return { open: d.open, main: !d.querySelector("[data-q-main]").hidden, focus: document.activeElement && document.activeElement.matches("[data-quarters-art-frame-open]"), name: d.querySelector("[data-quarters-art-frame-name]").textContent }; });
    chk(fb.open && fb.main && fb.focus && fb.name === "Dark oak frame", "a frame chosen, Escape goes back to the pictures, the focus on Frame, which names it", JSON.stringify(fb));
    chk(JSON.stringify(a0.every) === JSON.stringify(["Never", "Each visit", "Every hour", "Every day"]) && a0.value === "day" && /Change the art/.test(a0.everyName), "Change the art: Never, Each visit, Every hour and Every day, on from the start at Every day", JSON.stringify(a0));
    chk(a0.cards === QA.ART_PIECES.length && a0.imgs === a0.cards && a0.named && /^None chosen yet/.test(a0.count), `every one of the site's ${QA.ART_PIECES.length} pictures is a card with its small picture and its name, none chosen yet`, JSON.stringify(a0));
    const [p1, p2] = [QA.ART_PIECES[0], QA.ART_PIECES[1]];
    await p.locator(`#quarters-art label[data-piece="${p1.id}"]`).click();
    await p.locator(`#quarters-art label[data-piece="${p2.id}"]`).click();
    await p.waitForTimeout(200);
    const a1 = await p.evaluate(() => ({ ring: [...document.querySelectorAll("#quarters-art .qcard--piece")].filter((c) => c.querySelector("input:checked")).every((c) => getComputedStyle(c).boxShadow !== "none" && getComputedStyle(c.querySelector(".qcard__check")).display !== "none"), count: document.querySelector("[data-quarters-art-count]").textContent, label: document.getElementById("quarters-describe").textContent, note: document.getElementById("quarters-status").textContent }));
    const up = QA.pieceNow({ pieces: [p1.id, p2.id], every: "day" }, new Date());
    chk(a1.ring && /^2 chosen\. They take turns/.test(a1.count) && a1.label.includes(`On the wall: ${QA.pieceLabel(up)}, in the dark oak frame.`) && / added\. 2 pictures take turns in the frame\.$/.test(a1.note),
      "two pictures chosen, ringed and ticked, hang in turn in the dark oak frame, and the room's description says which is up", JSON.stringify(a1));
    await p.fill("#quarters-art [data-quarters-art-search]", "cezanne");
    const s1 = await p.evaluate(() => [...document.querySelectorAll("#quarters-art .qcard--piece")].filter((c) => !c.hidden).map((c) => c.textContent));
    chk(s1.length > 0 && s1.length < a0.cards && s1.every((t) => /C.zanne/.test(t)), "the search finds a painter's pictures, accents or none", s1.length);
    await p.fill("#quarters-art [data-quarters-art-search]", "");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    chk(await p.evaluate(() => !document.getElementById("quarters-art").open && document.activeElement && document.activeElement.dataset.place === "art"), "Escape closes the sheet, the focus back on the Art row");
    await more(p, "[data-quarters-listview]");
    chk(await drawnIn(p, "art-center"), "back in the room, the picture hangs at the Art place, drawn");
    await p.setViewportSize({ width: 390, height: 844 });
    await pressPlace(p, "art");
    await p.waitForTimeout(400);
    const ph = await p.evaluate(() => { const d = document.getElementById("quarters-art"), r = d.querySelector(".qart-bar").getBoundingClientRect(), c = d.querySelector(".qcard--piece").getBoundingClientRect(); return { pop: d.classList.contains("is-pop"), bar: r.bottom <= innerHeight, card: c.top < innerHeight - 40 }; });
    chk(!ph.pop && ph.bar && ph.card, "on a phone the sheet's first screen shows the row and the first pictures", JSON.stringify(ph));
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 360, height: 780 });
    await pressPlace(p, "art");
    await p.waitForTimeout(300);
    const cut = await p.evaluate(() => [...document.querySelectorAll("#quarters-art .qcard__name, #quarters-art .qcard__by, #quarters-art .qart-every__label, #quarters-art .qart-frame-btn__name")].filter((l) => { const cs = getComputedStyle(l); return cs.textOverflow === "ellipsis" || l.scrollWidth > l.clientWidth + 1; }).map((l) => l.textContent).slice(0, 5));
    chk(!cut.length, "at 360 px every picture's name and painter in the Art sheet wraps, never cut", cut.join(" | "));
    await p.keyboard.press("Escape");
    await ctx.close();
    /* the Tent has no wall for art to press, so its row in List view opens the sheet */
    const t2 = await open("/you/quarters/", { width: 390 });
    await more(t2.p, "[data-quarters-listview]");
    await t2.p.locator('[data-quarters-places] [data-place="art"]').click();
    await t2.p.waitForTimeout(250);
    chk((await t2.p.locator("#quarters-art [data-quarters-art-lead]").textContent()) === "The Tent has no wall for art yet: what you choose shows from the Hut.", "at the Tent the Art sheet says the art shows from the Hut");
    await t2.ctx.close();
  }
  /* M. The room shows your practice (release 299): the calendar from
     the Tent, today's mission card from the Bungalow, each named, and
     the room's own name says so. */
  for (const [own, calendar, mission] of [[[], true, false], [["q:step-2"], true, false], [["q:step-2", "q:step-3"], true, true], [["q:step-2", "q:step-3", "q:step-4", "q:step-5"], true, true]]) {
    const step = own.length + 1, where = `step ${step}`;
    const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own } });
    await inHouse(p);
    const r = { label: await said(p), today: new Date().getDate() };
    const want = Math.min(r.today, 22);
    chk(r.label.includes(`A calendar marks ${want} ${want === 1 ? "day" : "days"} practiced this month.`), `${where}: the description says the calendar marks each of the ${want} days practiced this month`, JSON.stringify(r));
    chk((r.label || "").includes(`A calendar marks ${want} ${want === 1 ? "day" : "days"} practiced this month.`) && (mission ? /Today's mission: (\d of \d done|done)\./.test(r.label) : !/Today's mission/.test(r.label)), `${where}: the room's name carries the calendar's sentence${mission ? " and the mission's" : ", and no mission"}`, r.label);
    chk(!/\bmissed\b|\bmiss\b|\blost\b|skipped/i.test(r.label), `${where}: the room's name never speaks of a loss`);
    await ctx.close();
  }
  /* O. Your bests and your reading (release 300): plaques on the trophy
     shelf and a ribbon in the book in progress, each named by its
     sentence; the room's name carries them; pressing the shelf and the
     library still opens their sheets, each with one link that leads on
     (the achievements; the reader at the saved place); a visitor sees
     bests only when the profile shows them, and never the ribbon. */
  {
    const TB = { "time:60|en-1k|-|standard|qwerty": { wpm: 72, acc: 97, at: "2026-12-01T10:00:00Z" }, "time:15|en-1k|-|standard|qwerty": { wpm: 81, acc: 96, at: "2026-12-01T10:00:00Z" }, "words:25|en-1k|-|standard|qwerty": { wpm: 64, acc: 98, at: "2026-12-01T10:00:00Z" } };
    const RD = { "book:pride-and-prejudice": { at: "2026-12-02T10:00:00Z", ch: 3, para: 4 } };
    const LINES = ["Your best is 81 wpm in the 15-second test.", "Your best is 72 wpm in the 60-second test.", "Your best is 64 wpm in the 25-word test."];
    const RIBBON = "A ribbon marks your place in the book you are reading.";
    /* the shelf's plaques and the book's ribbon are said by the house's description (its first sentences are the room's name) */
    const read = async (p) => { const label = await said(p); return { label, n: LINES.filter((l) => label.includes(l)).length, rib: label.includes(RIBBON) }; };
    const hut = ["q:step-2", "q:step-3", "q:step-4"];
    {
      const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: hut, testBests: TB, reading: RD } });
      await inHouse(p);
      const r = await read(p);
      chk(r.n === 3 && LINES.map((l) => r.label.indexOf(l)).every((x, i, a) => x >= 0 && (i === 0 || x > a[i - 1])), "step 4: three bests stand on the trophy shelf, each said by its sentence, in the standard order", JSON.stringify(r));
      chk(r.rib, "step 4: a ribbon hangs from a book of the library, said by its sentence", JSON.stringify(r));
      chk(!/\bmissed\b|\blost\b|never set/i.test(r.label), "the room's description never speaks of a loss");
      /* the trophy shelf: its sheet, with one link to the achievements */
      await pressPlace(p, "shelf");
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const sh = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]), choices: d.querySelectorAll("[data-quarters-choices] .qcard").length }; });
      chk(sh.open && sh.title === "Trophy shelf" && sh.choices > 0 && sh.links.length === 1 && sh.links[0][1] === "/stats/#achievements" && sh.links[0][0] === "See your achievements", "pressing the trophy shelf still opens its sheet, with one link to your achievements", JSON.stringify(sh));
      await p.locator("#quarters-sheet a.qsheet__go").click();
      await p.waitForURL(/\/stats\/#achievements$/, { timeout: 8000 }).catch(() => {});
      chk(/\/stats\/#achievements$/.test(p.url()), "the link opens Stats at the achievements", p.url());
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: hut, testBests: TB, reading: RD } });
      await inHouse(p);
      await pressPlace(p, "library");
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const lb = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]), choices: d.querySelectorAll("[data-quarters-choices] .qcard").length }; });
      chk(lb.open && lb.title === "Library shelf" && lb.choices > 0 && lb.links.length === 1 && lb.links[0][0] === "Open your book at your place" && lb.links[0][1] === "/read/?book=pride-and-prejudice&zen=1", "pressing the library shelf with a book in progress still opens its sheet, with one link that opens the reader at your place", JSON.stringify(lb));
      await p.locator("#quarters-sheet a.qsheet__go").click();
      await p.waitForURL(/\/read\/\?book=pride-and-prejudice/, { timeout: 8000 }).catch(() => {});
      chk(/\/read\/\?book=pride-and-prejudice/.test(p.url()), "the link opens the reader on that book", p.url());
      await ctx.close();
    }
    {
      /* the keyboard's place is the bench: its sheet opens the workbench (after release 327) */
      const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: hut } });
      await inHouse(p);
      await pressPlace(p, "keyboard");
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const kb = await p.evaluate(() => { const d = document.getElementById("quarters-sheet"), a = [...d.querySelectorAll("[data-quarters-sheet-foot] a.qsheet__go")]; return { open: d.open, title: document.getElementById("quarters-sheet-title").textContent, links: a.map((x) => [x.textContent, x.getAttribute("href")]) }; });
      chk(kb.open && kb.title === "Keyboard" && kb.links.length === 1 && kb.links[0][0] === "Build your keyboard" && kb.links[0][1] === "/keyboard/", "pressing the keyboard's place opens its sheet, with one link to the workbench", JSON.stringify(kb));
      await ctx.close();
    }
    {
      /* no book in progress: no ribbon, no link; the shelf's link stays */
      const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: hut, testBests: TB } });
      await inHouse(p);
      const r = await read(p);
      await pressPlace(p, "library");
      await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 4000 }).catch(() => {});
      const n = await p.locator("#quarters-sheet a.qsheet__go").count();
      chk(!r.rib && !r.label.includes("ribbon") && n === 0, "with no book in progress there is no ribbon said and the library's sheet has no link", JSON.stringify([r.rib, n]));
      await ctx.close();
    }
    {
      /* the Tent has no shelf and no library; a full shelf has no room */
      const t = await open("/you/quarters/#inside", { width: 1280, seedWith: { testBests: TB, reading: RD } });
      await inHouse(t.p);
      const rt = await read(t.p);
      chk(rt.n === 0 && !rt.rib && !/Your best is|ribbon/.test(rt.label), "at the Tent no best and no ribbon is said", JSON.stringify(rt));
      await t.ctx.close();
      const f = await open("/you/quarters/#inside", { width: 1280, seedWith: { own: ["q:step-2"], achievements: ["days-10", "days-30", "days-100"], testBests: TB, reading: RD } });
      await inHouse(f.p);
      const rf = await read(f.p);
      chk(rf.n === 0 && rf.rib && !/Your best is/.test(rf.label), "a Hut shelf full of its three trophies has no room for a plaque and says none, and the ribbon still hangs", JSON.stringify(rf));
      await f.ctx.close();
    }
    {
      /* a visitor's room, drawn by the page's own code */
      const { ctx, p } = await open("/you/quarters/", { width: 1280 });
      const v = await p.evaluate(async () => {
        const PR = await import("/assets/js/quarters/public-room.js");
        const q = { kind: "field", step: 4, places: {} }, bests = { "time:60": { wpm: 72.4, acc: 97 }, "time:15": { wpm: 80, acc: 95 } };
        const on = PR.publicRoom(q, { achievements: 1, handle: "QuietOtter", bests }), off = PR.publicRoom(q, { achievements: 1, handle: "QuietOtter", bests: null });
        const n = (r, k) => (r.svg.match(new RegExp(`data-q-fixed="${k}"`, "g")) || []).length;
        const lab = (r) => (r.svg.match(/aria-label="([^"]*)"/) || [0, ""])[1];
        return { onN: n(on, "best"), offN: n(off, "best"), ribbon: n(on, "ribbon") + n(off, "ribbon"), label: lab(on), offLabel: lab(off), link: /\/read\//.test(on.svg + on.label) };
      });
      chk(v.onN === 2 && v.label.includes("QuietOtter's best is 80 wpm in the 15-second test.") && v.label.includes("QuietOtter's best is 72.4 wpm in the 60-second test."), "a visitor sees the bests a profile shows, in the standard order, named in the room's name", JSON.stringify(v));
      chk(v.offN === 0 && !/best is/.test(v.offLabel), "with Show my records off, a visitor's room has no plaque and no sentence", JSON.stringify(v));
      chk(v.ribbon === 0 && !v.link, "a visitor never sees the reading ribbon or a link to the reader", JSON.stringify(v));
      await ctx.close();
    }
  }

  /* ---------------------------------------------------------------- K */
  console.log("\n## K. The house, the inside, in a browser");
  /* The inside is the room on its canvas (plans/world.md, phase 2). Dropped with the SVG grid of places (December 9, 2026):
       - the grid's keys (Right, Left, Home, End, Control+Home, Control+End, PageDown, PageUp, Down, Up), its Tab stop following the
         focus, its focus ring and the 24 px size of each place: the room has no places to step between; it is one Tab stop, walked
         with the arrow keys (npm run quarters-arrange and screen-reader drive that);
       - Enter on a place opening its sheet, and Escape back to the place: a place's choices open from its row in List view, which
         is checked here instead;
       - the dots that Hide spots hid: the room draws none, and Hide spots is not shown inside;
       - the description naming each room's places ("Main room: ..."), which the grid's places wrote; it names the house first;
       - the Art sheet and the desk's sheet opening beside their spots on a computer: they open from List view's rows;
       - each framed room showing whole with a 4 px margin, and the rooms out of focus dimmed: both were measured on the SVG's own
         room groups, which the canvas does not have;
       - the lamp's pool counted as SVG elements, and the keyboard's colors and underglow read from the SVG's style: the canvas
         paints them, so the night is checked by the canvas's own pixels and the keyboard and the pet by what the room drew. */
  {
    const ROOM = "[data-quarters-room] .qworld";
    /* the room is up: every picture painted (data-world-drawn), and no reframe's moving copy over it */
    const roomUp = (p, ms = 20000) => p.waitForFunction(() => { const e = document.querySelector("[data-quarters-room] .qworld"), c = e && e.querySelector("canvas"); return !!(c && e.dataset.worldDrawn != null && c.style.visibility !== "hidden" && e.querySelectorAll("canvas").length === 1); }, null, { timeout: ms }).catch(() => {});
    const active = (p) => p.evaluate(() => { const a = document.activeElement; if (!a) return ""; if (a.classList.contains("qworld")) return "room-canvas"; if (a.id === "quarters-more") return "more"; if (a.hasAttribute("data-opens") && a.classList.contains("qbar__help")) return "help"; return a.dataset.quartersTurn ? `turn:${a.dataset.quartersTurn}` : a.hasAttribute("data-quarters-out") ? "out" : a.hasAttribute("data-quarters-room-btn") ? "room" : a.hasAttribute("data-world-arrange") ? "arrange" : a.hasAttribute("data-quarters-spots-toggle") ? "spots" : a.dataset.place ? `row:${a.dataset.place}` : a.tagName.toLowerCase(); });
    /* the canvas's picture, as a short signature of its size and a grid of its pixels */
    const pic = (p) => p.evaluate(() => {
      const c = document.querySelector("[data-quarters-room] .qworld canvas");
      if (!c || !c.width || c.style.visibility === "hidden" || c.parentElement.querySelectorAll("canvas").length > 1) return ""; // a reframe's moving copy is up
      const x = c.getContext("2d"), d = x.getImageData(0, 0, c.width, c.height).data;
      let h = 0;
      for (let j = 1; j < 24; j++) for (let i = 1; i < 24; i++) { const o = ((Math.floor((c.height * j) / 24) * c.width) + Math.floor((c.width * i) / 24)) * 4; h = (h * 31 + d[o] * 7 + d[o + 1] * 3 + d[o + 2]) >>> 0; }
      return `${c.width}x${c.height}:${h}`;
    });
    /* the picture after an action that paints the room again: the gate takes the room's mark down, acts, and waits for the room
       to put it back once it has painted (room-page.js), so no fixed wait is needed */
    const repainted = async (p, act) => { await p.evaluate(() => { const e = document.querySelector("[data-quarters-room] .qworld"); if (e) delete e.dataset.worldDrawn; }); await act(); await roomUp(p); return pic(p); };
    const still = async (p) => { await roomUp(p); return pic(p); };
    const roomName = (p) => p.locator("[data-quarters-room-name]").textContent();
    const chooseRoom = pickRoom;
    for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/you/quarters/#inside", { width, theme, seedWith: { own: ["q:step-2", "q:step-3"] } });
      await roomUp(p);
      const one = await p.evaluate(() => ({ canvas: document.querySelectorAll("[data-quarters-room] .qworld canvas").length, stops: document.querySelectorAll('[data-quarters-room] [tabindex="0"]').length, grid: document.querySelectorAll("svg[data-quarters-grid]").length, spots: document.querySelectorAll("[data-quarters-spots] .qspot").length, label: (document.querySelector("[data-quarters-room] .qworld") || { getAttribute: () => "" }).getAttribute("aria-label") }));
      chk(one.canvas === 1 && one.stops === 1 && !one.grid && !one.spots && /^Inside the /.test(one.label || ""), `${where}: the room is on its canvas, one Tab stop, named, with no grid and no spots`, JSON.stringify(one));
      /* Tab order: the room, then Step outside, then More (the turns, Arrange, How quarters work and the rest are rows of More, release 396); Hide spots is not shown inside */
      await p.focus(ROOM);
      const order = [];
      for (let i = 0; i < 2; i++) { await p.keyboard.press("Tab"); order.push(await active(p)); }
      chk(JSON.stringify(order) === JSON.stringify(["out", "more"]), `${where}: Tab runs from the room to Step outside and More`, order.join());
      chk(await p.locator("[data-quarters-spots-toggle]").isHidden(), `${where}: Hide spots is not shown inside, where there are no spots`);
      await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Shift+Tab");
      chk((await active(p)) === "room-canvas", `${where}: and Shift+Tab goes back to the room`, await active(p));
      /* the arrow keys walk, and the room says where the gorilla is */
      let heard = "";
      for (const k of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) {
        await p.keyboard.down(k); await p.waitForTimeout(350); await p.keyboard.up(k); await p.waitForTimeout(150);
        heard = await p.evaluate(() => { const r = document.querySelector("[data-quarters-room] .qworld"); const l = r && r.parentElement.querySelector("[aria-live]"); return l ? l.textContent : ""; });
        if (heard) break;
      }
      chk(/^(Beside the|In the) /.test(heard), `${where}: the arrow keys walk, and the room says what is beside or which room it is`, heard);
      /* a turn (a row of More) paints the next view, keeps the room named, and gives the focus back to More */
      const v0 = await still(p), r0 = await roomName(p);
      const v1 = await repainted(p, () => more(p, '[data-quarters-turn="1"]'));
      chk(v1 && v1 !== v0 && (await active(p)) === "more" && (await roomName(p)) === r0, `${where}: a turn paints the next view, keeps the room, and leaves the focus on More`, `${v0} -> ${v1} ${await active(p)}`);
      let v4 = "";
      for (let i = 0; i < 3; i++) v4 = await repainted(p, () => more(p, '[data-quarters-turn="1"]'));
      chk(v4.split(":")[0] === v0.split(":")[0], `${where}: four turns come back to the first view's frame`, `${v0} ${v4}`);
      chk((await repainted(p, () => more(p, '[data-quarters-turn="-1"]'))) !== v4, `${where}: Turn left goes the other way`);
      await repainted(p, () => more(p, '[data-quarters-turn="1"]'));
      /* the Room menu reframes the camera */
      await more(p, "[data-quarters-room-open]");
      const items = await p.locator("#quarters-pick .more-menu__item").evaluateAll((els) => els.map((e) => e.textContent));
      const ids = await p.locator("#quarters-pick [data-room-id]").evaluateAll((els) => els.map((e) => e.dataset.roomId).filter(Boolean));
      await p.keyboard.press("Escape");
      chk(items[0] === "Whole house" && ids.length >= 2 && items.length === 2 + ids.length && items[items.length - 1] === "Describe the room", `${where}: the Room menu lists Whole house, then each room, then Describe the room`, items.join());
      chk((await active(p)) === "more" && await p.locator("#quarters-pick").isHidden(), `${where}: Escape closes it and the focus is on More again`, await active(p));
      const frameNow = await repainted(p, () => pickRoom(p, ids[0]));
      const whole = await repainted(p, () => pickRoom(p, ""));
      chk(whole !== frameNow && (await roomName(p)) === "Room: Whole house", `${where}: Whole house reframes the camera`, `${frameNow} -> ${whole}`);
      const second = await repainted(p, () => pickRoom(p, ids[1]));
      chk(second !== whole && /^Room: /.test(await roomName(p)) && (await roomName(p)) !== "Room: Whole house", `${where}: a room reframes the camera, and the Room row names it`, `${whole} -> ${second}`);
      /* Describe: the last row of the Room menu, reached by the keys alone, named for a reader */
      await more(p, "[data-quarters-room-open]");
      const rowsN = await p.locator("#quarters-pick .more-menu__item").count();
      for (let i = 0; i < rowsN - 1; i++) await p.keyboard.press("ArrowDown");
      const onRow = await p.evaluate(() => { const a = document.activeElement; return { name: a.textContent.trim(), has: a.hasAttribute("data-quarters-describe-btn"), exp: a.getAttribute("aria-expanded"), ctl: a.getAttribute("aria-controls") }; });
      chk(onRow.has && onRow.name === "Describe the room" && onRow.exp === "false" && onRow.ctl === "quarters-describe", `${where}: the arrow keys reach Describe the room, the Room menu's last row, closed and naming what it shows`, JSON.stringify(onRow));
      await p.keyboard.press("Enter");
      await p.waitForTimeout(100);
      chk(await p.locator("[data-quarters-describe-btn]").getAttribute("aria-expanded") === "true", `${where}: choosing it opens the description, and the row says so`);
      await p.keyboard.press("Escape");
      const dtext = await p.locator("#quarters-describe").textContent();
      chk(await p.locator("#quarters-describe").isVisible() && /^Your quarters, the Bungalow\./.test(dtext), `${where}: Describe the room opens the description, which names the house first`, dtext.slice(0, 160));
      /* List view: every place as a row; the desk's row opens its sheet, and Escape gives the focus back to the row */
      await more(p, "[data-quarters-listview]");
      chk(await p.locator("[data-quarters-list]").isVisible() && await p.locator("[data-quarters-scene]").isHidden() && await p.locator("[data-quarters-places] button").count() >= 12, `${where}: List view lists every place`);
      await p.locator('[data-quarters-places] [data-place="desk"]').click();
      await p.waitForSelector("#quarters-sheet[open]", { timeout: 4000 }).catch(() => {});
      chk(await p.locator("#quarters-sheet[open]").count() === 1 && /Desk/.test(await p.locator("#quarters-sheet-title").textContent()), `${where}: the desk's row opens the desk's sheet`);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(150);
      chk((await active(p)) === "row:desk" && await p.locator("#quarters-sheet[open]").count() === 0, `${where}: Escape closes it and the focus is on the desk's row again`, await active(p));
      await more(p, "[data-quarters-listview]");
      await roomUp(p);
      chk(await p.locator("[data-quarters-scene]").isVisible() && await p.locator(`${ROOM} canvas`).isVisible(), `${where}: and the room comes back from it`);
      await ctx.close();
    }
    /* night by the clock, under both themes: the room's own pixels, by day and at night */
    {
      const tone = async (theme, time) => {
        const { ctx, p } = await open(`/you/quarters/?qtime=${time}#inside`, { width: 1280, theme, reduced: true, seedWith: { own: ["q:step-2", "q:step-3"] } });
        await roomUp(p);
        const r = await p.evaluate(() => {
          const c = document.querySelector("[data-quarters-room] .qworld canvas"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
          const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
          let sum = 0, n = 0;
          for (let o = 0; o < d.length; o += 4 * 7) { if (d[o + 3] < 250) continue; sum += 0.2126 * lin(d[o]) + 0.7152 * lin(d[o + 1]) + 0.0722 * lin(d[o + 2]); n++; }
          return { lum: n ? sum / n : null, n };
        });
        await ctx.close();
        return r;
      };
      const ld = await tone("light", "12:00"), ln = await tone("light", "23:30"), dd = await tone("dark", "12:00"), dn = await tone("dark", "23:30");
      chk(ld.lum && ln.lum && ln.lum < ld.lum * 0.7, "under the light theme the room sinks at night: its painted pixels are darker than by day", JSON.stringify([ld, ln]));
      chk(dd.lum && dn.lum && dd.lum < ld.lum * 0.7 && Math.abs(dn.lum - dd.lum) < dd.lum * 0.35, "under the dark theme the room wears the night tones by day too, and changes little at night (its lights come on)", JSON.stringify([dd, dn]));
    }
    /* the controls over the room: at 390 px, Leave, Step outside and More show, inside the window, as icons alone (release 396) */
    {
      const { ctx, p } = await open("/you/quarters/#inside", { width: 390, seedWith: { own: ["q:step-2", "q:step-3", "q:step-4", "q:step-5"] } });
      await roomUp(p);
      const bar = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
        const els = [...document.querySelectorAll("[data-quarters-leave], [data-quarters-out], #quarters-more")];
        const seen = els.filter((e) => e.getClientRects().length), inside = seen.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= vw && r.top >= 0 && r.bottom <= vh; });
        const rows = seen.filter((e) => !e.matches("[data-quarters-leave]")).length;
        return { n: seen.length, inside, rows, wide: document.documentElement.scrollWidth - vw };
      });
      chk(bar.n === 3 && bar.inside && bar.wide <= 0, "at 390 px Leave, Step outside and More are over the room, inside the window, with nothing running off the side", JSON.stringify(bar));
      const names = await p.locator("[data-quarters-turn]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
      chk(names.join() === "Turn left,Turn right", "and the two turns, rows of More, are still named Turn left and Turn right", names.join());
      await ctx.close();
    }
    /* nothing moves under reduced motion */
    {
      const { ctx, p } = await open("/you/quarters/#inside", { width: 1280, reduced: true, seedWith: { own: ["q:step-2", "q:step-3"] } });
      await roomUp(p);
      const a = await repainted(p, () => chooseRoom(p, "main"));
      await p.evaluate(() => { window.__copy = false; new MutationObserver(() => { if (document.querySelectorAll("[data-quarters-room] .qworld canvas").length > 1) window.__copy = true; }).observe(document.querySelector("[data-quarters-room] .qworld"), { childList: true }); });
      const soon = await repainted(p, () => chooseRoom(p, ""));
      await p.waitForTimeout(500);
      const later = await pic(p), copy = await p.evaluate(() => window.__copy);
      chk(soon !== a && soon === later && !copy, "reduced motion: the camera jumps to its frame, with no moving copy, and nothing moves after", `${a} ${soon} ${later} ${copy}`);
      await ctx.close();
    }
    /* the keyboard on the desk and the pet in its place (WQ10 phase 6): each is a chunk fetched once, and only when the room shows it */
    {
      const OWN = ["q:step-2", "q:step-3", "q:step-4", "q:step-5"];
      const chunks = (p) => p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name.replace(location.origin, "").replace(/\?.*$/, "")).filter((n) => /\/quarters\/iso\/(keyboards|pets)\.js$/.test(n)));
      const count = (list, re) => list.filter((n) => re.test(n)).length;
      const drawn = (p) => p.evaluate(() => ((document.querySelector("[data-quarters-room] .qworld") || {}).dataset || {}).worldDrawn || "");
      const build = { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["keyboard-mat-navy", "keyboard-cable-red", "keyboard-rest-leather"], settings: { underglow: "blue" } }] };
      const seedBoth = { own: [...OWN, "keyboard-form-full", "keyboard-mat-navy", "keyboard-cable-red", "keyboard-rest-leather", "q:animal-dog", "q:home-crate"], places: { keyboard: "keyboard-form-full", pet: "animal-dog" }, keyboard: build, pets: { dog: { home: "crate", cloth: "blue" } } };
      const pics = {};
      for (const theme of ["light", "dark"]) {
        const { ctx, p } = await open("/you/quarters/?qtime=12:00#inside", { width: 1280, theme, reduced: true, seedWith: seedBoth });
        await roomUp(p);
        const got = await chunks(p), ids = (await drawn(p)).split(" ");
        chk(count(got, /\/iso\/keyboards\.js$/) === 1 && count(got, /\/iso\/pets\.js$/) === 1, `${theme}: with a desk keyboard and a pet placed, the page loads exactly one keyboards chunk and one pets chunk`, got.join(" "));
        chk(ids.includes("hero-desk") && ids.includes("animal-dog"), `${theme}: the room draws the desk, with its keyboard, and the pet in its place`, ids.join(" "));
        pics[theme] = await pic(p);
        await ctx.close();
      }
      chk(pics.light && pics.dark && pics.light !== pics.dark, "the light and the dark theme paint the room differently", JSON.stringify(pics));
      {
        const { ctx, p } = await open("/you/quarters/?qtime=12:00#inside", { width: 1280, reduced: true, seedWith: { own: OWN } });
        await roomUp(p);
        const got = await chunks(p);
        chk(!got.length, "a person with no desk keyboard and no pet loads neither chunk", got.join(" "));
        await ctx.close();
      }
      {
        const { ctx, p } = await open("/you/quarters/?qtime=12:00#inside", { width: 1280, reduced: true, seedWith: { own: ["q:step-2", "keyboard-form-full", "q:animal-dog"], places: { keyboard: "keyboard-form-full", pet: "animal-dog" } } });
        await roomUp(p);
        const got = await chunks(p);
        chk(count(got, /keyboards/) === 0 && count(got, /\/iso\/pets\.js$/) === 1, "at the Hut, where the desk has no keyboard place, only the pets load", got.join(" "));
        await ctx.close();
      }
      /* a chunk that fails to load leaves the room drawn, with no error */
      {
        const c2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce" });
        await c2.route(/\/quarters\/iso\/(keyboards|pets)\.js/, (r) => r.abort());
        const q2 = await c2.newPage();
        const errs = [];
        q2.on("pageerror", (e) => errs.push(String(e)));
        await q2.goto(`${B}/privacy/`, { waitUntil: "load" });
        await seed(q2, seedBoth);
        await q2.goto(`${B}/you/quarters/?qtime=12:00#inside`, { waitUntil: "load" });
        await roomUp(q2);
        const ids = (await drawn(q2)).split(" ");
        chk(ids.includes("hero-desk") && !errs.length, "a chunk that fails to load leaves the room drawn, the desk in it, and no error", `${ids.length} ${errs.join()}`);
        await c2.close();
      }
    }
    /* the outside view alone fetches nothing for the inside; opening Inside loads the room, and ?iso=1 in the address changes nothing */
    {
      const { ctx, p } = await open("/you/quarters/", { width: 1280, seedWith: { own: ["q:kind-lighthouse", "q:step-2"] } }); // another kind keeps today's outside; Field's steps draw their own (section M)
      await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, quarters: { ...(x.preferences.quarters || {}), kind: "lighthouse" } }; return x; }); });
      await p.goto(B + "/you/quarters/", { waitUntil: "load" });
      await p.waitForSelector("[data-quarters-in]", { state: "attached", timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(800);
      const inside = () => p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /\/quarters\/iso\/|\/assets\/world\//.test(n)));
      const before = await inside();
      await p.locator("[data-quarters-in]").click();
      await roomUp(p);
      const after = await inside();
      const there = await p.evaluate(() => ({ canvas: document.querySelectorAll("[data-quarters-room] .qworld canvas").length, turns: document.querySelectorAll("[data-quarters-turn]").length, flat: document.querySelectorAll("[data-quarters-art] svg").length }));
      chk(!before.length && after.length > 0 && there.canvas === 1 && there.turns === 2 && there.flat === 0, "the outside view requests nothing for the inside until Inside is opened, and Inside is the room: a canvas and two turns", `${before.length} ${after.length} ${JSON.stringify(there)}`);
      await ctx.close();
    }
    {
      const { ctx, p } = await open("/you/quarters/?iso=1#inside", { width: 1280, seedWith: { own: ["q:step-2", "q:step-3"] } });
      await roomUp(p);
      chk(await p.locator(`${ROOM} canvas`).count() === 1, "?iso=1 in the address does nothing: the page is the same room", "");
      await ctx.close();
    }
  }

  /* M. Field's outside in the new drawing (WQ10 phase 7, plans/wq10-phase7-outside.md). At every step (1 to 5, the Tent to
     Field headquarters) with no style chosen, the outside is the art's own drawing: the three places and the way in are working spots, the scaffolding
     stands there when there is a next step, the clock sets day, dusk or night, both themes read, nothing moves with
     reduced motion, no text is cut off, and the drawing stays under the element budget in every season. Every other
     kind keeps today's outside and fetches nothing under /quarters/iso/. */
  console.log("\n## M. Field's outside in the new drawing, in a browser");
  {
    const OWN = (n) => [2, 3, 4, 5].filter((k) => k <= n).map((k) => `q:step-${k}`);
    const NAME = { 1: "Tent", 2: "Hut", 3: "Bungalow", 4: "Lodge", 5: "Field headquarters" }, NEXT = { 1: "Hut", 2: "Bungalow", 3: "Lodge", 4: "Field headquarters" }, STEPS5 = [1, 2, 3, 4, 5];
    const info = (p) => p.evaluate(() => {
      const art = document.querySelector("[data-quarters-outside-art]"), svg = art.querySelector("svg"), g = svg && svg.querySelector("g.ox"), stage = document.querySelector(".qscene__stage").getBoundingClientRect();
      const gr = g ? g.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0 };
      const spots = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")].map((b) => {
        const r = b.getBoundingClientRect();
        return { id: b.dataset.spot, name: b.querySelector(".qspot__tag").textContent, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, place: b.dataset.place || "", scaffold: b.hasAttribute("data-quarters-scaffold") };
      });
      return { mode: art.dataset.outside, cls: g ? g.getAttribute("class") : "", els: svg ? svg.querySelectorAll("*").length : -1, texts: svg ? svg.querySelectorAll("text").length : -1,
        moving: svg ? [...svg.querySelectorAll("*")].filter((e) => getComputedStyle(e).animationName !== "none").length + svg.querySelectorAll("animate, animateTransform, animateMotion").length : -1,
        scaffold: svg ? svg.querySelectorAll(".qscaffold").length : -1, label: svg ? svg.getAttribute("aria-label") : "", spots, over: { l: gr.left, r: gr.right, t: gr.top, b: gr.bottom }, stage: { l: stage.left, r: stage.right, t: stage.top, b: stage.bottom },
        vb: svg ? svg.getAttribute("viewBox") : "", sky: !!(svg && svg.querySelector("[data-sky]")) };
    });
    const iso = (p) => p.waitForFunction(() => document.querySelector("[data-quarters-outside-art]").dataset.outside === "iso", null, { timeout: 20000 }).catch(() => {});
    const asks = (p) => p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((n) => /\/quarters\/iso\//.test(n)).map((n) => n.replace(/^.*\/quarters\/iso\//, "").replace(/\?.*$/, "")));
    await par(cross([390, 1280], STEPS5), PAR, async ([width, step]) => {
      const where = `step ${step}, ${width} px`;
      const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00", { width, seedWith: { own: OWN(step) } });
      await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
      await iso(p);
      const o = await info(p), a = await asks(p);
      const ids = o.spots.map((x) => x.id).sort().join(), want = (step < 5 ? ["door", "enter", "flag", "next", "roof", "yard"] : ["door", "enter", "flag", "roof", "yard"]).join();
      chk(o.mode === "iso" && /^ox t-day m-light( |$)/.test(o.cls) && o.label.startsWith(`Your quarters from outside: the ${NAME[step]}`) && a.includes("outside.js") && !o.sky, `${where}: the outside is the new drawing, named, by day`, JSON.stringify({ mode: o.mode, cls: o.cls, label: o.label.slice(0, 70), a: a.length }));
      chk(ids === want, `${where}: the way in, Door, Roof, Yard and the Country flag are spots${step < 5 ? `, and the scaffolding for the ${NEXT[step]}` : ", and no scaffolding at the last step"}`, ids);
      chk(o.spots.every((x) => x.w >= 43.5 && x.h >= 43.5 && x.cx >= o.stage.l && x.cx <= o.stage.r && x.cy >= o.stage.t && x.cy <= o.stage.b), `${where}: every spot is 44 px at least and inside the stage`, o.spots.map((x) => `${x.id} ${Math.round(x.w)}x${Math.round(x.h)}`).join(" "));
      chk(o.spots.filter((x) => !x.scaffold).every((x) => x.cx > o.over.l && x.cx < o.over.r && x.cy > o.over.t && x.cy < o.over.b), `${where}: each place's spot is over the drawing, from its own geometry`, JSON.stringify(o.over));
      chk(o.spots.find((x) => x.id === "enter").name === `Go inside the ${NAME[step]}` && ["Door", "Roof", "Yard", "Country flag"].every((k) => o.spots.some((x) => x.name.startsWith(`${k}: `))), `${where}: the spots are named buttons`, o.spots.map((x) => x.name).join(" | "));
      chk(o.scaffold === (step < 5 ? 1 : 0), `${where}: the scaffolding is drawn when there is a next step`, o.scaffold);
      chk(o.els > 0 && o.els <= 1600, `${where}: the outside is at most 1,600 svg elements`, o.els);
      chk(o.texts === 0, `${where}: the drawing holds no text to cut off`, o.texts);
      chk(!a.includes("art/outside/outside-things.js"), `${where}: with nothing placed outside, the things' chunk is not fetched`, a.join());
      /* a finger reaches every spot: no two spots' hit areas (each button's own box, 44 px at least) overlap */
      const meet = await p.evaluate(() => {
        const r = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")].map((b) => ({ id: b.dataset.spot, ...b.getBoundingClientRect().toJSON() })), bad = [];
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
          const ox = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left), oy = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top);
          if (ox > 0.5 && oy > 0.5) bad.push(`${r[i].id} and ${r[j].id} (${Math.round(ox)} by ${Math.round(oy)} px)`);
        }
        return bad;
      });
      chk(!meet.length, `${where}: no two spots' hit areas overlap`, meet.join(" | "));
      if (width === 1280) {
        await p.locator('.qspot[data-place="roof"]').click();
        await p.waitForTimeout(250);
        chk(await p.evaluate(() => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === "Roof"), `${where}: the Roof spot opens its sheet`);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(100);
        for (const place of ["door", "yard", "flag"]) {
          await p.locator(`.qspot[data-place="${place}"]`).click();
          await p.waitForTimeout(200);
          chk(await p.evaluate(() => document.getElementById("quarters-sheet").open), `${where}: the ${place} spot opens its sheet`);
          await p.keyboard.press("Escape");
          await p.waitForTimeout(100);
        }
        if (step < 5) {
          await p.locator("[data-quarters-scaffold]").click();
          await p.waitForTimeout(250);
          chk(await p.evaluate((n) => { const d = document.getElementById("quarters-next-sheet"); return d.open && new RegExp(n).test(document.getElementById("quarters-next-sheet-title").textContent); }, NEXT[step]), `${where}: the scaffolding opens the next step's sheet`);
          await p.keyboard.press("Escape");
          await p.waitForTimeout(100);
        }
        await p.locator("[data-quarters-in]").click();
        await p.waitForFunction(() => location.hash === "#inside" && document.querySelector("[data-quarters-outside]").hidden && !document.querySelector("[data-quarters-room]").hidden, null, { timeout: 10000 }).catch(() => {});
        chk(await p.evaluate(() => location.hash === "#inside" && document.querySelector("[data-quarters-outside]").hidden && !document.querySelector("[data-quarters-room]").hidden), `${where}: the way in takes the view inside`);
      }
      /* nothing cut off: each spot's name, shown on focus, wraps and stays in the window */
      const cut = await p.evaluate(async () => {
        if (document.querySelector("[data-quarters-outside]").hidden) { location.hash = ""; await new Promise((r) => setTimeout(r, 900)); }
        const bad = [];
        for (const b of document.querySelectorAll("[data-quarters-outside-spots] .qspot")) {
          b.focus();
          const t = b.querySelector(".qspot__tag"), r = t.getBoundingClientRect(), cs = getComputedStyle(t);
          if (cs.textOverflow === "ellipsis" || t.scrollWidth > t.clientWidth + 1 || r.left < -0.5 || r.right > innerWidth + 0.5) bad.push(`${b.dataset.spot}: ${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}`);
        }
        return bad;
      });
      chk(!cut.length, `${where}: every spot's name wraps and stays in the window`, cut.join(" | "));
      /* no dot is over any name: the way in's name always shows, and each other name shows on focus; every name is checked against every spot's dot */
      const covered = await p.evaluate(() => {
        const spots = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")], dots = spots.map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.spot, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), bad = [];
        for (const b of spots) {
          b.focus();
          const t = b.querySelector(".qspot__tag"), r = t.getBoundingClientRect();
          for (const d of dots) if (d.x + 6 > r.left && d.x - 6 < r.right && d.y + 6 > r.top && d.y - 6 < r.bottom) bad.push(`${d.id} over the name of ${b.dataset.spot}`);
        }
        return bad;
      });
      chk(!covered.length, `${where}: no spot's dot is over any spot's name`, covered.join(" | "));
      await ctx.close();
    });
    /* the clock: day, dusk and night as the art clock says, the lights on from dusk */
    for (const step of [1, 2, 4, 5]) for (const [word, qs, tz, cls, lit] of [["night", "?qdate=2026-06-21&qtime=23:30", undefined, "t-night", true], ["dusk", "?qdate=2026-12-25&qtime=16:40", "America/New_York", "t-dusk", true], ["day", "?qdate=2026-12-25&qtime=12:00", "America/New_York", "t-day", false]]) {
      const { ctx, p } = await open(`/you/quarters/${qs}`, { width: 1280, tz, seedWith: { own: OWN(step) } });
      await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
      await iso(p);
      const o = await info(p), dark = await p.evaluate(() => [...document.querySelectorAll("g.ox [class*='on-']")].filter((e) => getComputedStyle(e).display !== "none").length);
      chk(o.mode === "iso" && o.cls.split(" ").includes(cls) && o.cls.split(" ").includes("s-porch") === lit && (dark > 0) === lit, `step ${step}: at ${word} the art clock gives ${cls}, and the porch and windows are lit only from dusk`, `${o.cls} lit ${dark}`);
      await ctx.close();
    }
    /* the seasons: by the page's own season, under the element budget at every one, all five steps */
    for (const [season, date] of [["spring", "2026-04-10"], ["summer", "2026-07-10"], ["autumn", "2026-10-10"], ["winter", "2026-01-10"]]) {
      const worst = [];
      for (const step of STEPS5) {
        const { ctx, p } = await open(`/you/quarters/?qdate=${date}&qtime=12:00`, { width: 1280, tz: "America/New_York", seedWith: { own: OWN(step) } });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(p);
        const o = await info(p);
        worst.push(`${step}: ${o.els}${o.mode === "iso" ? "" : " (not drawn)"}`);
        await ctx.close();
      }
      chk(worst.every((w) => !/not drawn/.test(w) && +w.split(": ")[1] <= 1600), `${season}: every outside is drawn and at most 1,600 svg elements`, worst.join(", "));
    }
    /* the dark theme and reduced motion */
    {
      const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=23:30", { width: 1280, theme: "dark", reduced: true, seedWith: { own: OWN(5) } });
      await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
      await iso(p);
      const o = await info(p);
      chk(o.mode === "iso" && /\bm-dark\b/.test(o.cls) && o.moving === 0, "in the dark theme the drawing wears the dark tones, and with reduced motion nothing in it moves", `${o.cls} moving ${o.moving}`);
      await ctx.close();
    }
    /* the things of the Door, the Roof and the Yard (art/quarters/iso/outside-things.mjs): each of the fifteen placed alone, at
       at every step, is drawn on the new outside, found by the svg's data-things and the art's own marker (data-id
       "out-<id>"; a door at headquarters takes the place of the leaf in the door's frames), and the things' chunk is fetched
       exactly once. The vegetable patch is the garden bed the drawing always has, and fetches no things' chunk. */
    const THINGS15 = { door: ["door-plank", "door-arch", "door-beads", "door-bell"], roof: ["roof-vane", "roof-gorilla", "roof-solar", "roof-dish", "roof-birdhouse"], yard: ["yard-firering", "yard-mailbox", "yard-bike", "yard-barrel", "yard-swing", "yard-sign"] };
    const CHUNK = "art/outside/outside-things.js";
    const drawnWith = (p, ids) => p.waitForFunction((ids) => { const s = document.querySelector("[data-quarters-outside-art] svg"); const got = s ? (s.getAttribute("data-things") || "").split(" ") : []; return ids.every((id) => got.includes(id)); }, ids, { timeout: 20000 }).then(() => true, () => false);
    const marks = (p, ids) => p.evaluate((ids) => {
      const art = document.querySelector("[data-quarters-outside-art]"), s = art.querySelector("svg"), dfs = s && s.querySelector(".dfs");
      return { mode: art.dataset.outside, things: s ? s.getAttribute("data-things") : "", marker: Object.fromEntries(ids.map((id) => [id, !!(s && s.querySelector(`[data-id="out-${id}"]`))])), frames: dfs ? dfs.querySelectorAll("*").length : 0, els: s ? s.querySelectorAll("*").length : -1 };
    }, ids);
    for (const step of STEPS5) {
      const bad = [], fetched = [];
      await par(Object.entries(THINGS15).flatMap(([place, ids]) => ids.map((id) => [place, id])), PAR, async ([place, id]) => {
        const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00", { width: 1280, seedWith: { own: [...OWN(step), `q:${id}`], places: { [place]: id } } });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(p);
        const ok = await drawnWith(p, [id]);
        await p.waitForTimeout(300);
        const r = await marks(p, [id]), n = (await asks(p)).filter((x) => x === CHUNK).length;
        const leaf = step === 5 && place === "door" && id !== "door-bell";
        if (!(ok && r.mode === "iso" && r.things === id && (leaf ? r.frames > 0 : r.marker[id]) && r.els <= 1600)) bad.push(`${id}: ${JSON.stringify(r)}`);
        fetched.push(n);
        if (n !== 1) bad.push(`${id}: the things' chunk fetched ${n} times`);
        await ctx.close();
      });
      chk(!bad.length, `step ${step}: each of the fifteen things placed alone is drawn on the new outside, at most 1,600 svg elements, and the things' chunk is fetched exactly once`, bad.join(" | ") || fetched.join(","));
    }
    {
      const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00", { width: 1280, seedWith: { own: [...OWN(5), "q:yard-garden"], places: { yard: "yard-garden" } } });
      await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
      await iso(p);
      await p.waitForTimeout(1200);
      const o = await info(p), a = await asks(p);
      chk(o.mode === "iso" && !a.includes(CHUNK), "the vegetable patch at the Yard: the new drawing (its garden bed is the patch), and no things' chunk fetched", JSON.stringify({ mode: o.mode, a }));
      await ctx.close();
    }
    /* the fullest outside (a door, a roof and a yard thing) at every step and both widths: drawn with all three, each place's
       spot opens its own sheet, and no spot's dot is over any spot's name */
    await par(cross([390, 1280], STEPS5), PAR, async ([width, step]) => {
      const where = `step ${step}, ${width} px, a door, a roof and a yard thing`, set = { door: "door-bell", roof: "roof-gorilla", yard: "yard-swing" };
      const { ctx, p } = await open("/you/quarters/?qdate=2026-04-10&qtime=12:00", { width, tz: "America/New_York", seedWith: { own: [...OWN(step), ...Object.values(set).map((id) => `q:${id}`)], places: set } });
      await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
      await iso(p);
      const ok = await drawnWith(p, Object.values(set));
      await p.waitForTimeout(300);
      const r = await marks(p, Object.values(set)), n = (await asks(p)).filter((x) => x === CHUNK).length;
      chk(ok && r.mode === "iso" && Object.values(r.marker).every(Boolean) && n === 1 && r.els <= 1600, `${where}: all three are drawn, the things' chunk fetched once, at most 1,600 svg elements`, JSON.stringify({ ...r, n }));
      const sheets = [];
      for (const [place, title] of [["door", "Door"], ["roof", "Roof"], ["yard", "Yard"]]) {
        /* a real pointer press, so a person can reach each spot (no other spot's hit area lies over it) */
        await p.locator(`.qspot[data-place="${place}"]`).click({ timeout: 5000 });
        await p.waitForFunction((t) => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === t, title, { timeout: 5000 }).catch(() => {});
        sheets.push(await p.evaluate((t) => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === t, title) ? place : `${place} (not opened)`);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(150);
      }
      chk(sheets.every((x) => !/not/.test(x)), `${where}: the Door, Roof and Yard spots open their sheets`, sheets.join(", "));
      const covered = await p.evaluate(() => {
        const spots = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")], dots = spots.map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.spot, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), bad = [];
        for (const b of spots) {
          b.focus();
          const t = b.querySelector(".qspot__tag"), r = t.getBoundingClientRect();
          for (const d of dots) if (d.x + 6 > r.left && d.x - 6 < r.right && d.y + 6 > r.top && d.y - 6 < r.bottom) bad.push(`${d.id} over the name of ${b.dataset.spot}`);
        }
        return bad;
      });
      chk(!covered.length, `${where}: no spot's dot is over any spot's name`, covered.join(" | "));
      await ctx.close();
    });
    /* M2. The Treehouse village's, the Houseboat's, the Mountain cabin's and the Desert outpost's outsides in the new drawing (plans/wq10-phase7-outside.md, the second release).
       Each kind at each of its five steps, at 390 and 1280 px: the drawing is named, the way in, Door, Roof, Yard and the Country
       flag are spots (and the scaffolding while there is a next step), each at least 44 px, over the drawing, no two hit areas
       meeting and no dot over any name; under the element budget with nothing placed, with the fullest placed, at night, in the dark
       theme and in every season; each of the fifteen things drawn; the kind's own chunk fetched and not the other's;
       and a failed load keeps today's outside. */
    console.log("\n## M2. The Treehouse village, the Houseboat, the Mountain cabin and the Desert outpost in the new drawing, in a browser");
    const K2 = {
      tree: { name: "Treehouse village", steps: ["Platform", "Tree hut", "Treehouse", "Two trees", "Treetop village"], chunk: "art/outside/outside-tree.js" },
      boat: { name: "Houseboat", steps: ["Raft", "Shanty raft", "Riverboat", "Houseboat", "Paddle steamer"], chunk: "art/outside/outside-boat.js" },
      mountain: { name: "Mountain cabin", steps: ["Lean-to", "Trapper's hut", "Log cabin", "Chalet", "Summit station"], chunk: "art/outside/outside-mountain.js", shared18: true },
      desert: { name: "Desert outpost", steps: ["Desert tent", "Mud hut", "Adobe house", "Courtyard house", "Oasis fort"], chunk: "art/outside/outside-desert.js", shared18: true },
    };
    for (const k of Object.keys(K2)) K2[k].others = Object.values(K2).filter((o) => o !== K2[k]).map((o) => o.chunk);
    const seed2 = (kind, step, more = {}) => ({ own: [`q:kind-${kind}`, ...OWN(step), ...(more.own || [])], quarters: { kind }, places: more.places || {} });
    const meets = (p) => p.evaluate(() => {
      const r = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")].map((b) => ({ id: b.dataset.spot, ...b.getBoundingClientRect().toJSON() })), bad = [];
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
        const ox = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left), oy = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top);
        if (ox > 0.5 && oy > 0.5) bad.push(`${r[i].id} and ${r[j].id} (${Math.round(ox)} by ${Math.round(oy)} px)`);
      }
      return bad;
    });
    const dotsOver = (p) => p.evaluate(() => {
      const spots = [...document.querySelectorAll("[data-quarters-outside-spots] .qspot")], dots = spots.map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.spot, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), bad = [];
      for (const b of spots) {
        b.focus();
        const t = b.querySelector(".qspot__tag"), r = t.getBoundingClientRect();
        for (const d of dots) if (d.x + 6 > r.left && d.x - 6 < r.right && d.y + 6 > r.top && d.y - 6 < r.bottom) bad.push(`${d.id} over the name of ${b.dataset.spot}`);
      }
      return bad;
    });
    const pools = (p) => p.evaluate(() => document.querySelectorAll("[data-quarters-outside-art] svg .pool").length);
    await par(Object.keys(K2), PAR, async (kind) => {
      const K = K2[kind];
      for (const width of [390, 1280]) for (const step of STEPS5) {
        const where = `${K.name}, step ${step}, ${width} px`;
        const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00", { width, seedWith: seed2(kind, step) });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(p);
        const o = await info(p), a = await asks(p);
        const ids = o.spots.map((x) => x.id).sort().join(), want = (step < 5 ? ["door", "enter", "flag", "next", "roof", "yard"] : ["door", "enter", "flag", "roof", "yard"]).join();
        chk(o.mode === "iso" && /^ox t-day m-light( |$)/.test(o.cls) && o.label.startsWith(`Your quarters from outside: the ${K.steps[step - 1]}`) && a.includes("outside.js") && a.includes(K.chunk) && !K.others.some((c) => a.includes(c)) && o.sky, `${where}: the outside is the new drawing, named, by day, with its own chunk only and the living sky behind it`, JSON.stringify({ mode: o.mode, cls: o.cls, label: o.label.slice(0, 60), a }));
        chk(ids === want, `${where}: the way in, Door, Roof, Yard and the Country flag are spots${step < 5 ? ", and the scaffolding" : ", and no scaffolding at the last step"}`, ids);
        chk(o.spots.every((x) => x.w >= 43.5 && x.h >= 43.5 && x.cx >= o.stage.l && x.cx <= o.stage.r && x.cy >= o.stage.t && x.cy <= o.stage.b), `${where}: every spot is 44 px at least and inside the stage`, o.spots.map((x) => `${x.id} ${Math.round(x.w)}x${Math.round(x.h)}`).join(" "));
        chk(o.spots.filter((x) => !x.scaffold).every((x) => x.cx > o.over.l && x.cx < o.over.r && x.cy > o.over.t && x.cy < o.over.b), `${where}: each place's spot is over the drawing, from its own geometry`, JSON.stringify(o.over));
        chk(o.spots.find((x) => x.id === "enter").name === `Go inside the ${K.steps[step - 1]}` && ["Door", "Roof", "Yard", "Country flag"].every((k2) => o.spots.some((x) => x.name.startsWith(`${k2}: `))), `${where}: the spots are named buttons`, o.spots.map((x) => x.name).join(" | "));
        chk(o.scaffold === (step < 5 ? 1 : 0) && o.texts === 0, `${where}: the scaffolding is drawn when there is a next step, and the drawing holds no text to cut off`, `${o.scaffold} ${o.texts}`);
        chk(o.els > 0 && o.els <= 1600, `${where}: the outside is at most 1,600 svg elements`, o.els);
        chk(!a.includes("art/outside/outside-things.js") && await pools(p) === 0, `${where}: with nothing placed, the things' chunk is not fetched, and by day no lamp throws a pool`, a.join());
        const meet = await meets(p);
        chk(!meet.length, `${where}: no two spots' hit areas overlap`, meet.join(" | "));
        const cut = await p.evaluate(async () => {
          const bad = [];
          for (const b of document.querySelectorAll("[data-quarters-outside-spots] .qspot")) {
            b.focus();
            const t = b.querySelector(".qspot__tag"), r = t.getBoundingClientRect(), cs = getComputedStyle(t);
            if (cs.textOverflow === "ellipsis" || t.scrollWidth > t.clientWidth + 1 || r.left < -0.5 || r.right > innerWidth + 0.5) bad.push(`${b.dataset.spot}: ${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}`);
          }
          return bad;
        });
        const covered = await dotsOver(p);
        chk(!cut.length && !covered.length, `${where}: every spot's name wraps and stays in the window, and no dot is over any name`, [...cut, ...covered].join(" | "));
        if (width === 1280) {
          const opened = [];
          for (const place of ["door", "roof", "yard", "flag"]) {
            await p.locator(`.qspot[data-place="${place}"]`).click({ timeout: 5000 });
            await p.waitForFunction(() => document.getElementById("quarters-sheet").open, null, { timeout: 5000 }).catch(() => {});
            opened.push(await p.evaluate(() => document.getElementById("quarters-sheet").open) ? place : `${place} (not opened)`);
            await p.keyboard.press("Escape");
            await p.waitForTimeout(100);
          }
          chk(opened.every((x) => !/not/.test(x)), `${where}: the Door, Roof, Yard and Country flag spots open their sheets`, opened.join(", "));
          if (step < 5) {
            await p.locator("[data-quarters-scaffold]").click();
            await p.waitForTimeout(250);
            chk(await p.evaluate(() => document.getElementById("quarters-next-sheet").open), `${where}: the scaffolding opens the next step's sheet`);
            await p.keyboard.press("Escape");
            await p.waitForTimeout(100);
          }
          await p.locator("[data-quarters-in]").click();
          await p.waitForFunction(() => location.hash === "#inside" && document.querySelector("[data-quarters-outside]").hidden, null, { timeout: 10000 }).catch(() => {});
          chk(await p.evaluate(() => location.hash === "#inside" && document.querySelector("[data-quarters-outside]").hidden), `${where}: the way in takes the view inside`);
        }
        await ctx.close();
      }
      /* night: the windows and lanterns are lit and each lamp throws a pool; dusk and day follow the art clock; both themes */
      for (const step of [1, 3, 5]) for (const [word, qs, cls, lit, theme] of [["night", "?qdate=2026-06-21&qtime=23:30", "t-night", true, "light"], ["night in the dark theme", "?qdate=2026-06-21&qtime=23:30", "t-night", true, "dark"], ["dusk", "?qdate=2026-12-25&qtime=16:40", "t-dusk", true, "light"]]) {
        const { ctx, p } = await open(`/you/quarters/${qs}`, { width: 1280, theme, tz: "America/New_York", reduced: true, seedWith: seed2(kind, step) });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(p);
        const o = await info(p), n = await pools(p);
        chk(o.mode === "iso" && o.cls.split(" ").includes(cls) && o.cls.split(" ").includes(theme === "dark" ? "m-dark" : "m-light") && (n > 0) === lit && o.els <= 1600 && o.moving === 0, `${K.name}, step ${step}: at ${word} the art clock gives ${cls}, the lamps throw pools, nothing moves and it is at most 1,600 elements`, `${o.cls} pools ${n} els ${o.els} moving ${o.moving}`);
        await ctx.close();
      }
      /* the seasons: the trees' leaves change; the boat, the cabin and the outpost have the one; under the budget at every season and step */
      for (const [season, date] of [["spring", "2026-04-10"], ["summer", "2026-07-10"], ["autumn", "2026-10-10"], ["winter", "2026-01-10"]]) {
        const worst = [];
        for (const step of STEPS5) {
          const { ctx, p } = await open(`/you/quarters/?qdate=${date}&qtime=12:00`, { width: 1280, tz: "America/New_York", seedWith: seed2(kind, step, { own: ["q:door-bell", "q:roof-gorilla", "q:yard-swing"], places: { door: "door-bell", roof: "roof-gorilla", yard: "yard-swing" } }) });
          await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
          await iso(p);
          await drawnWith(p, ["door-bell", "roof-gorilla", "yard-swing"]);
          const o = await info(p);
          worst.push(`${step}: ${o.els}${o.mode === "iso" ? "" : " (not drawn)"}`);
          await ctx.close();
        }
        chk(worst.every((w) => !/not drawn/.test(w) && +w.split(": ")[1] <= 1600), `${K.name}, ${season}: every outside, a door, a roof and a yard thing placed, is drawn and at most 1,600 svg elements`, worst.join(", "));
      }
      /* each of the fifteen things, alone, at every step: drawn, its marker found, under the budget, the chunk fetched once */
      for (const step of STEPS5) {
        const bad = [];
        for (const [place, ids] of Object.entries(THINGS15)) for (const id of ids) {
          const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00", { width: 1280, seedWith: seed2(kind, step, { own: [`q:${id}`], places: { [place]: id } }) });
          await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
          await iso(p);
          const ok = await drawnWith(p, [id]);
          await p.waitForTimeout(250);
          const r = await marks(p, [id]), n = (await asks(p)).filter((x) => x === CHUNK).length, here = await p.evaluate((id) => !!document.querySelector(`[data-quarters-outside-art] svg [data-q-item="${id}"]`), id);
          if (!(ok && r.mode === "iso" && r.things === id && here && r.els <= 1600 && n === 1)) bad.push(`${id}: ${JSON.stringify(r)} chunk ${n}`);
          await ctx.close();
        }
        chk(!bad.length, `${K.name}, step ${step}: each of the fifteen things placed alone is drawn on the new outside, at most 1,600 svg elements, the things' chunk fetched exactly once`, bad.join(" | "));
      }
      /* the fullest outside at every step and both widths: all three drawn, each spot opens its sheet, no overlap, no dot over a name */
      for (const width of [390, 1280]) for (const step of STEPS5) {
        const where = `${K.name}, step ${step}, ${width} px, a door, a roof and a yard thing`, set = { door: "door-bell", roof: "roof-gorilla", yard: "yard-swing" };
        const { ctx, p } = await open("/you/quarters/?qdate=2026-04-10&qtime=12:00", { width, tz: "America/New_York", seedWith: seed2(kind, step, { own: Object.values(set).map((id) => `q:${id}`), places: set }) });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(p);
        const ok = await drawnWith(p, Object.values(set));
        await p.waitForTimeout(300);
        const r = await marks(p, Object.values(set)), found = await p.evaluate((ids) => ids.every((id) => !!document.querySelector(`[data-quarters-outside-art] svg [data-q-item="${id}"]`)), Object.values(set));
        const sheets = [];
        for (const [place, title] of [["door", "Door"], ["roof", "Roof"], ["yard", "Yard"]]) {
          await p.locator(`.qspot[data-place="${place}"]`).click({ timeout: 5000 });
          await p.waitForFunction((t) => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === t, title, { timeout: 5000 }).catch(() => {});
          sheets.push(await p.evaluate((t) => document.getElementById("quarters-sheet").open && document.getElementById("quarters-sheet-title").textContent === t, title) ? place : `${place} (not opened)`);
          await p.keyboard.press("Escape");
          await p.waitForTimeout(150);
        }
        const meet = await meets(p), covered = await dotsOver(p);
        chk(ok && r.mode === "iso" && found && r.els <= 1600 && sheets.every((x) => !/not/.test(x)) && !meet.length && !covered.length, `${where}: all three are drawn (at most 1,600 svg elements), the Door, Roof and Yard spots open their sheets with a real press, no hit areas meet, no dot over a name`, JSON.stringify({ ...r, sheets, meet, covered }));
        await ctx.close();
      }
    });
    /* a failed load leaves today's outside, with no error (a style is Field's alone, so none is chosen for these kinds) */
    {
      for (const kind of Object.keys(K2)) for (const [what, re] of [["its chunk", new RegExp(`/outside/outside-${kind}\\.js`)], ["the shared part", /\/outside\/outside-17-lib\.js/], ...(K2[kind].shared18 ? [["the part Mountain and Desert share", /\/outside\/outside-18-lib\.js/]] : [])]) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
        await ctx.route(re, (r) => r.abort());
        const q2 = await ctx.newPage(), errs = [];
        q2.on("pageerror", (e) => errs.push(String(e)));
        await q2.goto(`${B}/privacy/`, { waitUntil: "load" });
        await seed(q2, seed2(kind, 3));
        await q2.goto(`${B}/you/quarters/?qdate=2026-06-21&qtime=12:00`, { waitUntil: "load" });
        await q2.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await q2.waitForTimeout(1800);
        const o = await info(q2);
        chk(o.mode === "today" && o.spots.length >= 5 && !errs.length, `the ${K2[kind].name} when ${what} fails to load: today's outside, with its spots, and no error`, JSON.stringify({ mode: o.mode, spots: o.spots.length, errs }));
        await ctx.close();
      }
    }
    /* today's outside where there is no new drawing: another kind, the earlier steps, a style, and a failed load */
    {
      const ask0 = async (path, seedWith, name, kind) => {
        const { ctx, p } = await open(path, { width: 1280, seedWith });
        if (kind) {
          await p.evaluate(async (k) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, quarters: { ...(x.preferences.quarters || {}), kind: k } }; return x; }); }, kind);
          await p.goto(B + path, { waitUntil: "load" });
        }
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1200);
        const o = await info(p), a = await asks(p);
        chk(o.mode === "today" && !a.length && o.spots.length >= 5, `${name}: today's outside, and nothing requested under /quarters/iso/`, JSON.stringify({ mode: o.mode, a }));
        await ctx.close();
      };
      await ask0("/you/quarters/?qdate=2026-06-21&qtime=12:00", { own: ["q:kind-lighthouse"].concat(OWN(2)), places: {} }, "another kind at step 2", "lighthouse");
      await ask0("/you/quarters/?qdate=2026-06-21&qtime=12:00", { own: ["q:kind-lighthouse"].concat(OWN(3)), places: {} }, "another kind at step 3", "lighthouse");
      const kindPath = "/you/quarters/?qdate=2026-06-21&qtime=12:00";
      {
        const { ctx, p } = await open(kindPath, { width: 1280, seedWith: { own: ["q:kind-lighthouse", ...OWN(5)] } });
        await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, quarters: { ...(x.preferences.quarters || {}), kind: "lighthouse" } }; return x; }); });
        await p.goto(B + kindPath, { waitUntil: "load" });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1200);
        const o = await info(p), a = await asks(p);
        chk(o.mode === "today" && !a.length && /Light station/.test(o.label) && !/^ox/.test(o.cls), "the Lighthouse kind at its fifth step keeps today's outside, and requests nothing under /quarters/iso/", JSON.stringify({ mode: o.mode, a, label: o.label.slice(0, 60) }));
        await ctx.close();
      }
      const sty = Q.STYLES.find((s) => s.id === "style-beach");
      if (sty) {
        const { ctx, p } = await open(kindPath, { width: 1280, seedWith: { own: [`q:${sty.id}`, ...OWN(sty.step)] } });
        await p.evaluate(async ({ id, step }) => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = { ...x.preferences, quarters: { ...(x.preferences.quarters || {}), style: { [step]: id } } }; return x; }); }, { id: sty.id, step: sty.step });
        await p.goto(B + kindPath, { waitUntil: "load" });
        await p.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1200);
        const o = await info(p), a = await asks(p);
        chk(o.mode === "today" && !a.length, `a style chosen for step ${sty.step} keeps its own outside (${sty.id}), and nothing is requested under /quarters/iso/`, JSON.stringify({ mode: o.mode, a }));
        await ctx.close();
      }
      /* the page opened on the room fetches nothing until the person steps out; then the outside is drawn */
      {
        const { ctx, p } = await open("/you/quarters/?qdate=2026-06-21&qtime=12:00#inside", { width: 1280, seedWith: { own: OWN(5) } });
        await p.waitForSelector("svg[data-quarters-grid]", { state: "attached", timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1200);
        /* the house is the inside (release 335), so the room loads iso/; the outside's own chunk waits until the person steps out */
        const before = (await asks(p)).filter((n) => /^outside|^art\/outside\//.test(n));
        await p.locator("[data-quarters-out]").click();
        await iso(p);
        const o = await info(p);
        chk(!before.length && o.mode === "iso", "opened on the room, the page asks for nothing of the outside's drawing; stepping outside draws the new outside", JSON.stringify({ before, mode: o.mode }));
        await ctx.close();
      }
      /* a chunk that fails to load leaves today's outside, with no error */
      {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
        await ctx.route(/\/quarters\/iso\/outside\.js/, (r) => r.abort());
        const q2 = await ctx.newPage(), errs = [];
        q2.on("pageerror", (e) => errs.push(String(e)));
        await q2.goto(`${B}/privacy/`, { waitUntil: "load" });
        await seed(q2, { own: OWN(5) });
        await q2.goto(`${B}/you/quarters/?qdate=2026-06-21&qtime=12:00`, { waitUntil: "load" });
        await q2.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await q2.waitForTimeout(1500);
        const o = await info(q2);
        chk(o.mode === "today" && o.spots.length >= 5 && !errs.length, "a chunk that fails to load leaves today's outside, with its spots, and no error", JSON.stringify({ mode: o.mode, spots: o.spots.length, errs }));
        await ctx.close();
      }
      /* the things' chunk that fails to load leaves the new outside drawn without them, with its spots, and no error */
      {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
        await ctx.route(/\/outside\/outside-things\.js/, (r) => r.abort());
        const q2 = await ctx.newPage(), errs = [];
        q2.on("pageerror", (e) => errs.push(String(e)));
        await q2.goto(`${B}/privacy/`, { waitUntil: "load" });
        await seed(q2, { own: [...OWN(5), "q:roof-vane"], places: { roof: "roof-vane" } });
        await q2.goto(`${B}/you/quarters/?qdate=2026-06-21&qtime=12:00`, { waitUntil: "load" });
        await q2.waitForSelector(".quarters-outside__svg", { timeout: 15000 }).catch(() => {});
        await iso(q2);
        await q2.waitForTimeout(1500);
        const o = await info(q2), th = await q2.evaluate(() => (document.querySelector("[data-quarters-outside-art] svg") || { getAttribute: () => "x" }).getAttribute("data-things"));
        chk(o.mode === "iso" && !th && o.spots.length >= 5 && !errs.length, "the things' chunk that fails to load leaves the new outside drawn without them, with its spots, and no error", JSON.stringify({ mode: o.mode, th, spots: o.spots.length, errs }));
        await ctx.close();
      }
    }
  }

  chk(!errors.length, "no page or console errors", errors.slice(0, 5).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks D to G are skipped)");

console.log(`\n${fails ? "FAIL" : "PASS"}: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
