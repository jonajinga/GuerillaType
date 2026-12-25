/* Star by Star (plans/constellations.md): a person types a story, a line for
   each star, and each line sends up a firework that leaves its star hanging.
   When the last is placed the lines join and the figure shows itself.

   This file joins the parts and holds no rule of its own:
     constellations-rules.js   what a key does, and what is kept
     constellations-lines.js   the stories
     constellations-sky.js     the sky, the rocket, the bursts and the hill
     constellations-chart.js   the chart of the 88, under the start screen
                               and the end card (pages/star-by-star-boot.js)

   THE SCORE IS THE SPEED, as in Typing Race, over the time from the first
   key to the last star: the picture may be looked at for as long as a person
   likes, and the clock has stopped (`typedMs` in the summary, games/shell.js).

   A NIGHT'S SKY (constellations-night.js) is the same game, one figure after
   another, from nightfall to dawn. Five minutes of typing are a night, and
   while a finished figure is looked at, the night waits. Its score is the
   stars placed. A figure half made at dawn keeps its stars for the score. */
import sounds, { noteOf } from "./constellations-sounds.js";
import { howNow } from "./how-now.js";
import { HELD } from "./running-line.js";
import { telling, cleanFound, withRound, nextFigure } from "./constellations-rules.js";
import { COUNTS, LONG, LONG_NEXT } from "./constellations-index.js";
import { storyOf, fetchFigure } from "./constellations-figures.js";
import { FIGURE } from "./constellation-field.js";
import { figureOfDay } from "./constellations-day.js";
import { utcDay } from "./ciphers-rules.js";
import { nightOf } from "./constellations-night.js";
import { createHeavens } from "./constellations-sky.js";
import { getActive } from "../profiles.js";
import { speedText } from "../util/speed-unit.js";
import { storyLine } from "./story-line.js";

export const ORDER = Object.keys(COUNTS);
export const nameOf = (con) => FIGURE[con].name;
export const inLine = (con) => nameOf(con).replace(/^The /, "the ");
export const foundNow = () => cleanFound(((getActive() || {}).gameStats || {}).starbystar, COUNTS);
/* The figure the next round is of: the one chosen on the chart or named in
   the address (?figure=Leo), or the next not found. */
let chosen = null, heard = () => {};
export function figure() { return chosen && COUNTS[chosen] ? chosen : nextFigure(ORDER, foundNow()); }
export function choose(con) { chosen = COUNTS[con] ? con : null; heard(); }
export const onFigure = (f) => { heard = f; };
/* The day's figure, and the last day it was finished on this device, whose
   later rounds are practice (Ciphers and Typing Golf keep theirs the same way). */
const DAY_KEY = "gt:star-daily";
const readDay = () => { try { return localStorage.getItem(DAY_KEY) || ""; } catch { return ""; } };
const writeDay = (d) => { try { localStorage.setItem(DAY_KEY, d); } catch {} };
export const dayFigure = () => figureOfDay(utcDay());
/* How long the picture is looked at before the end card comes by itself. */
const LOOK_S = 14, QUIET_S = 1.6;
/* A night: how long it takes, how long a finished figure stands in it, and
   the part of it at each end that is not yet dark. */
const NIGHT_MS = 300000, STAND_S = 6.5, DUSK = 0.05, DAWN = 0.88;
const PLACE = { north: "north", south: "south" };
/* A figure other than `con` that is on hand or can be had now, in three tries. */
async function another(con, among) {
  const rest = among.filter((c) => c !== con), near = rest.find(storyOf) || ORDER.find((c) => c !== con && storyOf(c)); if (near) return near;
  for (const c of rest.slice(0, 3)) if (await fetchFigure(c)) return c;
  return null;
}
let last = null;

