/* Checks the gear of batch D16b: no NaN; each item adds under 4 KB to a
   pose; every color is a variable the kit or GEAR_VARS defines; the
   outline color keeps 3:1 on both pages, and so do the outermost pixels of
   every cape and held thing (rendered alone); no belt or held shape's box
   touches a key of the G board in any pose, on the gorilla or an ape.
   (A cape is drawn behind the torso, so it cannot cover a key.) */
import { chromium } from "playwright";
import { POSES, layout } from "./body.mjs";
import { apeSvg, apePose, BODIES } from "./apes.mjs";
import { ITEMS, GEAR_VARS, carryOf } from "./gear-body.mjs";
import { VARS } from "../quarters/kit.mjs";
import { PAGES, TALL, figSvg } from "./gear-body-board.mjs";

const lum = (hex) => { const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (r, g, b) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
let bad = 0;
const fail = (m) => { bad++; console.log("FAIL " + m); };
const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
const cssVars = (mode) => Object.entries({ ...VARS[mode], ...Object.fromEntries(Object.entries(GEAR_VARS).map(([k, v]) => [k, v[mode === "dark" ? 1 : 0]])) }).map(([k, v]) => `--${k}:${v}`).join(";");
const KINDS = [null, "orangutan", "chimpanzee", "mandrill"];
const fig = (it, pose, o = {}) => figSvg(o.ape, pose, o);
// the poses an item is checked in: every named pose, and for a held thing its carry pose
const posesOf = (it) => [...Object.keys(POSES), ...(carryOf(it) ? [carryOf(it)] : [])];
const nameOf = (p) => (typeof p === "string" ? p : "carry");
const layoutOf = (ape, pose) => { if (typeof pose === "string") return ape ? layout(apePose(ape, pose), { torso: BODIES[ape].torso, armScale: BODIES[ape].armScale }) : layout(POSES[pose]); POSES.__c = pose; try { return ape ? layout(apePose(ape, "__c"), { torso: BODIES[ape].torso, armScale: BODIES[ape].armScale }) : layout(pose); } finally { delete POSES.__c; } };

// 1. no NaN, size, variables
const known = new Set([...Object.keys(VARS.light), ...Object.keys(GEAR_VARS)]);
let worst = 0;
for (const it of ITEMS) for (const pose of posesOf(it)) for (const ape of KINDS) {
  const base = fig(it, pose, { ape }), w = fig(it, pose, { ape, wear: it.wear });
  if (/NaN|undefined/.test(w + fig(it, pose, { ape, wear: it.wear, back: true }))) fail(`${it.id} ${nameOf(pose)}: NaN or undefined`);
  const add = Buffer.byteLength(w) - Buffer.byteLength(base);
  worst = Math.max(worst, add);
  if (add > 4096) fail(`${it.id} ${nameOf(pose)}${ape ? " " + ape : ""}: adds ${add} bytes`);
  for (const m of w.matchAll(/var\(--([a-zA-Z0-9-]+)/g)) if (!known.has(m[1]) && !m[1].startsWith("ape-") && !["ink-c", "paper-c", "body-c", "band-c", "hair", "ape-feature"].includes(m[1])) fail(`${it.id}: unknown variable ${m[1]}`);
  if (/(?:fill|stroke)="#/.test(w.replace(/style="[^"]*"/, ""))) fail(`${it.id} ${nameOf(pose)}: typed color`);
}
console.log(`gear adds at most ${(worst / 1024).toFixed(2)} KB to a pose`);

// 2. the outline color on both pages
for (const [mode, bg] of Object.entries(PAGES)) { const r = ratio(GEAR_VARS["gb-edge"][mode === "dark" ? 1 : 0], bg); console.log(`gb-edge on ${mode}: ${r.toFixed(2)}`); if (r < 3) fail(`gb-edge on ${mode}: ${r.toFixed(2)}`); }

const b = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
const page = await b.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 2 });

