/* The design board for belts, sashes, held things and capes (batch D16b):
   each item on the gorilla in three poses on the light page, one on the
   dark page, and on the orangutan (warm), the chimpanzee and the mandrill;
   capes also walking away; three items at 192, 96 and 48 pixels.
   node art/avatars/gear-body-board.mjs writes gear-body-board.html. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { svg, POSES, VIEW } from "./body.mjs";
import { apeSvg } from "./apes.mjs";
import { ITEMS, GEAR_VARS, swayed, foursAs, FOURS_DEFAULT, carryOf } from "./gear-body.mjs";
import { boardCss } from "../quarters/kit.mjs";

export const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
/* raised hands carry a thing high: the view reaches higher for them */
export const TALL = [-20, -360, 580, 830];
const POSE_NAME = { idle: "Idle", cheer: "Cheer", wave: "Wave", stretch: "Stretch", read: "Read, both hands hold the book", type: "Type, both hands busy", walk1: "Walking away" };

const cell = (inner, label, page) => `<figure class="${page === "dark" ? "qd" : "ql"}" style="margin:0;background:${PAGES[page]};border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px">${inner}<figcaption style="font:600 12px Inter,system-ui;color:${page === "dark" ? "#f4f1ea" : "#1d1c1a"}">${label}</figcaption></figure>`;
const vars = (mode) => `${Object.entries(GEAR_VARS).map(([k, v]) => `--${k}:${v[mode === "dark" ? 1 : 0]}`).join(";")}`;
const wrap = (s, page) => `<div style="${vars(page)}">${s}</div>`;

/* A pose is a name of body.mjs or a pose object (a carry pose); svg() takes
   either, and an ape takes an object through a temporary name, so apes.mjs
   needs no change. */
export function figSvg(ape, pose, opts) {
  if (typeof pose === "string") return ape ? apeSvg(ape, pose, opts) : svg(pose, opts);
  if (!ape) return svg(null, { ...opts, pose });
  POSES.__carry = pose;
  try { return apeSvg(ape, "__carry", opts); } finally { delete POSES.__carry; }
}
export function figureOf(it, { pose, page = "light", size = 190, ape, back, sway } = {}) {
  const wear = (sway != null ? swayed(it, sway) : it).wear;
  const tall = it.slot === "held"; // every card of a row has one height
  const opts = { size, ...THEME[page], wear, back, view: tall ? TALL : VIEW };
  const s = figSvg(ape, pose, ape ? { ...opts, warm: ape === "orangutan" } : opts);
  return wrap(s, page);
}
const row = (it) => {
  const poses = it.slot === "held" ? ["wave", "stretch", "cheer", "read", "type"] : ["idle", "wave", "stretch"];
  const cp = it.slot === "held" && carryOf(it);
  // a held thing first in its own carry pose, then in the poses of the other gear
  const cells = (cp ? [cell(figureOf(it, { pose: cp }), "Carried", "light")] : []).concat(poses.map((p) => cell(figureOf(it, { pose: p }), POSE_NAME[p], "light")));
  if (it.slot === "cape") cells.push(cell(figureOf(it, { pose: "walk1", back: true, sway: 5 }), "Walking away, sway 5", "light"));
  const pp = cp || (it.slot === "held" ? "wave" : "idle"), ppName = cp ? "Carried" : POSE_NAME[pp];
  cells.push(cell(figureOf(it, { pose: pp, page: "dark" }), `${ppName}, dark page`, "dark"));
  for (const a of ["orangutan", "chimpanzee", "mandrill"]) cells.push(cell(figureOf(it, { pose: pp, ape: a }), a === "orangutan" ? "Orangutan, warm" : a === "chimpanzee" ? "Chimpanzee" : "Mandrill", "light"));
  return `<section style="margin:0 0 18px"><h2 style="font:700 18px Inter,system-ui;margin:0 0 6px">${it.name} <span style="font-weight:500;color:#6a665e">${it.id}, ${it.grade}</span></h2><div style="display:flex;gap:10px;flex-wrap:nowrap">${cells.join("")}</div></section>`;
};
/* the belt on all fours: A hides the band and shows what hangs; B shows the band across the belly */
const fours = () => ITEMS.filter((i) => i.slot === "belt").map((it) => {
  const one = (mode, size) => cell(wrap(svg("idle", { size, view: VIEW, ...THEME.light, wear: foursAs(it, mode).wear }), "light"), `${mode}, ${size}`, "light");
  return `<section style="margin:0 0 10px"><h2 style="font:700 16px Inter,system-ui;margin:0 0 4px">${it.name}</h2><div style="display:flex;gap:10px;align-items:flex-end">${["A", "B"].map((m) => one(m, 192) + one(m, 96)).join("")}${cell(wrap(svg("idle", { size: 96, view: VIEW, ...THEME.dark, wear: foursAs(it, FOURS_DEFAULT).wear }), "dark"), `${FOURS_DEFAULT}, dark`, "dark")}</div></section>`;
}).join("");
const SIZES = ["belt-champion", "held-flag", "cape-starry"];
const sizes = () => ITEMS.filter((i) => SIZES.includes(i.id)).map((it) => {
  const pose = it.slot === "held" ? carryOf(it) : "idle";
  const one = (page) => `<div style="display:flex;gap:24px;align-items:flex-end">${[192, 96, 48].map((s) => `<div style="text-align:center">${figureOf(it, { pose, page, size: s })}<div style="font:600 12px Inter;color:${page === "dark" ? "#f4f1ea" : "#1d1c1a"}">${s}</div></div>`).join("")}</div>`;
  return `<div style="display:flex;gap:20px;margin-bottom:12px"><div class="ql" style="background:${PAGES.light};border-radius:12px;padding:12px">${one("light")}</div><div class="qd" style="background:${PAGES.dark};border-radius:12px;padding:12px">${one("dark")}</div></div>`;
}).join("");

