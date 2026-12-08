/* Field's outside in the new drawing (WQ10, plans/wq10-phase7-outside.md): the Tent, the Hut, the Bungalow, the Lodge and
   Field headquarters (steps 1 to 5) from outside, drawn by the art's own outsides (art/outside/), on a plot of ground cut
   like a diorama. Every other kind keeps today's outside; the page asks this module only for a step that has the
   drawing, and only through import(), so the chunk is fetched when the outside shows one.

   What the page gets from draw(): the svg's markup, the frame it is drawn in (so a spot's place in percent is the same
   at every width), and the spots and the scaffolding's box in that frame, found from the drawing's own geometry. The
   clock sets day, dusk or night as the inside does; nothing in the drawing moves. The things placed at the Door, the Roof
   and the Yard come in a chunk of their own (loadThings), and are drawn once it is here. */

import { skyAt } from "../sky.js";
import { scaffoldSvg } from "../spots.js";
import { countryFlag } from "../art/kinds.js";
import { setOutsideThings } from "./outside-site.js";

/* the Field steps that have the new drawing: all five. The first four are one drawing (scene/outside.js) told which step
   to lay out; headquarters has its own. */
export const NEW_STEPS = [1, 2, 3, 4, 5];
const STEP_ID = { 1: "tent", 2: "hut", 3: "bungalow", 4: "lodge" };
export const hasNew = (kindId, step) => kindId === "field" && NEW_STEPS.includes(step);

/* The outside is drawn in the stage's own shape (8 by 5), so the spots over it sit at the same percent at every width. */
const STAGE = 8 / 5;
const nameTime = (t) => ({ dawn: "day", day: "day", dusk: "dusk", night: "night" })[skyAt(t).phase];
/* the page knows the season from the clock (quarters/sky.js); the art's own default is summer */
export const seasonNow = (t) => skyAt(t).season || "summer";

/* which of the art's lights are on, by time: the porch from dusk, the rooms as the art's own still has them */
const ON = { day: [], dusk: ["porch", "main", "hall", "deck", "cellar"], night: ["porch", "main", "bunk", "study", "hall", "deck", "cellar"] };
const STATE_ROOMS = ["porch", "main", "bunk", "study", "workshop", "hall", "deck", "cellar"];
const CSS = [
  ...STATE_ROOMS.map((s) => `.ox:not(.s-${s}) .on-${s},.ox.s-${s} .off-${s}{display:none}`),
  ".ox:not(.t-day) .only-day,.ox:not(.t-dusk) .only-dusk,.ox:not(.t-night) .only-night,.ox.t-day .not-day,.ox.t-night .not-night{display:none}",
  ".ox.t-day .pool{opacity:.3}.ox.t-dusk .pool{opacity:.75}",
].join("");

/* The things a person can place at the Door, the Roof and the Yard that the new outside draws (art/outside/outside-things.js,
   a chunk of its own). The vegetable patch is the garden bed the outside always draws, so it needs nothing. */
export const THING_IDS = ["door-plank", "door-arch", "door-beads", "door-bell", "roof-vane", "roof-gorilla", "roof-solar", "roof-dish", "roof-birdhouse",
  "yard-firering", "yard-mailbox", "yard-bike", "yard-barrel", "yard-swing", "yard-sign"];
let thingsP = null, thingsOn = false;
/* The things' chunk, fetched once. Until it is here, the outside is drawn without them. */
export function loadThings() {
  return (thingsP ||= import("./art/outside/outside-things.js").then(async (m) => { await m.ready(); setOutsideThings(m); thingsOn = true; return m; }));
}
export const thingsLoaded = () => thingsOn;

const loaded = {};
/* The modules a step's outside draws with. A failed load is tried again next time. */
export function load(step) {
  if (!NEW_STEPS.includes(step)) return Promise.reject(new Error("no new outside for this step"));
  return (loaded[step] ||= Promise.all([import("./art/outside/scene/lib.js"), step === 5 ? import("./art/outside/scene-hq/outside-hq.js") : import("./art/outside/scene/outside.js")])
    .then(([L, O]) => ({ step, L, O }), (e) => { delete loaded[step]; throw e; }));
}

