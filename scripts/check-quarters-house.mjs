/* The house for a person (WQ10, plans/wq10-phase3.md): node test of src/assets/js/quarters/iso/house.js and camera.js.

   1. Every kind, step and view draws, empty and at its worst case, at no more than 1,600 elements. The worst case
      is the heaviest thing in each place, eight trophies, thirty books, the lamp on, night, and the art.
   2. Every catalog thing, at every step from the one it opens at and in every view, is drawn in its suggested room,
      standing on its surface, inside the room (or hidden only where no wall of that room stands in the view).
   3. A thing on a wall hangs on a standing wall, and a floor thing backed by a cut wall is cut down to CUT_Z.
   4. No thing is covered by more than 3 percent by a standing wall in front of it.
   5. One hit area for each open place, inside the viewBox, in reading order, no two centers closer than 8 units.
   6. Colors are only var() values. Lights are on only at dusk and night, and the light pools are hidden by day.
   7. The viewBox is the same for the empty and the full house.
   8. The core copy is at most 120 KB gzipped; the keyboards' and the pets' chunks are held to their own limits by
      quarters-art.mjs --check (section K of check-quarters runs it).
   9. The keyboards and the pets (phase 6, plans/wq10-phase6.md): every keyboard the site sells, a partner's made-up one,
      and the plain board draw in all four views and both modes, with their colors set on the svg; every pet in every
      home it has, asleep and awake, draws in all four views and both modes, its figure put in the place the kit gave it;
      and the fullest house, with the largest keyboard and the largest pet, stays under the budget at every step.

  10. Field's outside with the things of the Door, the Roof and the Yard (section A5, run here only): every combination
      of one of each, all five outsides, four seasons, day and night, light and dark, drawn with all three at no more than
      1,600 elements.

   Run: node scripts/check-quarters-house.mjs   (scripts/check-quarters.mjs runs 1 to 9 as section A3) */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { isoSizes, ISO_GZIP_MAX } from "./quarters-art.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ISO = join(ROOT, "src/assets/js/quarters/iso");
const SPECS_DESK_LIGHT = new Set(["light-oil", "light-candles", "light-fireflies"]);

/* The site serves lib/og/ at /assets/js/og/ (eleventy.config.js), so the copy's import of it has no file in src;
   a resolver turns that path into lib/og/ for this check only. check-quarters.mjs registers it once and passes registered. */
export async function registerResolver() {
  const { register } = await import("node:module");
  register("data:text/javascript," + encodeURIComponent(`
    export async function resolve(spec, ctx, next) {
      const r = await next(spec, ctx).catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND" || !ctx.parentURL) throw e; return null; });
      if (r) return r;
      const u = new URL(spec, ctx.parentURL);
      if (!u.pathname.includes("/src/assets/js/og/")) return next(spec, ctx);
      return next(new URL("file://" + u.pathname.replace("/src/assets/js/og/", "/lib/og/")).href, ctx);
    }`));
}

/* convex polygons: area, and the area of the part of one inside another (Sutherland and Hodgman) */
const area = (p) => Math.abs(p.reduce((s, q, i) => s + (q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1]), 0)) / 2;
const ccw = (p) => (p.reduce((s, q, i) => s + (q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1]), 0) >= 0 ? p : [...p].reverse());
function clipArea(subject, clip) {
  let out = ccw(subject);
  const c = ccw(clip);
  for (let i = 0; i < c.length && out.length; i++) {
    const a = c[i], b = c[(i + 1) % c.length], inside = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9;
    const cut = (p, q) => { const d1 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), d2 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), t = d1 / (d1 - d2); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    const inp = out; out = [];
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j], q = inp[(j + 1) % inp.length];
      if (inside(q)) { if (!inside(p)) out.push(cut(p, q)); out.push(q); } else if (inside(p)) out.push(cut(p, q));
    }
  }
  return out.length >= 3 ? area(out) : 0;
}
const hullOf = (pts) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};

