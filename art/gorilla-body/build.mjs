/* Writes the design boards as one page: node art/gorilla-body/build.mjs out.html
   The page is for the owner's eye and is never part of the site. */
import fs from "node:fs";
import { DEPOT_ART } from "../../lib/og/depot-art.js";
import { whole, defs, bodyDefs } from "./draw.mjs";
import { BUILDS, BUILD_IDS, body } from "./rig.mjs";

const ITEMS = Object.keys(DEPOT_ART).filter((i) => /^(band|head|face|neck|back|flag)-/.test(i));
const KIND = { band: "Bandanas", head: "On the head", face: "On the face", neck: "At the neck", back: "On the back", flag: "Flags" };
const tall = (b, who) => body(b, "ready", { kind: who }).box[3];
const WHO = [["gorilla", "Gorilla"], ["female", "Female gorilla"], ["female-tuft", "Female gorilla with a tuft"], ["orangutan", "Orangutan"], ["orangutan-pads", "Orangutan with cheek pads"], ["chimpanzee", "Chimpanzee"]];
const fig = (o, scale) => whole({ ...o, size: Math.round(tall(o.build, o.who) * scale) }).svg;
const row = (cls, inner, extra = "") => `<div class="panel ${cls}" ${extra}>${inner}</div>`;
const six = (o, scale, named) => BUILD_IDS.map((b) => `<figure>${fig({ ...o, build: b }, scale)}${named ? `<figcaption>${BUILDS[b].name}</figcaption>` : ""}</figure>`).join("");

/* A. The six builds, and the ladder of sizes. */
let A = `<div class="pair">${["light", "dark"].map((th) => row(th + " line", `<figure>${fig({ build: "oak" }, 1.0)}<figcaption>Oak</figcaption></figure>`)).join("")}</div>`;
for (const th of ["light", "dark"]) A += row(th + " line", six({}, 0.5, true));
const SIZES = [160, 96, 64, 48, 32, 24];
let ladder = "";
for (const th of ["light", "dark"]) ladder += row(th + " ladder", SIZES.map((px) => `<div class="rung"><div class="line">${BUILD_IDS.map((b) => whole({ build: b, size: Math.round((px * tall(b)) / tall("cedar")), worn: px >= 64 ? ["head-boonie"] : [] }).svg).join("")}</div><span>${px} px</span></div>`).join(""));

/* The other characters: each kind's own proportions on the same six builds. */
let K1 = `<div class="pair">${["light", "dark"].map((th) => row(th + " line", `<figure>${fig({ build: "oak", who: "orangutan" }, 1.0)}<figcaption>Orangutan, Oak</figcaption></figure>`)).join("")}</div>`;
let K2 = "", K3 = "";
for (const th of ["light", "dark"]) K2 += row(th + " line", WHO.map(([who, name]) => `<figure>${fig({ build: "oak", who }, 0.5)}<figcaption>${name}</figcaption></figure>`).join(""));
for (const [th, who] of [["light", "orangutan"], ["dark", "orangutan-pads"], ["light", "chimpanzee"]]) K3 += row(th + " line", BUILD_IDS.map((b) => `<figure>${fig({ build: b, who }, 0.46)}<figcaption>${BUILDS[b].name}</figcaption></figure>`).join(""));
const K4 = row("dark line", [["orangutan", ["head-straw", "neck-scarf", "back-rucksack"]], ["orangutan-pads", ["head-headphones", "face-round", "back-canteen"]], ["chimpanzee", ["head-boonie", "face-aviators", "neck-tags", "back-radio"]], ["female", ["head-beret-olive", "neck-medal-star", "flag-stars"]]].map(([who, worn]) => `<figure>${fig({ build: "oak", who, worn }, 0.6)}</figure>`).join(""));

/* What belongs to a kind, and the finer shaping. */
const trio = (th, list) => row(th + " line", list.map(([o, cap]) => `<figure>${fig(o, 0.56)}<figcaption>${cap}</figcaption></figure>`).join(""));
const OWN = trio("light", [[{ build: "ridge" }, "No silver"], [{ build: "ridge", own: { saddle: "saddle" } }, "A silver back"], [{ build: "ridge", own: { saddle: "broad" } }, "Silver to the hip"]])
  + trio("dark", [[{ build: "oak", who: "orangutan", own: { hair: "short" } }, "Short hair"], [{ build: "oak", who: "orangutan" }, "Long"], [{ build: "oak", who: "orangutan-pads", own: { hair: "longest" } }, "Longest"]]);
