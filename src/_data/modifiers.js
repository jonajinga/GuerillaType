/* The test modifiers for templates: the one picker (partials/
   mods-picker.njk) that the Modifiers dialog beside the test and
   Modifiers in Settings both print, and the guide's list of them. The
   groups, names and hints are the engine's own data. Read from the list the engine uses
   (assets/js/engine/modifiers.js), so a page cannot name a modifier the
   engine does not know, or miss one it does. */
import { MODIFIERS, MODIFIER_GROUPS, MODIFIERS_NOTE, OPTION_DEFAULTS, LAYOUT_EVERY, AHEAD, READ_AHEAD, SLOTS, LETTERS } from "../assets/js/engine/modifiers.js";

export default {
  list: MODIFIERS,
  /* A kind with nothing in it yet (the held modifiers) is left out. */
  groups: MODIFIER_GROUPS.map((g) => ({ ...g, items: MODIFIERS.filter((m) => m.kind === g.kind) })).filter((g) => g.items.length),
  note: MODIFIERS_NOTE,
  defaults: OPTION_DEFAULTS,
  every: LAYOUT_EVERY.map((n) => ({ value: n, label: n === 0 ? "Once a run: a new layout each run" : `Every ${n} words` })),
  ahead: AHEAD.map((n) => ({ value: n, label: n === 0 ? "None: only the word you are on" : n === 1 ? "1 word" : `${n} words` })),
  hidden: READ_AHEAD.map((n) => ({ value: n, label: n === 1 ? "The word you are on" : `The word you are on and the next ${n === 2 ? "one" : "two"}` })),
  slots: Array.from({ length: SLOTS }, (_, i) => i + 1),
  letters: LETTERS,
};
