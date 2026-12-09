/* The pictures the bake cannot hold, drawn in the page (plans/world.md, phase 2, part 3): the pet, from the person's own looks
   and the clock; the things drawn from the person's record (the trophies on a shelf, the books, the desk lamp lit, the desk
   with its keyboard, the drawings of practice on the walls); and the art's centerpiece with the piece the clock chose. The art draws it as the house did (quarters/iso/pets.js: the home from the kit's solids, the pet a flat
   figure in it); the kit's render() makes it SVG, and its colors are written into the picture, since a picture made into a
   bitmap cannot read the page's custom properties. The scene (scene.js, opts.pictures) makes the bitmap.

   Loaded with the room; each drawing's art is a chunk of its own, fetched when it is first wanted. Written fresh for the site. */

import { render } from "../quarters/iso/art/kit.js";
import { originOf, project } from "../quarters/iso/camera.js";

const NAME = /var\(--([a-zA-Z0-9_-]+)/g;

/* the custom properties an SVG uses, written onto it from the tokens element; own holds the ones the drawing sets itself */
function withColors(svg, tokens, own = "") {
  const cs = getComputedStyle(tokens), mine = new Set([...own.matchAll(/--([a-zA-Z0-9_-]+)\s*:/g)].map((m) => m[1])), seen = new Set(), list = [];
  const visit = (text) => {
    for (const m of text.matchAll(NAME)) {
      const n = m[1];
      if (seen.has(n)) continue;
      seen.add(n);
      if (mine.has(n)) continue;
      const v = cs.getPropertyValue(`--${n}`).trim();
      if (v) { list.push(`--${n}:${v}`); visit(v); }
    }
  };
  visit(svg); visit(own);
  const style = [...list, own].filter(Boolean).join(";").replace(/"/g, "'");
  return svg.replace("<svg ", `<svg style="${style}" `);
}

/* a node of the kit's solids drawn alone, with its flat sprite (a pet) put in its place in the depth order, as house.js does */
function nodeSvg(node, { step, view, S, tokens, under = "", over = "" }) {
  const { W, D } = originOf(step);
  const rn = render({ W, D, floor: [], back: [], ground: [], solids: [node] }, { view, S });
  let svg = rn.svg;
  /* what lies under the node's drawing and over it, in the same projection (the art's picture and its light's wash) */
  if (under) svg = svg.replace(/(<svg [^>]*><g[^>]*>)/, `$1${under}`);
  if (over) svg = svg.replace(/<\/g><\/svg>$/, `${over}</g></svg>`);
  const sp = node.sprite;
  if (sp) {
    const mark = new RegExp(`<path d="[^"]*" fill="var\\(--${sp.mark}\\)" stroke="none"/>`), m = mark.exec(svg);
    const [px, py] = project(step, view, S)(...sp.at), flat = sp.svg(px, py);
    svg = m ? svg.slice(0, m.index) + flat + svg.slice(m.index + m[0].length) : svg.replace(/<\/g><\/svg>$/, `${flat}</g></svg>`);
  }
  if (node.defs) svg = svg.replace(/(<svg [^>]*>)/, `$1${node.defs}`);
  const vb = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!vb) return null; // nothing of it faces this view (a drawing on the far side of a wall)
  return { svg: withColors(svg, tokens, node.vars || ""), left: Number(vb[1]), top: Number(vb[2]) };
}

/* the house's order of trophies on a shelf (house.js KINDS_ROW): a shelf holds the first three */
const KINDS_ROW = ["cup", "plaque", "medal", "cup", "medal", "plaque", "cup", "medal"];
const SHELVES = { "shelf-bamboo": "shelfBamboo", "shelf-crate": "shelfCrate", "shelf-brass": "shelfBrass", "shelf-glass": "shelfGlass" };
let specs = null;
const loadSpecs = () => (specs ||= Promise.all([import("../quarters/iso/art/hero.js"), import("../quarters/iso/art/things.js"), import("../quarters/iso/art/things-switch.js"), import("../quarters/iso/art/kit.js")])
  .then(([H, T, W, K]) => ({ H, T, W, K })));
let keyboards = null;
/* the desk as the house draws it (house.js: bare, from the Hut with the keyboard chosen for it, in the Tent with a cup when
   a trophy is won), its parts in the desk's own frame, then turned and set where it stands */
async function deskNode(it, state, ctx, step) {
  const { H, K } = await loadSpecs(), spec = H.HERO.desk, parts = [spec.build({ lamp: false, keyboard: false, thing: false })];
  let vars = "";
  if (step >= 3 && state.keyboard) {
    keyboards ||= import("../quarters/iso/keyboards.js");
    const KB = await keyboards, ks = H.DESK_SPOTS.keyboard;
    const items = KB.draw({ x: ks[0], y: ks[1], z: K.DESK_SURFACE, view: ctx.view, W: ctx.W, D: ctx.D, S: ctx.S, mode: ctx.mode, time: state.time || "day", keyboard: state.keyboard });
    if (items && items.length) { parts.push(...items); vars = items.vars || ""; }
  }
  if (step === 1 && state.trophies > 0) { const cup = H.cupSolid(1.75, 0.95, K.DESK_SURFACE, 0.9, {}); cup.shadow = true; parts.push(cup); }
  if (parts.length === 1) return null; // the baked desk is this one
  const g = K.group(parts, { id: "desk", shadow: [0, 0, spec.w, spec.d] });
  g.shadow = true;
  const node = K.place(g, it.r, spec.w, spec.d, it.x, it.y);
  if (vars) node.vars = vars;
  return node;
}

/* the art's picture as a data address: a picture drawn into a bitmap cannot fetch one of its own */
const hrefs = new Map();
const dataHref = (href) => {
  if (!hrefs.has(href)) hrefs.set(href, fetch(href).then((r) => (r.ok ? r.blob() : null)).then((b) => b && new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(null); fr.readAsDataURL(b); })).catch(() => null));
  return hrefs.get(href);
};
let center = null;
/* the art's centerpiece: its frame and light, with the piece the clock chose laid in the opening (house.js, the Art place) */
async function artPicture(it, state, { step, view, S, tokens }) {
  const a = state.art;
  if (!a || !a.href) return null;
  center ||= import("../quarters/iso/art/centerpiece.js");
  const C = await center, spec = C.centerSpec(a.frame), night = !!a.night, href = await dataHref(a.href);
  if (!href) return null;
  const { W, D } = originOf(step), node = spec.draw(it.x, it.y, 0, { z: it.z, on: night, view, W, D });
  const cp = C.artSvg({ pj: project(step, view, S), pre: "wa", frame: spec.frame, a0: it.x, z: it.z, y0: it.y, pieces: [{ id: a.piece, href }], night });
  const blur = night && cp.over ? `<defs><filter id="wab2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${Math.round(0.07 * S * 10) / 10}"/></filter></defs>` : "";
  return nodeSvg(node, { step, view, S, tokens, under: cp.under, over: blur + (cp.over || "") });
}
/* a thing the bake drew bare, drawn with the person's record: what the house's drawing asks of it (house.js) */
async function stateNode(it, state, ctx, step) {
  if (it.id === "hero-desk") return deskNode(it, state, ctx, step);
  const { H, T, W } = await loadSpecs(), at = [it.x, it.y, it.r, { ...ctx, z: it.z }];
  if (SHELVES[it.id]) return H.HERO[SHELVES[it.id]].draw(...at.slice(0, 3), { ...at[3], set: KINDS_ROW.slice(0, Math.min(3, Math.max(0, Math.round(state.trophies || 0)))) });
  if (it.id === "bookcase") { const shelves = Math.max(1, Math.min(4, Math.ceil(Math.max(0, Math.round(state.books || 0)) / 7))); return T.THINGS.bookcase.draw(...at.slice(0, 3), { ...at[3], shelves, h: Math.round((0.22 + 0.62 * shelves) * 100) / 100 }); }
  if (it.id === "desk-lamp") return W.SWITCH_THINGS["desk-lamp"].draw(...at.slice(0, 3), { ...at[3], on: !!state.lampOn });
  return null;
}

