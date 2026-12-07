/* The check for design batch D5: node art/quarters/iso/wall-things-check.mjs prints PASS or the failures.
   No NaN; every fill and stroke var(...) or none; every thing in every view under 6 KB at S = 32; every wall thing lies
   flat within 0.2 of its wall's face and inside a 1.5 by 1.5 wall area; every window thing inside the window's box (shutters, which lie on the wall beside it, may reach 0.6 out each side). */
import { ALL_THINGS, WINDOW_AREA, assemble, show } from "./wall-things.mjs";

const fails = [], LIMIT = 6000, E = 1e-6;
for (const spec of Object.values(ALL_THINGS)) {
  for (const hero of [false, true]) {
    for (let v = 0; v < 4; v++) {
      const r = show(spec, { wall: false }, v, hero ? 192 : 0), tag = `${spec.id} view ${v}${hero ? " hero" : ""}`;
      if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${tag}: NaN or undefined in the drawing`);
      for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${tag}: a fill or stroke that is not var(...): ${m[1]}`);
      if (!hero && r.bytes >= LIMIT) fails.push(`${tag}: ${r.bytes} bytes at room scale (limit ${LIMIT})`);
    }
    // the extent
    const s = assemble(spec, { hero, view: 0, W: spec.w, D: spec.d }, 0, 0, 0), b = s.bb, tag = `${spec.id}${hero ? " hero" : ""}`;
    if (b.some((x) => !Number.isFinite(x))) { fails.push(`${tag}: a bounding box is not finite`); continue; }
    if (spec.window) {
      const A = WINDOW_AREA;
      const wx = spec.wide ? A.wide : 0;
      if (b[0] < A.x0 - wx - E || b[3] > A.x1 + wx + E || b[2] < A.z0 - E || b[5] > A.z1 + E || b[1] < A.ymin - E || b[4] > A.ymax + E) fails.push(`${tag}: outside the window box [${b.map((x) => x.toFixed(3))}]`);
    } else {
      if (b[1] < -0.001 || b[4] > 0.2 + E) fails.push(`${tag}: not flat on the wall: y ${b[1].toFixed(3)} to ${b[4].toFixed(3)}`);
      if (b[3] - b[0] > 1.5 + E || b[5] - b[2] > 1.5 + E) fails.push(`${tag}: outside a 1.5 by 1.5 wall area (${(b[3] - b[0]).toFixed(2)} by ${(b[5] - b[2]).toFixed(2)})`);
    }
  }
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exitCode = fails.length ? 1 : 0;
