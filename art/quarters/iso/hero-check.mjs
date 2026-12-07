/* The check for design batch D3: node art/quarters/iso/hero-check.mjs prints PASS or the failures.
   No NaN; no typed hex fill or stroke (var(...) only); every hero item at room scale (S = 32, every
   state, every view) under 6 KB; the desk's four spots never overlap. */
import { HERO, show, DESK_SPOTS } from "./hero.mjs";

const fails = [];
const LIMIT = 6000;

const variants = (spec) => {
  if (spec.id === "desk") return [{}, { lit: false }, { keyboard: false }];
  if (spec.id === "garden") return [0, 1, 2, 3, 4].map((stage) => ({ stage }));
  if (spec.states) return spec.states.map((s) => (spec.doorway ? { open: s === "open", surround: false } : { screen: s }));
  return [{}];
};
for (const spec of Object.values(HERO)) {
  for (const o of variants(spec)) {
    for (const hero of [0, 192]) for (let v = 0; v < 4; v++) {
      const r = show(spec, { ...o, surround: false }, v, hero), tag = `${spec.id} ${JSON.stringify(o)} view ${v}${hero ? " hero" : ""}`;
      if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${tag}: NaN or undefined in the drawing`);
      if (/(fill|stroke)="#/i.test(r.svg) || /(fill|stroke):\s*#/i.test(r.svg)) fails.push(`${tag}: a typed hex fill or stroke`);
      for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${tag}: a fill or stroke that is not var(...): ${m[1]}`);
      if (!hero && r.bytes >= LIMIT) fails.push(`${tag}: ${r.bytes} bytes at room scale (limit ${LIMIT})`);
    }
  }
}

/* the desk's four spots: the plan rectangles are clear of one another, and every solid built for a
   spot stays inside it */
const names = Object.keys(DESK_SPOTS);
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
  const a = DESK_SPOTS[names[i]], b = DESK_SPOTS[names[j]];
  if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) fails.push(`desk spots ${names[i]} and ${names[j]} overlap`);
}
const desk = HERO.desk.build({ hero: true }), bySpot = {};
const walk = (s) => { if (s.items) s.items.forEach(walk); else if (s.spot) (bySpot[s.spot] ||= []).push(s.bb); };
walk(desk);
for (const n of names) {
  if (!bySpot[n]) { fails.push(`desk spot ${n} holds nothing`); continue; }
  const [x0, y0, x1, y1] = DESK_SPOTS[n];
  for (const b of bySpot[n]) if (b[0] < x0 - 1e-6 || b[1] < y0 - 1e-6 || b[3] > x1 + 1e-6 || b[4] > y1 + 1e-6) fails.push(`desk spot ${n}: a solid [${b.slice(0, 5).map((v) => v.toFixed(2))}] leaves its spot`);
}
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (const a of bySpot[names[i]] || []) for (const b of bySpot[names[j]] || []) {
  if (a[0] < b[3] && b[0] < a[3] && a[1] < b[4] && b[1] < a[4]) fails.push(`desk solids of ${names[i]} and ${names[j]} overlap in plan`);
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exitCode = fails.length ? 1 : 0;
