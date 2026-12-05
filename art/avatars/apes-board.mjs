/* The design board for the apes: for each character every pose on both
   pages, from behind, facing left, the sizes 192 to 16, and the
   orangutan in ink hair and warm hair. node art/avatars/apes-board.mjs
   writes apes-board.html and apes-board.png beside it. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { POSES, VIEW, fit } from "./body.mjs";
import { apeSvg as apeSvg0 } from "./apes.mjs";
/* every figure in the tall view, so a raised hand clears the card; 32 px and under framed close */
const apeSvg = (k, n, o = {}) => apeSvg0(k, n, { view: (o.size ?? 192) <= 32 ? fit(n) : VIEW, ...o });

export const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
const THEME = { light: { ink: "#1d1c1a", paper: "#fffdf8" }, dark: { ink: "#f4f1ea", paper: "#1d1c1a" } };
export const APES = [
  { kind: "orangutan", name: "Orangutan", note: "Unflanged. Long arms, so the hands reach lower; shaggy locks hang from the back and under the arms; a high dome; a pale muzzle on both pages." },
  { kind: "orangutan-flanged", name: "Orangutan, flanged", note: "The pale cheek pads of a grown male, on the same long arms and shaggy coat." },
  { kind: "chimpanzee", name: "Chimpanzee", note: "Lighter than the gorilla: a narrower, lower torso and slimmer limbs. Big ears, a pale mask." },
  { kind: "mandrill", name: "Mandrill", note: "In ink and paper, with the pale muzzle, and a short raised tail." },
  { kind: "mandrill-color", name: "Mandrill, in its colors", note: "Its own red nose and ridge, blue cheeks and gold beard, fixed accents offered as a choice." },
];
const NAMES = { idle: "Idle", walk1: "Walk 1", walk2: "Walk 2", type: "Type", read: "Read", stretch: "Stretch", sleep: "Sleep (eyes shut)", wave: "Wave", cheer: "Cheer", lie: "Lie, asleep", sitFloor: "Sit on the floor", pet: "Pet", throw: "Throw, wind-up", throw2: "Throw, follow-through", dance1: "Dance 1", dance2: "Dance 2", sitChair: "Sit in a chair" };
const viewFor = (n) => (POSES[n].view ? { view: POSES[n].view } : {});

const cell = (inner, label, bg) => `<figure style="margin:0;background:${bg};border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px">${inner}<figcaption style="font:600 13px Inter,system-ui;color:${bg === PAGES.dark ? "#f4f1ea" : "#1d1c1a"}">${label}</figcaption></figure>`;
const row = (cells, cols) => `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:12px;margin-bottom:12px">${cells.join("")}</div>`;
const sec = (t, p, body) => `<section style="margin:0 0 40px"><h2 style="font:700 24px Inter,system-ui;margin:0 0 4px">${t}</h2><p style="font:400 15px/1.5 Inter,system-ui;color:#4a4842;margin:0 0 14px;max-width:900px">${p}</p>${body}</section>`;
const sizes = (kind, name, th, bg, o = {}) => `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:end;justify-items:center;background:${bg};border-radius:14px;padding:16px;margin-bottom:10px">${[192, 96, 64, 48, 32, 16].map((s) => `<div style="text-align:center;color:${th.ink}">${apeSvg(kind, name, { size: s, ...th, ...o })}<div style="font:600 12px Inter">${s}</div></div>`).join("")}</div>`;

export function board() {
  let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The apes' bodies</title><style>body{margin:0;background:#ebe6da;color:#1d1c1a;padding:40px 48px;font-family:Inter,system-ui}</style></head><body><h1 style="font:700 36px Inter,system-ui;margin:0 0 8px">The apes on the gorilla's body</h1><p style="font:400 16px/1.5 Inter,system-ui;color:#4a4842;margin:0 0 32px;max-width:900px">Each head is the member picture's head, cut free of its bust, and every ape has every pose the gorilla has (apes-check.mjs holds each to the gorilla's rules: the near arm clear of the face, five digits on an open hand, a resting hand on its surface, no stray island, the feet on the ground). Batches D11 to D13.</p>`;
  for (const a of APES) {
    const warm = a.kind.startsWith("orangutan");
    const o = { warm: false };
    h += `<h1 style="font:700 30px Inter,system-ui;margin:36px 0 4px;border-top:3px solid #1d1c1a;padding-top:16px">${a.name}</h1><p style="margin:0 0 18px;font:400 15px Inter">${a.note}</p>`;
    for (const th of ["light", "dark"]) {
      h += sec(`Every pose, ${th} page${warm ? ", ink hair" : ""}`, "", row(Object.keys(POSES).map((n) => cell(apeSvg(a.kind, n, { size: 230, ...viewFor(n), ...THEME[th] }), NAMES[n], PAGES[th])), 5));
    }
    if (warm) for (const th of ["light", "dark"]) {
      h += sec(`Every pose, ${th} page, warm hair`, "The hair and the whole body take the fixed warm tint; the bare face stays ink.", row(Object.keys(POSES).map((n) => cell(apeSvg(a.kind, n, { size: 230, warm: true, ...viewFor(n), ...THEME[th] }), NAMES[n], PAGES[th])), 5));
    }
    const backRow = (list) => row(list.map(([n, back, mirror]) => cell(apeSvg(a.kind, n, { size: 210, back, mirror, ...viewFor(n), ...THEME.light }), `${NAMES[n]}${back ? ", from behind" : ""}${mirror ? ", facing left" : ""}`, PAGES.light)), 6);
    h += sec("From behind, and facing left", "No face: the hair, the ear and the bandana knot remain, and the G board shows on the back in every pose.",
      backRow([["idle", false, false], ["walk1", false, true], ["type", false, false], ["wave", true, false], ["idle", true, true], ["walk2", true, false]]) +
      backRow([["lie", true, false], ["sitFloor", true, false], ["pet", true, false], ["throw", true, false], ["dance2", true, false], ["sitChair", true, false]]));
    h += sec("Sizes", "192, 96, 64, 48, 32 and 16 pixels wide. At 32 and 16 the figure is framed close and follows the detail ladder (art/STANDARD.md, section 4): slits drop, and at 16 the keys and keylines drop too.", sizes(a.kind, "idle", THEME.light, PAGES.light) + sizes(a.kind, "type", THEME.dark, PAGES.dark) + (warm ? sizes(a.kind, "wave", THEME.light, PAGES.light, { warm: true }) + sizes(a.kind, "wave", THEME.dark, PAGES.dark, { warm: true }) : ""));
  }
  return h + "</body></html>";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = new URL("./apes-board.html", import.meta.url);
  writeFileSync(out, board());
  console.log("wrote apes-board.html");
  try {
    const { chromium } = await import("playwright");
    const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
    const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
    await p.goto(out.href);
    await p.screenshot({ path: fileURLToPath(new URL("./apes-board.png", import.meta.url)), fullPage: true });
    await b.close();
    console.log("wrote apes-board.png");
  } catch (e) { console.log("no png:", e.message.split("\n")[0]); }
}
