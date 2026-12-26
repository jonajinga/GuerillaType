/* World by World (plans/worlds.md): a person types the story of a world, and
   each line brings something of it out of the dark: its clouds, its rings, a
   moon, a craft on its way past.

   This file joins the parts and holds no rule of its own:
     constellations-rules.js   what a key does, and what is kept, as in Star by
                               Star: a line for a star there, for a thing here
     worlds/<name>.js          each world: its story, and what is drawn
     worlds-scene.js           the sky, and how a thing comes
     worlds-trip.js            the sky of the long way out, which is a story
                               of all of them (worlds/outward.js)
     moon-walk.js              the sky of a walk on the Moon
     worlds-art.js, worlds-pencil.js   the balls, the rings, the craft
     story-line.js             the line under the sky
     worlds-chart.js           the worlds under the start screen

   THE SCORE IS THE SPEED, from the first key to the last. The picture may be
   looked at for as long as a person likes, and the clock has stopped. */
import sounds from "./worlds-sounds.js";
import { howNow } from "./how-now.js";
import { telling, cleanFound, withRound, nextFigure } from "./constellations-rules.js";
import { NAMES, COUNTS, FILES } from "./worlds-index.js";
import { createWorld } from "./worlds-scene.js";
import { storyLine } from "./story-line.js";
import { getActive } from "../profiles.js";
import { speedText } from "../util/speed-unit.js";

export const ORDER = Object.keys(COUNTS);
export const nameOf = (id) => NAMES[id];
/* What is said when a story is told: the long way out and a walk make no
   world whole. */
const wholeOf = (id) => (id === "outward" ? "You came to Pluto" : WALKS.has(id) ? `You walked ${inLine(id)}` : `${NAMES[id]} is whole`);
/* The list on the page, in groups: its name, and whose it is. */
const MOONS = new Set(["moon", "io", "europa", "ganymede", "enceladus", "titan", "triton"]);
const WALKS = new Set(["seas", "craters", "heights", "landings", "poles", "farside"]);
export const GROUPS = [["Out from the Sun", ORDER.filter((id) => !MOONS.has(id) && !WALKS.has(id))], ["Moons", ORDER.filter((id) => MOONS.has(id))], ["Walks on the Moon", ORDER.filter((id) => WALKS.has(id))]];
export const inLine = (id) => NAMES[id].replace(/^The /, "the ");
export const foundNow = () => cleanFound(((getActive() || {}).gameStats || {}).worldbyworld, COUNTS);

/* A world's file, fetched when it is wanted and kept. One that does not come
   is asked for again under a new address, since a browser remembers a module
   that failed. */
const held = new Map(), asked = new Map(), failed = new Map();
export const worldOf = (id) => held.get(id) || null;
export function fetchWorld(id) {
  if (held.has(id)) return Promise.resolve(true); if (!FILES[id]) return Promise.resolve(false);
  if (!asked.has(id)) { const n = failed.get(id) || 0; asked.set(id, (n ? import(`./worlds/${id}.js?again=${n}`) : FILES[id]()).then((m) => { held.set(id, m); return true; }, () => { failed.set(id, n + 1); return false; }).finally(() => asked.delete(id))); }
  return asked.get(id);
}
/* The world of the next round: the one chosen on the page or named in the
   address (?world=mars), or the next not found. */
let chosen = null, heard = () => {}, last = null;
export function world() { return chosen && COUNTS[chosen] ? chosen : nextFigure(ORDER, foundNow()); }
export function choose(id) { chosen = COUNTS[id] ? id : null; heard(); }
export const onWorld = (f) => { heard = f; };
/* How long the picture is looked at before the end card comes by itself. */
const LOOK_S = 14, QUIET_S = 1.6;

