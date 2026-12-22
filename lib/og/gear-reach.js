/* How far what a picture wears reaches outside its disc (release 220;
   the owner, November 29, 2026: under a picture wearing the rank patch
   and the dog tags, the name line under it was covered by the gear that
   hangs below the disc).

   GEAR_BOXES is each frame's and piece of gear's painted box, in the
   mark's 512 units, the largest over every head it is drawn on: `l` as
   a large picture draws it (from LARGE_PX up, in the wide box), `s` as a
   small one does (a frame, and the few pieces drawn small), and `f` for
   a frame. Every country flag hangs on the same pole, so one box serves
   them all ("flag"). scripts/gear-reach.mjs writes the boxes; npm run
   gear-room fails while they are out of date.

   gearRoom turns what is worn into the room the disc needs on each side,
   as a share of the disc's width, before any drawing has loaded, so the
   words beside and under a picture are placed once, clear of its gear
   (social/person.js). It follows lib/og/outfit-core.js: at most
   MAX_GEAR pieces of gear, only the small ones under LARGE_PX, cut to the
   box the picture is drawn in. Plain ESM, nothing of the browser. */

import { flagCode } from "./flags.js";

/* As lib/og/outfit-core.js (npm run gear-room checks that they agree). */
export const MAX_GEAR = 4;
const WIDE = [204, 20, 472, 288];
const RING = [234, 54, 442, 262];
const CIRCLE = [250, 70, 426, 246];
const UNIT = 176;
const SPARE = 2;
/* The disc's own box in the drawing's units. components/social.css sets
   the wide box 46 units past the disc on every side, so the disc runs
   from y 66; the ring's and the circle's boxes are centered on it. */
const DISC_WIDE = [250, 66, 426, 242];

/* BOXES */
export const GEAR_BOXES = Object.freeze({
  "back-antenna-pennant": {"l":[218,38,426,246]},
  "back-antenna-whip": {"l":[217,37,426,246]},
  "back-batwings": {"l":[209,70,467,246]},
  "back-canteen": {"l":[206,53,426,276]},
  "back-gloves": {"l":[204,70,426,246]},
  "back-maptube": {"l":[211,40,426,272]},
  "back-papel": {"l":[210,42,466,246]},
  "back-radio": {"l":[204,33,426,281]},
  "back-rucksack": {"l":[206,70,426,254]},
  "back-strap-coyote": {"l":[250,70,426,246]},
  "back-strap-olive": {"l":[250,70,426,246]},
  "face-aviators": {"l":[250,70,426,246]},
  "face-earring": {"l":[250,70,426,246]},
  "face-glow-eyes": {"l":[250,70,426,246],"s":[250,70,426,246]},
  "face-grass": {"l":[250,70,453,246]},
  "face-halfmoon": {"l":[250,70,426,246]},
  "face-hearts": {"l":[250,70,426,246]},
  "face-monocle-brass": {"l":[250,70,426,246]},
  "face-monocle-silver": {"l":[250,70,426,246]},
  "face-paint-blue": {"l":[250,70,426,246],"s":[250,70,426,246]},
  "face-paint-ochre": {"l":[250,70,426,246],"s":[250,70,426,246]},
  "face-paint-olive": {"l":[250,70,426,246],"s":[250,70,426,246]},
  "face-quill": {"l":[250,70,426,246]},
  "face-rose": {"l":[250,70,460,246]},
  "face-round": {"l":[250,70,426,246]},
  "face-toothpick": {"l":[250,70,450,246]},
  "flag-flag-blue": {"l":[229,21,426,279]},
  "flag-flag-green": {"l":[229,21,426,279]},
  "flag-flag-red": {"l":[229,21,426,279]},
  "flag-lantern": {"l":[229,21,426,279]},
  "flag-mountain": {"l":[229,21,426,279]},
  "flag-pennant-long": {"l":[229,21,426,279]},
  "flag-quills": {"l":[229,21,426,279]},
  "flag-signal": {"l":[229,21,426,279]},
  "flag-stars": {"l":[229,21,426,279]},
  "frame-bamboo": {"l":[231,49,454,265],"s":[234,54,442,262],"f":1},
  "frame-birthday": {"l":[230,23,446,266],"s":[234,54,442,262],"f":1},
  "frame-brass": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-contour": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-flare": {"l":[232,34,439,262],"s":[234,54,439,262],"f":1},
  "frame-gold": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-keys": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-laurel": {"l":[226,51,450,280],"s":[234,54,442,262],"f":1},
  "frame-leaves": {"l":[217,37,461,278],"s":[234,54,442,262],"f":1},
  "frame-lights": {"l":[227,47,449,269],"s":[234,54,442,262],"f":1},
  "frame-marigold": {"l":[223,43,453,273],"s":[234,54,442,262],"f":1},
  "frame-patriot": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-ribbon": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-rope": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-spooky": {"l":[225,50,446,266],"s":[234,54,442,262],"f":1},
  "frame-woodland": {"l":[230,50,446,266],"s":[234,54,442,262],"f":1},
  "head-antlers": {"l":[250,40,426,246]},
  "head-beanie": {"l":[250,33,426,246]},
  "head-beret-navy": {"l":[250,58,437,246]},
  "head-beret-olive": {"l":[250,58,437,246]},
  "head-beret-owner": {"l":[250,58,437,246]},
  "head-beret-sand": {"l":[250,58,437,246]},
  "head-boonie": {"l":[227,53,439,246]},
  "head-cap": {"l":[250,53,445,246]},
  "head-eyeshade": {"l":[250,70,439,246]},
  "head-goggles": {"l":[250,70,426,246]},
  "head-headphones": {"l":[250,49,426,246]},
  "head-headset": {"l":[250,50,426,246]},
  "head-helmet": {"l":[249,38,426,246]},
  "head-jungle": {"l":[232,57,431,246]},
  "head-party": {"l":[250,20,426,246]},
  "head-pumpkin": {"l":[250,36,426,246]},
  "head-straw": {"l":[215,53,453,246]},
  "neck-bandolier-keys": {"l":[250,70,426,285]},
  "neck-bandolier-pencils": {"l":[250,70,426,285]},
  "neck-binoculars": {"l":[250,70,426,280]},
  "neck-collar-pins": {"l":[250,70,426,274]},
  "neck-compass": {"l":[250,70,426,286]},
  "neck-flannel": {"l":[250,70,426,287]},
  "neck-medal-bronze": {"l":[250,70,426,283]},
  "neck-medal-star": {"l":[250,70,426,286]},
  "neck-ribbon-scarf": {"l":[250,70,426,287]},
  "neck-scarf": {"l":[250,70,426,287]},
  "neck-shemagh": {"l":[250,70,426,288]},
  "neck-tags": {"l":[250,70,426,285]},
  "neck-xmas-scarf": {"l":[250,70,426,287]},
  "flag": {"l":[233,23,426,279]},
});
/* END */

