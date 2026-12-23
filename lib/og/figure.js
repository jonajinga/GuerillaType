/* A person's figure for a game: their picture and what they wear, standing,
   seen from a side, from the front or from behind. A DRAFT (December 23,
   2026): no page uses it yet. plans/keep-the-fire.md, section 21a, and
   plans/crew-game.md, section 8, say what the games need of it.

   One call serves every game, so no game cuts a figure of its own:

     figureSvgWith(headOf, { who, face, band, worn, view, turn, crop, ink, paper, lit })

   headOf: the function that draws a head with what is worn. Pass outfitSvg
   (lib/og/outfit.js, every item at hand) or the lazy one (outfit-lazy.js).
   view: "side" (the whole mark as it is, walking), "front", or "back".
   turn: "right" or "left"; the drawing is mirrored for left.
   crop: "whole", or "bust" for a head and shoulders (a window, a table row).
   lit:  a color for the side the light is on, where a stage has a light.
         Left out, the figure is ink and paper alone, as everywhere else.
   plainBelow: a size in pixels; a figure asked for smaller than this is
         drawn with nothing worn, since nothing worn reads that small.

   It returns { svg, box, points }: the box is [x, y, width, height] in the
   drawing's own units, and points are head (its middle), hand (where a
   thing is thrown from) and feet (where it stands), in the same units.

   WHAT IS WORN SHOWS IN EVERY VIEW. Every item is drawn for the head as the
   Supply Depot draws it. From the front the head looks to one side; from
   behind it looks back over the shoulder. So an item never vanishes and
   never needs a second drawing, though an item may be given one later.

   WHAT ONE COSTS. Making the text of a figure takes well under a
   thousandth of a second, but the text is 15 to 40 thousand characters and
   a browser takes several thousandths of a second to turn it into a
   picture. A stage that shows many should draw each once into memory and
   lay that down each frame, not draw the figure again.

   WHAT IS NOT DONE. Only the gorilla has a body; the other characters are
   given the same body here, which is wrong for the orangutan's hair. A
   mirrored figure mirrors a flag and any letters on what is worn. */
import { MARK_HEAD, MARK_BANDANA, MARK_KEYBOARD, MARK_KEYS, bandanaById, BANDANAS } from "./picture.js";

export const FIGURE_VIEWS = Object.freeze(["side", "front", "back"]);
const HEAD = { cx: 338, cy: 158, r: 88 }, MID = 256, FOOT = 456;
/* The body, sitting up, from the front and from behind: one outline. */
const TORSO = "M256,190 C328,190 370,228 372,298 C373,340 386,398 373,440 C367,457 340,459 310,457 L202,457 C172,459 145,457 139,440 C126,398 139,340 140,298 C142,228 184,190 256,190 Z";
const RIM = "M372,298 C373,340 386,398 373,440 C371,447 364,452 356,455 C366,420 360,350 358,300 C356,250 330,214 300,200 C344,212 371,246 372,298 Z";

const strip = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect fill="[^"]*" x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"\/>/, "");