export default {
  id: "worldbyworld",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:'-",
  hud: () => [{ id: "lines", label: "Lines" }],
  formatScore: (n, unit) => speedText(n, unit),
  speedMode: () => true,
  startSay: () => `${nameOf(world())}, ${COUNTS[world()]} lines.`,

  async create(api, mode) {
    const id = world();
    if (!await fetchWorld(id)) {
      const other = ORDER.find((v) => v !== id && worldOf(v));
      if (!other) { api.instead(mode, "The story did not load. Check your connection, and press Start again."); return null; }
      choose(other); api.instead(mode, `${nameOf(id)} did not load. ${nameOf(other)} is ready.`); return null;
    }
    const { story, scene, sky: own } = worldOf(id), { stage } = api, game = telling(story, howNow()), s = game.state, of = story.lines.length, texts = story.lines.map((l) => l[1]); chosen = id;
    stage.classList.add("gx-sbs");
    const sky = own ? own(stage, { reduced: api.reduced }) : createWorld(stage, scene, { reduced: api.reduced });
    let typedMs = 0, looked = 0, over = false, up = false, ended = false, begun = false, warm = 0;
    const words = storyLine(api.line, () => leave()), paint = () => words.paint(game), lines = () => api.hud("lines", `${s.line} of ${of}`);
    /* Out of the key press that asked for it, since the end card's first
       button takes the focus, and the same Enter would press it. */
    function leave() { if (!s.done || over) return; over = true; setTimeout(() => { over = false; api.end({}); }, 0); }
    /* The press shows at once. Then the sky comes up, and its pictures are
       made a little at a time while the 3, 2, 1 goes by. */
    const build = () => { up = true; sky.resize(stage.clientWidth, stage.clientHeight); };
    requestAnimationFrame(() => setTimeout(() => { if (!up && !ended) build(); }, 0));
    const wait = () => { if (begun) return; if (up) sky.step(1 / 60); warm = requestAnimationFrame(wait); }; wait();

    return {
      ready: lines,
      start() { if (!up) build(); begun = true; cancelAnimationFrame(warm); lines(); paint(); api.nextKey(game.want()); api.say(game.text); },
      frame(dt, ms, lastPiece = true) { if (!s.done) typedMs = ms; else { looked += dt / 1000; if (looked > LOOK_S) leave(); } if (lastPiece) sky.step(Math.min(0.05, dt / 1000)); },
      want: () => game.want(),
      key(ch) {
        if (s.done) { if (looked > QUIET_S && ch === " ") leave(); return "ignore"; }
        const nth = s.lines[s.line].slice(0, s.at + 1).split(" ").length, res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (s.re) api.amend(s.re);
        if (res === "bad") { paint(); api.nextKey(game.want()); return "bad"; }
        if (res === "star" || res === "whole") {
          const clear = s.clears[s.clears.length - 1] === 1; sky.done(clear); api.sound(`thing${Math.min(9, s.clears.length - 1)}`); if (clear) api.bump("clear");
          api.streak(s.clears.length - 1 - s.clears.map((c) => c === 1).lastIndexOf(false)); lines();
          if (res === "whole") { words.end(nameOf(id), story.after); api.sound("whole"); api.nextKey(null); api.say(`${wholeOf(id)}. ${story.after} Press Enter to go on.`); } else { paint(); api.say(game.text); api.nextKey(game.want()); }
          return s.bad ? "bad" : "done";
        }
        sky.come(s.at / s.lines[s.line].length);
        if (res === "word") api.sound("word", { combo: Math.min(12, nth) });
        paint(); return "right";
      },
      afterKey() { api.nextKey(game.want()); },
      ownSlips: true,
      backspace(wide) { if (game.back(wide)) { paint(); api.nextKey(game.want()); } },
      enter() { if (s.done && looked > 0.4) leave(); return "handled"; },
      paintLine() {},
      /* The lines take their room first, and the sky what is left. */
      resize() { words.room(texts, texts.slice(1)); if (up) build(); },
      summary() {
        const before = foundNow(), done = s.done, clear = s.clears.filter((c) => c === 1).length, typed = game.credit(), wpm = typedMs > 0 ? typed / 5 / (typedMs / 60000) : 0, found = done ? withRound(before, id, { wpm, clear }) : before, then = done ? nextFigure(ORDER, found, id) : null;
        last = { id, done, clear, of, found };
        return {
          score: wpm, count: s.clears.length, counts: done, speedKeys: typed, typedMs, untilMs: typedMs,
          title: done ? wholeOf(id) : "Round ended",
          rows: [["Lines clear", `${clear} of ${of}`], ["Found", `${Object.keys(found).length} of ${ORDER.length}`]],
          tip: !done ? "Finish the story to keep it." : clear < of ? "Type the story again to clear the haze." : "",
          ...(then ? { next: { label: `Next: ${inLine(then)}`, go: () => choose(then) } } : {}),
          keep: (p) => { if (done) p.gameStats.worldbyworld = { figures: found }; },
        };
      },
      destroy() { begun = ended = true; cancelAnimationFrame(warm); sky.remove(); stage.classList.remove("gx-sbs"); words.remove(); },
      snapshot() { return { id, line: s.line, at: s.at, text: s.done ? "" : s.lines[s.line], slips: s.slips, clears: s.clears.slice(), done: s.done, looked, typedMs, calm: sky.calm, made: sky.made, left: sky.left }; },
    };
  },
  afterEnd() { heard(last); },
};
