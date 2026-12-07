/* The check for design batch D15: node art/quarters/iso/desk-keyboards-check.mjs prints PASS or the failures.
   Colors var(...) only; outlines hold 3:1 against both pages; nothing floats (every keyboard, rest and mat stands on the
   desk top, the cable runs from the board to the desk's back edge); sizes (a full board about half the desk, bytes at the
   room's scale); the same drawing twice is the same drawing; the pulse is never more than one a second. */
import { deskKit, buildKeyboard, sizeOf, kbVars, FORM_IDS, CW_ALL, CASES, HOURS, DESK_SURFACE, DESK_W, DESK_D, PULSE_PERIOD_S, PULSE, unique, U } from "./desk-keyboards.mjs";
import { deskScene } from "./desk-keyboards-scene.mjs";
import { VARS } from "../kit.mjs";
import { contrast } from "../../tokens.mjs";

const fails = [], E = 1e-6, walk = (s, f) => { if (s.items) s.items.forEach((i) => walk(i, f)); else f(s); };
const defs = [];
for (const f of FORM_IDS) defs.push({ form: f, case: { material: "graphite" }, keycaps: { colorway: "olive" } });
for (const c of CW_ALL) defs.push({ form: "60", keycaps: { colorway: c } });
for (const k of Object.keys(CASES)) defs.push({ form: "60", case: { material: k }, keycaps: { colorway: "white" } });
for (const p of ["low", "sculpted", "round"]) defs.push({ form: "60", profile: p, keycaps: { colorway: "white" } });
for (const a of ["gorilla", "banana", "coin", "leaf"]) defs.push({ form: "60", artisan: { shape: a }, keycaps: { colorway: "olive" } });
for (const coil of [true, false]) defs.push({ form: "full", cable: { color: "red", coil }, keycaps: { colorway: "white" } });
for (const k of ["walnut", "leather", "felt"]) defs.push({ form: "tkl", rest: { kind: k }, keycaps: { colorway: "white" } });
for (const k of ["charcoal", "olive", "navy", "rust", "check"]) defs.push({ form: "60", mat: { kind: k }, rest: { kind: "felt" }, keycaps: { colorway: "white" } });
defs.push(...Object.values(unique).map((u) => ({ ...u, lights: { under: ["#3E6BD8", "#2FB6B0"], edge: "#5C8CF0" } })));

/* the outline holds against both pages */
for (const m of ["light", "dark"]) {
  const line = VARS[m]["vb-line"], page = m === "light" ? "#FFFFFF" : "#111111";
  if (contrast(line, page) < 3) fails.push(`the outline (${line}) is ${contrast(line, page).toFixed(2)}:1 on the ${m} page`);
}
/* what a glow looks like by day: clear, unless the board is the daylight one */
for (const f of FORM_IDS) if (kbVars({ form: f, lights: { under: ["#3FE0C5"], edge: "#8FF0DC" } }, "light")["kb-ug0"] !== "rgba(0,0,0,0)") fails.push("a glow shows by day");

defs.forEach((def, i) => {
  const tag = `${def.form}#${i}`;
  for (const m of ["light", "dark"]) {
    const v = kbVars(def, m), plate = v["kb-plate"];
    for (const r of ["a", "m", "x"]) if (contrast(v[`kb-${r}-hi`], plate) < 1.25 && v[`kb-${r}-hi`] !== plate) fails.push(`${tag} ${m}: the ${r} caps barely part from the plate (${contrast(v[`kb-${r}-hi`], plate).toFixed(2)}:1)`);
  }
  for (const lv of [0, 1, 2]) {
    const solids = deskKit(def, { level: lv, ...(def.build || {}) });
    const { w, d } = sizeOf(def);
    for (const s of solids) walk(s, (l) => {
      if (l.bb.some((n) => !Number.isFinite(n))) fails.push(`${tag} L${lv}: a NaN box`);
      const cable = String(s.id || "").startsWith("cable");
      if (!cable && !String(l.id).startsWith("pool") && l.bb[2] < DESK_SURFACE - E) fails.push(`${tag} L${lv}: a solid below the desk top (z ${l.bb[2].toFixed(3)})`);
      if (!cable && (l.bb[0] < -E || l.bb[1] < -E || l.bb[3] > DESK_W + E || l.bb[4] > DESK_D + E)) fails.push(`${tag} L${lv}: a solid leaves the desk top`);
    });
    // the keyboard (or the mat under it) touches the desk top
    let zmin = Infinity; for (const s of solids) if (s.id === "mat" || String(s.id).startsWith("kb-")) zmin = Math.min(zmin, s.bb[2]);
    if (Math.abs(zmin - DESK_SURFACE) > 1e-3) fails.push(`${tag} L${lv}: the lowest part of the board or mat is ${zmin.toFixed(3)}, not the desk top`);
    if (def.cable) { // the cable starts at the board's back and reaches the back edge
      const cs = solids.filter((s) => String(s.id).startsWith("cable")), kb = solids.find((s) => String(s.id).startsWith("kb-"));
      if (Math.min(...cs.map((s) => s.bb[1])) > 0.001) fails.push(`${tag}: the cable does not reach the desk's back edge`);
      if (Math.max(...cs.map((s) => s.bb[4])) < kb.bb[1] - 0.02) fails.push(`${tag}: the cable does not start at the board`);
    }
    void w; void d;
  }
});
/* sizes */
const full = sizeOf({ form: "full" }), s60 = sizeOf({ form: "60" });
if (full.w < DESK_W * 0.42 || full.w > DESK_W * 0.55) fails.push(`a full board is ${full.w.toFixed(2)} wide, not about half of ${DESK_W}`);
if (s60.w >= full.w) fails.push("the 60 percent board is not smaller than the full one");
for (const f of FORM_IDS) { const { w, d } = sizeOf({ form: f }); if (d > 0.75 || w > 1.3) fails.push(`${f}: ${w.toFixed(2)} by ${d.toFixed(2)} is too big for the desk`); }
for (const f of FORM_IDS) {
  const def = { form: f, case: { material: "graphite" }, keycaps: { colorway: "olive" } };
  const r0 = deskScene(def, { S: 44, level: 0, mode: "light" }), r1 = deskScene(def, { S: 44, level: 0, mode: "light" });
  if (r0.svg !== r1.svg) fails.push(`${f}: the drawing is not deterministic`);
  if (r0.bytes > 14000) fails.push(`${f}: ${r0.bytes} bytes at room scale (limit 14000)`);
  for (const m of r0.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${f}: a fill or stroke that is not var(...): ${m[1]}`);
  if (/NaN|undefined|Infinity|#[0-9a-fA-F]{3,8}\b/.test(r0.svg)) fails.push(`${f}: NaN, undefined or a typed hex`);
  for (const lv of [1, 2]) { const r = deskScene(def, { S: lv === 1 ? 64 : 120, level: lv, mode: "dark" }); for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${f} L${lv}: a fill or stroke that is not var(...): ${m[1]}`); }
}
/* the unique ones */
if (Object.keys(unique).length !== 3) fails.push("expected three unique keyboards");
if (Object.keys(HOURS).join() !== "dawn,day,dusk,night") fails.push("the daylight keyboard needs dawn, day, dusk, night");
if (PULSE.length !== 3 || 1 / PULSE_PERIOD_S > 1) fails.push("the radio keyboard's pulse must be three frames and at most one a second");
if (!(U > 0.04 && U < 0.06)) fails.push("the key pitch left its range");
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].slice(0, 40).join("\n") : "PASS");
process.exitCode = fails.length ? 1 : 0;
