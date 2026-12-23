/* The rated batches of long facts (rating plan, P8), in the order they
   were signed off: [batch, the name its board has under Long facts]. The
   one list the boards (engine/ranked.js), the picker and the hub
   (lb/boards.js, lb/picker.js) read. A new batch is one line here, one
   in all.js, and its pins in scripts/check-rating.mjs, section F. A
   batch never leaves the list, since its board's runs replay against it. */
export const FACT_BATCHES = Object.freeze([
  ["space-1", "Space"],
  ["earth-1", "Earth"],
  ["flight-1", "Flight"],
  ["animals-1", "Animals"],
  ["history-1", "History"],
  ["oceans-1", "Oceans"],
  ["plants-1", "Plants"],
  ["inventions-1", "Inventions"],
  ["arts-1", "The arts"],
]);
export const FACT_BOARDS = Object.freeze(FACT_BATCHES.map(([batch]) => `fact-${batch}`));
