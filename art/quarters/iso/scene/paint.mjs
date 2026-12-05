/* Painting the room: the layers of the inside, with its light by time of day and its switches.

   One body serves every time and every switch: parts that belong to one time carry only-day, only-dusk,
   only-night (or not-day), parts of a switch carry on-<x> / off-<x>, and pools of light carry pool and the
   light's on-<x>. The svg's classes (t-day, t-dusk, t-night; s-lamp, s-radio, s-fire, s-lights) choose
   what shows; STATE_CSS below is that choice, the same in a still and in the live page. */

import { group } from "../kit.mjs";
import { rot } from "../kit.mjs";
import { leaves, bbOf, sorted, unrot, STATE_RIM, RIM_DEFS } from "./lib.mjs";
import { STOOL, LAMP } from "./props.mjs";

export const SWITCHES = ["lamp", "radio", "fire", "lights", "porch"];
export const STATE_CSS = [
  ...SWITCHES.map((s) => `.sx:not(.s-${s}) .on-${s},.sx.s-${s} .off-${s}{display:none}`),
  `.sx:not(.t-day) .only-day,.sx:not(.t-dusk) .only-dusk,.sx:not(.t-night) .only-night,.sx.t-day .not-day,.sx.t-night .not-night{display:none}`,
  `.sx.t-day .pool{opacity:.28}.sx.t-dusk .pool{opacity:.75}.sx.t-day .glow-top{opacity:.18}.sx.t-dusk .glow-top{opacity:.6}`,
  `.sx .glow-top{mix-blend-mode:screen}`,
  STATE_RIM,
].join("");

const fr = (x, y) => rot(x, y, 2, 5, 4); // world to frame, for the inside's view 2

