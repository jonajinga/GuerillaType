/* Builds the private page of boards for plans/good-company.md.
 *
 *   node notes/boards/good-company/build.mjs <out folder>
 *
 * Build the site first: the road's modules are taken from `_site`.
 *
 * It draws the cast with the site's body system, takes the icons from
 * the family and the fonts from the site, and sets the trial's typist
 * into the page, so that the pacer raced there is the one the plan
 * describes. Kept out of the build. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bodyFigureSvgWith } from "../../../lib/og/body-figure.js";
import { outfitSvg } from "../../../lib/og/outfit.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../../..");
const CAST = {
  moss: { who: "gorilla", face: "calm", band: "green", body: "b1:oak:kkkkk:moss:-:-:ready" },
  lichen: { who: "female", face: "determined", band: "teal", body: "b1:cedar:kkkkk:slate:-:-:typing" },
  pebble: { who: "chimpanzee", face: "original", band: "blue", body: "b1:sapling:kkkkk:ash:-:-:typing" },
  thistle: { who: "female-tuft", face: "grin", band: "purple", body: "b1:reed:kkkkk:plum:-:-:proud" },
  bramble: { who: "gorilla", face: "sleepy", band: "orange", body: "b1:boulder:kkkkk:umber:-:-:relaxed" },
  acorn: { who: "orangutan", face: "surprised", band: "gold", body: "b1:sapling:kkkkk:-:-:-:ready" },
  you: { who: "gorilla", face: "original", band: "red", body: "b1:oak:kkkkk:ink:-:-:ready" },
};
const bodies = {};
for (const [k, c] of Object.entries(CAST)) for (const dark of [false, true]) {
  bodies[k + (dark ? "-d" : "-l")] = bodyFigureSvgWith(outfitSvg, { ...c, worn: [], size: 120, dark, ink: dark ? "#ededed" : "#111111", paper: dark ? "#111111" : "#ffffff", label: "" }).svg;
}
const family = JSON.parse(fs.readFileSync(path.join(root, "art/icons/site.json"), "utf8"));
const icons = {};
for (const n of "replay live clock chevron-right chevron-left search practice compete library learn you plus link".split(" ")) icons[n] = { 16: family[n].d["16"], 20: family[n].d["20"] };
const font = (file, name, weight) => `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(root, "src/assets/fonts/site", file)).toString("base64")}) format("woff2")}`;
const fonts = [font("inter-latin-400-normal.woff2", "Inter GT", 400), font("inter-latin-500-normal.woff2", "Inter GT", 500), font("inter-latin-700-normal.woff2", "Inter GT", 700), font("jetbrains-mono-latin-400-normal.woff2", "JetBrains Mono GT", 400)].join("\n");
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, "notes/trials/good-company/typist.mjs"), path.join(out, "typist.mjs"));
for (const f of fs.readdirSync(here)) if (/\.(png|jpg)$/.test(f)) fs.copyFileSync(path.join(here, f), path.join(out, f));
/* The road and the figure, with everything they import, as the site built them. */
const base = path.join(process.env.GT_SITE || path.join(root, "_site"), "assets/js"), seen = new Set(), todo = ["games/course/road.js", "og/figure.js", "og/outfit.js"];
while (todo.length) {
  const f = todo.pop();
  if (seen.has(f)) continue;
  seen.add(f);
  const src = fs.readFileSync(path.join(base, f), "utf8").replace(/(\.js)\?v=\d+/g, "$1");
  fs.mkdirSync(path.dirname(path.join(out, "js", f)), { recursive: true });
  fs.writeFileSync(path.join(out, "js", f), src);
  for (const m of src.matchAll(/(?:import|export)[^"';]*?from\s*["']([^"']+)["']|import\s*\(?\s*["']([^"']+)["']/g)) { const to = m[1] || m[2]; if (to.startsWith(".")) todo.push(path.normalize(path.join(path.dirname(f), to))); }
}
const cast = Object.fromEntries(Object.entries(CAST).map(([k, c]) => [k, { who: c.who, band: c.band, body: c.body }]));
const page = fs.readFileSync(path.join(here, "board.html"), "utf8")
  .replace("/*FONTS*/", () => fonts)
  .replace("/*ASSETS*/", () => "const A = " + JSON.stringify({ bodies, icons, cast }) + ";");
fs.writeFileSync(path.join(out, "index.html"), page);
console.log(out, page.length, seen.size, "modules");
