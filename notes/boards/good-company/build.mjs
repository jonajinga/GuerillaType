/* Builds the private page of boards for plans/good-company.md.
 *
 *   node notes/boards/good-company/build.mjs <out.html>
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
  lichen: { who: "female", face: "determined", band: "teal", body: "b1:cedar:kkkkk:slate:-:-:ready" },
  pebble: { who: "chimpanzee", face: "original", band: "blue", body: "b1:sapling:kkkkk:ash:-:-:ready" },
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
const typist = fs.readFileSync(path.join(root, "notes/trials/good-company/typist.mjs"), "utf8").replace(/^export /gm, "");
const page = fs.readFileSync(path.join(here, "board.html"), "utf8")
  .replace("/*FONTS*/", () => fonts)
  .replace("/*ASSETS*/", () => "const A = " + JSON.stringify({ bodies, icons }) + ";")
  .replace("/*TYPIST*/", () => typist);
fs.writeFileSync(process.argv[2], page);
console.log(process.argv[2], page.length);
