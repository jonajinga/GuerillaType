/* All Hands (plans/crew-game.md): the game's crew, the legs, and the game's
   own strings. What is typed (the controls, their orders, and the words
   for all hands) is in crew-typed.js. Every word here passes the word
   filter (scripts/check-crew.mjs). */
export { CONTROLS, HANDS } from "./crew-typed.js";

/* The crew the game plays. Temper is one of crew-mates.js's TEMPERS. */
export const MATES = [
  { name: "Moss", temper: "steady" },
  { name: "Thistle", temper: "quick" },
  { name: "Pebble", temper: "careful" },
];

/* The legs of a run, in order, each with what is new on it; `clock` where
   that is not so with no clock (One at a time). */
export const LEGS = [
  { name: "Morning valley", line: "Clear air. Call your orders and work your controls." },
  { name: "The cloud bank", line: "Fog. No call rings in fog, so read the line." },
  { name: "Goose weather", line: "Gusts now carry controls from one panel to another." },
  { name: "The long storm", line: "Fuller panels, and less time to spare on each order.", clock: true },
  { name: "Night landing", line: "Controls with look-alike names. Read the whole name." },
];

/* The game's words on screen and for a screen reader. Braces mark a slot
   the game fills. */
export const LINES = {
  rule: "Type your order to call it. Type a control to work it.",
  /* Said as a run begins, before the rule: `one` in One at a time. */
  start: { read: "Each order is read out.", one: "Each order waits for you." },
  labels: {
    order: "Your order", panel: "Your panel", line: "The line", height: "Height", hands: "All hands",
    inStep: "In step", called: "Called", rang: "Rang its control", lost: "Lost to the wind",
    fog: "Fog: no call rings", blank: "blank", byGame: "played by the game", landed: "landed",
  },
  live: {
    newOrder: "New order for you: {}.",
    onLine: "A call on the line for anyone: {}.",
    rang: "The {} rang. Set it to {}.",
    worked: "Order worked. Height is now {}.",
    ranOut: "An order ran out. Height is now {}.",
    allHands: "All hands. Type {}.",
    missed: "Missed by {}.",
    legMade: "Leg made: {}.",
    runOver: "The run is over. Legs made: {}.",
  },
  hud: { leg: "Leg", score: "Score", of: "{} of {}", legOf: "Leg {} of {}", orders: "Orders worked: {} of {}", height: "Height: {} of 100", more: "{} more" },
  order: {
    waiting: "The next order is on its way.",
    full: "The next order comes when a waiting call closes.",
    toCall: "Type this to call it to the crew.",
    toWork: "Type the name, a space, then the setting.",
    first: "The first letter picks your order or a control. Enter lets go.",
  },
  rest: { made: "Leg made: {}" },
  end: {
    landed: "The mail is in", down: "Down in the treetops", quit: "Run ended", again: "Today's run, played again",
    legs: "Legs made", clean: "Clean calls", worked: "Controls worked", early: "{}, {} early",
    crew: "The crew", name: "Name", short: "Calls", shortClean: "Clean", shortWorked: "Worked", you: "You, {}", mate: "{}, {}, played by the game",
  },
  tips: {
    practice: "Only a day's first run counts.",
    lostLetters: "Calls with lost words: {}. A clean call rings the control.",
    ranOut: "Orders that ran out: {}. Call an order as soon as it arrives.",
    wrongControl: "Controls set wrong: {}. Read the whole name before typing it.",
    slowToWork: "Rung controls waited {} seconds on average. Look at your panel.",
    missedHands: "All hands missed: {}. Drop what you hold and type the word.",
    worstKey: "The key you missed most was {}. Look for it early next time.",
    clean: "Not one word lost. Try a faster pace next run.",
    start: "Call each order as soon as it arrives, then look at your panel.",
  },
};
