/* A person's figure for a game: their picture and what they wear, standing,
   seen from a side, from the front or from behind. A DRAFT (December 23,
   2026): no page uses it yet. plans/keep-the-fire.md, section 21a, and
   plans/crew-game.md, section 8, say what the games need of it.

   One call serves every game, so no game cuts a figure of its own:

     figureSvgWith(headOf, { who, face, band, worn, view, pose, lean, turn, crop, ink, paper, lit, frame, dark, litFrom })

   headOf: the function that draws a head with what is worn. Pass outfitSvg
   (lib/og/outfit.js, every item at hand) or the lazy one (outfit-lazy.js).
   view: "side" (the whole mark as it is, walking), "front", or "back".
   pose: from the front or behind, "sit" (the board in its hands, or slung)
         or "throw" (one arm raised; points.hand is that hand). From a
         side, "pull": standing braced on a rope that runs the way it faces,
         both hands on it, the board slung on its back. `lean` is how far it
         leans back from the rope, in degrees, 0 to 40; the feet stay where
         they are and points.hands, where the rope is held, moves with it.
         This body is drawn in the character's own fur, so every character
         has it.
   turn: "right" or "left"; the drawing is mirrored for left.
   crop: "whole", or "bust" for a head and shoulders (a window, a table row).
         A bust's box holds the whole of what is worn round the head.
   body: false gives the head and what is worn and nothing else: no torso,
         arms, legs or board. For a game that draws a body of its own and
         lays the head over it.
   lit:  a color for the side the light is on, where a stage has a light.
         Left out, the figure is ink and paper alone, as everywhere else.
   frame: a person's own body, as its value ("b1:oak:...", lib/og/
         body-record.js) or "" for the plain one. Read only from the front,
         whole, and with a body: there the person's body stands in place of
         the sitting figure, in their own build, coat, and stance, or with
         one arm up for "throw" (for "pull", a side's pose, it stands). It is
         drawn in one frame, FRAME_BOX, the same for every body, with the
         feet at [0, 0] turned either way. Such a figure also returns `grow`,
         FRAME_GROW: how much taller a game must draw it than the old
         figure, since the frame is mostly room. It returns head, hand, and
         feet, and no `hands`; and `fit`, this body's own room in the frame,
         for a game to cut a kept picture to. A game reads box, grow, and
         fit from the result and never copies FRAME_BOX or FRAME_GROW, which
         may change. With `body: false`, a bust, a side, or a back,
         a frame changes nothing. With no frame, nothing here has changed.
   dark: read only with a frame: whether the stage is a dark ground, so
         that a coat is its pale fur and not its deep one.
   litFrom: read only with a frame and `lit`: "right" or "left", the side
         the stage's light stands. The light is then one rim along the
         figure's outline on that side. litStrength, 0 to 1, is how strong.
   plainBelow: a size in pixels; a figure asked for smaller than this is
         drawn with nothing worn, since nothing worn reads that small.

   It returns { svg, box, points }: the box is [x, y, width, height] in the
   drawing's own units, and points are head (its middle), hand (where a
   thing is thrown from) and feet (where it stands), in the same units.

   WHAT IS WORN SHOWS IN EVERY VIEW. Every item is drawn for the head as the
   Supply Depot draws it. From the front the head looks to one side; from
   behind it looks back over the shoulder. So an item never needs a second
   drawing, though one may be given it later.

   WHERE A WORN THING LIES, BY VIEW. One table, SLOTS, by the first word of
   an item's id, not item by item. What is carried on the back ("back",
   "flag") lies under the body from the front and from a side. From behind,
   what is on the back lies over the body, and a flag stays on its pole. What hangs on the chest ("neck") is hidden from behind.
   What bears a flag or letters ("flag") is not mirrored when the figure is
   turned left.

   WHAT ONE COSTS. Making the text of a figure takes well under a
   thousandth of a second, but the text is 15 to 40 thousand characters and
   a browser takes several thousandths of a second to turn it into a
   picture. A stage that shows many should draw each once into memory and
   lay that down each frame, not draw the figure again.

   WHAT IS NOT DONE. Only the gorilla has a body of its own. The other
   characters borrow it, in their own fur's color, from the front and from
   behind; from a side they have one only when pulling. A country's flag chosen as a
   picture's own is still mirrored with the figure. Before the site uses
   this, a gate must draw every item in the Supply Depot in every view and
   find nothing missing and nothing outside its box. */