let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Gear for the apes' bodies</title><style>${boardCss()} body{margin:0;background:#ebe6da;color:#1d1c1a;padding:24px 28px;font-family:Inter,system-ui;width:2000px}</style></head><body>`;
h += `<h1 style="font:700 30px Inter,system-ui;margin:0 0 6px">Belts, sashes, held things and capes</h1><p style="font:400 15px/1.45 Inter,system-ui;color:#4a4842;margin:0 0 20px;max-width:1100px">Batch D16b. Each item on the gorilla (three poses, a dark page, walking away for capes) and on the three other apes. Each held thing is shown first in its own carry pose, then in a wave, a stretch and a cheer, reading and typing. A held thing stands on a closed fist, turned by the hand to stand upright, in a glove's color if one is worn; raised poses use a taller view for every card of a row. While both hands are busy (read, type) nothing is held: an umbrella, flag, net, balloon or lantern is set down behind the back, and the rest are not shown. From behind a cape covers the back. Every shape wears one gray outline, --gb-edge.</p>`;
for (const [t, slot] of [["Belts and sashes", "belt"], ["Held things", "held"], ["Capes and cloaks", "cape"]]) h += `<h1 style="font:700 24px Inter,system-ui;margin:24px 0 10px">${t}</h1>` + ITEMS.filter((i) => i.slot === slot).map(row).join("");
h += `<h1 style="font:700 24px Inter,system-ui;margin:24px 0 6px">The belt on all fours, options A and B</h1><p style="font:400 15px/1.45 Inter,system-ui;color:#4a4842;margin:0 0 12px;max-width:1100px">A hides the band and shows only what hangs from it under the belly. B shows the band across the belly under the board, with the same things hanging. Default: ${FOURS_DEFAULT}.</p>${fours()}<h1 style="font:700 24px Inter,system-ui;margin:24px 0 10px">Sizes</h1>${sizes()}</body></html>`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL("./gear-body-board.html", import.meta.url), h); console.log("wrote gear-body-board.html"); }