export function figureSvgWith(headOf, opts = {}) {
  const view = FIGURE_VIEWS.includes(opts.view) ? opts.view : "side", left = opts.turn === "left", bust = opts.crop === "bust";
  const ink = opts.ink || "var(--pic-ink, #111)", paper = opts.paper || "var(--pic-paper, #fff)", lit = opts.lit || "";
  const band = (bandanaById(opts.band) || BANDANAS[0]).color || ink, worn = opts.show === false || (opts.plainBelow && Number(opts.size) < opts.plainBelow) ? [] : Array.isArray(opts.worn) ? opts.worn : [];
  /* The head, with what is worn, in the mark's own place. */
  const head = strip(headOf({ who: opts.who, face: opts.face, band: opts.band, worn, size: 200, ink, paper, cut: "head", seed: opts.seed || "fig" }));
  const line = (d, w = 4) => `<path fill="none" stroke="${paper}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const rim = lit ? `<path data-part="lit" fill="${lit}" d="${RIM}"/>` : "";
  let body, at, points, box;
  if (view === "side") {
    const fill = (cls) => (cls === "ink" ? ink : cls === "band" ? band : paper);
    body = [...MARK_HEAD.filter(([id]) => id === "body"), ...MARK_BANDANA.filter(([id]) => id.startsWith("tail")), ...MARK_KEYBOARD].map(([id, cls, d]) => `<path data-part="${id}" fill="${fill(cls)}" d="${d}"/>`).join("")
      + MARK_KEYS.map(([x, y, w, h]) => `<rect fill="${ink}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("")
      + (lit ? `<path data-part="lit" fill="${lit}" d="M398,250 C408,300 404,380 396,440 L386,440 C394,380 396,300 388,252 Z"/>` : "") + head;
    points = { head: [HEAD.cx, HEAD.cy], hand: [392, 300], feet: [MID, FOOT] }; box = [92, 44, 334, 412];
  } else {
    at = [MID - HEAD.cx + 6, 148 - HEAD.cy];
    const placed = `<g data-part="head-at" transform="translate(${at[0]} ${at[1]})">${head}</g>`;
    if (view === "front") {
      /* The G board held before the chest, a hand at each end. */
      const keys = [0, 1, 2, 3, 4].map((i) => `<rect fill="${ink}" x="${191 + i * 27}" y="307" width="20" height="16" rx="3"/>`).join("") + `<rect fill="${ink}" x="191" y="331" width="26" height="18" rx="3"/><rect fill="${ink}" x="224" y="331" width="68" height="18" rx="3"/><rect fill="${ink}" x="299" y="331" width="20" height="18" rx="3"/>`;
      body = `<path data-part="body" fill="${ink}" d="${TORSO}"/>${rim}${placed}`
        + line("M150,286 C136,326 146,356 176,362", 4) + line("M362,286 C376,322 368,350 338,356", 4)
        + `<g data-part="keyboard" transform="rotate(-5 256 330)"><rect fill="${paper}" x="178" y="296" width="156" height="64" rx="12"/>${keys}</g>`
        + `<ellipse fill="${ink}" cx="182" cy="356" rx="19" ry="15"/><ellipse fill="${ink}" cx="332" cy="344" rx="19" ry="15"/>` + line("M172,350 L176,362 M182,348 L185,361 M192,350 L193,361", 2.4) + line("M322,338 L324,350 M332,336 L333,349 M342,338 L342,349", 2.4)
        + line("M176,452 C182,438 204,436 214,450", 3.4) + line("M298,450 C308,436 330,438 336,452", 3.4);
      points = { head: [MID + 6, 148], hand: [332, 344], feet: [MID, FOOT] };
    } else {
      /* From behind: the board slung across the back, the head turned to look over the shoulder. */
      body = `<path data-part="body" fill="${ink}" d="${TORSO}"/>${rim}`
        + `<g data-part="keyboard" transform="rotate(24 256 322)"><rect fill="${paper}" x="186" y="290" width="140" height="62" rx="12"/><rect fill="none" stroke="${ink}" stroke-width="3" x="196" y="300" width="120" height="42" rx="6"/></g>`
        + line("M334,214 C300,262 232,356 168,420", 7) + line("M214,236 C200,262 204,284 220,296", 3.4) + line("M256,372 L256,430", 3.4)
        + placed + `<path data-part="shoulder" fill="${ink}" d="M150,262 C150,222 190,204 236,206 C262,208 280,222 284,244 C250,236 196,240 150,262 Z"/>`
        + line("M176,452 C182,440 204,438 214,450", 3.4) + line("M298,450 C308,438 330,440 336,452", 3.4);
      points = { head: [MID + 6, 148], hand: [372, 330], feet: [MID, FOOT] };
    }
    box = [116, 36, 280, 426];
  }
  if (bust) { const [hx, hy] = points.head; box = [hx - 104, hy - 110, 208, 208]; }
  const flip = (p) => [box[0] * 2 + box[2] - p[0], p[1]];
  if (left) { body = `<g transform="translate(${box[0] * 2 + box[2]} 0) scale(-1 1)">${body}</g>`; points = { head: flip(points.head), hand: flip(points.hand), feet: flip(points.feet) }; }
  const a11y = opts.label ? `role="img" aria-label="${String(opts.label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : `aria-hidden="true" focusable="false"`;
  const size = Math.max(8, Math.round(Number(opts.size) || box[3]));
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${Math.round((size * box[2]) / box[3])}" height="${size}" data-figure="${view}" ${a11y}>${body}</svg>`, box, points };
}
