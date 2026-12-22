#!/usr/bin/env node
/* check-racer-marks: a racer's mark can be told from any other, on every
   built-in theme (plans/race-results.md, section 3; release RR3).

   Runs without a build or a browser. It reads the seven colors from the
   stylesheet a page uses (css/partials/pages/racer-mark.css), mixes each
   as the browser does (color-mix in oklab, light-dark by the theme's kind)
   with its own arithmetic, and measures it.

     A. The shapes: eight marks, no two alike; the first is the filled
        circle; seats two to four are filled and five to eight hollow; each
        has a name for a label, and no two names are the same.
     B. The colors: every mark reaches 3 to 1 on the page and on each of
        the three panels, on every theme in src/_data/themes.js.
     C. The seats: you are always the circle; nobody's mark changes when
        another comes or goes; eight seats have eight marks.
     D. Where it lives: the colors are not in tokens.css, only the practice
        page's stylesheet holds them, and the module imports nothing.

   Run: node scripts/check-racer-marks.mjs   (npm run racer-marks) */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const load = (p) => import(pathToFileURL(join(ROOT, p)).href);
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && extra ? `  ${extra}` : ""}`); };

const M = await load("src/assets/js/util/racer-mark.js");
const { rows, expand } = (await load("src/_data/themes.js")).default;
const css = read("src/assets/css/partials/pages/racer-mark.css");

console.log("\n## A. The shapes");
const ks = Array.from({ length: M.MARKS }, (_, k) => k);
chk(M.MARKS === 8 && new Set(ks.map(M.markShape)).size === 8 && new Set(ks.map(M.markName)).size === 8, "eight marks, no two drawn or named alike");
chk(M.markName(0) === "circle" && ks.every((k) => /^<g fill="var\(--bg-0\)"/.test(M.markShape(k)) === (k >= 4) && M.markName(k).startsWith("hollow ") === (k >= 4)), "the first is the filled circle, and seats five to eight are hollow", ks.map(M.markName).join());
chk(M.markColor(0) === "var(--fg-0)" && new Set(ks.map(M.markColor)).size === 8, "you are the theme's own ink, and every other mark has a color of its own");

console.log("\n## B. The colors, on every theme");
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const toLab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const toRgb = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.min(1, Math.max(0, v)));
};
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hues = [...css.matchAll(/--mark-(\d):color-mix\(in oklab, light-dark\((#[0-9A-F]{6}), (#[0-9A-F]{6})\) (\d+)%, var\(--fg-0\)\);/g)].map((m) => ({ k: Number(m[1]), light: m[2], dark: m[3], p: Number(m[4]) / 100 }));
chk(hues.length === 7 && hues.every((h, i) => h.k === i + 1), "the stylesheet has the seven colors, each a hue for light themes and one for dark, mixed toward the ink", String(hues.length));
const low = [];
let worst = 99, where = "", measured = 0;
for (const row of rows) {
  const t = expand(row);
  const ink = toLab(rgb(t["fg-0"]));
  for (const h of hues) {
    const c = toRgb(toLab(rgb(row.mode === "dark" ? h.dark : h.light)).map((v, i) => v * h.p + ink[i] * (1 - h.p)));
    for (const bg of ["bg-0", "bg-1", "bg-2", "bg-3"]) {
      const x = ratio(c, rgb(t[bg]));
      measured++;
      if (x < worst) { worst = x; where = `${row.id}, mark ${h.k} on ${bg}`; }
      if (x < 3) low.push(`${row.id} ${h.k} ${bg} ${x.toFixed(2)}`);
    }
  }
}
chk(rows.length > 100 && measured === rows.length * 28 && !low.length, `every mark reaches 3 to 1 on the page and its panels, on all ${rows.length} themes (the lowest is ${worst.toFixed(2)}: ${where})`, low.slice(0, 5).join("; "));

console.log("\n## C. The seats");
const m1 = M.marksFor([0, 1, 100], 1);
chk(m1.get(1) === 0 && m1.get(0) === 1 && m1.get(100) === 2, "you are the circle whatever your seat, and the others follow in order");
const m2 = M.marksFor([0, 1, 2, 100], 1, m1), m3 = M.marksFor([1, 2, 100], 1, m2), m4 = M.marksFor([1, 2, 3, 100], 1, m3);
chk(m2.get(0) === 1 && m2.get(100) === 2 && m2.get(2) === 3 && m3.get(2) === 3 && m3.get(100) === 2 && m4.get(3) === 1, "nobody's mark changes when another comes or goes, and a free one is taken again", JSON.stringify([...m4]));
chk(new Set(M.marksFor([0, 1, 2, 3, 4, 5, 6, 7], 5).values()).size === 8 && M.marksFor([4, 6], null).get(4) === 0, "eight seats have eight marks, and with nobody as you the first is the circle");
const sat = M.marksFor([4, 6], 6, M.marksFor([4, 6], null));
chk(sat.get(6) === 0 && sat.get(4) !== 0, "someone who was watching and takes a seat takes the circle from whoever had it");

console.log("\n## D. Where it lives");
const cfg = read("eleventy.config.js");
chk(!/--mark-\d/.test(read("src/assets/css/partials/tokens.css")) && cfg.split("\n").filter((l) => /^ {2}["\w-]+: \[.*"pages\/racer-mark\.css"/.test(l)).every((l) => /^ {2}(practice|together):/.test(l)) && /practice: \[[^\]]*"pages\/racer-mark\.css"/.test(cfg), "the colors are not among the site's tokens, and only the pages that draw marks, the races' and the games' rooms, hold them");
chk(!/^import /m.test(read("src/assets/js/util/racer-mark.js")), "the module imports nothing, so a game can use it as it is");

console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