import { bodyFigureSvgWith } from "./body-figure.js";
import { MARK_HEAD, MARK_BANDANA, MARK_KEYBOARD, MARK_KEYS, bandanaById, BANDANAS } from "./picture.js";
import { bandInColor } from "./dye.js";

export const FIGURE_VIEWS = Object.freeze(["side", "front", "back"]);
export const FIGURE_POSES = Object.freeze(["sit", "throw", "pull"]);
export const MOST_LEAN = 40;
/* The frame of a person's own body in a game (the `frame` option): one box
   for every build, kind, shape, stance, and thing worn, even about the
   feet, which stand at [0, 0]. npm run figure holds that every body fits. */
export const FRAME_BOX = Object.freeze([-384, -900, 768, 914]);
/* A framed figure says so itself: it returns `grow`, this number, beside
   its box and points. It is how much taller a game draws a framed figure than it drew the old one,
   so that a body of the plain build stands about as tall as the old figure
   sat: the frame is mostly room for the tallest build and what it wears. */
export const FRAME_GROW = 2.08;
/* Where a worn thing lies, by the first word of its id. */
export const SLOTS = Object.freeze({ back: { on: "back" }, flag: { on: "pole", keepsItsHand: true }, neck: { on: "chest" } });
const HEAD = { cx: 338, cy: 158, r: 88 }, MID = 256, FOOT = 456, HAIR = "#B0521F";
const TORSO = "M190,214 C214,198 298,198 322,214 C346,238 348,300 338,356 C332,402 316,426 256,428 C196,426 180,402 174,356 C164,300 166,238 190,214 Z";

const strip = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect fill="[^"]*" x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"\/>/, "");
/* Take every worn piece of one slot out of a head's drawing: the text without
   them, and the pieces. A piece is a <g data-gear="..."> and all inside it. */
function lift(svg, slot) {
  const out = []; let rest = svg, from = 0;
  for (;;) { const i = rest.indexOf(`<g data-gear="${slot}-`, from); if (i < 0) break; let depth = 0, j = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[0] === "</g>" ? -1 : 1; if (!depth) { j = m.index + 4; break; } } if (j <= i) { from = i + 1; continue; } out.push(rest.slice(i, j)); rest = rest.slice(0, i) + rest.slice(j); from = i; }
  return [rest, out.join("")];
}

