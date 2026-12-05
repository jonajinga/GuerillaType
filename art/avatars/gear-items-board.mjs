/* The design board for the item pictures (gear-items.mjs): every gear item
   at 34, 48, 56 and 190 px on the light page and on the dark page, beside
   today's crop from the whole figure (what a shop row shows without a
   picture of its own). node art/avatars/gear-items-board.mjs writes
   gear-items-board.html. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { POSES } from "./body.mjs";
import { boardCss } from "../quarters/kit.mjs";
import { figSvg, PAGES, TALL } from "./gear-body-board.mjs";
import { CARRY } from "./gear-body.mjs";
import { ALL_ITEMS, KINDS, itemPicture, GEAR_VARS } from "./gear-items.mjs";

export { PAGES };
export const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
export const SIZES = [34, 48, 56, 190];
const gv = (m) => Object.entries(GEAR_VARS).map(([k, v]) => `--${k}:${v[m === "dark" ? 1 : 0]}`).join(";");

/* today's crop: the figure in a pose that shows the item, framed on where it sits, as a square of the figure's own units */
const CROP = {
  hands: { pose: "idle", view: [318, 348, 140, 140] },
  feet: { pose: "idle", view: [100, 330, 190, 190] },
  wrist: { pose: "idle", view: [318, 318, 140, 140] },
  belt: { pose: CARRY.mug, view: [110, 240, 250, 250] },
  held: { view: null },
  cape: { pose: "wave", view: [-40, 120, 380, 380] },
};
export function cropOf(it, page, size) {
  const c = CROP[it.slot];
  const opts = { size, ...THEME[page], wear: it.wear };
  if (it.slot === "held") {
    const pose = CARRY[it.id.replace("held-", "")] ?? "read", [x, y] = (pose === "read" ? POSES.read : pose).hands[0].at;
    return figSvg(null, pose, { ...opts, view: [x - 130, y - 130, 260, 260] });
  }
  return figSvg(null, c.pose, { ...opts, view: c.view });
}
const cell = (inner, page, label) => `<div class="${page === "dark" ? "qd" : "ql"}" style="background:${PAGES[page]};padding:6px;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:8px;${gv(page)}">${inner}<span style="font:600 10px Inter,system-ui;color:${page === "dark" ? "#c9c4b8" : "#6a665e"}">${label}</span></div>`;
const panel = (it, page) => `<div style="display:flex;gap:4px;align-items:flex-end">${cell(cropOf(it, page, 56), page, "today 56")}${cell(cropOf(it, page, 190), page, "today 190")}${SIZES.map((s) => cell(itemPicture(it.id, s, THEME[page]), page, `${s}`)).join("")}</div>`;

export function boardHtml() {
let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Item pictures</title><style>${boardCss()} body{margin:0;background:#ebe6da;color:#1d1c1a;padding:20px 24px;font-family:Inter,system-ui;width:1760px}h2{font:700 15px Inter,system-ui;margin:0 0 4px}h2 span{font-weight:500;color:#6a665e}</style></head><body>`;
h += `<h1 style="font:700 28px Inter,system-ui;margin:0 0 6px">Item pictures</h1><p style="font:400 14px/1.45 Inter,system-ui;color:#4a4842;max-width:1000px;margin:0 0 14px">Every gear item drawn alone, from the worn item's own data and colors, at the sizes of a shop row (34, 48, 56 px) and an item sheet (190 px), on the light page and the dark page. Left of each set: today's crop from the whole figure.</p>`;
for (const [slot, title] of Object.entries(KINDS)) {
  h += `<h1 style="font:700 22px Inter,system-ui;margin:22px 0 8px">${title}</h1>`;
  for (const it of ALL_ITEMS.filter((i) => i.slot === slot)) h += `<section style="margin:0 0 10px"><h2>${it.name} <span>${it.id}, ${it.grade}</span></h2><div style="display:flex;gap:16px">${panel(it, "light")}${panel(it, "dark")}</div></section>`;
}
h += `</body></html>`;
  return h;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL("./gear-items-board.html", import.meta.url), boardHtml()); console.log("wrote gear-items-board.html"); }
