/* Off the Earth (plans/off-the-earth.md): people going into space, a chapter
   at a time. Each line of a chapter's story brings a scene, with its date.

   This file joins the parts and holds no rule of its own:
     constellations-rules.js     what a key does, and what is kept, as in Star
                                 by Star: a line for a star there, a scene here
     off-the-earth/<name>.js     each chapter: its story and its scenes
     off-the-earth-sky.js        the stage, and how a scene comes
     story-line.js               the line under the stage

   THE SCORE IS THE SPEED, from the first key to the last.

   THE LINE FOR THE DEAD. While it is typed no key sounds, a wrong key does
   nothing and is not counted, and neither its letters nor its time are in the
   score. The next line waits until every name has been seen. */
import sounds from "./worlds-sounds.js";
import { howNow } from "./how-now.js";
import { telling, cleanFound, withRound, nextFigure } from "./constellations-rules.js";
import { createStage, pictureOf } from "./off-the-earth-sky.js";
import { storyLine } from "./story-line.js";
import { getActive } from "../profiles.js";
import { speedText } from "../util/speed-unit.js";

export const NAMES = Object.freeze({ first: "The first ones", moon: "On the Moon" });
export const COUNTS = Object.freeze({ first: 17, moon: 17 });
const FILES = { first: () => import("./off-the-earth/first.js"), moon: () => import("./off-the-earth/moon.js") };
export const ORDER = Object.keys(COUNTS);
export const foundNow = () => cleanFound(((getActive() || {}).gameStats || {}).offtheearth, COUNTS);
/* A chapter's file, asked for again under a new address if it did not come. */
const held = new Map(), failed = new Map();
const fetchChapter = async (id) => { const n = failed.get(id) || 0; return held.get(id) || (n ? import(`./off-the-earth/${id}.js?again=${n}`) : FILES[id]()).then((m) => (held.set(id, m), m), () => { failed.set(id, n + 1); return null; }); };
/* The chapter of the next round: the one chosen on the page or named in the
   address (?chapter=moon), or the next not told. */
let chosen = null, heard = () => {};
export const chapterNow = () => (chosen && COUNTS[chosen] ? chosen : nextFigure(ORDER, foundNow()));
export function choose(id) { chosen = Object.hasOwn(COUNTS, id) ? id : null; heard(); }
export const onChapter = (f) => { heard = f; };
const LOOK_S = 14, QUIET_S = 1.6;

