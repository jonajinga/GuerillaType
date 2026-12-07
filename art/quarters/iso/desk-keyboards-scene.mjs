/* The desk scene of the keyboards (design batch D15): the redrawn desk with the computer beside the board.
   Split from desk-keyboards.mjs (December 7, 2026) so the core, which draws the board itself, imports
   nothing of the scene's figures and the site can copy it. */
import { CAP_SIDE, DESK_SURFACE, DESK_TOP, DESK_W, DESK_D, KB_CX, KB_FRONT, U, deskKit, level, sizeOf, CAP_H, MG } from "./desk-keyboards.mjs";
import { group, box, cyl } from "./kit.mjs";
import { render as deskRender } from "./desk-things.mjs";
import { move } from "./hero.mjs";
import { HERO } from "./hero.mjs";
import { DESK_THINGS } from "./desk-things.mjs";
import { place, P, SEAT_TOP, COS } from "./kit.mjs";
import { gorillaSvg, K_MARK, SEAT_DZ, DESK_RAISE } from "./scene/inside.mjs";
import { deskPose, keyContact } from "./scene/figures.mjs";
import { unrot } from "./kit.mjs";

/* the desk: the lamp (lit at night), the computer to the right (its own little keyboard in front of it), and
   o.radio the room's radio between them. The board stands at the front, in the middle. */
