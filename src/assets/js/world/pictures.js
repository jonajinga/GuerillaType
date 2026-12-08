/* The pictures the bake cannot hold, drawn in the page (plans/world.md, phase 2, part 3): the pet, from the person's own looks
   and the clock. The art draws it as the house did (quarters/iso/pets.js: the home from the kit's solids, the pet a flat
   figure in it); the kit's render() makes it SVG, and its colors are written into the picture, since a picture made into a
   bitmap cannot read the page's custom properties. The scene (scene.js, opts.pictures) makes the bitmap.

   Loaded only when a pet is placed: its art is a chunk of its own. Written fresh for the site. */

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
function nodeSvg(node, { step, view, S, tokens }) {
  const { W, D } = originOf(step);
  const rn = render({ W, D, floor: [], back: [], ground: [], solids: [node] }, { view, S });
  let svg = rn.svg;
  const sp = node.sprite;
  if (sp) {
    const mark = new RegExp(`<path d="[^"]*" fill="var\\(--${sp.mark}\\)" stroke="none"/>`), m = mark.exec(svg);
    const [px, py] = project(step, view, S)(...sp.at), flat = sp.svg(px, py);
    svg = m ? svg.slice(0, m.index) + flat + svg.slice(m.index + m[0].length) : svg.replace(/<\/g><\/svg>$/, `${flat}</g></svg>`);
  }
  if (node.defs) svg = svg.replace(/(<svg [^>]*>)/, `$1${node.defs}`);
  const vb = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
  return { svg: withColors(svg, tokens, node.vars || ""), left: Number(vb[1]), top: Number(vb[2]) };
}

/* the house's order of trophies on a shelf (house.js KINDS_ROW): a shelf holds the first three */
const KINDS_ROW = ["cup", "plaque", "medal", "cup", "medal", "plaque", "cup", "medal"];
const SHELVES = { "shelf-bamboo": "shelfBamboo", "shelf-crate": "shelfCrate", "shelf-brass": "shelfBrass", "shelf-glass": "shelfGlass" };
let specs = null;
const loadSpecs = () => (specs ||= Promise.all([import("../quarters/iso/art/hero.js"), import("../quarters/iso/art/things.js"), import("../quarters/iso/art/things-switch.js")])
  .then(([H, T, W]) => ({ H, T, W })));
/* a thing the bake drew bare, drawn with the person's record: what the house's drawing asks of it (house.js) */
async function stateNode(it, state, ctx) {
  const { H, T, W } = await loadSpecs(), at = [it.x, it.y, it.r, { ...ctx, z: it.z }];
  if (SHELVES[it.id]) return H.HERO[SHELVES[it.id]].draw(...at.slice(0, 3), { ...at[3], set: KINDS_ROW.slice(0, Math.min(3, Math.max(0, Math.round(state.trophies || 0)))) });
  if (it.id === "bookcase") { const shelves = Math.max(1, Math.min(4, Math.ceil(Math.max(0, Math.round(state.books || 0)) / 7))); return T.THINGS.bookcase.draw(...at.slice(0, 3), { ...at[3], shelves, h: Math.round((0.22 + 0.62 * shelves) * 100) / 100 }); }
  if (it.id === "desk-lamp") return W.SWITCH_THINGS["desk-lamp"].draw(...at.slice(0, 3), { ...at[3], on: !!state.lampOn });
  return null;
}

/* opts.pictures for openScene: the pet placed, in its home, drawn at the thing's spot, and the things drawn from the person's
   record (state: { trophies, books, lampOn }). pet: { animal, look, asleep } from the person's profile (engine/quarters.js
   petInPlace, petAsleep), or a function of the id giving it. */
export function makePictures({ tokens, step, petOf, state = null }) {
  let pets = null;
  return async (it, { view, S, mode, grid }) => {
    if (it.state) {
      if (!state) return null;
      const { W, D } = originOf(step), node = await stateNode(it, state, { view, W, D });
      return node ? nodeSvg(node, { step, view, S, tokens }) : null;
    }
    if (!/^animal-/.test(it.id)) return null;
    const pet = typeof petOf === "function" ? petOf(it.id) : petOf;
    if (!pet) return null;
    pets ||= import("../quarters/iso/pets.js");
    const P = await pets, rm = grid.rooms.find((r) => r.id === it.room) || grid.rooms[0];
    const node = P.draw({ id: it.id, at: [it.x, it.y], room: rm, view, S, mode, pet });
    return node ? nodeSvg(node, { step, view, S, tokens }) : null;
  };
}
