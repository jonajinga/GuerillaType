/* The one order of layers of a person's picture, back to front
   (plans/avatar-engine.md, section 7). Every place that draws a person
   lays the parts down in this order, and a new kind of part takes its
   place here before it is drawn anywhere.

   `in` says where a layer lies: "clip", inside the picture's circle with
   the head, or "open", free to break the circle. `gear` names the layer
   a worn thing declares (lib/og/depot-art.js, `layer`), and `kind` the
   kind of thing, where the layer holds a kind and not a declared layer.

   No imports and nothing of the browser. */
export const LAYERS = Object.freeze([
  { id: "behind", in: "open", gear: "behind", what: "a flag on its pole, and what is carried on the back" },
  { id: "ground", in: "clip", what: "the paper disc" },
  { id: "under", in: "clip", what: "what a worn thing lays under the head" },
  { id: "head", in: "clip", what: "the character, with its face and bandana" },
  { id: "band-over", in: "clip", kind: "band", what: "a bandana's cloth, over the band" },
  { id: "body", in: "clip", gear: "body", what: "what lies on the shoulders" },
  { id: "look", in: "clip", kind: "look", what: "paint, scars, and beards, on the skin" },
  { id: "frame", in: "open", kind: "frame", what: "the frame" },
  { id: "face", in: "open", gear: "face", what: "glasses, and what is held in the mouth" },
  { id: "hat", in: "open", gear: "hat", what: "what is on the head" },
  { id: "neck", in: "open", gear: "neck", what: "what hangs at the neck" },
  { id: "patch", in: "open", what: "the rank's patch, over everything" },
].map(Object.freeze));

/* The layers over the head that break the circle, in order: the frame,
   then each layer of gear. lib/og/outfit-core.js lays them down by this. */
export const OVER_HEAD = Object.freeze(LAYERS.slice(LAYERS.findIndex((l) => l.id === "frame"), LAYERS.findIndex((l) => l.id === "patch")));
/* The layers a worn thing may declare. */
export const GEAR_LAYERS = Object.freeze(LAYERS.filter((l) => l.gear).map((l) => l.gear));