let lights = 0;
const f1 = (n) => String(Math.round(n * 10) / 10);
export function figureSvgWith(headOf, opts = {}) {
  const view = FIGURE_VIEWS.includes(opts.view) ? opts.view : "side", pose = FIGURE_POSES.includes(opts.pose) ? opts.pose : "sit", left = opts.turn === "left", bust = opts.crop === "bust", bare = opts.body === false;
  const ink = opts.ink || "var(--pic-ink, #111)", paper = opts.paper || "var(--pic-paper, #fff)", lit = opts.lit || "", fur = String(opts.who || "").startsWith("orangutan") ? HAIR : ink;
  const worn = opts.show === false || (opts.plainBelow && Number(opts.size) < opts.plainBelow) ? [] : Array.isArray(opts.worn) ? opts.worn : [];
  /* The bandana's own color: a color held and worn on it (dye.js), else the picture's. The knot on the head and the tails painted here are one fill. */
  const dyedBand = bandInColor(worn), band = dyedBand ? dyedBand.color : (bandanaById(opts.band) || BANDANAS[0]).color || ink;
  /* The head, with what is worn, in the mark's own place; then each slot lifted out of it. */
  let pole = "", head = strip(headOf({ who: opts.who, face: opts.face, band: opts.band, worn, size: 200, ink, paper, cut: "head", seed: opts.seed || "fig" })), back = "", chest = "", piece;
  for (const [slot, rule] of Object.entries(SLOTS)) { [head, piece] = lift(head, slot); if (!piece) continue; if (left && rule.keepsItsHand) piece = `<g data-unmirrored="" transform="translate(${HEAD.cx * 2} 0) scale(-1 1)">${piece}</g>`; if (rule.on === "back") back += piece; else if (rule.on === "pole") pole += piece; else chest += piece; }
  const line = (d, w = 4) => `<path fill="none" stroke="${paper}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const limb = (d, w = 38) => `<path fill="none" stroke="${fur}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const foot = (x) => `<ellipse fill="${fur}" cx="${x}" cy="450" rx="27" ry="12"/>` + line(`M${x - 12},446 L${x - 12},454 M${x},445 L${x},455 M${x + 12},446 L${x + 12},454`, 2.2);
  /* frame: a person's own body (lib/og/body-figure.js), from the front and
     whole. With none given, everything below draws exactly as it did. The
     body stands in the person's own stance, or throws; it is drawn in one
     frame that is the same for every build, kind, and shape (FRAME_BOX),
     with its feet on one spot, so a game never reads the body. */
  if (opts.frame !== undefined && opts.frame !== null && view === "front" && !bare && !bust) {
    const [fx, fy, fw, fh] = FRAME_BOX, px = Math.max(8, Math.round(Number(opts.size) || fh));
    /* `worn` is the figure's own list, worked out above: empty where a game asked for nothing worn or the figure is small. */
    const made = bodyFigureSvgWith(headOf, { who: opts.who, face: opts.face, band: opts.band, worn, body: opts.frame || undefined, pose: pose === "throw" ? "throw" : "", /* never under body-figure.js's own floor of 40, below which it draws nothing worn: in a frame the figure's rule above decides that, alone */ size: Math.max(px, 40), ink: opts.ink, paper: opts.paper, dark: !!opts.dark, turned: left, label: opts.label, seed: opts.seed });
    const inner = made.svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""), attrs = (/^<svg([^>]*)>/.exec(made.svg) || ["", ""])[1].replace(/ viewBox="[^"]*"/, "").replace(/ width="[^"]*"/, "").replace(/ height="[^"]*"/, "").replace(/ data-figure="[^"]*"/, "");
    /* fit: this body's own room inside the frame, even about the feet and
       down to the frame's foot. A game that keeps the figure as a picture
       may cut the picture to it, so that it keeps no more than the body
       needs; it is for cutting a picture only, never for play. */
    const half = Math.ceil(Math.max(-made.box[0], made.box[0] + made.box[2])) + 4;
    const flip = (q) => (left ? [-q[0], q[1]] : q), P = made.points, turnedIn = left ? `<g transform="scale(-1 1)">${inner}</g>` : inner;
    /* lit: one smooth rim of the stage's light along the figure's own outline,
       on the side the light stands (litFrom, "right" or "left", in the
       stage's own left and right whichever way the figure is turned), and a
       little from above. It is the outline less itself moved away from the
       light, so it follows every build and everything worn, and nothing
       inside the outline is touched. */
    const lid = `fl${++lights}`, from = opts.litFrom === "left" ? -1 : 1, wide = Math.max(6, (2.2 * fh) / px);
    const lamp = opts.lit ? `<filter id="${lid}" x="${fx}" y="${fy}" width="${fw}" height="${fh}" filterUnits="userSpaceOnUse"><feOffset in="SourceAlpha" dx="${f1(-from * wide)}" dy="${f1(wide * 0.45)}" result="away"/><feComposite in="SourceAlpha" in2="away" operator="out" result="edge"/><feFlood flood-color="${opts.lit}" flood-opacity="${Math.max(0, Math.min(1, opts.litStrength ?? 0.9))}"/><feComposite in2="edge" operator="in" result="glow"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="glow"/></feMerge></filter>` : "";
    return { svg: `<svg${attrs} viewBox="${FRAME_BOX.join(" ")}" width="${Math.round((px * fw) / fh)}" height="${px}" data-figure="front" data-frame="">${lamp}${lamp ? `<g filter="url(#${lid})">${turnedIn}</g>` : turnedIn}</svg>`, box: [fx, fy, fw, fh], points: { head: flip(P.head), hand: flip(pose === "throw" ? P.hands[0] : P.hands[1]), feet: [0, 0] }, grow: FRAME_GROW, fit: [-half, made.box[1], half * 2, fy + fh - made.box[1]] };
  }
  let body, points, box;
  if (view === "side" && pose === "pull" && !bare && !bust) {
    /* Braced on a rope: the legs planted, and all above the hips turned back
       about them by the lean. The far arm and leg lie behind, the board is
       slung along the back, and both fists close on the rope. */
    const lean = Math.max(0, Math.min(MOST_LEAN, Number(opts.lean) || 0)), HIP = [248, 338], GRIP = [416, 262], rad = (lean * Math.PI) / 180;
    const turned = ([x, y]) => { const dx = x - HIP[0], dy = y - HIP[1]; return [Math.round((HIP[0] + dx * Math.cos(rad) + dy * Math.sin(rad)) * 10) / 10, Math.round((HIP[1] - dx * Math.sin(rad) + dy * Math.cos(rad)) * 10) / 10]; };
    const board = `<g data-part="keyboard" transform="rotate(-62.5 205 252)"><rect fill="${paper}" x="155" y="240" width="100" height="24" rx="10"/>${[0, 1, 2, 3].map((i) => `<rect fill="${ink}" x="${166 + i * 21}" y="245" width="15" height="6" rx="2"/>`).join("")}</g>`;
    const upper = pole + back + limb("M296,232 C336,234 376,244 422,254", 38) + `<circle fill="${fur}" cx="428" cy="254" r="21"/>` + board
      + limb("M250,326 L294,248", 126) + `<ellipse data-part="body" fill="${fur}" cx="288" cy="236" rx="70" ry="52"/>`
      + (lit ? `<path data-part="lit" fill="${lit}" d="M340,262 C346,292 334,322 306,346 C320,320 328,292 326,262 Z"/>` : "")
      + line("M296,196 C316,250 298,312 250,342", 6) + head + chest
      + line("M300,270 C338,284 372,290 400,292", 3.4) + limb("M302,244 C338,252 374,260 410,264", 44)
      + `<circle fill="${fur}" cx="${GRIP[0]}" cy="${GRIP[1] + 2}" r="25"/>` + line("M408,254 L406,270 M417,252 L416,270 M426,254 L426,268", 2.4);
    body = limb("M240,340 L202,392 L178,440", 48) + foot(182)
      + `<g data-part="upper"${lean ? ` transform="rotate(${-lean} ${HIP[0]} ${HIP[1]})"` : ""}>${upper}</g>`
      + limb("M258,342 L324,386 L352,438", 52) + line("M262,366 L312,400", 3.4) + foot(360);
    const hands = turned(GRIP);
    points = { head: turned([HEAD.cx, HEAD.cy]), hand: hands, hands, feet: [270, FOOT] }; box = [-40, -24, 560, 488];
  } else if (view === "side") {
    const fill = (cls) => (cls === "ink" ? ink : cls === "band" ? band : paper);
    body = bare ? pole + back + head + chest : pole + back + [...MARK_HEAD.filter(([id]) => id === "body"), ...MARK_BANDANA.filter(([id]) => id.startsWith("tail")), ...MARK_KEYBOARD].map(([id, cls, d]) => `<path data-part="${id}" fill="${fill(cls)}" d="${d}"/>`).join("")
      + MARK_KEYS.map(([x, y, w, h]) => `<rect fill="${ink}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("")
      + (lit ? `<path data-part="lit" fill="${lit}" d="M398,250 C408,300 404,380 396,440 L386,440 C394,380 396,300 388,252 Z"/>` : "") + head + chest;
    points = { head: [HEAD.cx, HEAD.cy], hand: [392, 300], feet: [MID, FOOT] }; box = [92, 16, 388, 440];
  } else {
    const at = [MID - HEAD.cx + 6, 148 - HEAD.cy], place = (s, dx = 0, dy = 0) => (s ? `<g transform="translate(${at[0] + dx} ${at[1] + dy})">${s}</g>` : "");
    const throwing = pose === "throw", armUp = "M340,238 C378,232 402,214 396,156", rim = lit ? `<path data-part="lit" fill="${lit}" d="M338,356 C348,300 346,238 322,214 C332,244 334,300 326,354 Z"/>` : "";
    const torso = `<path data-part="body" fill="${fur}" d="${TORSO}"/><ellipse fill="${fur}" cx="256" cy="226" rx="102" ry="34"/>`;
    if (view === "front") {
      /* Sitting up, knees out, the G board in its hands; or one arm up to throw. */
      const keys = [0, 1, 2, 3, 4].map((i) => `<rect fill="${ink}" x="${191 + i * 27}" y="307" width="20" height="16" rx="3"/>`).join("") + `<rect fill="${ink}" x="191" y="331" width="26" height="18" rx="3"/><rect fill="${ink}" x="224" y="331" width="68" height="18" rx="3"/><rect fill="${ink}" x="299" y="331" width="20" height="18" rx="3"/>`;
      body = bare ? place(pole) + place(back) + place(head) + place(chest) : place(pole) + place(back) + limb("M216,404 L158,414 L186,448", 42) + limb("M296,404 L354,414 L326,448", 42) + foot(184) + foot(328) + torso + rim + place(head) + place(chest)
        + limb("M172,238 C140,268 132,316 184,352") + line("M168,262 C150,296 152,330 178,342", 3.4)
        + (throwing ? limb(armUp) + `<circle fill="${fur}" cx="396" cy="150" r="22"/>` + line("M386,140 L388,152 M396,138 L397,151 M406,141 L405,152", 2.4) : limb("M340,238 C372,268 380,312 328,346") + line("M344,262 C362,296 360,326 334,338", 3.4))
        + `<g data-part="keyboard" transform="rotate(${throwing ? -14 : -5} 256 330)"><rect fill="${paper}" x="178" y="296" width="156" height="64" rx="12"/>${keys}</g>`
        + `<ellipse fill="${fur}" cx="182" cy="356" rx="19" ry="15"/>` + line("M172,350 L176,362 M182,348 L185,361 M192,350 L193,361", 2.4) + (throwing ? "" : `<ellipse fill="${fur}" cx="332" cy="344" rx="19" ry="15"/>` + line("M322,338 L324,350 M332,336 L333,349 M342,338 L342,349", 2.4));
      points = { head: [MID + 6, 148], hand: throwing ? [396, 150] : [332, 344], feet: [MID, FOOT] };
    } else {
      /* From behind: knees out, the board slung across the back on a strap that
         goes round a shoulder, its underside showing; what is carried on the
         back lies over it; the head looks over the shoulder. */
      const under = `<g data-part="keyboard" transform="rotate(24 256 322)"><rect fill="${paper}" x="186" y="290" width="140" height="62" rx="12"/><rect fill="none" stroke="${ink}" stroke-width="2.4" x="236" y="310" width="40" height="22" rx="3"/>${[[198, 300], [314, 300], [198, 342], [314, 342]].map(([x, y]) => `<circle fill="${ink}" cx="${x}" cy="${y}" r="2.6"/>`).join("")}<rect fill="${ink}" x="206" y="296" width="22" height="5" rx="2"/><rect fill="${ink}" x="284" y="296" width="22" height="5" rx="2"/></g>`;
      body = bare || bust ? place(pole) + (bare ? "" : torso + rim) + place(back) + place(head) : place(pole) + limb("M216,404 L160,420", 42) + limb("M296,404 L352,420", 42) + torso + rim
        + limb("M172,238 C140,270 134,318 166,372") + line("M170,264 C152,298 154,336 172,360", 3.4) + (throwing ? limb(armUp) + `<circle fill="${fur}" cx="396" cy="150" r="22"/>` : limb("M340,238 C372,270 378,318 346,372") + line("M342,264 C360,298 358,336 340,360", 3.4))
        + line("M310,270 C330,246 338,226 330,208 C324,198 312,196 304,202", 7) + line("M200,372 C186,392 178,408 176,420", 7) + under
        + place(back, 84, 124) + place(head) + `<path data-part="shoulder" fill="${fur}" d="M152,250 C156,222 192,204 236,206 C262,208 280,222 284,244 C250,236 196,238 152,250 Z"/>`;
      points = { head: [MID + 6, 148], hand: throwing ? [396, 150] : [346, 372], feet: [MID, FOOT] };
    }
    box = [56, 6, 436, 460];
  }
  /* A bust: the room the Supply Depot's own wide picture takes round the head, so what is worn is whole. */
  if (bust) { const [hx, hy] = points.head; box = [hx - 142, hy - 146, 284, 284]; }
  const flip = (q) => [box[0] * 2 + box[2] - q[0], q[1]];
  if (left) { body = `<g transform="translate(${box[0] * 2 + box[2]} 0) scale(-1 1)">${body}</g>`; points = { ...points, head: flip(points.head), hand: flip(points.hand), feet: flip(points.feet), ...(points.hands ? { hands: flip(points.hands) } : {}) }; }
  const a11y = opts.label ? `role="img" aria-label="${String(opts.label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : `aria-hidden="true" focusable="false"`;
  const size = Math.max(8, Math.round(Number(opts.size) || box[3]));
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${Math.round((size * box[2]) / box[3])}" height="${size}" data-figure="${view}" ${a11y}>${body}</svg>`, box, points };
}