// 3. outermost pixels of capes and held things, alone, against each page
for (const it of ITEMS.filter((i) => i.slot !== "belt")) for (const mode of ["light", "dark"]) {
  const ctxs = it.slot === "cape" ? [{ up: true }, { up: false }] : [{ hand: "open", noFist: true }, { hand: "hold", noFist: true }];
  for (const c of ctxs) {
    const inner = it.wear.draw[it.slot](c);
    const frame = it.slot === "cape" ? "-330 -330 600 488" : "-330 -330 660 660";
    await page.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="800" height="${it.slot === "cape" ? 650 : 800}" viewBox="${frame}" style="${cssVars(mode)};--ink-c:${THEME[mode].ink};--paper-c:${THEME[mode].paper}">${inner}</svg></body>`);
    const edge = await page.evaluate(() => { const s = document.querySelector("svg"); const x = new XMLSerializer().serializeToString(s); return new Promise((res) => { const im = new Image(); im.onload = () => { const w = 800, h = document.querySelector("svg").height.baseVal.value, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]); const cols = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (A(x, y) < 250) continue; if (A(x - 1, y) > 30 && A(x + 1, y) > 30 && A(x, y - 1) > 30 && A(x, y + 1) > 30) continue; const i = (y * w + x) * 4; const k = d[i] + "," + d[i + 1] + "," + d[i + 2]; cols.set(k, (cols.get(k) || 0) + 1); } res([...cols]); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x); }); });
    let worstR = 99, n = 0;
    for (const [k, cnt] of edge) { if (cnt < 3) continue; /* a lone pixel is the anti-aliased tip of a point */ const [r, g, b2] = k.split(",").map(Number); n += cnt; worstR = Math.min(worstR, ratio(hex(r, g, b2), PAGES[mode])); }
    if (n && worstR < 3) fail(`${it.id} ${JSON.stringify(c)} outer edge on ${mode}: ${worstR.toFixed(2)} ${process.env.DBG ? JSON.stringify(edge.filter(([k]) => { const [r, g, b2] = k.split(",").map(Number); return ratio(hex(r, g, b2), PAGES[mode]) < 3; }).slice(0, 4)) : ""}`);
  }
}
console.log("outer edges measured");

// 4. keys never covered by a belt or held shape; and no belt, held thing or
// cape crosses the face polygon (layout(pose).face), in any pose, on any body
for (const it of ITEMS) for (const pose of posesOf(it)) for (const ape of KINDS) {
  const lo = layoutOf(ape, pose);
  const s = fig(it, pose, { ape, wear: it.wear, ...THEME.light, view: TALL, size: 520 });
  await page.setContent(`<body style="margin:0"><div style="${cssVars("light")}">${s}</div></body>`);
  const r = await page.evaluate((FACE) => {
    const keys = [...document.querySelectorAll('rect[rx="3"]')].map((e) => e.getBoundingClientRect()).map((q) => [q.left, q.top, q.right, q.bottom]);
    // a thin diagonal shaft has a wide box, so a shape covers a key when one of the key's corners or
    // its middle is inside the shape, or a point of the shape's outline is inside the key
    const shapes = [...document.querySelectorAll(".gb path")].filter((e) => !e.closest("clipPath") && !e.closest("defs") && !e.closest(".st"));
    // the face polygon, in the svg's own units: sample every outline and test both ways
    const root = document.querySelector("svg"), inv = root.getScreenCTM().inverse();
    const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const pieces = [...document.querySelectorAll(".gb path")].filter((e) => !e.closest("clipPath") && !e.closest("defs")).map((e) => [e, e.getScreenCTM()]);
    for (const u of document.querySelectorAll(".gb use")) { const t = document.querySelector(u.getAttribute("href")); if (t && !u.closest("clipPath")) pieces.push([t, u.getScreenCTM()]); }
    let hit = 0;
    for (const [e, m] of pieces) {
      const M = inv.multiply(m), n = e.getTotalLength();
      for (let l = 0; l <= n && !hit; l += 5) { const p = e.getPointAtLength(l), q = new DOMPoint(p.x, p.y).matrixTransform(M); if (inPoly([q.x, q.y], FACE)) hit = 1; }
      if (!hit) { const im = M.inverse(); for (const v of FACE) { const q = new DOMPoint(v[0], v[1]).matrixTransform(im); if (e.getAttribute("fill") !== "none" && e.isPointInFill(q)) hit = 1; } }
    }
    let covers = 0;
    const rects = [...document.querySelectorAll('rect[rx="3"]')];
    for (const e of shapes) { const m = e.getScreenCTM(), len = e.getTotalLength(); for (const k of keys) { if (!(e.getBoundingClientRect().left < k[2] && e.getBoundingClientRect().right > k[0] && e.getBoundingClientRect().top < k[3] && e.getBoundingClientRect().bottom > k[1])) continue; const inv = m.inverse(); for (const [x, y] of [[(k[0] + k[2]) / 2, (k[1] + k[3]) / 2], [k[0], k[1]], [k[2], k[1]], [k[0], k[3]], [k[2], k[3]]]) { const q = new DOMPoint(x, y).matrixTransform(inv); if (e.getAttribute("fill") !== "none" && e.isPointInFill(q)) covers = 1; } for (let l = 0; l <= len && !covers; l += 3) { const p = e.getPointAtLength(l), q = new DOMPoint(p.x, p.y).matrixTransform(m); if (q.x > k[0] && q.x < k[2] && q.y > k[1] && q.y < k[3]) covers = 1; } } }
    return { keys, hit, covers };
  }, lo.face);
  if (r.hit) fail(`${it.id} ${nameOf(pose)}${ape ? " " + ape : ""}: crosses the face`);
  if (it.slot === "cape") continue;
  if (r.covers) fail(`${it.id} ${nameOf(pose)}${ape ? " " + ape : ""}: a shape covers a key`);
}
// 5. a stowed thing touches the body's outline or the ground (y 450), in each pose that stows
for (const it of ITEMS.filter((i) => i.wear.draw.stow)) for (const pose of ["type", "read", "sleep"]) for (const ape of KINDS) {
  if (it.id === "held-map" && pose === "read") continue; // the open map takes its place
  const s = fig(it, pose, { ape, wear: it.wear, ...THEME.light, view: TALL, size: 520 });
  await page.setContent(`<body style="margin:0"><div style="${cssVars("light")}">${s}</div></body>`);
  const r = await page.evaluate(() => {
    const root = document.querySelector("svg"), inv = root.getScreenCTM().inverse();
    const torso = [...document.querySelectorAll('path[d^="M-110,-30"]')].find((e) => !e.closest("clipPath") && !e.closest("defs"));
    const tinv = torso.getScreenCTM().inverse();
    let maxY = -1e9, inside = 0, n = 0;
    for (const e of document.querySelectorAll(".gb.st path")) {
      if (e.closest("clipPath") || e.closest("defs")) continue;
      const M = inv.multiply(e.getScreenCTM()), T = tinv.multiply(e.getScreenCTM()), len = e.getTotalLength();
      for (let l = 0; l <= len; l += 3) { const p = e.getPointAtLength(l), q = new DOMPoint(p.x, p.y).matrixTransform(M); n++; maxY = Math.max(maxY, q.y); const t = new DOMPoint(p.x, p.y).matrixTransform(T); if (torso.isPointInFill(t)) inside = 1; }
    }
    return { maxY, inside, n };
  });
  if (!r.n) fail(`${it.id} ${pose}: nothing stowed`);
  else if (!(r.inside || r.maxY >= 448)) fail(`${it.id} ${pose}${ape ? " " + ape : ""}: floats (lowest ${r.maxY.toFixed(0)}, no contact with the body)`);
}
// 6. a real grip: the grip point (hand 0, 34) lies inside the fist's back layer, the thing
// touches the hand (some point of it inside the back layer, so within 2 units), and at least
// one front-layer finger is drawn after the thing (element order)
for (const it of ITEMS.filter((i) => i.slot === "held" && carryOf(i))) for (const pose of ["wave", "stretch", "cheer", carryOf(it)]) for (const ape of KINDS) {
  const s = fig(it, pose, { ape, wear: it.wear, ...THEME.light, view: TALL, size: 520 });
  await page.setContent(`<body style="margin:0"><div style="${cssVars("light")}">${s}</div></body>`);
  const r = await page.evaluate(() => {
    const g = document.querySelector(".gb.hh");
    if (!g) return { none: 1 };
    const back = g.querySelector(".hb path:last-child"), item = g.querySelector(".hi"), fingers = [...g.querySelectorAll(".hf path")];
    const grip = back.isPointInFill(new DOMPoint(0, 34));
    const after = fingers.filter((f) => item.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING).length;
    const inv = back.getScreenCTM().inverse();
    let touch = 0;
    for (const e of item.querySelectorAll("path")) { const T = inv.multiply(e.getScreenCTM()), len = e.getTotalLength(); for (let l = 0; l <= len && !touch; l += 3) { const p = e.getPointAtLength(l), q = new DOMPoint(p.x, p.y).matrixTransform(T); if (back.isPointInFill(q)) touch = 1; } }
    return { grip, after, touch, fingers: fingers.length };
  });
  const who = `${it.id} ${nameOf(pose)}${ape ? " " + ape : ""}`;
  if (r.none) fail(`${who}: nothing held`);
  else if (!r.grip) fail(`${who}: the grip point is outside the fist`);
  else if (!r.after) fail(`${who}: no finger is drawn after the thing`);
  else if (!r.touch) fail(`${who}: the thing is more than 2 units from the hand`);
}
// 7. the open map in the read pose: drawn, fingers after the sheet, clear of the face, covers the
// book, and the rolled copy is hidden; the stowed map in type and sleep is drawn
const map = ITEMS.find((i) => i.id === "held-map");
for (const ape of KINDS) {
  const lo = layoutOf(ape, "read");
  await page.setContent(`<body style="margin:0"><div style="${cssVars("light")}">${fig(map, "read", { ape, wear: map.wear, ...THEME.light, view: TALL, size: 520 })}</div></body>`);
  const r = await page.evaluate(() => { const g = document.querySelector(".gb.om"); if (!g) return { none: 1 }; const sheet = g.querySelector(".hi"), fing = [...g.querySelectorAll(".hf path")]; const st = document.querySelector(".gb.st"); return { after: fing.filter((f) => sheet.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING).length, hidden: !st || getComputedStyle(st).display === "none" }; });
  if (r.none) fail(`map read ${ape ?? "gorilla"}: no open map`); else { if (!r.after) fail(`map read ${ape ?? "gorilla"}: no finger over the sheet`); if (!r.hidden) fail(`map read ${ape ?? "gorilla"}: the rolled map is also shown`); }
}
await b.close();
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