export function paintInside(sc) {
  const { R, sh, nodes, rug, S, pre } = sc, at = R.at, n = R.num;
  const defs = [R.filters(), RIM_DEFS], out = {};
  const P = (pts) => pts.map((q) => q.map(n).join(" ")).join(" ");
  const poly = (pts) => `M${P(pts)}Z`;
  const stop = (o, c, a) => `<stop offset="${o}" style="stop-color:var(--${c});stop-opacity:${a}"/>`;
  const radial = (id, c, a) => `<radialGradient id="${pre}${id}">${stop(0, c, a)}${stop(0.42, c, Math.round(a * 0.5 * 100) / 100)}${stop(1, c, 0)}</radialGradient>`;
  defs.push(radial("gw", "sx-warm", 0.62), radial("gf", "sx-fire", 0.66), radial("gc", "sx-cool", 0.5), radial("gb", "sx-bulb", 0.8), radial("gm", "sx-sky-bot", 0.35));
  defs.push(`<linearGradient id="${pre}sky" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  defs.push(`<linearGradient id="${pre}yard" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(0.55, "sx-sky-bot", 1)}${stop(0.56, "sx-sky-hill", 1)}${stop(1, "sx-sky-hill", 1)}</linearGradient>`);
  const lin = (id, a, b, c, a0, a1 = 0) => `<linearGradient id="${pre}${id}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}">${stop(0, c, a0)}${stop(1, c, a1)}</linearGradient>`;

  const front = R.drawThing(group(sh.front, { id: "sills" }), { edge: "var(--vb-line)" });
  /* 1, 2. the floor and the standing walls, each with its own outline */
  const floor = R.drawThing(group(sh.floor, { id: "floor" }), { edge: "var(--vb-line)" });
  const back = R.drawThing(group(sh.back, { id: "walls" }), { edge: "var(--vb-line)" });

  /* 3. the soft dark where things meet: along the foot of each wall on the floor, up each wall from the floor,
     and in the corner where the two walls meet */
  let ao = "";
  const band = (id, pts, a, b, op) => { defs.push(lin(id, a, b, "sx-ao", op)); ao += `<path d="${poly(pts)}" fill="url(#${pre}${id})"/>`; };
  band("aoL", [at(0, 0, 0), at(0, 4, 0), at(0.7, 4, 0), at(0.7, 0, 0)], at(0, 2, 0), at(0.7, 2, 0), 0.5);
  band("aoR", [at(0, 0, 0), at(5, 0, 0), at(5, 0.7, 0), at(0, 0.7, 0)], at(2.5, 0, 0), at(2.5, 0.7, 0), 0.5);
  band("aoLw", [at(0, 0, 0), at(0, 4, 0), at(0, 4, 0.55), at(0, 0, 0.55)], at(0, 2, 0), at(0, 2, 0.55), 0.32);
  band("aoRw", [at(0, 0, 0), at(5, 0, 0), at(5, 0, 0.55), at(0, 0, 0.55)], at(2.5, 0, 0), at(2.5, 0, 0.55), 0.32);
  band("aoC1", [at(0, 0, 0), at(0, 0, 3), at(0, 0.5, 3), at(0, 0.5, 0)], at(0, 0, 1.5), at(0, 0.5, 1.5), 0.3);
  band("aoC2", [at(0, 0, 0), at(0, 0, 3), at(0.5, 0, 3), at(0.5, 0, 0)], at(0, 0, 1.5), at(0.5, 0, 1.5), 0.24);
  // under the wall tops, a little shade where no sky reaches
  band("aoT1", [at(0, 0, 3), at(0, 4, 3), at(0, 4, 2.4), at(0, 0, 2.4)], at(0, 2, 3), at(0, 2, 2.4), 0.16);
  band("aoT2", [at(0, 0, 3), at(5, 0, 3), at(5, 0, 2.4), at(0, 0, 2.4)], at(2.5, 0, 3), at(2.5, 0, 2.4), 0.16);

  /* the wall planes, for clipping light to them */
  const wallL = [at(0, 0, 0), at(0, 4, 0), at(0, 4, 3), at(0, 0, 3)], wallR = [at(0, 0, 0), at(5, 0, 0), at(5, 0, 3), at(0, 0, 3)];
  defs.push(`<clipPath id="${pre}cL"><path d="${poly(wallL)}"/></clipPath><clipPath id="${pre}cR"><path d="${poly(wallR)}"/></clipPath>`);
  const fl = [at(0, 0, 0), at(5, 0, 0), at(5, 4, 0), at(0, 4, 0)];
  defs.push(`<clipPath id="${pre}cF"><path d="${poly(fl)}"/></clipPath>`);
  // the room's silhouette, so light never spills onto the page
  defs.push(`<clipPath id="${pre}cRoom">${(floor.under + back.under + front.under).split("M").filter((d) => d.trim()).map((d) => `<path d="M${d}"/>`).join("")}</clipPath>`);
  const ellOn = (kind, c, a, b, rx, ry, grad, cls, op = 1) => `<ellipse class="${cls}" cx="${n(a)}" cy="${n(b)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${pre}${grad})"${op < 1 ? ` opacity="${op}"` : ""} transform="matrix(${R.planeMatrix(kind, c).join(" ")})"/>`;

  /* 4. the window: a hill under the sky, stars and the moon at night, the sun's glare by day, and a glint */
  let win = "";
  sh.panes.forEach((p, i) => {
    const F = p.pts.map(([x, y, z]) => { const [u, v] = fr(x, y); return [u, v, z]; });
    const u = F[0][0], v0 = Math.min(...F.map((q) => q[1])), v1 = Math.max(...F.map((q) => q[1])), z0 = Math.min(...F.map((q) => q[2])), z1 = Math.max(...F.map((q) => q[2]));
    const id = `${pre}pane${i}`;
    defs.push(`<clipPath id="${id}"><path d="${R.wpath(p.pts)}"/></clipPath>`);
    const hill = [], N = 8;
    for (let k = 0; k <= N; k++) { const vv = v0 + (v1 - v0) * (k / N); hill.push(at(u, vv, z0 + 0.16 + 0.1 * Math.sin(k * 0.9 + i * 2.1) + 0.06 * Math.sin(k * 2.3))); }
    hill.push(at(u, v1, z0 - 0.05), at(u, v0, z0 - 0.05));
    let s = `<path d="${poly(hill)}" fill="var(--sx-sky-hill)"/>`;
    // a far tree on the hill in the first pane
    if (i === 0) { const [tx, ty] = at(u, v0 + (v1 - v0) * 0.3, z0 + 0.28); s += `<path d="M${n(tx - 0.01 * S)} ${n(ty)}v${n(-0.12 * S)}" stroke="var(--sx-sky-hill)" stroke-width="${n(0.03 * S)}"/><ellipse cx="${n(tx)}" cy="${n(ty - 0.16 * S)}" rx="${n(0.09 * S)}" ry="${n(0.1 * S)}" fill="var(--sx-sky-hill)"/>`; }
    const stars = [];
    for (let k = 0; k < 7; k++) { const vv = v0 + (v1 - v0) * ((k * 0.37 + i * 0.21) % 1), zz = z0 + 0.42 + (z1 - z0 - 0.5) * ((k * 0.61 + i * 0.3) % 1); const [sx, sy] = at(u, vv, zz); stars.push(`<circle cx="${n(sx)}" cy="${n(sy)}" r="${n((k % 3 ? 0.012 : 0.02) * S)}" fill="var(--sx-star)"${k % 2 ? ` class="twinkle"` : ""}/>`); }
    s += `<g class="only-night">${stars.join("")}${i === 1 ? (() => { const [mx, my] = at(u, v0 + (v1 - v0) * 0.62, z1 - 0.28); return `<circle cx="${n(mx)}" cy="${n(my)}" r="${n(0.075 * S)}" fill="var(--sx-star)"/><circle cx="${n(mx + 0.03 * S)}" cy="${n(my - 0.02 * S)}" r="${n(0.065 * S)}" fill="var(--sx-sky-top)"/>`; })() : ""}</g>`;
    // the glint: a pale slanted stripe across the glass, every time
    const g0 = v0 + (v1 - v0) * 0.55, g1 = v0 + (v1 - v0) * 0.75;
    s += `<path d="${poly([at(u, g0, z1), at(u, g1, z1), at(u, g1 - 0.25, z0), at(u, g0 - 0.25, z0)])}" fill="var(--sx-sheen)" opacity=".5"/>`;
    win += `<g clip-path="url(#${id})">${s}</g>`;
  });

  /* lights: where each is, in the frame */
  const find = (id) => nodes.find((q) => q.id === id);
  const lampC = (() => { const b = bbOf([find("lamp").node]); const [u, v] = fr((b[0] + b[3]) / 2, (b[1] + b[4]) / 2); return [u, v]; })();
  const stoveB = bbOf([find("stove").node]), stoveC = (() => { const [a, b] = [fr(stoveB[0], stoveB[1]), fr(stoveB[3], stoveB[4])]; return [(a[0] + b[0]) / 2, Math.max(a[1], b[1])]; })();
  const scr = leaves([find("desk").node]).find((s) => s.polys.some((p) => p.cls === "screen"));
  const scrC = (() => { const b = scr.bb; const [u, v] = fr((b[0] + b[3]) / 2, (b[1] + b[4]) / 2); return [u, v, (b[2] + b[5]) / 2]; })();

  /* 5. light on the walls */
  let wallPools = "";
  wallPools += `<g clip-path="url(#${pre}cL)">${ellOn("L", 0, lampC[1], 1.75, 1.5, 1.25, "gw", "pool on-lamp")}</g>`;
  wallPools += `<g clip-path="url(#${pre}cR)">${ellOn("R", 0, stoveC[0], 0.7, 1.1, 0.9, "gf", "pool on-fire flicker")}${ellOn("R", 0, scrC[0], scrC[2] + 0.2, 0.75, 0.55, "gc", "pool not-day")}</g>`;

  /* 6. string lights along the tops of both walls, their wire caught at even spans */
  let lights = "", lightGlow = "";
  const COLORS = ["sx-bulb", "vb-rose-hi", "vb-water-hi", "vb-marigold-hi", "vb-moss-hi"];
  let bulbN = 0;
  const strand = (kind, a0, a1, step, zTop, sag) => {
    const pt = (a, z) => (kind === "L" ? at(0.03, a, z) : at(a, 0.03, z));
    let wire = "";
    for (let a = a0; a < a1 - 1e-6; a += step) {
      const b = Math.min(a1, a + step), seg = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10; seg.push(pt(a + (b - a) * t, zTop - sag * 4 * t * (1 - t))); }
      wire += "M" + seg.map((q) => `${n(q[0])} ${n(q[1])}`).join("L");
      for (const t of [0.28, 0.72]) {
        const aa = a + (b - a) * t, zz = zTop - sag * 4 * t * (1 - t);
        const [x, y] = pt(aa, zz), c = COLORS[bulbN++ % COLORS.length], rx = 0.034 * S, ry = 0.05 * S;
        const shape = `M${n(x - rx * 0.4)} ${n(y)}h${n(rx * 0.8)}v${n(ry * 0.4)}h${n(-rx * 0.8)}Z`;
        const glass = (fill) => `<ellipse cx="${n(x)}" cy="${n(y + ry * 1.25)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="var(--sx-edge)" stroke-width="${n(R.OUT * 0.6)}"/>`;
        lights += `<path d="${shape}" fill="var(--vb-iron)"/><g class="off-lights">${glass("var(--sx-bulb-off)")}</g><g class="on-lights">${glass(`var(--${c})`)}<ellipse cx="${n(x - rx * 0.3)}" cy="${n(y + ry * 0.95)}" rx="${n(rx * 0.35)}" ry="${n(ry * 0.4)}" fill="var(--sx-bulb-hi)"/></g>`;
        lightGlow += `<circle class="on-lights pool twinkle" cx="${n(x)}" cy="${n(y + ry * 1.3)}" r="${n(0.3 * S)}" fill="url(#${pre}gb)"/>`;
      }
    }
    lights = `<path d="${wire}" fill="none" stroke="var(--sx-edge)" stroke-width="${n(R.FINE * 1.6)}"/>` + lights;
  };
  let L1 = "", G1 = "";
  strand("L", 0.12, 2.12, 0.5, 2.86, 0.12); L1 += lights; G1 += lightGlow; lights = ""; lightGlow = "";
  strand("R", 0.12, 4.12, 0.5, 2.86, 0.12); L1 += lights; G1 += lightGlow;

  /* 7. the rug */
  const rugS = R.drawThing(rug);

  /* 8. light on the floor: the sun's patch through the window by day (long and warm at dusk, pale and cool
     by moonlight), and the pools of the lamp, the fire and the screen */
  let floorLight = "";
  const patch = (dir, cls, fill, op) => {
    let s = "";
    for (const p of sh.panes) {
      const F = p.pts.map(([x, y, z]) => { const [u, v] = fr(x, y); return [u, v, z]; });
      const q = F.map(([u, v, z]) => { const t = z / -dir[2]; return at(u + dir[0] * t, v + dir[1] * t, 0); });
      s += `<path d="${poly(q)}"/>`;
    }
    return `<g class="${cls}" fill="${fill}" opacity="${op}" clip-path="url(#${pre}cF)" filter="url(#${pre}b1)">${s}</g>`;
  };
  floorLight += patch([1, 0.62, -0.95], "only-day", "var(--sx-sun)", 0.7);
  floorLight += patch([1, 0.4, -0.55], "only-dusk", "var(--sx-fire)", 0.32);
  floorLight += patch([1, 0.5, -0.9], "only-night", "var(--sx-cool)", 0.13);
  floorLight += ellOn("floor", 0, lampC[0] + 0.25, lampC[1] - 0.2, 1.7, 1.45, "gw", "pool on-lamp");
  floorLight += ellOn("floor", 0, stoveC[0] - 0.1, stoveC[1] + 0.85, 1.35, 1.0, "gf", "pool on-fire flicker");
  floorLight += ellOn("floor", 0, scrC[0], scrC[1] + 1.2, 0.9, 0.7, "gc", "pool not-day");

  /* 9. every shadow on the floor */
  let shadows = "";
  for (const q of nodes) {
    if (q.shadow !== "floor") continue;
    if (q.feet) { for (const [x, y, rx, ry] of q.feet) shadows += `<ellipse cx="${n(x + 0.05 * S)}" cy="${n(y + 0.01 * S)}" rx="${n(rx * 1.3)}" ry="${n(ry * 1.5)}" fill="var(--sx-shadow)" fill-opacity=".32" filter="url(#${pre}b2)"/><ellipse cx="${n(x)}" cy="${n(y + 0.01 * S)}" rx="${n(rx * 1.05)}" ry="${n(ry * 1.15)}" fill="var(--sx-shadow)" fill-opacity=".62" filter="url(#${pre}b1)"/>`; continue; }
    if (q.sprite) { const [u, v, rx, ry] = q.sprite, [x, y] = at(u, v, 0), [x2, y2] = at(u + 0.15, v + 0.04, 0); shadows += `<ellipse cx="${n(x2)}" cy="${n(y2)}" rx="${n(rx * 1.22 * S)}" ry="${n(ry * 0.9 * S)}" fill="var(--sx-shadow)" fill-opacity=".28" filter="url(#${pre}b2)"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * S)}" ry="${n(ry * 0.6 * S)}" fill="var(--sx-shadow)" fill-opacity=".42" filter="url(#${pre}b1)"/>`; continue; }
    let b = bbOf([q.node]);
    if (q.foot) { const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, h = q.foot / 2; b = [cx - h, cy - h, 0, cx + h, cy + h, b[5]]; }
    shadows += R.footShadow(b, 0, { round: !!q.round });
  }

  /* 10. the things and the figures, in the painter's order, each a <g> with its frame box for the live page */
  const order = sorted(nodes.map((q) => q.node), R.view, R.W, R.D);
  let things = "";
  for (const node of order) {
    const q = nodes.find((x) => x.node === node);
    const d = R.drawThing(node, { under: !node.sprite });
    let pre2 = "";
    if (q.shadow === "top") { const b = bbOf([node]); pre2 += R.footShadow(b, b[2], { round: !!q.round, cast: 0.08, pad: 0.015, contactOp: 0.5, castOp: 0.3 }); }
    if (q.shadow === "wall") pre2 += R.wallShadow(d.under);
    const fb = (() => { const b = node.bb; const a = fr(b[0], b[1]), c = fr(b[3], b[4]); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])].map((v) => Math.round(v * 100) / 100); })();
    things += `<g data-id="${q.id || node.id}" data-fb="${fb.join(" ")}">${pre2}${d.svg}</g>`;
  }

  /* 11. light falling on everything near it (a soft screen of warm or cool light), and the sun's beam */
  let top = "";
  const scrXY = (u, v, z) => at(u, v, z);
  const glowAt = (u, v, z, r, grad, cls) => { const [x, y] = scrXY(u, v, z); return `<circle class="glow-top ${cls}" cx="${n(x)}" cy="${n(y)}" r="${n(r * S)}" fill="url(#${pre}${grad})"/>`; };
  top += glowAt(lampC[0], lampC[1], 1.4, 2.0, "gw", "on-lamp");
  top += glowAt(stoveC[0], stoveC[1] + 0.3, 0.45, 1.6, "gf", "on-fire flicker");
  top += glowAt(scrC[0], scrC[1] + 0.5, scrC[2], 0.9, "gc", "not-day");
  // the beam: from the window's panes down to their patch, faint
  let beam = "";
  for (const p of sh.panes) {
    const F = p.pts.map(([x, y, z]) => { const [u, v] = fr(x, y); return [u, v, z]; });
    const dir = [1, 0.62, -0.95], pts = [...F.map(([u, v, z]) => at(u, v, z)), ...F.map(([u, v, z]) => { const t = z / 0.95; return at(u + dir[0] * t, v + dir[1] * t, 0); })];
    beam += `<path d="${poly(hullOf(pts))}"/>`;
  }
  defs.push(`<linearGradient id="${pre}beam" x1="0" y1="0" x2="1" y2="1">${stop(0, "sx-sun", 0.16)}${stop(1, "sx-sun", 0)}</linearGradient>`);
  const beamS = `<g class="only-day" fill="url(#${pre}beam)">${beam}</g>`;

  /* 12. the near walls, cut to their sill */
  

  const B = R.B, pad = 0.18 * S;
  const vb = [B.x0 - pad, B.y0 - pad - 0.1 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 0.1 * S].map((v) => Math.round(v));
  const body = `<defs>${defs.join("")}</defs>${sh.defs}`
    + `<g class="l-floor">${floor.svg}</g><g class="l-walls">${back.svg}</g><g class="l-ao">${ao}</g><g class="l-window">${win}</g>`
    + `<g class="l-wallpools" clip-path="url(#${pre}cRoom)">${wallPools}</g><g class="l-lights">${L1}</g><g class="l-lightglow">${G1}</g>`
    + `<g class="l-rug">${rugS.svg}</g><g class="l-floorlight" clip-path="url(#${pre}cRoom)">${floorLight}</g><g class="l-shadows">${shadows}</g><g class="l-beam" clip-path="url(#${pre}cRoom)">${beamS}</g>`
    + `<g class="l-things">${things}</g><g class="l-top" clip-path="url(#${pre}cRoom)">${top}</g><g class="l-front">${front.svg}</g>`;
  return { body, vb, lampC, stoveC, scrC };
}

/* the convex hull of points (screen) */
function hullOf(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
export { hullOf };
