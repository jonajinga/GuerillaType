/* The centerpiece's check: node art/quarters/iso/centerpiece-check.mjs prints PASS or the failures (centerpiece.mjs).
   Needs Chromium at /opt/pw-browsers/chromium, and the avatar body (scene/figures.mjs imports it from its own checkout).

   1. Every frame draws in the four views at step 5, on the light and the dark page, without throwing, and each
      picture is well-formed SVG. It hangs where its wall stands (views 0 and 3) and nowhere else.
   2. At view 0, from step 2 to step 5, nothing covers it: at points across the art and along the frame, the topmost
      element on the screen belongs to the centerpiece (by day, with the gorilla at the desk and the dog in its bed).
   3. The fullest house (step 5, with both figures) stays at or under 1,600 elements in every view, with every frame.
   4. The picture light is off by day (no lit lip, no wash, no shade on the art) and on at dusk and at night.
   5. The Tent has no Art place, as today. */
import { createRequire } from "node:module";
import { house, svgDoc, STEP_IDS, pieces } from "./centerpiece-scene.mjs";
import { FRAMES, SPOTS, CENTER, opening, frameOf } from "./centerpiece.mjs";
import { proj } from "./scene-hq/hq-lib.mjs";

const fails = [], note = [];
const fail = (s) => fails.push(s);
const PC = pieces(), BUDGET = 1600;
const ART = (frame) => ({ frame, pieces: PC });

/* 1 and 3 */
const docs = [], counts = {};
for (const f of FRAMES) for (const v of [0, 1, 2, 3]) {
  let r;
  try { r = house({ step: "hq", view: v, centerpiece: true, art: ART(f.id) }); } catch (e) { fail(`${f.id}, view ${v}: throws while drawing: ${e.message}`); continue; }
  const has = r.h.nodes.some((q) => q.id === "centerpiece"), stands = v === 0 || v === 3;
  if (has !== stands) fail(`${f.id}, view ${v}: the centerpiece is ${has ? "drawn" : "missing"} where its wall ${stands ? "stands" : "is cut"}`);
  if (r.elements > BUDGET) fail(`${f.id}, view ${v}: ${r.elements} elements, over ${BUDGET}`);
  counts[v] = Math.max(counts[v] || 0, r.elements);
  for (const mode of ["light", "dark"]) {
    try { docs.push({ k: `${f.id}, view ${v}, ${mode}`, svg: svgDoc(r.body, r.vb, { mode, time: mode === "light" ? "day" : "night" }) }); } catch (e) { fail(`${f.id}, view ${v}, ${mode}: throws while writing: ${e.message}`); }
  }
}
note.push(`elements at step 5 with the figures, the most over the six frames: ${[0, 1, 2, 3].map((v) => `view ${v} ${counts[v]}`).join(", ")} (budget ${BUDGET})`);

/* 5 */
if (SPOTS.tent !== null) fail("the Tent has an Art place; today it has none");
for (const st of STEP_IDS) if (!SPOTS[st]) fail(`${st}: no spot for the centerpiece`);

const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const pg = await b.newPage({ viewport: { width: 1400, height: 1100 } });
await pg.setContent("<!doctype html><body style='margin:0'></body>");
for (let i = 0; i < docs.length; i += 8) {
  const bad = await pg.evaluate((list) => list.filter((d) => new DOMParser().parseFromString(d.svg, "image/svg+xml").querySelector("parsererror")).map((d) => d.k), docs.slice(i, i + 8));
  for (const k of bad) fail(`${k}: not well-formed SVG`);
}

/* 2: nothing covers it at view 0 */
const show = async (svg) => { await pg.setContent(`<!doctype html><body style="margin:0">${svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="1400"')}</body>`); };
for (const st of STEP_IDS) {
  const r = house({ step: st, view: 0, centerpiece: true, art: ART("frame-wood") });
  const q = r.h.nodes.find((n) => n.id === "centerpiece");
  if (!q) { fail(`${st}: no centerpiece at view 0`); continue; }
  await show(svgDoc(r.body, r.vb, { mode: "light", time: "day" }));
  const pj = proj(0), sp = SPOTS[st], ob = opening("frame-wood"), f = frameOf("frame-wood"), pts = [];
  // the art: a grid over its opening; the frame: points along its four rails, on its face
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 7; j++) pts.push(pj(sp.a0 + ob.x0 + 0.02 + (ob.x1 - ob.x0 - 0.04) * (i / 10), 0.02, sp.z + ob.z0 + 0.02 + (ob.z1 - ob.z0 - 0.04) * (j / 7)));
  for (let i = 0; i <= 16; i++) { const x = sp.a0 + 0.04 + (CENTER.w - 0.08) * (i / 16); pts.push(pj(x, f.d, sp.z + f.T * 0.3), pj(x, f.d, sp.z + CENTER.h - f.T * 0.3)); }
  for (let j = 0; j <= 10; j++) { const z = sp.z + 0.04 + (CENTER.h - 0.08) * (j / 10); pts.push(pj(sp.a0 + f.T * 0.3, f.d, z), pj(sp.a0 + CENTER.w - f.T * 0.3, f.d, z)); }
  const hits = await pg.evaluate((pts) => {
    const svg = document.querySelector("svg"), m = svg.getScreenCTM(), out = [];
    for (const [x, y] of pts) {
      const cx = m.a * x + m.c * y + m.e, cy = m.b * x + m.d * y + m.f, el = document.elementFromPoint(cx, cy);
      const g = el && el.closest("[data-id]");
      if (!el || !el.closest('[data-id="centerpiece"]')) out.push(`${x.toFixed(0)},${y.toFixed(0)} under ${g ? g.getAttribute("data-id") : el ? el.tagName : "nothing"}`);
    }
    return out;
  }, pts);
  if (hits.length) fail(`${st}, view 0: the centerpiece is covered at ${hits.length} of ${pts.length} points (${hits.slice(0, 4).join("; ")})`);
  else note.push(`${st}, view 0: uncovered at all ${pts.length} points`);
}

/* 4: the light by time of day */
{
  const r = house({ step: "hq", view: 0, centerpiece: true, art: ART("frame-gilt") });
  for (const [mode, time, on] of [["light", "day", false], ["dark", "day", false], ["light", "dusk", true], ["light", "night", true], ["dark", "night", true]]) {
    await show(svgDoc(r.body, r.vb, { mode, time }));
    const st = await pg.evaluate(() => Object.fromEntries(["cp-glow", "cp-lip", "cp-shade"].map((c) => { const el = document.querySelector("." + c); if (!el) return [c, null]; const bb = el.getBoundingClientRect(); return [c, getComputedStyle(el).display !== "none" && bb.width > 0 && bb.height > 0]; })));
    for (const [k, vis] of Object.entries(st)) {
      if (vis === null) fail(`the light's ${k} is missing`);
      else if (vis !== on) fail(`${time} on the ${mode} page: the light's ${k} is ${vis ? "on" : "off"}, it should be ${on ? "on" : "off"}`);
    }
  }
}
await b.close();
for (const s of note) console.log("  " + s);
if (fails.length) { console.log("FAIL"); for (const s of fails) console.log(" - " + s); process.exit(1); }
console.log("PASS");
