/* The finished scene's stills: node art/quarters/iso/scene/scene.mjs -> scene/stills/*.svg, then the live page.

   Writes, each as its own standalone SVG (an inline <style> per SVG would clash in one HTML page):
     inside-{light,dark}-{day,dusk,night}.svg   the main room; dusk has the lamp and the string lights on,
                                                night has every light on and the radio playing
     outside-{light,dark}-{spring,summer,autumn,winter,rain}.svg, and outside-*-summer-{dusk,night}.svg
     faces-{light,dark}.svg                     the four faces, wrapped round the body's headSvg
     poses-{light,dark}.svg                     the poses the live page uses, at the room's scale
     scale-{light,dark}.svg                     the scale sheet: the gorilla beside every big thing
   and then scene.html (scene-page.mjs). */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildInside, gorillaSvg, dogSvg, K_MARK, K_DOG, CTX, MARK_STYLE, SEAT_DZ, DESK_RAISE } from "./inside.mjs";
import { paintInside } from "./paint.mjs";
import { buildOutside, paintOutside, SEASONS } from "./outside.mjs";
import { svgDoc, PAGES } from "./doc.mjs";
import { renderer, sorted, bbOf, RIM_DEFS } from "./lib.mjs";
import { POSES, FACES, gorilla, layout, deskPose } from "./figures.mjs";
import { PROPS, STOOL } from "./props.mjs";
import { HERO } from "../hero.mjs";
import { FLOOR_THINGS, resolve } from "../floor-things.mjs";
import { box, DESK_TOP } from "../kit.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "stills");
fs.mkdirSync(OUT, { recursive: true });
const MODES = ["light", "dark"];
const ON = { day: [], dusk: ["lamp", "lights", "porch"], night: ["lamp", "fire", "lights", "radio", "porch"] };
const write = (name, s) => { fs.writeFileSync(path.join(OUT, name), s); return name; };
export const written = [];

/* ---- the inside ---- */
export const INSIDE_S = 64;
const inside = paintInside(buildInside({ S: INSIDE_S, pre: "i" }));
for (const m of MODES) for (const t of ["day", "dusk", "night"]) written.push(write(`inside-${m}-${t}.svg`, svgDoc(inside.body, inside.vb, { mode: m, time: t, on: ON[t] })));

/* ---- the outside ---- */
export const OUTSIDE_S = 40;
for (const season of SEASONS) {
  const p = paintOutside(buildOutside({ S: OUTSIDE_S, season, pre: "o" }));
  for (const m of MODES) written.push(write(`outside-${m}-${season}.svg`, svgDoc(p.body, p.vb, { mode: m, time: season === "rain" ? "rain" : "day", cls: season === "rain" ? "t-day" : "" })));
  if (season === "summer") for (const m of MODES) for (const t of ["dusk", "night"]) written.push(write(`outside-${m}-summer-${t}.svg`, svgDoc(p.body, p.vb, { mode: m, time: t, on: ["porch"] })));
}

/* ---- a sheet of figures: each pose or face in a cell, with a caption ---- */
const STY = MARK_STYLE;               // inside a room the characters keep their own ink; the faces sheet below keeps the theme
const STY_THEME = "--ink-c:var(--q-ink);--paper-c:var(--q-paper);--band-c:var(--sx-band)";
function sheet(cells, cw, ch, title, room = false) {
  let s = `<text x="12" y="26" font-family="Inter,system-ui,sans-serif" font-size="17" fill="var(--q-ink)">${title}</text>`;
  cells.forEach((c, i) => {
    const x = 12 + i * (cw + 12), y = 40;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="10" fill="${room ? "var(--vb-wall)" : "none"}" stroke="var(--vb-line)" stroke-opacity=".35"/>${room ? `<rect x="${x}" y="${y + 182}" width="${cw}" height="${ch - 182}" rx="0" fill="var(--vb-floor)"/>` : ""}`;
    s += `<g transform="translate(${x} ${y})">${c.svg}</g>`;
    s += `<text x="${x + cw / 2}" y="${y + ch + 22}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="15" fill="var(--q-ink)">${c.label}</text>`;
  });
  return { body: (room ? `<defs>${RIM_DEFS}</defs>` : "") + s, vb: [0, 0, 24 + cells.length * (cw + 12) - 12, ch + 74] };
}
// the faces: the head and shoulders of the idle pose, big
const faces = sheet(FACES.map((f) => ({ label: f, svg: `<svg width="190" height="190" viewBox="296 26 200 200"><g style="${STY_THEME}">${gorilla(POSES.idle, f)}</g></svg>` })), 190, 190, "Faces, wrapped round the body's head");
for (const m of MODES) written.push(write(`faces-${m}.svg`, svgDoc(faces.body, faces.vb, { mode: m })));
// the poses the page uses, at the room's own scale (S = 64): one floor square is 64 px across
const f = INSIDE_S / K_MARK;
const poseCells = ["idle", "walk1", "walk2", "stretch", "type"].map((pn) => ({ label: pn, svg: `<g style="${STY}" transform="translate(60 182) scale(${f}) translate(-${POSES[pn].hip[0]} -${pn === "type" ? POSES.type.hip[1] + SEAT_DZ : 450})">${pn === "type" ? gorilla(deskPose(SEAT_DZ, DESK_RAISE), "focused") : gorilla(POSES[pn], "plain")}</g><line x1="8" x2="152" y1="182" y2="182" stroke="var(--vb-line)" stroke-opacity=".4"/>` }));
const dogCells = ["lie", "sit", "runA", "runC", "runB", "runD"].map((pn) => ({ label: `dog ${pn}`, svg: `<g style="${STY}"><g transform="translate(80 182) scale(${INSIDE_S / K_DOG})">${dogSvg(pn, 0, 0, 1)}</g></g><line x1="8" x2="152" y1="182" y2="182" stroke="var(--vb-line)" stroke-opacity=".4"/>` }));
const poses = sheet([...poseCells, ...dogCells], 160, 200, "Poses at the room's scale (one floor square = 64 px)", true);
for (const m of MODES) written.push(write(`poses-${m}.svg`, svgDoc(poses.body, poses.vb, { mode: m })));

