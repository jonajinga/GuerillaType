/* Every family of garments. Import this before asking body(), side(), or
   whole() for one of them. A family is a file of this folder that exports
   FAMILY = { id, name, garments: [ids] }; one listed here whose file is not
   written yet is skipped. */
import { WEAR3, WEAR_SIDE, DRESSER, Z } from "./shared.mjs";

const NAMES = ["camp", "field", "winter", "rain", "workshop", "sport", "parade", "evening", "desk"];
const load = async (name) => {
  try { return (await import(`./${name}.mjs`)).FAMILY; }
  catch (e) {
    /* Not written yet: say nothing. Anything else wrong with it is said, and the rest still load. */
    if (!(e && e.code === "ERR_MODULE_NOT_FOUND" && String(e.message).includes(`/${name}.mjs`))) console.warn(`wear/${name}.mjs did not load:`, e);
    return null;
  }
};
const loaded = (await Promise.all(NAMES.map(load))).filter(Boolean);

export const FAMILIES = Object.freeze(Object.fromEntries(loaded.map((f) => [f.id, f])));
/* What a garment's family does not say yet. A family that declares slot, tall,
   bib, or drape on a garment is believed; these lines only stand in until it does. */
const LATER = {
  overalls: { slot: "legs", bib: true }, apron: { slot: "over", bib: true }, workgloves: { slot: "hands" }, workshirt: { slot: "top" },
  trackjacket: { slot: "over" }, jersey: { slot: "top" }, shorts: { slot: "legs" }, runners: { slot: "feet" }, wristbands: { slot: "hands" },
  furboots: { tall: true }, wellingtons: { tall: true },
  /* A poncho hangs over whatever lies across the chest. */
  poncho: { drape: true },
};
const says = (id, key) => WEAR3[id]?.[key] ?? LATER[id]?.[key];
export const slotOf = (id) => says(id, "slot");
/* The order garments are drawn over each other, lowest first, from the z of
   each one's side drawing. The front reads the same z from its own entry.
   A garment in the vest slot lies over every top and under every coat,
   whatever z it names. */
const ids = loaded.flatMap((f) => f.garments), z = (id) => (slotOf(id) === "vest" ? Z.vest : WEAR_SIDE[id]?.z ?? WEAR3[id]?.z ?? 0);
for (const id of Object.keys(WEAR3)) if (WEAR_SIDE[id] && (ids.includes(id) || slotOf(id) === "vest")) WEAR3[id].z = WEAR_SIDE[id].z = z(id);
export const LAYER = Object.freeze([...ids].sort((a, b) => z(a) - z(b)));

/* A person wears at most one garment in each slot. */
export const SLOTS = Object.freeze(["top", "vest", "over", "legs", "shin", "feet", "hands", "waist", "across"]);

/* A closed coat (closed: true) hides the top under it: what the top drew is
   taken out before the coat draws, so no collar, cuff, or thick edge of it
   stands out past the coat. The hooks of the tops are wrapped to know which
   ops are theirs; fur and the board are never taken. */
const TOPPED = new WeakSet(), HOOKS = ["far", "leg", "trunk", "farfore", "arm", "over"];
const bare = (p) => p.slot || p.fill === "fur" || /^(trunk|nape|leg|arm|hand|thumb|foot|toe|board|keys|strap|forearm)/.test(p.part || "");
const wrap = (def, around) => { for (const h of HOOKS) if (def?.[h]) { const draw = def[h]; def[h] = (ops, ...rest) => around(draw, ops, rest); } };
for (const id of Object.keys(WEAR3)) for (const def of [WEAR3[id], WEAR_SIDE[id]]) {
  if (slotOf(id) === "top" || slotOf(id) === "vest") wrap(def, (draw, ops, rest) => { const had = new Set(ops); draw(ops, ...rest); for (const p of ops) if (!had.has(p) && !bare(p)) TOPPED.add(p); });
  if (WEAR3[id]?.closed) wrap(def, (draw, ops, rest) => { for (let i = ops.length - 1; i >= 0; i--) if (TOPPED.has(ops[i])) ops.splice(i, 1); draw(ops, ...rest); });
}

/* The pairs that cannot be worn together though their slots differ, built from
   what each garment says of itself. */
const ALL = Object.keys(WEAR3);
const clashes = (a, b) =>
  (says(a, "bib") && (slotOf(b) === "waist" || b === "braces")) || /* a bib stands where a belt or braces would */
  (says(a, "tall") && slotOf(b) === "shin") || /* a tall boot leaves a gaiter nothing to go over */
  (says(a, "drape") && (slotOf(b) === "across" || slotOf(b) === "waist")); /* and nothing is belted over one */
/* Found by looking, where no property tells them. */
const SEEN = [];
export const CLASH = Object.freeze([...ALL.flatMap((a) => ALL.filter((b) => a !== b && slotOf(a) !== slotOf(b) && clashes(a, b)).map((b) => [a, b])), ...SEEN.filter(([a, b]) => WEAR3[a] && WEAR3[b])].map((p) => Object.freeze(p)));
const clash = new Set(CLASH.flatMap(([a, b]) => [`${a}+${b}`, `${b}+${a}`]));
const idOf = (w) => (typeof w === "string" ? w : w.id);
/* What of a list a person can have on: a later garment is left out if its slot
   is taken or it clashes with one kept. In LAYER order; a garment with no layer
   keeps its place. body() and side() draw this. */
export function dress(list = []) {
  const kept = [];
  for (const w of list) {
    const id = idOf(w), slot = slotOf(id);
    if (kept.some((k) => idOf(k) === id || (slot && slotOf(idOf(k)) === slot) || clash.has(`${id}+${idOf(k)}`))) continue;
    kept.push(w);
  }
  const at = kept.map((w, i) => (LAYER.includes(idOf(w)) || slotOf(idOf(w)) === "vest" ? i : -1)).filter((i) => i >= 0), out = [...kept];
  at.map((i) => kept[i]).sort((a, b) => z(idOf(a)) - z(idOf(b))).forEach((w, k) => { out[at[k]] = w; });
  return out;
}
DRESSER.dress = dress;
DRESSER.slot = slotOf;
/* Whether something worn falls over the back and the hips, as a poncho does. */
DRESSER.draped = (list) => list.some((w) => says(typeof w === "string" ? w : w.id, "drape"));