/* ---- the drawings of practice on a wall (catalog things tile-*): the house's onWall2D, laid on the wall at the thing's spot ---- */
const HEX = { "#fff": "var(--q-paper)", "#ffffff": "var(--q-paper)", "#000": "var(--q-ink)", "#111111": "var(--q-ink)" };
const noHex = (s) => s.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (m, a, c) => `${a}="${HEX[c.toLowerCase()] || "var(--q-ink)"}"`);
const BEST_CAP = { 1: 1, 2: 3, 3: 4, 4: 6, 5: 8 };   // house.js: the bests a step has room for, less its trophies
let tiles = null;
const loadTiles = () => (tiles ||= Promise.all([import("../quarters/art/items.js"), import("../quarters/art/kit.js"), import("../quarters/iso/art/finishes.js"), import("../quarters/iso/art/things-lib.js")])
  .then(([I, K, F, L]) => ({ I, K, F, L })));

/* the ids of the room's things a record has nothing for (all of them with no record): no piece of art chosen, no calendar
   (a visit to a page that hides its activity), no mission today, the bests past what the shelf leaves room for. The page leaves these out of the room (room-page.js). */
export function leftOut(state, step) {
  if (!state) return ["art-center", "tile-picture", "tile-calendar", "tile-mission", ...Array.from({ length: 8 }, (_, i) => `tile-best-${i}`)];
  const out = [];
  if (!state.art || !state.art.href) out.push("art-center");
  if (!state.calendar) out.push("tile-calendar");
  if (!state.mission) out.push("tile-mission");
  const free = Math.max(0, (BEST_CAP[step] || 0) - Math.round(state.trophies || 0)), n = Math.min(free, (state.bests || []).length);
  for (let i = n; i < 8; i++) out.push(`tile-best-${i}`);
  return out;
}