const r1 = (v) => Math.round(v * 10) / 10;
/* a box in the drawing's units: center and size, from screen points */
const boxOf = (pts, pad = 0) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { cx: r1((x0 + x1) / 2), cy: r1((y0 + y1) / 2), w: r1(x1 - x0 + pad), h: r1(y1 - y0 + pad) };
};

/* The places, found in the drawing's own world (x east, y south, z up) with the renderer's projection (S = 40 pixels a
   floor square): the way in is the door's leaf, the Roof place the long roof west of the chimney, high enough that the
   Country flag's name, shown above its spot, passes under its dot at 390 px. The rest stand round the way in, where they
   are near what they name and a finger can reach each one: a spot is at least 44 px on the page (about 4.4 S across at
   390 px), and the doorway, the path, the flag and the garden bed lie within less than that of each other there. So the
   Door place stands on the path at its gate end and the Country flag just past its cloth's tip, both a spot's width east
   of the way in and a spot's height apart; the Yard place stands a spot's width west of the way in, beside the garden
   bed. No two spots' hit areas meet at 390 or 1280 px (check-quarters, section M). Sizes in units of S; the page widens
   a spot to 44 px. */
const S = 40, APART = 4.6 * S;
function spotsOf(o, step) {
  const pj = o.R.pj;
  /* the Tent's way in is its flap (x 4, y 1.5 to 2.5, 2 high), its roof the canvas over the middle, and its yard the lawn
     south of it; the Hut's roof is the bunk room's wing, nearer the door than the Bungalow's */
  const door = step === 1 ? boxOf([pj(4.1, 1.5, 0), pj(4.1, 2.5, 0), pj(4.1, 2.5, 2.0), pj(4.1, 1.5, 2.0)]) : boxOf([pj(5.25, 0.7, 0), pj(5.25, 1.7, 0), pj(5.25, 1.7, 2.1), pj(5.25, 0.7, 2.1)]);
  const roof = step === 1 ? pj(1.4, 2.0, 3.0) : step === 2 ? pj(-1.8, 2.0, 4.4) : pj(-3.5, 2.0, 4.4), bed = step === 1 ? pj(2.4, 5.7, 0.3) : pj(7.5, 4.4, 0.3);
  /* a step's own small moves, in units of S, where its plot is smaller or wider than the Bungalow's: the Tent's roof clears
     the way in and the flag's name and its yard drops below the way in's name; the Hut's roof clears the flag's name */
  const MOVE = { 1: { roof: [-2.8, -2.4], yard: [0, 0.5] }, 2: { roof: [0, -0.7] } }[step] || {};
  const at = (id, p, w, h) => { const m = MOVE[id] || [0, 0]; return { id, cx: r1(p[0] + m[0] * S), cy: r1(p[1] + m[1] * S), w: r1(w * S), h: r1(h * S) }; };
  return {
    enter: { id: "enter", ...door },
    door: at("door", [door.cx + APART, door.cy - 1.25 * S + APART], 1.5, 1.2),
    roof: at("roof", roof, 3, 1.8),
    yard: at("yard", [door.cx - APART, bed[1]], 2.4, 1.6),
    flag: at("flag", [door.cx + APART, door.cy - 1.25 * S], 1.8, 2.4),
  };
}

/* the frame: the drawing's own box, widened to the stage's shape and kept centered; the Lodge's plot is drawn 100 units
   left of center, so the scaffolding in the right corner stands clear of the Door and the flag beside the way in */
function frameOf(vb, west = 0) {
  let [x, y, w, h] = vb;
  if (w / h < STAGE) { const nw = h * STAGE; x -= (nw - w) / 2; w = nw; } else { const nh = w / STAGE; y -= (nh - h) / 2; h = nh; }
  return [r1(x + west), r1(y), r1(w), r1(h)];
}

