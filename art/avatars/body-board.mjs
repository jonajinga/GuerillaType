/* The design board for the gorilla's body: every pose, both pages,
   facing both ways, the sizes from 192 down to 32, and chosen colors.
   node art/avatars/body-board.mjs writes body-board.html beside it. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { svg as svg0, POSES, sockets, VIEW, fit, viewOf } from "./body.mjs";
/* every figure on this board in the tall view, so a raised hand clears the card */
const svg = (n, o = {}) => svg0(n, { view: viewOf(n), ...o });

export const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
/* Colors a person might choose: each ink keeps 3:1 on both pages. */
export const CHOSEN = [
  { name: "Blue", ink: "#2F6DB5", paper: "#fffdf8", band: "#1d1c1a" },
  { name: "Olive", ink: "#5F7A2E", paper: "#fffdf8", band: "#C8372D" },
  { name: "Plum", ink: "#8A4FA0", paper: "#fffdf8", band: "#E0B33A" },
];
const NAMES = { idle: "Idle", walk1: "Walk, step one", walk2: "Walk, step two", type: "Sit and type", read: "Read", stretch: "Stretch", sleep: "Sleep", wave: "Wave", cheer: "Cheer", lie: "Lie, asleep", sitFloor: "Sit on the floor", pet: "Pet", throw: "Throw, wind-up", throw2: "Throw, follow-through", dance1: "Dance 1", dance2: "Dance 2", sitChair: "Sit in a chair" };

const cell = (inner, label, bg) => `<figure style="margin:0;background:${bg};border-radius:14px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:8px">${inner}<figcaption style="font:600 14px Inter,system-ui;color:${bg === PAGES.dark ? "#f4f1ea" : "#1d1c1a"}">${label}</figcaption></figure>`;
const sec = (t, p, body) => `<section style="margin:0 0 44px"><h2 style="font:700 26px Inter,system-ui;margin:0 0 6px">${t}</h2><p style="font:400 16px/1.5 Inter,system-ui;color:#4a4842;margin:0 0 16px;max-width:900px">${p}</p>${body}</section>`;
const row = (cells, cols) => `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:14px">${cells.join("")}</div>`;

let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The gorilla's body</title><style>body{margin:0;background:#ebe6da;color:#1d1c1a;padding:48px 56px;font-family:Inter,system-ui}</style></head><body>`;
h += `<h1 style="font:700 40px Inter,system-ui;margin:0 0 8px">The gorilla's body</h1><p style="font:400 18px/1.5 Inter,system-ui;color:#4a4842;margin:0 0 36px;max-width:980px">Drawn from the mark itself: its head, face, bandana and G board are the mark's own paths, and its back is the mark's slab. Arms and legs are heavy columns parted from the body by a slit of the page, as the mark's legs are. On all fours the arms are long and straight to the knuckles; sitting or standing, the slab stands upright and the G stays level so it always reads.</p>`;

h += sec("Every pose, light page", "Idle and the two walking steps are on all fours, as the mark stands. Type, read and sleep sit on a low floor cushion, which a room's own chair can replace; stretch, wave and cheer stand on long legs, with a knee and an ankle, feet flat on the ground. The book is a prop the hands hold.",
  row(Object.keys(POSES).map((n) => cell(svg(n, { size: 260, ...THEME.light }), NAMES[n], PAGES.light)), 5));
h += sec("Every pose, dark page", "Ink and paper trade places, as the mark does in the dark theme. The bandana keeps its red.",
  row(Object.keys(POSES).map((n) => cell(svg(n, { size: 260, ...THEME.dark }), NAMES[n], PAGES.dark)), 5));
const NEW = ["lie", "sitFloor", "pet", "throw", "throw2", "dance1", "dance2", "sitChair"];
h += sec("Lying, sitting low, petting, throwing and dancing", "Eight more poses, drawn with the same parts. Lie rests on its side on a pillow (pose.pillow is its height; a room's own bed sets o.pillow false), the head up and level, one arm under it, the G showing on the flank, the knees bent at the far end; it is long and low and brings its own view. Sit on the floor runs the legs forward along the ground with the hands on the thighs, and sit in a chair (a seat 85 units high) rests the hands in the lap. A pose that lies down gives its lowest line with bottomOf(name). Pet crouches with the near hand 60 units off the floor, where a dog's head would be. Throw winds up with the near fist round a ball and the far arm forward; the follow-through opens the hand and lets it go. The two dance frames sway with the arms at different heights. Held things are set down behind in all of them, and a cape is shed when lying.",
  row(NEW.flatMap((n) => [cell(svg(n, { size: n === "lie" ? 300 : 260, ...THEME.light }), NAMES[n], PAGES.light)]), 4)
  + row(NEW.flatMap((n) => [cell(svg(n, { size: n === "lie" ? 300 : 260, ...THEME.dark }), NAMES[n] + ", dark page", PAGES.dark)]), 4));
h += sec("Without the seat", "The seat is an option of the pose: a room scene turns it off (seat: false) and sets the figure on its own chair or bench at the same height.",
  row(["type", "read", "sleep"].map((n) => cell(svg(n, { size: 220, seat: false, ...THEME.light }), `${NAMES[n]}, no seat`, PAGES.light)), 4));
