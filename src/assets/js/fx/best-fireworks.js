/* Fireworks on a new personal best (the owner, November 22, 2026; made
   again December 23, 2026: "underwhelming and lack sound make it world
   class and worthy of celebration").

   The front door: whether there is a show, which one, and when it stops.
   The shows are named in fx/best-show.js, drawn in fx/shell-sky.js, sounded
   in fx/shell-sound.js and put on the page in fx/best-stage.js, all our own
   and loaded only when a best is set.

   Called once a best is known: the test's results card (every mode,
   endurance and the puzzles among them), the end of a game, and first
   place on a board. Never while a run goes, never when the person has
   turned it off (Settings, After a run, Fireworks on a new best), and
   never in the way of a click, a key or a screen reader, which hears the
   best from the card.

   With less motion nothing moves and nothing sounds: one still shell stands
   behind the number for as long as the card does.

   IT STOPS AT ONCE, picture and sound, when the next run begins
   (stopFireworks), when a key is typed, and when the page is left or
   hidden. The keys a hand is still pressing as a run ends do not count:
   the card holds its guard over those (practice-boot.js, cardGuarded). */

import { reducedMotion } from "../util/motion.js";

let running = null;            // the stage now playing
let mark = null;               // the still one, with less motion
let voice = null;              // its sound
let last = null;               // what played last, to be seen again
/* Counts the calls to stopFireworks(), so a show asked for before its
   modules arrived does not begin after the person has moved on. */
let stops = 0;

const SEEN = "gt:best-shows";
const seenNow = () => { try { const v = JSON.parse(sessionStorage.getItem(SEEN) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const remember = (rank) => { try { sessionStorage.setItem(SEEN, JSON.stringify([...seenNow(), { at: Date.now(), rank }].slice(-12))); } catch {} };

let parts = null;
const load = () => (parts ||= Promise.all([import("./best-show.js"), import("./best-stage.js")])
  .then(([show, stage]) => ({ show, stage })).catch((e) => { parts = null; throw e; }));
/* The sound's own, for a show that has one. */
let ears = null;
const loadSound = () => (ears ||= Promise.all([import("./shell-sound.js"), import("../engine/audio-context.js")])
  .then(([sounds, audio]) => ({ sounds, audio })).catch(() => { ears = null; return null; }));
/* Asked for the moment a best is known, a little before its card is drawn,
   and never before (the owner, December 23, 2026). */
export const fetchFireworks = (prefs) => { if (!wanted(prefs)) return; load().catch(() => {}); if (fireworksSound(prefs) && !reducedMotion()) loadSound(); };
/* A show whose modules came this late, in seconds, takes itself up where the
   counting number is; later than that it begins at its beginning. */
const CATCH_UP = 0.35;

const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab", "AltGraph", "Fn"]);
function onKey(e) {
  if (e.repeat || MODIFIERS.has(e.key) || document.querySelector("#tt-results[data-guard]")) return;
  stopFireworks();
}
const onHide = () => { if (document.hidden) stopFireworks(); };
function listen(on) {
  const f = on ? addEventListener : removeEventListener;
  f("keydown", onKey, true); f("pagehide", stopFireworks); f("visibilitychange", onHide, true);
}

/* Ends the show at once and takes its layer away. A new run calls it
   first (plans/motion-2.md, fault 13). */
export function stopFireworks() {
  stops++;
  listen(false);
  if (voice) { voice.stop(); voice = null; }
  if (running) { const r = running; running = null; r.stop(); }
  if (mark) { mark.stop(); mark = null; }
  document.querySelectorAll(".tt-fireworks").forEach((e) => e.remove());
}

function wanted(prefs) {
  if (prefs && prefs.bestFireworks === false) return false;
  if (navigator.webdriver && !window.__ttFireworks) return false;
  return true;
}
/* The sound has a switch of its own, and Mute all sounds silences it. */
export const fireworksSound = (prefs) => !(prefs && (prefs.bestSound === false || prefs.soundMuted === true));

/* The card a show belongs to. */
const cardNow = () => document.querySelector("#tt-results:not([hidden])") || document.querySelector("#gx-end:not([hidden])");

async function play({ step, say, figure, seed, host, sound }, since = 0) {
  const asked = stops;
  const [{ stage }, ear] = await Promise.all([load(), sound && !reducedMotion() ? loadSound() : null]);
  const waits = !!running;
  /* One show at a time: a first place that arrives while a best is still in
     the air waits for its last spark. */
  while (running && asked === stops) await running.over;
  if (asked !== stops || (host && !host.isConnected)) return false;
  if (mark) { mark.stop(); mark = null; }
  if (reducedMotion()) { mark = stage.openStage({ host, step, still: true }); return true; }
  const behind = since && !waits ? (performance.now() - since) / 1000 : 0;
  const mine = (running = stage.openStage({ host, step, say, figure, seed, late: behind <= CATCH_UP ? behind : 0 }));
  listen(true);
  if (ear) {
    try {
      const c = ear.audio.liveContext();
      if (c) voice = ear.sounds.soundShow(c, mine.plan, { t0: c.currentTime + 0.02 - mine.clock(), width: document.documentElement.clientWidth });
    } catch {}
  }
  mine.over.then(() => { if (running === mine) { running = null; voice = null; listen(false); } });
  return true;
}

/* A best was set. `deed` says what was done, in the person's own unit:
     now, prev   the speed, or the score, and the best it beat (0 for none)
     top         the fastest of any kind of test before this one
     kinds       how many kinds of test the person has a best in
     unit        wpm and its like; anything else has no round numbers
     gain        the gain as the card writes it, "2.47"
     figure      the number as the card will show it
     place       1 for first on a board
   `quiet`: no sound, whatever the switch says (a game whose own are off). */
export async function celebrateBest({ prefs = null, deed = {}, host = cardNow(), quiet = false } = {}) {
  if (!wanted(prefs)) return false;
  const since = performance.now();
  let show;
  try { ({ show } = await load()); } catch { return false; }
  const earned = show.stepOf(deed);
  const step = show.inSitting(earned.step, seenNow(), Date.now());
  remember(show.STEPS.indexOf(earned.step));
  const say = step !== earned.step ? "" : earned.say === "gain" ? (deed.gain ? `+${deed.gain}` : "") : earned.say;
  last = { step: earned.step, say: earned.say === "gain" ? (deed.gain ? `+${deed.gain}` : "") : earned.say, figure: deed.figure || "", seed: (Math.random() * 2 ** 32) >>> 0, host, sound: fireworksSound(prefs) && !quiet };
  try { return await play({ ...last, step, say }, since); } catch { return false; }
}

/* The last show once more, whole, for a press on the card's mark. */
export function showAgain() {
  if (!last || (last.host && !last.host.isConnected)) return false;
  stopFireworks();
  play(last).catch(() => {});
  return true;
}
/* One show to look at, from Settings, behind the rows of `host`. With less
   motion the still mark stands there for three seconds. */
export async function previewFireworks(prefs, host) {
  stopFireworks();
  await play({ step: "best", say: "", figure: "", host, sound: fireworksSound(prefs) });
  if (mark) { const m = mark; setTimeout(() => { if (mark === m) stopFireworks(); }, 3000); }
}
