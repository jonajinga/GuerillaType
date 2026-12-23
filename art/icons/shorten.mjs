/* Writes art/icons/site.json: the family as the site carries it, each drawing said in as few
   characters as keep its look. A drawing is rounded to a tenth of a pixel, and kept to a hundredth
   where the tenth can be seen. lib/icon-family.js reads the file.
   It needs svgo, which the site does not depend on: GT_SVGO=/path/to/node_modules/svgo. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), { optimize } = require(process.env.GT_SVGO || "svgo"), sharp = require("sharp");
const F = JSON.parse(readFileSync(new URL("./family.json", import.meta.url)));
const NUM = /-?(?:\d+\.?\d*|\.\d+)/g;
/* Every curve as a cubic, every line in full, so arcs can be found in them; and, for a drawing the
   stylesheet fills when it is pressed (a heart, a star, a pin), every ring running the same way. */
function plain(d, oneWay) {
  const rings = []; let cur, x = 0, y = 0;
  for (const [, c, rest] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (rest.match(NUM) || []).map(Number);
    if (c === "Z") { [x, y] = cur.from; continue; }
    if (c === "H" || c === "V") { for (const v of n) { c === "H" ? (x = v) : (y = v); cur.segs.push([[x, y]]); } continue; }
    const k = { M: 2, L: 2, Q: 4, C: 6 }[c];
    for (let i = 0; i < n.length; i += k) {
      const a = n.slice(i, i + k);
      if (c === "M" && !i) rings.push((cur = { from: a, segs: [] }));
      else if (c === "M" || c === "L") cur.segs.push([a]);
      else if (c === "C") cur.segs.push([a.slice(0, 2), a.slice(2, 4), a.slice(4)]);
      else { const t = 2 / 3, [q, r, e, f] = a; cur.segs.push([[x + (q - x) * t, y + (r - y) * t], [e + (q - e) * t, f + (r - f) * t], [e, f]]); }
      [x, y] = a.slice(-2);
    }
  }
  const p = (v) => v.map((q) => +q.toFixed(3)).join(" ");
  return rings.map((r) => {
    const pts = [r.from, ...r.segs.map((s) => s[s.length - 1])]; let area = 0;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; });
    if (oneWay && area < 0) { const back = []; for (let i = r.segs.length - 1; i >= 0; i--) back.push([...r.segs[i].slice(0, -1).reverse(), pts[i]]); r = { from: pts[pts.length - 1], segs: back }; }
    return `M${p(r.from)}` + r.segs.map((s) => (s.length === 1 ? "L" : "C") + s.map(p).join(" ")).join("") + "Z";
  }).join("");
}
const short = (d, size, digits) => / d="([^"]+)"/.exec(optimize(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><path d="${d}"/></svg>`, { multipass: true, plugins: [{ name: "convertPathData", params: { floatPrecision: digits, curveSmoothShorthands: false } }] }).data)[1];
const see = async (d, s) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s * 6}" height="${s * 6}" viewBox="0 0 ${s} ${s}"><path fill-rule="evenodd" d="${d}"/></svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer());
const PRESSED = new Set(["heart", "star", "pinned"]), out = {}; let fine = 0, count = 0;
await Promise.all(Object.entries(F).map(async ([id, f]) => {
  out[id] = null; const d = {};
  for (const [k, full] of Object.entries(f.d)) {
    const s = parseInt(k), base = plain(full, PRESSED.has(id)), was = await see(full, s); let best = null;
    for (const digits of [1, 2]) {
      const t = short(base, s, digits), now = await see(t, s); let worst = 0, sum = 0;
      /* The most that one half pixel of the drawing changes, and the whole. */
      const n = s * 6; for (let y = 0; y < n; y += 3) for (let x = 0; x < n; x += 3) { let c = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c += Math.abs(was[(y + j) * n + x + i] - now[(y + j) * n + x + i]); c /= 9 * 255; sum += c; worst = Math.max(worst, c); }
      best = t; if (worst < 0.34 && sum / ((n / 3) ** 2) < 0.012) { if (digits === 2) fine++; break; }
    }
    d[k] = best; count++;
  }
  out[id] = { name: f.name, kind: f.kind, idea: f.idea, at: f.at, words: f.words, d };
}));
writeFileSync(new URL("./site.json", import.meta.url), "{\n" + Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(count, "drawings,", fine, "kept to a hundredth;", Math.round(Object.values(out).reduce((n, v) => n + v.d[20].length, 0) / Object.keys(out).length), "characters each at 20 px");