const cache = new Map();
/* Build once for a step, a season and a time of day, then lay the spots and the scaffolding on it. */
export function draw(h, { time, mode, season, label, nx = null, fill = 0, flag = null, things = [] }) {
  const { step, L, O } = h, tn = nameTime(time), season2 = season || "summer";
  /* the placed things are drawn once their chunk is here */
  const placed = thingsOn ? things.filter((id) => THING_IDS.includes(id)) : [];
  const key = `${step}|${season2}|${tn}|${mode}|${placed.join(",")}`;
  let c = cache.get(key);
  if (!c) {
    if (cache.size > 6) cache.clear();
    const built = O.buildOutside({ S: 40, season: season2, pre: "o", things: placed, step: STEP_ID[step] }), p = O.paintOutside(built);
    let body = p.body;
    /* the front door shut: the art draws six leaf frames and the page shows one; the shut one is all this needs */
    if (p.doorFrames) body = body.replace(/(<g class="dfs"[^>]*>)<\/g>/, `$1${p.doorFrames[0]}</g>`);
    /* each placed thing is named by its id and its place, as today's outside names them: the art's own group for it, or,
       for a door at headquarters, the door's frame it is drawn in */
    for (const id of placed) {
      const pl = id.split("-")[0], tagged = ` data-q-item="${id}" data-q-place="${pl}"`;
      if (body.includes(`<g data-id="out-${id}"`)) body = body.replace(`<g data-id="out-${id}"`, `<g data-id="out-${id}"${tagged}`);
      else if (pl === "door") body = body.replace('<g class="dfs"', `<g class="dfs"${tagged}`);
    }
    const on = tn === "day" ? [] : ON[tn], cls = ["ox", `t-${tn}`, `m-${mode}`, ...on.map((s) => `s-${s}`)].join(" ");
    const t = L.tokens(mode, tn), vars = L.cssDecl(t, L.usedNames(body + CSS).filter((n) => t[n] != null));
    const vb = frameOf(p.vb, step === 4 ? 100 : 0);
    c = { built, p, body, cls, vars, vb, spots: spotsOf(built, step), flagAt: built.flag };
    cache.set(key, c);
  }
  const [vx, vy, vw, vh] = c.vb;
  let body = c.body;
  /* the Country flag worn flies from the pole in place of the red flag: its cloth, from the page's own flag drawing */
  if (flag) {
    const cloth = (countryFlag(0, 0, flag, undefined) || "").match(/<g class="wave"[\s\S]*<\/g>(?=<\/g>$)/);
    if (cloth) {
      const [fx, fy] = c.flagAt, H = 0.55 * S, k = H / 10.5;
      body = body.replace(h.O.flagAt(fx, fy, S), `<g data-q-fixed="country-flag" transform="translate(${r1(fx - 0.7 * k)} ${r1(fy - H + 31 * k)}) scale(${Math.round(k * 1000) / 1000})">${cloth[0]}</g>`);
    }
  }
  const sp = c.spots, list = [sp.enter, sp.door, sp.roof, sp.yard, sp.flag].map((s) => ({ ...s, cx: r1(s.cx - vx), cy: r1(s.cy - vy) }));
  /* the scaffolding for the next step stands beside the plot, in the frame's free corner at the right, at a quarter of a
     house's height; scaffoldSvg draws in a box 38 by 52 and is scaled to it */
  const sw = r1(vw * 0.1), sk = sw / 38, sc = { x: r1(vw * 0.885), y: r1(vh * 0.64), w: sw, h: r1(52 * sk) };
  const scaf = nx ? `<g transform="translate(${r1(sc.x + vx)} ${r1(sc.y + vy)}) scale(${Math.round(sk * 1000) / 1000})">${scaffoldSvg({ x: 0, y: 0, w: 38, h: 52 }, fill)}</g>` : "";
  const svg = `<svg class="quarters-outside__svg quarters-outside__svg--iso" xmlns="http://www.w3.org/2000/svg" viewBox="${c.vb.join(" ")}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}"${placed.length ? ` data-things="${placed.join(" ")}"` : ""}><style>${CSS}</style>`
    + `<g class="${c.cls}" style="${c.vars}">${body}</g>${scaf}</svg>`;
  return { svg, of: { w: vw, h: vh }, geo: { spots: list, scaffold: sc } };
}
