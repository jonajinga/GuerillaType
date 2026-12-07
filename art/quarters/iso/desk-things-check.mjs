/* The check for design batch D4: node art/quarters/iso/desk-things-check.mjs prints PASS or the failures.
   No NaN; every fill and stroke var(...) or none; every item and view under 6 KB at room scale (S = 32);
   every item fits inside the desk's one thing spot in every view. */
import { DESK_THINGS, show, DESK_SPOTS, DESK_Z, W, D } from "./desk-things.mjs";

const fails = [], LIMIT = 6000, E = 1e-6;
const walk = (s, f) => { if (s.items) s.items.forEach((i) => walk(i, f)); else f(s); };
const [sx0, sy0, sx1, sy1] = DESK_SPOTS.thing, px = sx0 + (sx1 - sx0 - W) / 2, py = sy0 + (sy1 - sy0 - D) / 2;
if (Object.keys(DESK_THINGS).length !== 16) fails.push(`expected 16 things, found ${Object.keys(DESK_THINGS).length}`);
for (const spec of Object.values(DESK_THINGS)) {
  for (const hero of [0, 192]) for (let v = 0; v < 4; v++) {
    const r = show(spec, { surround: false }, v, hero), tag = `${spec.id} view ${v}${hero ? " hero" : ""}`;
    if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${tag}: NaN or undefined in the drawing`);
    for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${tag}: a fill or stroke that is not var(...): ${m[1]}`);
    if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg)) fails.push(`${tag}: a typed hex color`);
    if (!hero && r.bytes >= LIMIT) fails.push(`${tag}: ${r.bytes} bytes at room scale (limit ${LIMIT})`);
    // fit: the thing placed on the desk's thing spot, in this view (lathe forms depend on the view)
    for (const h of hero ? [true] : [false]) {
      const g = spec.draw(px, py, 0, { z: DESK_Z, view: v, W: 2.4, D: 1.2, hero: h });
      walk(g, (s) => {
        if (s.bb.some((n) => !Number.isFinite(n))) fails.push(`${tag}: a solid with a NaN box`);
        else if (s.bb[0] < sx0 - E || s.bb[1] < sy0 - E || s.bb[3] > sx1 + E || s.bb[4] > sy1 + E) fails.push(`${tag}${h ? "" : ""}: a solid [${s.bb.map((n) => n.toFixed(3))}] leaves the desk spot [${DESK_SPOTS.thing}]`);
      });
    }
  }
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : "PASS");
process.exitCode = fails.length ? 1 : 0;
