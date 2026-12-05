/* The design board for hands, feet and wrists (D16a): each item on the
   gorilla in idle, wave and type on the light page and in wave on the
   dark page; six items on the other apes; and three items at 192, 96
   and 48 px. node art/avatars/gear-extremities-board.mjs writes
   gear-extremities-board.html beside it. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { svg as svg0, VIEW, fit } from "./body.mjs";
import { apeSvg as apeSvg0 } from "./apes.mjs";
/* every figure in the tall view, so a raised hand clears the card; 32 px and under framed close */
const svg = (n, o = {}) => svg0(n, { view: (o.size ?? 192) <= 32 ? fit(n) : VIEW, ...o });
const apeSvg = (k, n, o = {}) => apeSvg0(k, n, { view: VIEW, ...o });
import { boardCss } from "../quarters/kit.mjs";
import { GEAR_EXTREMITIES, wearFor, combine } from "./gear-extremities.mjs";

export const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
export const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
const mode = (m, inner) => `<div class="${m === "light" ? "ql" : "qd"}">${inner}</div>`;
const cell = (inner, label, m, sub = "") => `<figure style="margin:0;background:${PAGES[m]};border-radius:12px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:4px">${mode(m, inner)}<figcaption style="font:600 12px Inter,system-ui;color:${m === "dark" ? "#f4f1ea" : "#1d1c1a"};text-align:center">${label}${sub ? `<br><span style="font-weight:400;opacity:.75">${sub}</span>` : ""}</figcaption></figure>`;
const gor = (item, pose, m, size) => svg(pose, { size, ...THEME[m], wear: wearFor(item, size) });

let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hands, feet and wrists</title><style>${boardCss()}body{margin:0;background:#ebe6da;color:#1d1c1a;padding:32px 40px;font-family:Inter,system-ui}h2{font:700 22px Inter,system-ui;margin:36px 0 6px}.g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}</style></head><body>`;
h += `<h1 style="font:700 34px Inter,system-ui;margin:0 0 6px">Hands, feet and wrists</h1><p style="font:400 15px/1.5 Inter,system-ui;color:#4a4842;max-width:900px">Twelve gloves, twelve pairs of footwear and eight wrist items, drawn from the body's own hand and foot parts. Each cell: idle, wave and type on the light page, then wave on the dark page. Every item has an ink keyline as its outer edge and its fill in the kit's tones inside.</p>`;
const groups = [["Gloves", "hands"], ["Footwear", "feet"], ["Wrist items", "wrist"]];
for (const [title, slot] of groups) {
  h += `<h2>${title}</h2>`;
  for (const it of GEAR_EXTREMITIES.filter((i) => i.slot === slot)) {
    h += `<div class="g" style="margin-bottom:10px">${[["idle", "light"], ["wave", "light"], ["type", "light"], ["wave", "dark"]].map(([p, m]) => cell(gor(it, p, m, 240), `${it.name} (${it.grade})`, m, `${p}, ${m} page`)).join("")}</div>`;
  }
}
const SIX = ["gala-gloves", "high-tops", "field-watch", "mittens", "flippers", "keycap-bracelet"].map((id) => GEAR_EXTREMITIES.find((i) => i.id === id));
h += `<h2>On the other apes</h2><p style="font:400 14px Inter;color:#4a4842">Orangutan (warm), chimpanzee and mandrill, wave pose.</p>`;
h += `<div class="g" style="grid-template-columns:repeat(6,minmax(0,1fr))">${SIX.flatMap((it) => [["orangutan", true], ["chimpanzee", false], ["mandrill", false]].map(([k, warm]) => cell(apeSvg(k, "wave", { size: 170, warm, ...THEME.light, wear: wearFor(it, 170) }), it.name, "light", k))).join("")}</div>`;
const SZ = ["work-gloves", "trainers", "field-watch"].map((id) => GEAR_EXTREMITIES.find((i) => i.id === id));
h += `<h2>Sizes</h2><p style="font:400 14px Inter;color:#4a4842">192, 96, 48, 32 and 16 pixels wide; at 32 and 16 the figure is framed close and the gear drops to its flat tier.</p>` + [["light", "type"], ["dark", "wave"]].map(([m, p]) => SZ.map((it) => `<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end;justify-items:center;background:${PAGES[m]};border-radius:12px;padding:16px;margin-bottom:10px;color:${m === "dark" ? "#f4f1ea" : "#1d1c1a"}">${[192, 96, 48, 32, 16].map((s) => `<div style="text-align:center">${mode(m, gor(it, p, m, s))}<div style="font:600 11px Inter">${it.name} ${s}</div></div>`).join("")}</div>`).join("")).join("");
const OUTFIT = combine(GEAR_EXTREMITIES.find((i) => i.id === "gauntlets"), GEAR_EXTREMITIES.find((i) => i.id === "hiking-boots"), GEAR_EXTREMITIES.find((i) => i.id === "keycap-bracelet"));
h += `<h2>Combined</h2><div class="g">${["idle", "wave", "type"].map((p) => cell(svg(p, { size: 240, ...THEME.light, wear: OUTFIT }), "Gauntlets, hiking boots, keycap bracelet", "light", p)).join("")}</div></body></html>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("./gear-extremities-board.html", import.meta.url), h);
  console.log("wrote gear-extremities-board.html");
}
