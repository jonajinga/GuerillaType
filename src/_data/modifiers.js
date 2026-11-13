/* The test modifiers for templates: the Modifiers dialog beside the
   test (partials/practice/typing-shell.njk) and the Modifiers group in
   Settings (settings.njk). Read from the list the engine uses
   (assets/js/engine/modifiers.js), so a page cannot name a modifier the
   engine does not know, or miss one it does. */
import { MODIFIERS, OPTION_DEFAULTS, LAYOUT_EVERY, AHEAD, READ_AHEAD, SLOTS, LETTERS } from "../assets/js/engine/modifiers.js";

const KINDS = [
  { kind: "words", title: "The words", sub: "For timed and word tests, zen and adaptive practice. A quote keeps its own words." },
  { kind: "view", title: "The view", sub: "For every test in the mode bar." },
  /* The motion modifiers, under a warning (notes/modifiers.md): off
     unless chosen, and still while the device asks for reduced motion. */
  { kind: "motion", title: "Motion", sub: "Warning: these move the text or the page all through a run, which can make people with vestibular disorders or motion sickness dizzy or ill. Each is off until you turn it on, and none moves while your device is set to reduce motion. For every test in the mode bar." },
  { kind: "listen", title: "Listening", sub: "Your device says the words aloud with its own voices, so the words are not sent anywhere. A device with no voice of its own for the word list's language uses another of its own, and one with none says nothing. For every test in the mode bar." },
  /* "The keys", with the keys between the words, once the held modifiers
     come (release 16). */
  { kind: "layout", title: "The layout", sub: "For every test in the mode bar." },
  { kind: "run", title: "The run", sub: "For every test in the mode bar." },
];

export default {
  list: MODIFIERS,
  /* A kind with nothing in it yet (the held modifiers) is left out. */
  groups: KINDS.map((g) => ({ ...g, items: MODIFIERS.filter((m) => m.kind === g.kind) })).filter((g) => g.items.length),
  defaults: OPTION_DEFAULTS,
  every: LAYOUT_EVERY.map((n) => ({ value: n, label: n === 0 ? "Once a run: a new layout each run" : `Every ${n} words` })),
  ahead: AHEAD.map((n) => ({ value: n, label: n === 0 ? "None: only the word you are on" : n === 1 ? "1 word" : `${n} words` })),
  hidden: READ_AHEAD.map((n) => ({ value: n, label: n === 1 ? "The word you are on" : `The word you are on and the next ${n === 2 ? "one" : "two"}` })),
  slots: Array.from({ length: SLOTS }, (_, i) => i + 1),
  letters: LETTERS,
};