export function deskSolids(def, o = {}) {
  const night = o.mode === "dark", view = o.view ?? 0, solids = [];
  const desk = HERO.desk.build({ keyboard: false, book: false, thing: false, lit: night });
  solids.push(place(desk, 0, DESK_W, DESK_D, 0, 0));
  /* the computer stands at the back, centered behind the board, its screen toward the chair; its own little keyboard
     is left off (the board is the keyboard). The typewriter needs no computer, so it stands alone, centered. */
  const withComp = o.computer !== false && def.form !== "typewriter";
  if (withComp) {
    const c = HERO.desktop.build({ screen: night ? "lit" : "idle", view });
    c.items = c.items.filter((it) => !(it.polys && it.polys.some((p) => p.mat === "cloth" && p.lines)));
    const cm = group(c.items, { id: "desktop" }); cm.shadow = [0.04, 0.04, 0.8, 0.62];
    solids.push(move(cm, KB_CX - 0.4, -0.04, DESK_SURFACE));
  }
  if (o.radio) solids.push(DESK_THINGS.radio.draw(1.78, 0.08, 0, { z: DESK_SURFACE, view, W: DESK_W, D: DESK_D }));
  solids.push(...deskKit(def, { level: o.level ?? 1, jog: withComp ? 0.46 : undefined, ...(def.build || {}) }));
  return solids;
}
export function deskScene(def, o = {}) {
  const view = o.view ?? 0, S = o.S ?? 44, lv = o.level ?? level(S), W = DESK_W, D = DESK_D;
  const solids = deskSolids(def, { ...o, level: lv, view });
  let sprite = null, behind = false;
  if (o.gorilla) {
    // the fingertips meet the board's top; the stool stands under the hip, on the floor
    const { w, d } = sizeOf(def), kx = KB_CX, ky = KB_FRONT - d / 2, zTop = DESK_SURFACE + (def.mat ? 0.008 : 0) + 0.05;
    const K = P(kx, ky, zTop, view, S, { W, D, ox: 0, oy: 0 }), pose = deskPose(SEAT_DZ, DESK_RAISE), c = keyContact(pose), f = S / K_MARK, hip = pose.hip;
    const sx = K[0] - f * (c[0] - hip[0]), sy = K[1] - f * (c[1] - hip[1]);
    const du = sx / (COS * S), sv = (2 * (sy + SEAT_TOP * S)) / S, rx = (sv + du) / 2, ry = (sv - du) / 2, [wx, wy] = unrot(rx, ry, view, W, D);
    solids.push(cyl(wx, wy, SEAT_TOP - 0.05, 0.17, 0.05, "wood"), cyl(wx, wy, 0.02, 0.03, SEAT_TOP - 0.07, "woodDark"), cyl(wx, wy, 0, 0.15, 0.02, "woodDark"));
    behind = view === 1 || view === 2;
    sprite = gorillaSvg(deskPose(SEAT_DZ, DESK_RAISE), "focused", sx, sy, f, hip, view === 2, "gorilla", false);
    sprite = `<g style="--sx-mark-ink:var(--q-ink);--sx-mark-paper:var(--q-paper);--sx-band:#C8372D">${sprite}</g>`;
    o = { ...o, spriteAt: [sx, sy, f] };
  }
  const r = deskRender({ W, D, floor: [], ground: [], solids }, { view, S }, { sw: o.sw ?? (S < 60 ? 1 : 1.4) });
  if (sprite) {
    const m = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(r.svg), [vx, vy, vw, vh] = m.slice(1).map(Number), [sx, sy, f] = o.spriteAt;
    const x0 = Math.min(vx, sx - 150 * f), y0 = Math.min(vy, sy - 400 * f), x1 = Math.max(vx + vw, sx + 190 * f), y1 = Math.max(vy + vh, sy + 60 * f);
    let svg = r.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`);
    svg = behind ? svg.replace(/(<svg[^>]*>)/, `$1${sprite}`) : svg.replace(/<\/svg>$/, `${sprite}</svg>`);
    return { ...r, svg, bytes: Buffer.byteLength(svg), solids };
  }
  return { ...r, solids };
}

/* A card: the board on a short length of desk top, for the parts grid and the close views. */
export function cardScene(def, o = {}) {
  const view = o.view ?? 0, S = o.S ?? 120, lv = o.level ?? level(S), { w, d } = sizeOf(def);
  const back = def.cable ? 0.42 : 0.1, mx = 0.22, SW = w + 2 * mx, SD = back + d + 0.12 + (def.rest ? 0.1 : 0) + (def.mat ? 0.1 : 0);
  const slab = box(0, 0, DESK_TOP - 0.1, SW, SD, 0.1, "wood");
  const kit = deskKit(def, { x: mx, y: back + (def.mat ? 0.1 : 0), level: lv, ...(def.build || {}) });
  const solids = [slab, ...kit, ...(o.extra ? o.extra(SW, SD) : [])];
  const r = deskRender({ W: SW, D: SD, floor: [], ground: [], solids }, { view, S }, { sw: o.sw ?? (S < 60 ? 1 : 1.4) });
  return { ...r, solids, SW, SD };
}

/* A profile seen from the side: a column of five rows (the keys' own heights and taper, row by row) on the case's
   slope. 1 floor square = K px. Colors are the keyboard's variables. */
export function profileSide(prof, K = 520) {
  const hts = CAP_H[prof], sd = CAP_SIDE[prof], n = 5, pitch = U * K, pad = 14, w = n * pitch + 2 * pad, hb = 0.05 * K, hf = 0.028 * K, base = 70 + hb;
  const zAt = (i) => hb + (hf - hb) * ((i + 0.5) / n); // height of the case's top under row i
  const sy = (z) => (base - z).toFixed(1), out = [];
  out.push(`<path d="M${pad - 8},${sy(0)}H${(w - pad + 8).toFixed(1)}V${sy(hf)}L${pad - 8},${sy(hb)}Z" fill="var(--kb-case)" stroke="var(--vb-line)" stroke-width="1.2"/>`);
  for (let i = 0; i < n; i++) {
    const x0 = pad + i * pitch + MG * K, x1 = pad + (i + 1) * pitch - MG * K, zb = zAt(i) + 0.002 * K / K, z0 = (zAt(i) / K + 0.002) * K, h = hts[i] * K, ins = sd.ins * K;
    const round = prof === "round" ? `M${x0},${sy(z0 / K * K)}` : "";
    void round;
    const d = prof === "round" ? `M${x0.toFixed(1)},${sy(z0)}L${(x0 + ins).toFixed(1)},${sy(z0 + h * 0.8)}Q${((x0 + x1) / 2).toFixed(1)},${sy(z0 + h * 1.15)} ${(x1 - ins).toFixed(1)},${sy(z0 + h * 0.8)}L${x1.toFixed(1)},${sy(z0)}Z`
      : `M${x0.toFixed(1)},${sy(z0)}L${(x0 + ins).toFixed(1)},${sy(z0 + h)}H${(x1 - ins).toFixed(1)}L${x1.toFixed(1)},${sy(z0)}Z`;
    out.push(`<path d="${d}" fill="var(--kb-a)" stroke="var(--vb-line)" stroke-width="1.2" stroke-linejoin="round"/>`);
    void zb;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(0)} 100" width="${w.toFixed(0)}" height="100">${out.join("")}</svg>`;
}