export default {
  id: "offtheearth",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:'-",
  hud: () => [{ id: "lines", label: "Lines" }],
  formatScore: (n, unit) => speedText(n, unit),
  speedMode: () => true,
  startSay: () => `${NAMES[chapterNow()]}, ${COUNTS[chapterNow()]} lines.`,

  async create(api, mode) {
    const id = chapterNow(), chapter = await fetchChapter(id);
    if (!chapter) { api.instead(mode, "The story did not load. Check your connection, and press Start again."); return null; }
    const { story, scenes } = chapter, { stage } = api, game = telling(story, howNow()), s = game.state, of = story.lines.length, texts = story.lines.map((l) => l[1]), quiet = scenes.findIndex((v) => v.lights);
    stage.classList.add("gx-sbs");
    const sky = createStage(stage, chapter, { reduced: api.reduced, src: pictureOf });
    let ms = 0, still = 0, looked = 0, over = false, up = false, ended = false, begun = false, warm = 0, waits = false;
    const words = storyLine(api.line, () => leave()), paint = () => words.paint(game), lines = () => api.hud("lines", `${s.line} of ${of}`), want = () => (waits ? null : game.want()), typedMs = () => Math.max(0, ms - still);
    function leave() { if (!s.done || over) return; over = true; setTimeout(() => { over = false; api.end({}); }, 0); }
    const build = () => { up = true; sky.resize(stage.clientWidth, stage.clientHeight); };
    requestAnimationFrame(() => setTimeout(() => { if (!up && !ended) build(); }, 0));
    const wait = () => { if (begun) return; if (up) sky.step(1 / 60); warm = requestAnimationFrame(wait); }; wait();
    const next = () => { paint(); api.say(game.text); api.nextKey(want()); };

    return {
      ready: lines,
      start() { if (!up) build(); begun = true; cancelAnimationFrame(warm); lines(); next(); },
      frame(dt, now, lastPiece = true) {
        if (!s.done) { if (s.line === quiet || waits) still += now - ms; ms = now; } else { looked += dt / 1000; if (looked > LOOK_S) leave(); }
        if (waits && !sky.holds) { waits = false; if (api.reduced) sky.paint(0); next(); }
        if (lastPiece) sky.step(Math.min(0.05, dt / 1000));
      },
      want,
      key(ch) {
        if (s.done) { if (looked > QUIET_S && ch === " ") leave(); return "ignore"; }
        if (waits) return "ignore";
        /* The names: each right key goes on, and nothing is heard or counted. */
        if (s.line === quiet) {
          if (!game.takes(ch)) return "ignore"; const r = game.key(ch);
          if (r === "star") { sky.done(true); lines(); waits = true; words.done(); api.nextKey(null); } else { sky.come(s.at / s.lines[s.line].length); paint(); api.nextKey(want()); }
          return "ignore";
        }
        const nth = s.lines[s.line].slice(0, s.at + 1).split(" ").length, res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (s.re) api.amend(s.re);
        if (res === "bad") { paint(); api.nextKey(want()); return "bad"; }
        if (res === "star" || res === "whole") {
          const clear = s.clears[s.clears.length - 1] === 1; sky.done(clear); api.sound(`thing${(s.clears.length - 1) % 10}`); if (clear) api.bump("clear");
          api.streak(s.clears.length - 1 - s.clears.map((c) => c === 1).lastIndexOf(false)); lines();
          if (res === "whole") { words.end(NAMES[id], story.after); api.sound("whole"); api.nextKey(null); api.say(`${NAMES[id]}. ${story.after} Press Enter to go on.`); } else next();
          /* The names are said, for one who hears the game. */
          if (s.line === quiet) api.say(`${game.text} ${chapter.REMEMBERED.join(", ")}.`);
          return s.bad ? "bad" : "done";
        }
        sky.come(s.at / s.lines[s.line].length);
        if (res === "word") api.sound("word", { combo: Math.min(12, nth) });
        paint(); return "right";
      },
      afterKey() { api.nextKey(want()); },
      ownSlips: true,
      backspace(wide) { if (!waits && game.back(wide)) { paint(); api.nextKey(want()); } },
      enter() { if (s.done && looked > 0.4) leave(); return "handled"; },
      paintLine() {},
      resize() { words.room(texts, texts.slice(1)); if (up) build(); },
      summary() {
        const n = of - 1, before = foundNow(), done = s.done, clear = s.clears.filter((c, i) => c === 1 && i !== quiet).length, typed = Math.max(0, game.credit() - (s.line > quiet ? texts[quiet].length : s.line === quiet ? s.at : 0)), t = typedMs(), wpm = t > 0 ? typed / 5 / (t / 60000) : 0, found = done ? withRound(before, id, { wpm, clear }) : before, then = done ? nextFigure(ORDER, found, id) : null;
        return {
          score: wpm, count: s.clears.length, counts: done, speedKeys: typed, typedMs: t, untilMs: t,
          title: done ? NAMES[id] : "Round ended",
          rows: [["Lines clear", `${clear} of ${n}`]],
          tip: !done ? "Finish the story to keep it." : clear < n ? "Type the story again to clear the haze." : "",
          ...(then && then !== id ? { next: { label: `Next: ${NAMES[then]}`, go: () => choose(then) } } : {}),
          keep: (p) => { if (done) p.gameStats.offtheearth = { figures: found }; },
        };
      },
      destroy() { begun = ended = true; cancelAnimationFrame(warm); sky.remove(); stage.classList.remove("gx-sbs"); words.remove(); },
      snapshot() { return { id, line: s.line, at: s.at, text: s.done || waits ? "" : s.lines[s.line], waits, quiet, slips: s.slips, clears: s.clears.slice(), done: s.done, looked, typedMs: typedMs(), calm: sky.calm, made: sky.made, left: sky.left }; },
    };
  },
};