const one = (k, v) => ({ [k]: v });
let SL = "";
for (const [who, th] of [["gorilla", "light"], ["orangutan", "dark"]]) for (const k of ["height", "shoulders", "belly", "arms", "legs"]) SL += row(th + " line small", [-1, 0, 1].map((v) => `<figure>${fig({ build: "oak", who, shape: one(k, v) }, 0.3)}</figure>`).join("") + `<span class="cap">${k[0].toUpperCase() + k.slice(1)}</span>`);
const all = (v) => ({ height: v, shoulders: v, belly: v, arms: v, legs: v });
const ENDS = WHO.map(([who], i) => row((i % 2 ? "dark" : "light") + " line", [[all(-1), ["head-straw", "neck-tags", "back-rucksack"]], [all(1), ["head-helmet", "neck-bandolier-keys", "back-radio"]], [{ height: 1, shoulders: -1, belly: 1, arms: -1, legs: 1 }, ["head-antlers", "neck-scarf", "back-canteen", "flag-stars"]], [{ height: -1, shoulders: 1, belly: -1, arms: 1, legs: -1 }, ["head-headphones", "face-aviators", "neck-medal-star", "back-maptube"]]].map(([shape, worn]) => `<figure>${fig({ build: i % 2 ? "boulder" : "reed", who, shape, worn }, 0.4)}</figure>`).join(""))).join("");

/* B. What people own today, on every build. */
const OUTFITS = [
  ["head-boonie", "face-aviators", "neck-tags", "back-rucksack"], ["head-helmet", "face-paint-olive", "neck-bandolier-keys", "back-radio"],
  ["head-headphones", "face-monocle-brass", "neck-scarf", "back-antenna-pennant"], ["head-beret-owner", "neck-medal-star", "flag-stars", "back-strap-olive"],
  ["head-antlers", "face-rose", "neck-xmas-scarf", "back-batwings"], ["head-straw", "face-grass", "neck-shemagh", "back-canteen"],
  ["head-goggles", "face-round", "neck-binoculars", "back-maptube"], ["head-party", "face-hearts", "neck-ribbon-scarf", "back-papel", "band-sprinkles"],
];
let Bsets = "";
OUTFITS.forEach((w, i) => { Bsets += row((i % 2 ? "dark" : "light") + " line", six({ worn: w }, 0.42)); });
const G = 92; let grid = "";
for (const k of Object.keys(KIND)) {
  const ids = ITEMS.filter((i) => i.startsWith(k + "-"));
  grid += `<h4>${KIND[k]} <span class="count">${ids.length}</span></h4><div class="grid">`;
  ids.forEach((id, i) => { grid += row((i % 2 ? "dark" : "light") + " line small", BUILD_IDS.map((b) => whole({ build: b, worn: [id], size: Math.round((G * tall(b)) / tall("cedar")), shared: G }).svg).join("")); });
  grid += "</div>";
}
const css = fs.readFileSync(new URL("./board.css", import.meta.url), "utf8"), words = fs.readFileSync(new URL("./board.html", import.meta.url), "utf8");
const page = words.replace("/*CSS*/", css).replace("<!--DEFS-->", defs(WHO.map(([who]) => ({ who })), ITEMS) + bodyDefs(BUILD_IDS, G))
  .replace("<!--A-->", A).replace("<!--K1-->", K1).replace("<!--K2-->", K2).replace("<!--K3-->", K3).replace("<!--K4-->", K4).replace("<!--OWN-->", OWN).replace("<!--SL-->", SL).replace("<!--ENDS-->", ENDS).replace("<!--LADDER-->", ladder).replace("<!--BSETS-->", Bsets).replace("<!--GRID-->", grid)
  .replaceAll("{{items}}", String(ITEMS.length)).replaceAll("{{figures}}", String(ITEMS.length * BUILD_IDS.length));
fs.writeFileSync(process.argv[2], page);
console.log(ITEMS.length, "items", Math.round(page.length / 1024), "KB");