export default {
  id: "starbystar",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .,'?",
  hud: (mode) => [{ id: "stars", label: "Stars" }, ...(PLACE[mode] ? [{ id: "hour", label: "Time" }] : [])],
  formatScore: (n, unit) => speedText(n, unit),
  speedMode: (mode) => !PLACE[mode],
  startSay: (mode) => PLACE[mode] ? "Five minutes of typing, until dawn." : `${mode === "daily" ? "Today's constellation. " : ""}${nameOf(mode === "daily" ? dayFigure() : figure())}, ${COUNTS[mode === "daily" ? dayFigure() : figure()]} stars.`,

  /* The game board (lb/game-post.js): the day's figure told again on this
     device asks for no ticket, and its card says why it is not posted. */
  skipBoard: (mode) => mode === "daily" && readDay() === utcDay(),
  notCounted: (mode) => (mode === "daily" ? "Not posted: only your first whole telling counts." : ""),

  async create(api, mode) {
    const daily = mode === "daily", day = api.ticketDay || utcDay();
    const { stage } = api, night = PLACE[mode] ? nightOf({ place: PLACE[mode], figures: ORDER.map((c) => FIGURE[c]) }) : null;
    /* The figure being told, and its telling. A night has one after another:
       `told` are the ones made whole, with what each came to. */
    /* A round has its first story before it begins. One that does not come
       says so and another is offered; a night takes another that is up. */
    let first = night ? night.pick(0).con : daily ? figureOfDay(day) : figure();
    if (!await fetchFigure(first)) {
      const other = await another(first, night ? night.up(0).map((f) => f.con) : ORDER);
      if (!other) { api.instead(mode, "The story did not load. Check your connection, and press Start again."); return null; }
      if (!night) { choose(other); api.instead("figure", `${nameOf(first)} did not load. ${nameOf(other)} is ready.`); return null; }
      first = other;
    }
    let con, story, fig, game, s, of, from = 0, keys = 0; const told = [], all = { stars: 0, clear: 0 };
    const hour = () => (night ? Math.min(1, typedMs / NIGHT_MS) : 0);
    stage.classList.add("gx-sbs");
    const sky = createHeavens(stage, { reduced: api.reduced, later: true });
    let typedMs = 0, looked = 0, over = false;
    /* In a night the next story comes while this one is typed. Which it is
       depends on the hour, so it is looked up again at each line. */
    const names = () => told.map((v) => v.con), ahead = () => { if (night) fetchFigure(night.pick(hour(), [...names().filter((c) => c !== con), con]).con); };
    function onward() {
      const due = night.pick(hour(), names()).con; if (storyOf(due)) return due;
      const here = [...night.up(hour()).map((f) => f.con), ...ORDER].filter((c) => storyOf(c) && c !== con);
      return here.find((c) => !names().includes(c)) || here[0] || con;
    }
    function tell(which) {
      con = which; story = storyOf(con); fig = FIGURE[con]; if (game) keys += game.credit(); game = telling(story, daily ? HELD : howNow()); s = game.state; of = story.lines.length; looked = 0; from = typedMs;
      sky.open(fig, story.lines.map(([l]) => fig.stars.findIndex((v) => v[4] === l)), night ? night.at(fig, hour()).lean : 0);
      ahead();
    }
    tell(first);
    if (!night && !daily) chosen = con;
    const words = storyLine(api.line, () => leave());
    /* The sky is up during the 3, 2, 1, and shows how fast the device is
       before the first key. */
    let begun = api.reduced, warm = 0; const wait = () => { if (begun) return; sky.step(1 / 60); warm = requestAnimationFrame(wait); }; wait();
    const dim = () => { if (!night) return; const k = hour(); sky.light(k < DUSK ? 0.5 * (1 - k / DUSK) : k > DAWN ? 0.78 * ((k - DAWN) / (1 - DAWN)) : 0); }; dim();

    const paint = () => words.paint(game), room = () => { const all = story.lines.map((l) => l[1]); words.room(...(night ? [LONG, LONG_NEXT] : [all, all.slice(1)])); };
    const stars = () => { api.hud("stars", night ? String(all.stars) : `${s.line} of ${of}`); if (night) api.hud("hour", night.clock(hour())); };
    const pan = () => { const p = sky.starAt(Math.min(s.line, of - 1)); return p ? (p[0] / Math.max(1, api.width)) * 1.4 - 0.7 : 0; };
    /* On from a figure that is whole: to the end card, or in a night to the
       next figure. Out of the key press that asked for it, since the end
       card's first button takes the focus, and the same Enter would press it. */
    function leave() {
      if (!s.done || over) return;
      if (night && hour() < 1) { tell(onward()); words.again(); stars(); paint(); api.nextKey(game.want()); api.say(`${nameOf(con)}. ${game.text}`); return; }
      over = true; setTimeout(() => { over = false; api.end({}); }, 0);
    }
    function dawn() { if (over) return; over = true; setTimeout(() => { over = false; api.end({ dawn: true }); }, 0); }

    /* The press shows at once, and the sky is built behind the 3, 2, 1. */
    let up = false, ended = false; const build = () => { up = true; sky.resize(stage.clientWidth, stage.clientHeight); };
    requestAnimationFrame(() => setTimeout(() => { if (!up && !ended) build(); }, 0));

    return {
      ready: stars,
      start() { if (!up) build(); begun = true; cancelAnimationFrame(warm); stars(); paint(); api.nextKey(game.want()); api.say(game.text); },
      frame(dt, ms, lastPiece = true) {
        if (!s.done) typedMs = night ? typedMs + dt : ms; else { looked += dt / 1000; if (looked > (night ? STAND_S : LOOK_S)) leave(); }
        if (night && lastPiece) { api.hud("hour", night.clock(hour())); dim(); if (!s.done && hour() >= 1) dawn(); }
        if (lastPiece) sky.step(Math.min(0.05, dt / 1000));
      },
      want: () => game.want(),
      key(ch) {
        if (s.done) { if (looked > QUIET_S && ch === " ") leave(); return "ignore"; }
        const first = s.at === 0, nth = s.lines[s.line].slice(0, s.at + 1).split(" ").length, res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (s.re) api.amend(s.re);
        if (s.bad) sky.slip();
        if (res === "bad") { paint(); api.nextKey(game.want()); return "bad"; }
        if (first) api.sound("rise", { pan: pan() });
        if (res === "star" || res === "whole") {
          const clear = s.clears[s.clears.length - 1], at = pan(), star = sky.place(clear);
          api.sound(`star${noteOf(star[2])}`, { pan: at }); if (clear === 1) api.bump("clear"); ahead();
          api.streak(s.clears.length - 1 - s.clears.map((c) => c === 1).lastIndexOf(false));
          all.stars++; if (clear === 1) all.clear++; stars();
          if (res === "whole") {
            if (daily) writeDay(day);
            told.push({ con, clear: s.clears.filter((c) => c === 1).length, ms: typedMs - from, chars: game.credit() });
            words.end(nameOf(con), story.after); sky.finish(); api.sound("join"); api.nextKey(null);
            const words_ = document.createElement("p"); words_.innerHTML = story.after; api.say(`${nameOf(con)} is whole. ${words_.textContent} Press Enter to go on.`);
          } else { paint(); api.say(game.text); api.nextKey(game.want()); }
          return s.bad ? "bad" : "done";
        }
        sky.lift(s.at / s.lines[s.line].length);
        if (res === "word") { sky.word(); api.sound("word", { combo: Math.min(12, nth) }); }
        paint(); return "right";
      },
      afterKey() { api.nextKey(game.want()); },
      ownSlips: true,
      backspace(wide) { if (game.back(wide)) { paint(); api.nextKey(game.want()); } },
      enter() { if (s.done && looked > 0.4) leave(); return "handled"; },
      paintLine() {},
      /* The lines take their room first, and the sky what is left. */
      resize() { room(); if (up) build(); },
      summary(out) {
        const before = foundNow(); let found = before;
        for (const v of told) found = withRound(found, v.con, { wpm: (v.chars / 5) / (v.ms / 60000), clear: v.clear });
        const keep = (p) => { if (told.length) p.gameStats.starbystar = { figures: found }; }, kept = ["Found", `${Object.keys(found).length} of 88`];
        if (night) {
          const names = [...new Set(told.map((v) => v.con))].map(inLine); last = { night: true, found };
          return {
            score: all.stars, unit: all.stars === 1 ? "star" : "stars", count: all.stars, speedKeys: keys + game.credit(), typedMs, won: out.dawn ? true : null, title: out.dawn ? "Dawn" : "Round ended",
            rows: [["Stars clear", `${all.clear} of ${all.stars}`], ["Constellations", String(names.length)], kept],
            tip: names.length ? `Tonight: ${names.length > 1 ? `${names.slice(0, -1).join(", ")}${names.length > 2 ? "," : ""} and ${names.at(-1)}` : names[0]}.` : "A figure is kept when its last star is up.",
            keep,
          };
        }
        const done = s.done, clear = s.clears.filter((c) => c === 1).length, wpm = typedMs > 0 ? (game.credit() / 5) / (typedMs / 60000) : 0;
        last = { con, done, clear, of, found, first: done && !before[con] };
        const then = done && !daily ? nextFigure(ORDER, found, con) : null;
        return {
          score: wpm, ...(daily ? { posts: clear } : {}), count: s.clears.length, counts: done, speedKeys: keys + game.credit(), typedMs, untilMs: typedMs,
          title: done ? `${nameOf(con)} is whole` : "Round ended",
          rows: [["Stars clear", `${clear} of ${of}`], kept],
          tip: !done ? "A figure is kept when its last star is up." : clear < of ? "A star typed with a wrong key hangs in haze. Type the story again to clear it." : "",
          ...(then ? { next: { label: `Next: ${inLine(then)}`, go: () => choose(then) } } : {}),
          keep,
        };
      },
      destroy() { begun = ended = true; cancelAnimationFrame(warm); sky.remove(); stage.classList.remove("gx-sbs"); words.remove(); },
      snapshot() { return { con, line: s.line, at: s.at, text: s.done ? "" : s.lines[s.line], slips: s.slips, clears: s.clears.slice(), done: s.done, looked, typedMs, calm: sky.calm, builds: sky.builds, ...(night ? { hour: hour(), told: told.map((v) => v.con), stars: all.stars } : {}) }; },
    };
  },
  afterEnd() { heard(last); },
};