const boxOf = (id) => GEAR_BOXES[flagCode(id) ? "flag" : id];

/* worn: item ids, as social/my-outfit.js keeps them. large: whether the
   picture is drawn large (its disc LARGE_PX or more). Returns [top,
   right, bottom, left], each a share of the disc's width (0 where
   nothing reaches past the disc). */
export function gearRoom(worn, large) {
  const known = (Array.isArray(worn) ? worn : []).filter((id) => typeof id === "string" && boxOf(id));
  const frame = known.find((id) => boxOf(id).f);
  let gear = known.filter((id) => !boxOf(id).f).slice(0, MAX_GEAR);
  if (!large) gear = gear.filter((id) => boxOf(id).s);
  const clip = large ? WIDE : frame ? RING : CIRCLE;
  const disc = large ? DISC_WIDE : CIRCLE;
  const room = [0, 0, 0, 0];
  for (const id of frame ? [frame, ...gear] : gear) {
    const b = large ? boxOf(id).l : boxOf(id).s;
    if (!b) continue;
    const x0 = Math.max(b[0], clip[0]), y0 = Math.max(b[1], clip[1]), x1 = Math.min(b[2], clip[2]), y1 = Math.min(b[3], clip[3]);
    room[0] = Math.max(room[0], disc[1] - y0);
    room[1] = Math.max(room[1], x1 - disc[2]);
    room[2] = Math.max(room[2], y1 - disc[3]);
    room[3] = Math.max(room[3], disc[0] - x0);
  }
  /* Two units more where anything reaches out: the painted box is
     measured at one scale, and a page's edge pixels land a little either side. */
  return room.map((u) => (u > 0 ? Math.round(((u + SPARE) / UNIT) * 1000) / 1000 : 0));
}