async function tileNode(it, state, { view, W, D, S, step }) {
  const { I, K, F, L } = await loadTiles(), id = it.id.slice(5);
  let content = null, tw = 48, th = 48;
  if (id === "picture") {
    tw = 42; th = 46;
    const inner = `<g transform="translate(-128.5 -62)">${state.picture != null ? state.picture : K.markAt(133, 66, 32)}</g>`;
    content = `<g>${K.sh(K.rect(0, 0, 42, 46, 2), "woodDark", { lo: [2, 2], hi: [1.2, 1.2] })}<path d="${K.rect(4.5, 4.5, 33, 37)}" fill="var(--q-paper)"/>${inner}</g>`;
  } else if (id === "calendar") content = I.calendarArt(state.calendar || {});
  else if (id === "mission") content = state.mission ? I.missionArt(state.mission) : null;
  else if (/^best-\d$/.test(id)) { const b = (state.bests || [])[Number(id.slice(5))]; content = b ? I.bestArt(b) : null; }
  if (!content) return null;
  const side = ["N", "E", "S", "W"][it.r], bb = it.bb, axis = side === "N" || side === "S" ? "x" : "y";
  const a0 = axis === "x" ? bb[0] : bb[1], wdt = axis === "x" ? bb[3] - bb[0] : bb[4] - bb[1], z0 = bb[2], hgt = wdt * th / tw, z1 = z0 + hgt;
  const cw = side === "N" ? bb[1] + 0.012 : side === "S" ? bb[4] - 0.012 : side === "W" ? bb[0] + 0.012 : bb[3] - 0.012;
  const pj = project(step, view, S), P0 = axis === "x" ? [a0, cw] : [cw, a0], P1 = axis === "x" ? [a0 + wdt, cw] : [cw, a0 + wdt];
  const left = pj(P0[0], P0[1], 3)[0] <= pj(P1[0], P1[1], 3)[0] ? P0 : P1;
  const M = F.planeMatrix(axis, view, S, W, D, left), k = wdt / tw, pid = `wt${it.id}`;
  const defs = `<defs><pattern id="${pid}" width="${tw}" height="${th}" patternUnits="userSpaceOnUse" patternTransform="matrix(${[M[0] * k, M[1] * k, 0, S * k, M[4], M[5] + S * (3 - z1)].map((v) => Math.round(v * 1000) / 1000).join(" ")})"><g>${noHex(content)}</g></pattern></defs>`;
  const pts = axis === "x" ? [[a0, cw, z0], [a0 + wdt, cw, z0], [a0 + wdt, cw, z1], [a0, cw, z1]] : [[cw, a0, z0], [cw, a0 + wdt, z0], [cw, a0 + wdt, z1], [cw, a0, z1]];
  const n = side === "N" ? [0, 1, 0] : side === "S" ? [0, -1, 0] : side === "W" ? [1, 0, 0] : [-1, 0, 0], mat = `url(#${pid})`;
  const node = L.leaf([{ pts, n, mat: [mat, mat, mat] }], { id: it.id });
  node.defs = (node.defs || "") + defs;
  return node;
}

/* opts.pictures for openScene: the pet placed, in its home, drawn at the thing's spot, and the things drawn from the person's
   record (state: room-page.js o.state). pet: { animal, look, asleep } from the person's profile (engine/quarters.js
   petInPlace, petAsleep), or a function of the id giving it. */
export function makePictures({ tokens, step, petOf, state = null }) {
  let pets = null;
  return async (it, { view, S, mode, grid }) => {
    if (it.state) {
      if (!state) return null;
      const { W, D } = originOf(step), node = await stateNode(it, state, { view, W, D, S, mode }, step);
      return node ? nodeSvg(node, { step, view, S, tokens }) : null;
    }
    if (it.id === "art-center") return state ? artPicture(it, state, { step, view, S, tokens }) : null;
    if (/^tile-/.test(it.id)) {
      if (!state) return null;
      const { W, D } = originOf(step), node = await tileNode(it, state, { view, W, D, S, step });
      return node ? nodeSvg(node, { step, view, S, tokens }) : null;
    }
    if (!/^animal-/.test(it.id)) return null;
    const pet = typeof petOf === "function" ? petOf(it.id) : petOf;
    if (!pet) return null;
    pets ||= import("../quarters/iso/pets.js");
    const P = await pets, rm = grid.rooms.find((r) => r.id === it.room) || grid.rooms[0];
    const node = P.draw({ id: it.id, at: [it.x, it.y], fit: [it.bb[3] - it.bb[0], it.bb[4] - it.bb[1]], room: rm, view, S, mode, pet });
    return node ? nodeSvg(node, { step, view, S, tokens }) : null;
  };
}