export async function checkHouse(chk, { registered = false, quiet = false } = {}) {
  if (!registered) await registerResolver();
  const H = await import(join(ISO, "house.js"));
  const C = await import(join(ISO, "camera.js"));
  const R = await import(join(ISO, "art/room.js"));
  const K = await import(join(ISO, "art/kit.js"));
  const QK = await import(join(ROOT, "src/assets/js/quarters/art/kit.js"));
  const Q = await import(join(ROOT, "src/assets/js/engine/quarters.js"));
  const say = (s) => { if (!quiet) console.log(s); };

  const KINDS = Q.KINDS.map((k) => k.id), STEPN = [1, 2, 3, 4, 5], VIEWS = [0, 1, 2, 3];
  chk(KINDS.length === 13 && JSON.stringify(Object.keys(H.KIND_INSIDE)) === JSON.stringify(KINDS), "the stub names the catalog's thirteen kinds, in order");
  const ROOMPLACES = H.PLACE_ORDER;
  const ROOMTHINGS = Q.THINGS.filter((t) => ROOMPLACES.includes(t.place) && !t.kind);
  const stepRect = (step, id) => C.roomsOf(step).find((r) => r.id === id);

  /* the suggested room of each place at each step (plans/wq10-phase3.md, "Where each place stands") */
  const WHERE = {
    desk: (s) => (s === 1 ? "tent" : "main"), light: (s) => (s === 1 ? "tent" : "main"), keyboard: () => "main", shelf: (s) => (s >= 5 ? "hall" : "main"),
    wall: (s) => (s >= 5 ? "workshop" : "main"), art: () => "main", window: () => "bunk", floor: (s) => (s === 1 ? "tent" : "main"), pet: (s) => (s === 1 ? "tent" : "main"),
    library: (s) => (s === 1 ? "tent" : s === 2 ? "bunk" : "study"),
  };
  const TOP = { desk: 0.606 };

  /* ---------- 1. every kind, step and view, empty and worst case, under the budget ---------- */
  console.log("\n## A3. The house for a person");
  // the heaviest thing of each place, found by drawing each alone at the Field headquarters
  const heaviest = {};
  for (const pl of ["shelf", "library", "desk", "wall", "window", "floor", "light", "pet"]) {
    let best = null;
    for (const t of ROOMTHINGS.filter((x) => x.place === pl)) {
      let n = 0;
      for (const view of VIEWS) n = Math.max(n, H.buildHouse({ step: 5, view, places: { [pl]: t.id }, state: {} }).elements);
      if (!best || n > best.n) best = { id: t.id, n };
    }
    heaviest[pl] = best.id;
  }
  const finishes = Q.THINGS.filter((t) => t.place === "wallpaper" || t.place === "flooring");
  for (const pl of ["wallpaper", "flooring"]) {
    let best = null;
    for (const t of finishes.filter((x) => x.place === pl)) { const n = H.buildHouse({ step: 5, view: 0, places: { [pl]: t.id }, state: {} }).elements; if (!best || n > best.n) best = { id: t.id, n }; }
    heaviest[pl] = best.id;
  }
  const bestsList = [{ key: "time:60", mode: "time", length: 60, wpm: 72, line: "Your best is 72 wpm in the 60-second test." }];
  const FULL = (step, extra = {}) => ({ step, places: { ...heaviest }, art: { frame: "frame-gilt", pieces: [{ id: "p", href: "p.png" }] }, time: "night", ...extra,
    state: { trophies: [1, 3, 4, 6, 8][step - 1], books: 30, lamp: 1, band: "teal", calendar: { first: 2, length: 30, days: [1, 2, 3, 5, 8, 9, 10, 12, 15, 20] }, mission: { complete: false, tasks: [{ met: true }, { met: false }, { met: false }] }, bests: bestsList, ...(extra.state || {}) } });
  const over = [], worstBy = {}, emptyBy = {};
  let worstWithBoth = 0;
  let draws = 0, bad = "";
  for (const kind of KINDS) for (const step of STEPN) for (const view of VIEWS) {
    for (const [name, o] of [["empty", { step, view, kind, places: {}, state: {} }], ["full", { ...FULL(step), view, kind }]]) {
      let r;
      try { r = H.buildHouse(o); } catch (e) { bad = `${kind} ${step} ${view} ${name}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`; continue; }
      draws++;
      const tab = name === "empty" ? emptyBy : worstBy;
      tab[step] = Math.max(tab[step] || 0, r.elements);
      if (r.elements > H.ELEMENT_BUDGET) over.push(`${kind} step ${step} view ${view} ${name}: ${r.elements}`);
      if (!bad && !/^<svg[\s\S]*<\/svg>$/.test(r.svg)) bad = `${kind} ${step} ${view} ${name}: not a drawing`;
    }
  }
  chk(!bad && draws === 13 * 5 * 4 * 2, `every kind, step and view draws, empty and full (${draws} drawings)`, bad);
  say(`     elements, worst case over kinds and views: ${STEPN.map((s) => `step ${s}: ${worstBy[s]} (empty ${emptyBy[s]})`).join("; ")}`);
  chk(!over.length, `no drawing is over the budget of ${H.ELEMENT_BUDGET} elements`, over.slice(0, 6).join("; "));
  chk(H.ELEMENT_BUDGET === 1600, "the element budget is 1,600");

  /* ---------- 2 and 3. every catalog thing, every step it is open at, every view ---------- */
  const outer = (step, room, side) => {
    const r = stepRect(step, room), q = { N: [(r.x0 + r.x1) / 2, r.y0 - 0.5], S: [(r.x0 + r.x1) / 2, r.y1 + 0.5], W: [r.x0 - 0.5, (r.y0 + r.y1) / 2], E: [r.x1 + 0.5, (r.y0 + r.y1) / 2] }[side];
    return !C.roomsOf(step).some((o) => q[0] > o.x0 && q[0] < o.x1 && q[1] > o.y0 && q[1] < o.y1) && room !== "tent";
  };
  const standsIn = (step, room, side, view) => outer(step, room, side) && C.STANDING_SIDES[view].includes(side);
  const errs2 = [], errs3 = [], hiddenWhy = [], hiddenIn = new Map();
  let n2 = 0, n3 = 0, hidden = 0, cutCases = 0;
  const WALLSIDES = { main: ["N", "S"], bunk: ["N", "S"], hall: ["W", "E", "S", "N"], workshop: ["W", "E"] };
  for (const t of ROOMTHINGS.filter((x) => x.place !== "wallpaper" && x.place !== "flooring")) {
    for (const step of STEPN.filter((s) => H.openAt(t.place, s))) for (const view of VIEWS) {
      const r = H.buildHouse({ step, view, places: { [t.place]: t.id }, state: { trophies: 0 }, time: "dusk" });
      const e = r.things.find((q) => q.role === "thing" && q.id === t.id);
      n2++;
      if (!e) { errs2.push(`${t.id} step ${step} view ${view}: not in things`); continue; }
      const room = WHERE[t.place](step), allowed = [room, ...(H.ANCHORS[t.place] || []).filter((q) => q.from <= step && stepRect(step, q.room)).map((q) => q.room)];
      if (!allowed.includes(e.room)) { errs2.push(`${t.id} step ${step}: in ${e.room}, anchors ${allowed.join("/")}`); continue; }
      const rm = stepRect(step, e.room);
      const wallish = e.surface === "wall";
      if (!e.shown) {
        hidden++; const hk = `${t.id}@${step}`; hiddenIn.set(hk, (hiddenIn.get(hk) || 0) + 1);
        const sides = t.place === "window" ? ["N", "S"] : (WALLSIDES[room] || []);
        const anyStanding = sides.some((s) => standsIn(step, room, s, view));
        if (!wallish || (anyStanding && t.place !== "shelf" && t.place !== "wall" && t.place !== "light")) errs2.push(`${t.id} step ${step} view ${view}: not drawn although a wall of ${room} stands`);
        else hiddenWhy.push(`${t.id}@${step}v${view}${anyStanding ? "(no span)" : ""}`);
        continue;
      }
      const b = e.bb, tol = wallish ? 0.12 : 0.03;
      if (!(b[0] >= rm.x0 - tol && b[3] <= rm.x1 + tol && b[1] >= rm.y0 - tol && b[4] <= rm.y1 + tol)) errs2.push(`${t.id} step ${step} view ${view}: outside ${room} [${b.join(",")}]`);
      const fam = e.surface;
      const expectDesk = t.place === "desk" || (t.place === "light" && SPECS_DESK_LIGHT.has(t.id)) || (t.place === "library" && t.id === "lib-bookends");
      if (expectDesk && !(fam === "desk" || fam === "bookcase")) errs2.push(`${t.id} step ${step}: expected on a surface, drawn ${fam}`);
      if (fam === "floor" && (b[2] < -0.2 || b[2] > 0.03)) errs2.push(`${t.id} step ${step} view ${view}: floor thing floats at z ${b[2]}`);
      if (fam === "desk" && !(b[2] >= 0.4 && b[2] <= 0.9)) errs2.push(`${t.id} step ${step} view ${view}: not on the desk, z ${b[2]}`);
      if (fam === "wall") {
        if (!(b[2] >= 0.3)) errs2.push(`${t.id} step ${step} view ${view}: wall thing at z ${b[2]}`);
        const side = e.side, touch = { N: Math.abs(b[1] - rm.y0) < 0.1, S: Math.abs(b[4] - rm.y1) < 0.1, W: Math.abs(b[0] - rm.x0) < 0.1, E: Math.abs(b[3] - rm.x1) < 0.1 }[side];
        if (!touch) errs2.push(`${t.id} step ${step} view ${view}: not on the ${side} wall`);
        n3++;
        const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, cz = (b[2] + b[5]) / 2, rr = stepRect(step, e.room);
        const pt = { N: [cx, rr.y0 - 0.125], S: [cx, rr.y1 + 0.125], W: [rr.x0 - 0.125, cy], E: [rr.x1 + 0.125, cy] }[side];
        const wb = R.buildRoom(R.STEPS[step - 1].id, { view, mode: "inside", things: false }).solids.filter((q) => q.polys && q.polys.length && q.bb[5] > 0.31 && Math.min(q.bb[3] - q.bb[0], q.bb[4] - q.bb[1]) >= 0.25 - 1e-6).map((q) => q.bb);
        if (!C.standingAt(wb, pt[0], pt[1], t.place === "window" ? 0.5 : cz)) errs3.push(`${t.id} step ${step} view ${view}: hangs on the ${side} wall of ${room}, which is cut here`);
      }
      if (fam === "floor" && e.side && stepRect(step, room) && !(e.bb[5] <= 0.7 && !e.cut)) { // tall and backed by a wall: cut down where that wall is cut
        const cutHere = C.exposed(e.side, view);
        if (cutHere) { cutCases++; n3++; if (!(b[5] <= C.CUT_Z + 0.01)) errs3.push(`${t.id} step ${step} view ${view}: backed by the cut ${e.side} wall but ${b[5]} high`); }
        else if (e.cut) errs3.push(`${t.id} step ${step} view ${view}: cut down though its ${e.side} wall stands`);
      }
    }
  }
  chk(n2 > 700 && !errs2.length, `every catalog thing, from its step, in every view, is drawn in its suggested room, on its surface and inside it (${n2} drawings, ${hidden} hidden where the walls do not stand)`, errs2.slice(0, 6).join("; "));
  const manyHidden = [...hiddenIn].filter(([, n]) => n > 1).map(([k, n]) => `${k} in ${n} views`);
  chk(!manyHidden.length, "no catalog thing is hidden in more than one view at any step", manyHidden.join("; "));
  /* ---------- 2b. the house as the one inside (phase 7): every thing a place inside can hold, placed alone at the last step and with the
     heaviest thing of every other place around it, in each of the four views: it draws without throwing, its picture is inside the
     frame (the viewBox), and at the default view no other thing stands in front of it and covers it ---------- */
  {
    const errsF = [], errsH = [];
    let nF = 0, nH = 0;
    const area2 = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
    const inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    for (const t of ROOMTHINGS.filter((x) => x.place !== "wallpaper" && x.place !== "flooring")) {
      for (const view of VIEWS) {
        let r;
        try { r = H.buildHouse({ step: 5, view, time: "day", places: { ...heaviest, [t.place]: t.id }, state: { trophies: 0 } }); } catch (e) { errsF.push(`${t.id} view ${view}: threw ${e.message}`); continue; }
        const e = r.things.find((q) => q.role === "thing" && q.id === t.id);
        nF++;
        if (!e || !e.shown) continue; // hidden only where no wall stands: held by section 2
        const [vx, vy, vw, vh] = r.viewBox, sb = C.screenBox(5, view, 32, e.bb);
        if (sb[0] < vx - 0.5 || sb[1] < vy - 0.5 || sb[2] > vx + vw + 0.5 || sb[3] > vy + vh + 0.5) errsF.push(`${t.id} view ${view}: outside the frame [${sb.map(Math.round)}] in [${[vx, vy, vx + vw, vy + vh].map(Math.round)}]`);
        if (view !== 0) continue;
        nH++;
        for (const o of r.things.filter((q) => q.role === "thing" && q.shown && q.place !== t.place && q.place !== "pet")) {
          const ob = C.screenBox(5, view, 32, o.bb), a = area2(sb);
          const ahead = o.bb[3] + o.bb[4] > e.bb[3] + e.bb[4] + 0.01 && o.bb[5] >= e.bb[5] - 0.01;
          if (a > 0 && ahead && inter(sb, ob) / a > 0.9) errsH.push(`${t.id} at the default view is behind ${o.id}`);
        }
      }
    }
    chk(nF > 200 && !errsF.length, `every thing a place inside can hold, placed among the heaviest of the others, draws in each of the four views and stands inside the frame (${nF} drawings)`, errsF.slice(0, 8).join("; "));
    chk(nH > 50 && !errsH.length, `at the default view no thing is hidden behind another thing in front of it (${nH} things)`, errsH.slice(0, 8).join("; "));
  }
  say(`     hidden only where no span of a standing wall is free: ${hiddenWhy.slice(0, 40).join(" ")}${hiddenWhy.length > 40 ? " ..." : ""}`);
  /* the fixed furniture, too: backed by a cut wall, cut down */
  for (const step of STEPN) for (const view of VIEWS) {
    const r = H.buildHouse({ step, view, places: {}, state: { books: 30 } });
    for (const e of r.things.filter((q) => q.role === "fixed" && q.id === "bookcase")) {
      const cutHere = C.exposed(e.side, view);
      n3++;
      if (cutHere) { cutCases++; if (!(e.bb[5] <= C.CUT_Z + 0.01)) errs3.push(`bookcase step ${step} view ${view}: backed by the cut ${e.side} wall but ${e.bb[5]} high`); }
      else if (e.cut) errs3.push(`bookcase step ${step} view ${view}: cut down though its wall stands`);
    }
  }
  chk(n3 > 100 && cutCases > 10 && !errs3.length, `a thing on a wall hangs on a standing wall; a floor thing backed by a cut wall is cut down to ${C.CUT_Z} (${n3} things, ${cutCases} cut)`, errs3.slice(0, 12).join("; "));

  /* ---------- 4. no thing covered by a standing wall in front of it ---------- */
  const errs4 = []; let worst4 = 0, n4 = 0;
  for (const step of STEPN) for (const view of VIEWS) {
    const { W, D } = C.originOf(step), pj = C.project(step, view, 32);
    const sc = R.buildRoom(R.STEPS[step - 1].id, { view, mode: "inside", things: false });
    const walls = sc.solids.filter((s) => s.polys && s.polys.length && s.bb[5] > 0.31 && Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - 1e-6);
    const corners = (b) => { const c = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) c.push(pj(x, y, z)); return hullOf(c); };
    const full = H.buildHouse(FULL(step, { view }));
    for (const e of full.things.filter((q) => q.shown && q.role !== "practice" || q.shown && q.id === "plank")) {
      if (e.id === "bookcase" || !e.bb) continue;
      const tb = { bb: e.bb }, tr = K.rbb(tb, view, W, D), th = corners(e.bb), ta = area(th);
      if (ta < 1) continue;
      let cov = 0;
      for (const w of walls) {
        const wr = K.rbb(w, view, W, D);
        if (!K.screenOverlap(tr, wr)) continue;
        if (K.sep(wr, tr) && !K.sep(tr, wr)) continue;         // the wall is behind the thing
        if (!(K.sep(tr, wr) && !K.sep(wr, tr))) continue;      // not clearly in front: the kit sorts these by their parts
        cov += clipArea(th, corners(w.bb));
      }
      const f = cov / ta; n4++;
      worst4 = Math.max(worst4, f);
      if (f > 0.03) errs4.push(`${e.id || e.place} step ${step} view ${view}: ${(f * 100).toFixed(1)}% covered`);
    }
  }
  chk(n4 > 100 && !errs4.length, `no thing is covered more than 3 percent by a standing wall in front of it (${n4} things, worst ${(worst4 * 100).toFixed(1)}%)`, errs4.slice(0, 25).join("; "));

  /* ---------- 5. hit areas ---------- */
  const errs5 = []; let n5 = 0;
  for (const step of STEPN) for (const view of VIEWS) for (const o of [{ places: {} }, FULL(step)]) {
    const r = H.buildHouse({ ...o, step, view });
    const open = ROOMPLACES.filter((p) => H.openAt(p, step)), got = r.hits.map((h) => h.place);
    n5++;
    if (JSON.stringify([...open].sort()) !== JSON.stringify([...got].sort())) errs5.push(`step ${step} view ${view}: places ${got.join()} for ${open.join()}`);
    const [vx, vy, vw, vh] = r.viewBox;
    for (const h of r.hits) if (!(h.x >= vx - 0.01 && h.y >= vy - 0.01 && h.x + h.w <= vx + vw + 0.01 && h.y + h.h <= vy + vh + 0.01 && h.w > 0 && h.h > 0)) errs5.push(`${h.place} step ${step} view ${view}: outside the viewBox`);
    const roomIx = new Map(r.rooms.map((q, i) => [q.id, i])), key = (h) => [roomIx.get(h.room), h.y + h.h / 2, h.x + h.w / 2];
    for (let i = 1; i < r.hits.length; i++) { const a = key(r.hits[i - 1]), b = key(r.hits[i]); if (a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] + 1e-6 || (Math.abs(a[1] - b[1]) < 1e-6 && a[2] > b[2] + 1e-6)))) errs5.push(`step ${step} view ${view}: ${r.hits[i - 1].place} before ${r.hits[i].place} is out of reading order`); }
    for (let i = 0; i < r.hits.length; i++) for (let j = i + 1; j < r.hits.length; j++) {
      const a = r.hits[i], b = r.hits[j], d = Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
      if (d < 8) errs5.push(`step ${step} view ${view}: ${a.place} and ${b.place} centers ${d.toFixed(1)} apart`);
    }
  }
  chk(!errs5.length, `one hit area for each open place, inside the viewBox, in reading order, centers at least 8 apart (${n5} drawings)`, errs5.slice(0, 12).join("; "));

  /* ---------- 6. colors, and the lights ---------- */
  const errs6 = [], COLOR = /\b(fill|stroke|stop-color|flood-color)="([^"]*)"/g;
  for (const step of STEPN) for (const time of ["day", "dusk", "night"]) for (const view of [0, 2]) {
    const r = H.buildHouse(FULL(step, { view, time, mode: view ? "dark" : "light", places: { ...heaviest, wallpaper: "wall-stone", flooring: "floor-herring" } }));
    for (const m of r.svg.matchAll(COLOR)) if (!/^(var\(--[\w-]+(,.*)?\)|url\(#[\w-]+\)|none|currentColor)$/.test(m[2])) { errs6.push(`step ${step} ${time} view ${view}: ${m[1]}="${m[2].slice(0, 30)}"`); break; }
    const pools = (r.body.match(/class="pool"/g) || []).length, lit = r.things.some((q) => q.lit);
    if (time === "day" && (pools || lit)) errs6.push(`step ${step} view ${view}: a light is on by day (${pools} pools)`);
    if (time !== "day" && step >= 3 && !lit) errs6.push(`step ${step} ${time}: the lamp is off after practice`);
    if (time !== "day" && step >= 3 && !pools) errs6.push(`step ${step} ${time}: the lamp has no pool of light`);
    if (!r.svg.includes(`t-${time}`)) errs6.push(`step ${step}: no t-${time} class`);
  }
  chk(!errs6.length && /\.hs\.t-day \.pool\{display:none\}/.test(H.STATE_CSS), "colors are only var() values; lights are on only at dusk and night, and the light pools are hidden by day", errs6.slice(0, 6).join("; "));
  const noPractice = H.buildHouse(FULL(4, { time: "night", state: { lamp: 0, trophies: 3, books: 8 } }));
  chk(!noPractice.things.some((q) => q.lit), "the desk lamp stays off on a day without practice");

  /* ---------- 7. the viewBox is the same, empty or full ---------- */
  const errs7 = [];
  for (const step of STEPN) for (const view of VIEWS) {
    const a = H.buildHouse({ step, view, places: {}, state: {} }).viewBox, b = H.buildHouse(FULL(step, { view })).viewBox, c = C.houseFrame(step, view, 32);
    if (JSON.stringify(a) !== JSON.stringify(b) || JSON.stringify(a) !== JSON.stringify(c)) errs7.push(`step ${step} view ${view}: ${a} / ${b}`);
  }
  chk(!errs7.length, "the viewBox is the same for the empty and the full house", errs7.slice(0, 4).join("; "));

  /* ---------- 7b. rooms: tagged, whole in their frames, sunk at night ---------- */
  const errs9 = [];
  for (const step of STEPN) for (const view of VIEWS) {
    const h = H.buildHouse(FULL(step, { view, time: "night" }));
    const tags = new Set([...h.body.matchAll(/<g class="rm" data-room="([a-z]+)">/g)].map((m) => m[1]));
    for (const r of h.rooms) if (!tags.has(r.id)) errs9.push(`step ${step} view ${view}: no group for ${r.id}`);
    const opened = (h.body.match(/<g class="rm" /g) || []).length, balanced = h.body.split("<g").length === h.body.split("</g>").length;
    if (!balanced || !opened) errs9.push(`step ${step} view ${view}: the groups do not close`);
    /* every room's frame holds the whole room: its floor and its walls' tops, with the wall's thickness */
    const pj = C.project(step, view, 32);
    for (const r of C.roomsOf(step)) {
      const f = h.rooms.find((q) => q.id === r.id).frame;
      for (const [x, y] of [[r.x0 - 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y1 + 0.25], [r.x0 - 0.25, r.y1 + 0.25]]) for (const z of [-0.2, 3]) {
        const [sx, sy] = pj(x, y, z);
        if (sx < f[0] + 8 || sx > f[0] + f[2] - 8 || sy < f[1] + 8 || sy > f[1] + f[3] - 8) errs9.push(`step ${step} view ${view} ${r.id}: a corner is within 8 units of the frame's edge`);
      }
      if (Math.abs(f[2] / f[3] - H.STAGE_ASPECT) > 0.02) errs9.push(`step ${step} view ${view} ${r.id}: the frame is not the stage's shape`);
    }
  }
  chk(!errs9.length, "every room's parts are in a group of their own (class rm, data-room), and every room's frame holds the whole room with a margin, in the stage's shape", [...new Set(errs9)].slice(0, 4).join("; "));
  /* a wall that ran past two rooms is cut at the wall between them: no box of a house at step 5 spans two rooms' lengths */
  {
    const rooms = C.roomsOf(5), box = R.buildRoom("hq", { view: 0, mode: "inside", things: false }).solids;
    const cut = H.splitShell(box, rooms);
    const vol = (list) => list.reduce((a, b) => a + (b.bb ? (b.bb[3] - b.bb[0]) * (b.bb[4] - b.bb[1]) * (b.bb[5] - b.bb[2]) : 0), 0);
    /* a box is split only along its long side, and its pieces meet: none crosses the middle of the gap between two rooms that stand side by side */
    const crossing = (list) => list.filter((b) => b.bb && b.polys && [[0, 3, 1, 4], [1, 4, 0, 3]].some(([lo, hi, p0, p1]) => (b.bb[hi] - b.bb[lo]) > 1.5 * (b.bb[p1] - b.bb[p0]) && rooms.some((a) => rooms.some((c) => { const g = lo === 0 ? [a.x1, c.x0] : [a.y1, c.y0]; return g[1] - g[0] > 0 && g[1] - g[0] <= 0.6 && b.bb[lo] + 0.05 < (g[0] + g[1]) / 2 && b.bb[hi] - 0.05 > (g[0] + g[1]) / 2 && (lo === 0 ? Math.min(a.y1, c.y1) > Math.max(a.y0, c.y0) && b.bb[4] > Math.max(a.y0, c.y0) - 0.3 && b.bb[1] < Math.min(a.y1, c.y1) + 0.3 : Math.min(a.x1, c.x1) > Math.max(a.x0, c.x0) && b.bb[3] > Math.max(a.x0, c.x0) - 0.3 && b.bb[0] < Math.min(a.x1, c.x1) + 0.3); }))));
    chk(cut.length > box.length && crossing(box).length > 0 && crossing(cut).length === 0 && Math.abs(vol(cut) - vol(box)) < 1e-6, "the shell's long walls are cut at the wall between two rooms, and no wall is lost or grown by it", `${box.length} -> ${cut.length} boxes, crossing ${crossing(box).length} -> ${crossing(cut).length}, volume ${vol(box)} -> ${vol(cut)}`);
  }
  /* night by the clock: the room's tokens take the dark mode's values at night under a light theme, half way at dusk, and none under a dark theme or by day */
  {
    const tok = (h, n) => (h.vars.match(new RegExp(`--${n}:(#[0-9a-f]{6})`)) || [])[1];
    const day = H.buildHouse(FULL(4, { time: "day" })), dusk = H.buildHouse(FULL(4, { time: "dusk" })), night = H.buildHouse(FULL(4, { time: "night" })), dark = H.buildHouse(FULL(4, { time: "night", mode: "dark" }));
    const lum = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const n = "q-wall-plaster", f = "q-floor-floor";
    const ok = !tok(day, n) && !tok(dark, n) && tok(night, n) === QK.VARS.dark[n].toLowerCase() && tok(night, f) === QK.VARS.dark[f].toLowerCase()
      && tok(dusk, n) && lum(tok(dusk, n)) < lum(QK.VARS.light[n]) && lum(tok(dusk, n)) > lum(QK.VARS.dark[n]) && lum(tok(night, n)) < lum(QK.VARS.light[n]);
    chk(ok, "at night the room's wall and floor tokens are the dark mode's night tones under a light theme, half way at dusk, and not set by day or under a dark theme", JSON.stringify([tok(day, n), tok(dusk, n), tok(night, n), tok(dark, n), QK.VARS.light[n], QK.VARS.dark[n]]));
    chk(H.FOCUS_CSS.includes(".hs.focus .rm:not(.on)") && !/dimFilters|hdim/.test(H.FOCUS_CSS), "the rooms out of focus are dimmed by a rule of FOCUS_CSS on the rm groups");
  }

  /* ---------- 8. size ---------- */
  const gz = (f) => gzipSync(readFileSync(join(ISO, f)), { level: 9 }).length;
  const art = isoSizes().total, house = gz("house.js"), camera = gz("camera.js"), total = art + house + camera;
  chk(total <= ISO_GZIP_MAX, `the core copy is ${(total / 1024).toFixed(1)} KB gzipped (art ${(art / 1024).toFixed(1)}, house.js ${(house / 1024).toFixed(1)}, camera.js ${(camera / 1024).toFixed(1)}), at most ${ISO_GZIP_MAX / 1024} KB`);

  /* ---------- 9. the keyboards on the desk and the pets in their places ---------- */
  {
    const KB = await import(join(ISO, "keyboards.js")), PT = await import(join(ISO, "pets.js"));
    const KC = await import(join(ROOT, "src/assets/js/engine/keyboard-catalog.js")), PC = await import(join(ROOT, "src/assets/js/engine/pet-catalog.js"));
    const mods = { keyboards: KB, pets: PT }, MODES = ["light", "dark"];
    const wearing = (b, mode, time = "day") => ({ step: 5, view: 0, mode, time, places: {}, state: {}, ...b });
    /* a keyboard of a made-up maker, as the account service would hand it over: every field an id or a value from the site's own lists */
    const partner = { id: "keyboard-partner-test", form: "tkl", keycaps: { colorway: "lavender" }, case: { material: "walnut", glow: "violet" }, cable: "teal", mat: "sand", rest: "leather" };
    const boards = [...KC.KEYBOARDS.map((k) => [k.id, k.id]), ["plain", "plain"], [partner.id, { id: partner.id, def: partner }]];
    let drawn = 0, errK = "", noColor = "", unshown = "";
    for (const [name, kb] of boards) for (const mode of MODES) for (const view of VIEWS) {
      let r;
      try { r = H.buildHouse(wearing({ view, keyboard: kb }, mode), mods); } catch (e) { errK ||= `${name} ${view} ${mode}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`; continue; }
      drawn++;
      const th = r.things.find((t) => t.place === "keyboard");
      if (!th || !th.shown) unshown ||= `${name} ${view} ${mode}`;
      const style = (r.svg.match(/^<svg[^>]*style="([^"]*)"/) || [])[1] || "";
      if (!/--kb-a:#[0-9a-f]{6}/i.test(style) || !/--kb-case:#/.test(style) || !/--kb-ug0:/.test(style)) noColor ||= `${name} ${view} ${mode}`;
      if (r.elements > H.ELEMENT_BUDGET) errK ||= `${name} ${view} ${mode}: ${r.elements} elements`;
    }
    chk(!errK && drawn === boards.length * 2 * 4, `every keyboard the site sells, a partner's and the plain board draw in all four views and both modes (${drawn} drawings)`, errK);
    chk(!unshown, "each is drawn on the desk, not left as a hit area", unshown);
    chk(!noColor, "a keyboard's colors are set on the svg, in both modes", noColor);
    const ink = (m) => (/--kb-a:(#[0-9a-f]{6})/i.exec(H.buildHouse(wearing({ keyboard: "keyboard-form-60" }, m), mods).svg) || [])[1];
    chk(ink("light") && ink("dark") && ink("light") !== ink("dark"), "the plain keycaps take the theme's ink, and the dark theme's differs from the light", `${ink("light")} ${ink("dark")}`);
    const shownKb = (b) => H.buildHouse(wearing(b), mods).things.some((t) => t.place === "keyboard" && t.shown);
    chk(!shownKb({ keyboard: "nonesuch" }) && !shownKb({ keyboard: null }), "no keyboard, or one the art does not know, leaves the hit area as it is");

    const wide = { id: "full-worst", def: { form: "full", keycaps: { colorway: "carbon" }, case: { material: "walnut" }, profile: "sculpted", artisan: { shape: "gorilla" }, cable: "red", rest: "leather", mat: "check" }, glow: "blue", under: "#4A8CF0" };
    const pets = PC.PET_ANIMALS.flatMap((a) => a.homes.map((home) => ({ a, home })));
    let drawnP = 0, errP = "", loose = "", unshownP = "";
    for (const { a, home } of pets) for (const asleep of [true, false]) for (const mode of MODES) for (const view of VIEWS) {
      let r;
      try { r = H.buildHouse(wearing({ view, places: { pet: `animal-${a.id}` }, pet: { animal: a.id, look: { home, coat: a.coats[a.coats.length - 1][0], cloth: "gingham", collar: "blue" }, asleep } }, mode), mods); } catch (e) { errP ||= `${a.id} ${home} ${view}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`; continue; }
      drawnP++;
      const th = r.things.find((t) => t.place === "pet");
      if (!th || !th.shown) unshownP ||= `${a.id} in ${home} ${view}`;
      if (/fill="var\(--hs-sp\d+\)"/.test(r.body)) loose ||= `${a.id} in ${home} ${view}: the place of its figure is left in the drawing`;
      if (r.elements > H.ELEMENT_BUDGET) errP ||= `${a.id} in ${home} ${view}: ${r.elements} elements`;
    }
    chk(!errP && drawnP === pets.length * 2 * 2 * 4, `every pet in every home it has, asleep and awake, draws in all four views and both modes (${drawnP} drawings)`, errP);
    chk(!unshownP && !loose, "each pet and home is drawn in its place, with its figure laid where the kit put it", unshownP || loose);
    const homes = PC.PET_HOMES;
    const missing = homes.filter((h) => { const a = PC.PET_ANIMALS.find((x) => x.id === h.pets[0]); const r = H.buildHouse(wearing({ places: { pet: `animal-${a.id}` }, pet: { animal: a.id, look: { home: h.id } } }), mods); return !r.things.find((t) => t.place === "pet" && t.shown) || !a.homes.includes(h.id) && false; });
    chk(!missing.length && homes.length >= 12, `every bed and home the site has draws (${homes.length})`, missing.map((h) => h.id).join());
    chk(!H.buildHouse(wearing({ places: { pet: "animal-nonesuch" } }), mods).things.find((t) => t.place === "pet" && t.shown) && PT.draw({ id: "nothing", room: C.roomsOf(5)[0] }) === null, "an id the art does not know draws nothing, and leaves the hit area");

    /* the worst case: the fullest house, with the largest keyboard and the largest pet with its home, in every view */
    let bigPet = null;
    for (const { a, home } of pets) { let n = 0; for (const view of VIEWS) n = Math.max(n, H.buildHouse(wearing({ view, places: { pet: `animal-${a.id}` }, pet: { animal: a.id, look: { home }, asleep: false } }), mods).elements); if (!bigPet || n > bigPet.n) bigPet = { a, home, n }; }
    const worstMods = {}, overM = [];
    for (const kind of KINDS) for (const step of STEPN) for (const view of VIEWS) {
      const places = { ...FULL(step).places, pet: `animal-${bigPet.a.id}` }, o = { ...FULL(step), kind, view, places, pet: { animal: bigPet.a.id, look: { home: bigPet.home }, asleep: false }, ...(step >= 3 ? { keyboard: wide } : {}) };
      const r = H.buildHouse(o, mods);
      worstMods[step] = Math.max(worstMods[step] || 0, r.elements);
      if (r.elements > H.ELEMENT_BUDGET) overM.push(`${kind} step ${step} view ${view}: ${r.elements}`);
    }
    say(`     with the largest keyboard (full size, underglow, mat, cable and rest) and the largest pet (${bigPet.a.id} in ${bigPet.home}): ${STEPN.map((s) => `step ${s}: ${worstMods[s]}`).join("; ")}`);
    chk(!overM.length, `the fullest house with both stays under ${H.ELEMENT_BUDGET} elements in every view`, overM.slice(0, 6).join("; "));
    worstWithBoth = Math.max(...Object.values(worstMods));
  }

  /* the camera */
  const T = C.tweenFrame([0, 0, 100, 100], [10, 20, 200, 300], () => {}, { reduced: true });
  let last = null; C.tweenFrame([0, 0, 1, 1], [5, 5, 9, 9], (f) => { last = f; }, { reduced: true });
  const [px, py] = C.project(5, 1, 32)(2, 3, 0.5), [ux, uy] = C.unproject(5, 1, 32)(px, py, 0.5);
  chk(Math.abs(ux - 2) < 1e-9 && Math.abs(uy - 3) < 1e-9 && C.turn(3, 1) === 0 && C.turn(0, -1) === 3 && JSON.stringify(last) === "[5,5,9,9]" && !!T, "the camera: project and unproject agree in every view, a turn wraps, reduced motion is at once");
  return { worstBy, emptyBy, heaviest, worstWithBoth };
}

/* Field's outside with the things of the Door, the Roof and the Yard (art/quarters/iso/outside-things.mjs, release 335's
   outside): every combination of one door, one roof and one yard thing, all five outsides (the Tent, the Hut, the Bungalow, the Lodge and Field headquarters),
   four seasons, day and night, light and dark, is drawn with all three and stays at or under 1,600 svg elements, as the page
   draws it (iso/outside.js draw, the scaffolding at every step but the last). With none placed, the drawing is the same, byte for byte,
   before and after the things' chunk is loaded. */
export async function checkOutsideThings(chk, { registered = false } = {}) {
  if (!registered) await registerResolver();
  console.log("\n## A5. Field's outside with the things of the Door, the Roof and the Yard, in node");
  const O = await import(join(ISO, "outside.js"));
  const ids = (pl) => O.THING_IDS.filter((id) => id.startsWith(pl + "-"));
  const els = (svg) => (svg.match(/<[a-zA-Z]/g) || []).length - 1;
  const TIMES = { day: new Date(2026, 5, 21, 12), night: new Date(2026, 5, 21, 23, 30) };
  const opts = (step, season, tn, mode) => ({ time: TIMES[tn], mode, season, label: "x", nx: step < 5 ? { step: { n: step + 1 } } : null, fill: 0.5 });
  const before = {};
  /* one season for each step, alternating (the page keeps six drawings and builds anew beyond them, which would number its parts afresh) */
  for (const step of [1, 2, 3, 4, 5]) { const h = await O.load("field", step), season = step % 2 ? "spring" : "autumn"; before[`${step}|${season}`] = O.draw(h, opts(step, season, "day", "light")).svg; }
  await O.loadThings();
  const changed = [];
  for (const [k, svg] of Object.entries(before)) { const [step, season] = k.split("|"); const h = await O.load("field", +step); if (O.draw(h, { ...opts(+step, season, "day", "light"), things: [] }).svg !== svg) changed.push(k); }
  chk(!changed.length, "with nothing placed, the outside is the same, byte for byte, before and after the things' chunk is loaded", changed.join(", "));
  const over = [], missing = [], worst = {};
  for (const step of [1, 2, 3, 4, 5]) {
    const h = await O.load("field", step);
    for (const season of ["spring", "summer", "autumn", "winter"]) for (const tn of ["day", "night"]) for (const mode of ["light", "dark"]) {
      const o = opts(step, season, tn, mode), k = `${["Tent", "Hut", "Bungalow", "Lodge", "headquarters"][step - 1]} ${season}`;
      for (const d of ids("door")) for (const r of ids("roof")) for (const y of ids("yard")) {
        const svg = O.draw(h, { ...o, things: [d, r, y] }).svg, n = els(svg), got = (svg.match(/ data-things="([^"]*)"/) || [, ""])[1].split(" ");
        if (![d, r, y].every((id) => got.includes(id) && svg.includes(`data-q-item="${id}"`))) missing.push(`${k} ${tn} ${mode}: ${d}, ${r}, ${y}`);
        if (n > 1600) over.push(`${k} ${tn} ${mode} ${d}, ${r}, ${y}: ${n}`);
        if (!worst[k] || n > worst[k][0]) worst[k] = [n, `${d}, ${r}, ${y}`];
      }
    }
  }
  console.log(`     the fullest of each: ${Object.entries(worst).map(([k, [n, w]]) => `${k} ${n} (${w})`).join("; ")}`);
  chk(!missing.length, `every one of the ${ids("door").length * ids("roof").length * ids("yard").length} combinations of a door, a roof and a yard thing is drawn, at all five steps, in four seasons, by day and at night, in light and dark`, missing.slice(0, 6).join("; "));
  chk(!over.length, "and each is at most 1,600 svg elements", over.slice(0, 6).join("; "));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let fails = 0, passes = 0;
  const chk = (ok, name, extra = "") => {
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra !== "" && extra != null ? "  " + String(extra).slice(0, 2500) : ""}`);
    if (ok) passes++; else fails++;
  };
  await checkHouse(chk);
  await checkOutsideThings(chk, { registered: true });
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
}
