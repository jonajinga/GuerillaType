/* Writes the design boards as one page: node art/gorilla-body/build.mjs out.html
   The page is for the owner's eye and is never part of the site. */
import fs from "node:fs";
import { DEPOT_ART } from "../../lib/og/depot-art.js";
import { whole, defs, bodyDefs } from "./draw.mjs";
import { BUILDS, BUILD_IDS, body, COATS, GROUNDS, contrast } from "./rig.mjs";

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
for (const [who, th] of [["gorilla", "light"], ["orangutan", "dark"]]) for (const k of ["height", "shoulders", "belly", "arms", "legs"]) SL += row(th + " line small", [-1, 0, 1].map((v) => `<figure>${fig({ build: "oak", who, shape: one(k, v) }, 0.28)}</figure>`).join("") + `<span class="cap">${k[0].toUpperCase() + k.slice(1)}</span>`);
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
/* C. Coats, clothing, stances. */
const figT = (th, o, scale, cap) => `<figure>${whole({ ...o, theme: th, size: Math.round(tall(o.build || "oak", o.who) * scale) }).svg}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
const ratio = (id, th) => Math.min(...GROUNDS[th].map((g) => contrast(COATS[id][th], g))).toFixed(1);
let C1 = "";
for (const th of ["light", "dark"]) C1 += row(th + " line", figT(th, {}, 0.4, "Ink") + Object.entries(COATS).map(([id, c]) => figT(th, { coat: id }, 0.4, `${c.name}<br>${ratio(id, th)} to 1`)).join(""));
const C2 = row("light line", [[{ own: { second: "sand" } }, "A second color"], [{ coat: "umber", own: { second: "chestnut" } }, "Umber and chestnut"], [{ coat: "slate", who: "chimpanzee", own: { second: "ash" } }, "Slate and ash"], [{ own: { shag: "short" } }, "Short hair"], [{ own: { shag: "shaggy" } }, "Shaggy"], [{ coat: "ash", build: "ridge", own: { saddle: "broad" } }, "Ash, silver to the hip"]].map(([o, cap]) => figT("light", o, 0.46, cap)).join(""));
const GARB = [[{ wear: ["vest"] }, "Vest"], [{ wear: ["sweater"], build: "boulder" }, "Sweater"], [{ wear: ["jacket"], build: "cedar" }, "Jacket"], [{ wear: ["sash"], build: "ridge" }, "Sash"], [{ wear: ["belt"], build: "reed" }, "Belt"], [{ wear: ["gloves"], build: "sapling" }, "Gloves"], [{ wear: ["boots"] }, "Boots"]];
const C3 = row("light line", GARB.map(([o, cap]) => figT("light", o, 0.44, cap)).join(""))
  + row("dark line", [[{ wear: ["jacket", "belt", "boots"], build: "cedar", worn: ["head-beret-olive", "neck-medal-star"] }], [{ wear: [{ id: "sweater", c0: "#2f5d7a", c1: "#f0e6d2" }], who: "chimpanzee", worn: ["head-beanie"] }], [{ wear: [{ id: "jacket", c0: "#3b3f4a", c1: "#c9ccd2" }, "gloves"], who: "orangutan", worn: ["head-goggles"] }], [{ wear: ["sash", "belt"], who: "female", build: "ridge", worn: ["flag-stars"] }], [{ wear: [{ id: "vest", c0: "#4a3a2a", c1: "#d1a93c" }, "boots"], build: "sapling", coat: "sand", worn: ["head-straw"] }], [{ wear: ["sweater", "boots"], build: "boulder", coat: "chestnut", worn: ["neck-xmas-scarf", "head-antlers"] }]].map(([o]) => figT("dark", o, 0.44)).join(""));
const STN = [["ready", "Ready"], ["typing", "Leaning in to type"], ["proud", "Proud"], ["relaxed", "Relaxed"]];
const C4 = row("light line", STN.map(([st, cap]) => figT("light", { stance: st }, 0.5, cap)).join("")) + row("dark line", STN.map(([st], i) => figT("dark", { stance: st, who: ["orangutan", "chimpanzee", "female", "gorilla"][i], build: ["oak", "reed", "boulder", "ridge"][i], wear: i === 3 ? ["jacket"] : [] }, 0.46)).join(""));
const STEP3 = `<section id="coats"><span class="tag">Board C</span><h2>Coats</h2>
<p>A coat is two furs of one hue: a deep one for the light theme and a pale one for the dark. Under each is the least it stands from the page and from a card in its own theme; the art standard asks 3 to 1. Ink, the first, is the theme's own. Every coat is free.</p>${C1}
<h3>A second color, and the hair</h3><p>A second color lies from the throat to the belly and from the wrist toward the elbow, with a broken edge as fur has. Hair may be short or shaggy on any coat.</p>${C2}</section>
<section id="clothing"><span class="tag">Board C</span><h2>Clothing</h2>
<p>A garment is made of the skeleton's own parts, and what lies on the trunk is cut by the trunk's own outline, so one drawing fits every build, every character, and every setting of the sliders. A jacket, a vest, and a sash carry a place for ribbons on the chest. Colors here are examples.</p>${C3}</section>
<section id="stances"><span class="tag">Board C</span><h2>Stances</h2>
<p>A stance moves the arms and the board. He always holds the G board: at the belly, raised to type, or stood on end at the hip.</p>${C4}
<p class="dim">A fifth stance, arms folded with the board slung on the back, was drawn and left out, since it did not read. Four that work are better than five.</p></section>`;

/* E. Places. */
const headPic = (who, px) => `<svg viewBox="204 20 268 268" width="${px}" height="${px}" aria-hidden="true"><use href="#h-${who}-original-red"/></svg>`;
const sideFig = (o, px) => whole({ view: "side", ...o, size: px }).svg;
const P1 = `<div class="panel light place"><div class="profile">${whole({ build: "ridge", own: { saddle: "saddle" }, wear: ["sash"], worn: ["head-beret-olive", "neck-medal-star"], size: 250 }).svg}<div><div class="pname">Brisk Heron</div><div class="plate">Sergeant</div><div class="pnums"><b>81</b> wpm <b>97%</b></div></div></div></div>`;
const P2 = `<div class="panel dark place"><div class="result"><div><div class="big">74</div><div>wpm</div><div class="pnums"><b>98%</b></div></div>${whole({ build: "boulder", who: "orangutan", stance: "proud", theme: "dark", size: 150 }).svg}</div></div>`;
const lane = (o, name, at) => `<div class="lane"><span class="runner" style="margin-left:${at}%">${sideFig({ pose: "run", ...o }, 124)}</span><span class="lname">${name}</span></div>`;
const P3 = `<div class="panel light place"><div class="race">${lane({ build: "oak", t: 0.1 }, "Brisk Heron", 62)}${lane({ build: "sapling", who: "chimpanzee", t: 0.45 }, "Calm Ibis", 48)}${lane({ build: "boulder", who: "orangutan", t: 0.7 }, "Plain Wren", 55)}${lane({ build: "cedar", who: "female", t: 0.3 }, "Steady Finch", 30)}</div></div>`;
const CAMP = `<div class="panel place camp"><svg viewBox="0 0 960 360" style="width:100%;height:auto" role="img" aria-label="Four people of a camp by a fire at dusk">
<rect width="960" height="360" fill="#27324a"/><rect y="150" width="960" height="210" fill="#55664a"/><path d="M0,150 L160,70 L300,150 L470,50 L640,150 L800,90 L960,150 Z" fill="#1d2740"/><circle cx="790" cy="54" r="22" fill="#f1e3b8"/>
<ellipse cx="480" cy="300" rx="330" ry="46" fill="#6b7c58"/><path d="M462,300 Q480,236 498,300 Z" fill="#f0a23a"/><path d="M470,300 Q480,262 490,300 Z" fill="#f7d774"/><path d="M440,304 h80 v10 h-80 Z" fill="#5a3d24"/>
${[[210, 322, "ridge", "gorilla", "relaxed", 0.36], [360, 304, "sapling", "chimpanzee", "ready", 0.32], [610, 306, "boulder", "orangutan", "ready", 0.32, true], [760, 324, "cedar", "female", "proud", 0.36, true]].map(([x, y, build, who, stance, k, flip]) => { const w = whole({ build, who, stance }); return `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})" ${w.styleAttr.replace(/^ style="/, 'style="--p:#f4ead6;--paper-c:#f4ead6;').replace(/^$/, 'style="--f:#0c0f13;--p:#f4ead6;--ink-c:#0c0f13;--paper-c:#f4ead6;--f-far:#23262b;--f-nl:#171a1f"')}>${w.inner}</g>`; }).join("")}</svg></div>`;
const rowsOf = (px) => [["gorilla", "Brisk Heron", 81], ["orangutan", "Plain Wren", 77], ["chimpanzee", "Calm Ibis", 70]].map(([who, name, n]) => `<div class="lrow">${px ? whole({ who, size: px }).svg : headPic(who, 32)}<span>${name}</span><b>${n}</b></div>`).join("");
const P5 = `<div class="pair"><div class="panel light place"><div class="list">${rowsOf(0)}</div><figcaption>A row at 32 px: the head</figcaption></div><div class="panel light place"><div class="list">${rowsOf(32)}</div><figcaption>The same row with a whole body: too small to read</figcaption></div></div>`;
const PLACES = `<section id="places"><span class="tag">Board E</span><h2>Where the whole body stands</h2>
<p>On a profile, on the results card, in a race of several people, and in a camp. In a row of a list there is room for a head and no more, and the board says so.</p>
<div class="pair">${P1}${P2}</div><h3>A race of several</h3>${P3}<h3>A camp</h3>${CAMP}<h3>A list</h3>${P5}</section>`;
const css = fs.readFileSync(new URL("./board.css", import.meta.url), "utf8"), words = fs.readFileSync(new URL("./board.html", import.meta.url), "utf8");
const page = words.replace("/*CSS*/", css).replace("<!--DEFS-->", defs(WHO.map(([who]) => ({ who })), ITEMS) + bodyDefs(BUILD_IDS, G))
  .replace("<!--STEP3-->", STEP3).replace("<!--PLACES-->", PLACES).replace("<!--A-->", A).replace("<!--K1-->", K1).replace("<!--K2-->", K2).replace("<!--K3-->", K3).replace("<!--K4-->", K4).replace("<!--OWN-->", OWN).replace("<!--SL-->", SL).replace("<!--ENDS-->", ENDS).replace("<!--LADDER-->", ladder).replace("<!--BSETS-->", Bsets).replace("<!--GRID-->", grid)
  .replaceAll("{{items}}", String(ITEMS.length)).replaceAll("{{figures}}", String(ITEMS.length * BUILD_IDS.length));
fs.writeFileSync(process.argv[2], page);
/* The page moves its figures with the rig itself, so the modules go beside it. */
const dir = process.argv[2].replace(/[^/]*$/, "");
/* They are served as .js, so each copy's own imports are renamed with it. */
for (const m of ["rig", "side", "live", "motion", "maker"]) { const src = new URL(`./${m}.mjs`, import.meta.url); if (fs.existsSync(src)) fs.writeFileSync(`${dir}${m}.js`, fs.readFileSync(src, "utf8").replace(/(from\s+"\.\/[a-z]+)\.mjs"/g, '$1.js"')); }
console.log(ITEMS.length, "items", Math.round(page.length / 1024), "KB");