h += sec("Facing left", "The same drawing turned, for walking the other way across a room.",
  row(["idle", "walk1", "type", "wave"].map((n) => cell(svg(n, { size: 220, mirror: true, ...THEME.light }), NAMES[n], PAGES.light)), 4));
h += sec("Walking away", "Seen from behind, the face is hidden and the ear, the bandana and its knot remain. With the drawing facing left and right, this covers the four ways a person walks across an isometric room.",
  row([["idle", false], ["walk1", false], ["idle", true], ["walk2", true]].map(([n, m]) => cell(svg(n, { size: 220, back: true, mirror: m, ...THEME.light }), `${NAMES[n]}, from behind${m ? ", facing left" : ""}`, PAGES.light)), 4));
const DOT = (p, label) => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#C8372D" stroke="#fffdf8" stroke-width="4"/><text x="${p[0] + 16}" y="${p[1] + 6}" font-family="Inter" font-weight="700" font-size="22" fill="#C8372D" stroke="#fffdf8" stroke-width="5" paint-order="stroke">${label}</text>`;
const sock = (n) => { const k = sockets(POSES[n]); return Object.entries(k).map(([key, v]) => DOT(v.at, key)).join(""); };
h += sec("Where gear attaches", "Each pose gives six points with the angle of the part beneath: a hat on the crown, glasses at the eye, a scarf at the neck, a pack on the back, a garment over the torso and the G, and a held thing in the near hand. Gear drawn for today's picture is placed at these points.",
  row(["idle", "type", "wave"].map((n) => cell(svg(n, { size: 300, extra: sock(n), ...THEME.light }), NAMES[n], PAGES.light)), 3));
h += sec("A blink", "Open, then shut for a tenth of a second every few seconds, at random. It stops with reduced motion. The bandana tails sway a little as the gorilla walks, on the same rule.",
  row(["open", "shut"].map((e) => cell(svg("idle", { size: 240, eyes: e, ...THEME.light }), e === "open" ? "Eyes open" : "Eyes shut", PAGES.light)), 4));
const WEAR = [
  ["Work gloves and laced boots", { hands: { fill: "#B08A4F", cuff: "#7A5A2E" }, feet: { fill: "#7A4A26", sole: "#1d1c1a", shaft: true, laces: "#E8D9B0" } }],
  ["Fingerless typing gloves and trainers", { hands: { fill: "#5F7A2E", fingerless: true, cuff: "#3F5A1E" }, feet: { fill: "#C8372D", sole: "#E8D9B0", laces: "#fffdf8" } }],
  ["Mittens and snow boots", { hands: { fill: "#2F6DB5", cuff: "#fffdf8" }, feet: { fill: "#5D6B78", sole: "#1d1c1a", shaft: true } }],
];
h += sec("Gloves and footwear", "A glove takes the hand's own shape in its material, with a cuff at the wrist; fingerless gloves leave the fingers bare. A shoe takes the foot's shape, with a sole, laces where it has them, and a shaft round the ankle for a boot. Each fits every pose, because it is drawn from the same parts as the hand and foot it covers. Colors here are examples; the gear would use the kit's materials.",
  row(WEAR.flatMap(([label, wear]) => ["idle", "wave", "type"].map((n) => cell(svg(n, { size: 220, wear, ...THEME.light }), `${label}, ${NAMES[n].toLowerCase()}`, PAGES.light))), 3));
const ladder = (pose, m) => `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:end;justify-items:center;background:${PAGES[m]};border-radius:14px;padding:20px;margin-bottom:14px;color:${m === "dark" ? "#f4f1ea" : "#1d1c1a"}">${[192, 96, 64, 48, 32, 16].map((s) => `<div style="text-align:center">${svg(pose, { size: s, ...THEME[m], ...(s <= 32 ? { view: fit(pose) } : {}) })}<div style="font:600 13px Inter">${s}</div></div>`).join("")}</div>`;
const small = (s, m) => `<div style="display:grid;grid-template-columns:repeat(9,minmax(0,1fr));align-items:end;justify-items:center;background:${PAGES[m]};border-radius:14px;padding:16px 20px;margin-bottom:14px;color:${m === "dark" ? "#f4f1ea" : "#1d1c1a"}">${Object.keys(POSES).map((n) => `<div style="text-align:center">${svg(n, { size: s, view: fit(n), ...THEME[m] })}<div style="font:600 12px Inter">${NAMES[n]}</div></div>`).join("")}</div>`;
h += sec("Sizes", "192, 96, 64, 48, 32 and 16 pixels wide. At 32 and 16 the figure is framed close, and follows the detail ladder (art/STANDARD.md, section 4): the slits between fingers and toes and the seat's seam drop, and the silhouette, the face, the G and the bandana carry it. Below, every pose at 32 and at 16 on both pages.",
  ladder("idle", "light") + ladder("type", "dark") + ladder("wave", "light") + small(32, "light") + small(32, "dark") + small(16, "light") + small(16, "dark"));
h += sec("Chosen colors", "A person may choose the ink, the paper and the bandana. Each ink offered keeps 3:1 against both pages; the check measures these.",
  row(CHOSEN.flatMap((c) => [cell(svg("wave", { size: 200, ...c }), `${c.name}, light page`, PAGES.light), cell(svg("wave", { size: 200, ...c }), `${c.name}, dark page`, PAGES.dark)]), 6));
h += `</body></html>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("./body-board.html", import.meta.url), h);
  console.log("wrote body-board.html");
}
