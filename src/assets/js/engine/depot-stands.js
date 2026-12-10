/* The stands of the Supply Depot's hall (plans/world-town.md, section 3, "Stands"): one for each group the site already names,
   in the order the Depot shows them. Each stand says what it sells:

     slots   the gear's slots (engine/depot.js SLOTS) whose items it holds
     kb      the keyboards (the Keyboard slot, every shelf of them)
     q       a quarters shelf of the Depot (panels/depot-quarters.js SECTIONS), by its slot

   The place (world/places/depot.js) draws a fixture for each, the stock panel (panels/depot-stock.js) fills the sheet a stand
   opens, and world-quick checks that every group sold has a stand, so nothing sold is out of reach.

   Pure: no DOM. Written fresh for the site. */

export const STANDS = Object.freeze([
  { id: "head", name: "Head", slots: ["head"] },
  { id: "face", name: "Face", slots: ["face"] },
  { id: "neck", name: "Neck", slots: ["neck"] },
  { id: "back", name: "Back", slots: ["back"] },
  { id: "flags", name: "Flags", slots: ["flag"] },
  { id: "looks", name: "Looks", slots: ["look"] },
  { id: "frames", name: "Frames", slots: ["frame"] },
  { id: "bandanas", name: "Bandanas", slots: ["bandana"] },
  { id: "backgrounds", name: "Backgrounds", slots: ["background"] },
  { id: "nameplates", name: "Nameplates", slots: ["nameplate"] },
  { id: "cursors", name: "Cursors", slots: ["cursor"] },
  { id: "effects", name: "Effects", slots: ["effect"] },
  { id: "keyboards", name: "Keyboards", kb: true },
  { id: "furniture", name: "Furniture", q: "q-furniture" },
  { id: "walls", name: "Walls and floors", q: "q-walls" },
  { id: "outside", name: "Outside", q: "q-outside" },
  { id: "pets", name: "Pets", q: "q-pets" },
  { id: "art", name: "Art frames", q: "q-art" },
  { id: "kinds", name: "Kinds and styles", q: "q-kinds" },
]);
/* the counter: one spot that searches every stand at once */
export const COUNTER = Object.freeze({ id: "counter", name: "Counter" });
export const standById = (id) => STANDS.find((s) => s.id === id) || null;
/* the stand that sells a gear slot */
export const standOfSlot = (slot) => (slot === "keyboard" ? standById("keyboards") : STANDS.find((s) => s.slots && s.slots.includes(slot)) || null);