/* ---- the scale sheet: one row of things on a strip of floor, the gorilla standing at the left and seated
   on the stool, lines every half square of height on a wall behind ---- */
{
  const S = 64, R = renderer({ view: 0, S, W: 12, D: 2, pre: "k" });
  const items = [], shadows = [];
  const put = (id, node, label, h) => { items.push({ id, node, label, h }); return node; };
  put("stool", PROPS.stool.draw(0.3, 0.7, 0), `stool, seat ${STOOL.seat}, and the gorilla seated`, STOOL.seat + 0.04);
  put("desk", HERO.desk.draw(1.2, 0.4, 0, { view: 0, W: 12, D: 2 }), `desk, top ${DESK_TOP}`, DESK_TOP);
  put("lamp", PROPS.floorLamp.draw(5.2, 0.7, 0), "floor lamp 2.0", 2.04);
  put("bookcase", HERO.library.draw(6.3, 0.6, 0, { view: 0, W: 12, D: 2 }), "bookcase 1.2", 1.2);
  put("stove", resolve(FLOOR_THINGS["floor-stove"].draw(8.3, 0.6, 0, { view: 0, W: 12, D: 2 }), 0, 12, 2), "stove", 1);
  put("bed", HERO.petDog.draw(9.8, 0.5, 0, { view: 0, W: 12, D: 2 }), "dog's bed", 0.3);
  const floor = box(-0.6, 0, -0.1, 12.2, 2, 0.1, "floor");
  const wall = box(-0.6, -0.12, 0, 12.2, 0.12, 2.6, "wall");
  let s = `<defs>${R.filters()}</defs>` + R.drawThing(wall, { edge: "var(--vb-line)" }).svg + R.drawThing(floor, { edge: "var(--vb-line)" }).svg;
  // the height lines on the wall, labeled
  for (let z = 0.5; z <= 2.5; z += 0.5) { const a = R.pj(-0.6, 0, z), b = R.pj(11.6, 0, z); s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--vb-line)" stroke-opacity=".45" stroke-dasharray="6 5"/><text x="${a[0] - 8}" y="${a[1] + 5}" text-anchor="end" font-family="Inter,system-ui,sans-serif" font-size="15" fill="var(--q-ink)">${z.toFixed(1)}</text>`; R.path([[a[0] - 50, a[1]]]); }
  for (const it of items) if (it.node) s += R.footShadow(bbOf([it.node]), 0, {});
  // the gorilla standing at the left, the gorilla seated on the stool, the dog by its bed
  const [gx, gy] = R.pj(4.0, 1.0, 0), [dx, dy] = R.pj(11.3, 1.1, 0);
  s += R.footShadow([3.7, 0.75, 0, 4.3, 1.25, 0], 0, { round: true });
  const nodes = items.filter((i) => i.node).map((i) => i.node);
  for (const n of sorted(nodes, 0, 12, 2)) s += R.drawThing(n).svg;
  s += gorillaSvg(POSES.idle, "plain", gx, gy, S / K_MARK, [POSES.idle.hip[0], 450]);
  // seated on the stool: the soles on the floor, the thigh forward from the seat and the shin down
  { const dp = deskPose(SEAT_DZ, DESK_RAISE), [sx, sy] = R.pj(0.6, 1.0, STOOL.seat), f = S / K_MARK;
    for (const ft of dp.feet) { const x = sx + f * (ft[0] + 16 - dp.hip[0]), y = sy + f * (ft[1] + 14 - dp.hip[1]); s += `<ellipse cx="${x + 3}" cy="${y + 1}" rx="${0.5 * f * 112 * 1.3}" ry="${0.05 * S * 1.5}" fill="var(--sx-shadow)" fill-opacity=".32" filter="url(#kb2)"/><ellipse cx="${x}" cy="${y + 0.6}" rx="${0.5 * f * 112 * 1.05}" ry="${0.05 * S * 1.15}" fill="var(--sx-shadow)" fill-opacity=".62" filter="url(#kb1)"/>`; }
    s += gorillaSvg(dp, "focused", sx, sy, f, dp.hip); }
  s += dogSvg("sit", dx, dy, S / K_DOG);
  for (const it of items) { const b = bbOf([it.node]), p = R.pj((b[0] + b[3]) / 2, 3.1, 0); s += `<text x="${p[0]}" y="${p[1] + 18}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="14" fill="var(--q-ink)">${it.label}</text>`; R.path([[p[0] - 60, p[1] + 26], [p[0] + 60, p[1] + 26]]); }
  const g = R.pj(4.0, 3.1, 0); s += `<text x="${g[0]}" y="${g[1] + 18}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="14" fill="var(--q-ink)">gorilla ${((450 - 52) / K_MARK).toFixed(1)} standing</text>`;
  const B = R.B, vb = [B.x0 - 30, B.y0 - 150, B.x1 - B.x0 + 60, B.y1 - B.y0 + 190].map(Math.round);
  for (const m of MODES) written.push(write(`scale-${m}.svg`, svgDoc(s, vb, { mode: m })));
}

console.log(`${written.length} stills in scene/stills`);
if (!process.env.NO_PAGE) await import("./scene-page.mjs");
