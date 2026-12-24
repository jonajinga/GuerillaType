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
   likes, and the clock has stopped (`ms` in the summary, games/shell.js). */
import sounds, { noteOf } from "./constellations-sounds.js";
import { telling, cleanFound, withRound, nextFigure } from "./constellations-rules.js";
import { STORIES } from "./constellations-lines.js";
import { FIGURE } from "./constellation-field.js";
import { createHeavens } from "./constellations-sky.js";
import { getActive } from "../profiles.js";
import { speedText } from "../util/speed-unit.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STORY = Object.fromEntries(STORIES.map((s) => [s.con, s]));
export const ORDER = STORIES.map((s) => s.con);
const COUNTS = Object.fromEntries(STORIES.map((s) => [s.con, s.lines.length]));
export const nameOf = (con) => FIGURE[con].name;
export const inLine = (con) => nameOf(con).replace(/^The /, "the ");
export const foundNow = () => cleanFound(((getActive() || {}).gameStats || {}).starbystar, COUNTS);
/* The figure the next round is of: the one chosen on the chart or named in
   the address (?figure=Leo), or the next not found. */
let chosen = null, heard = () => {};
export function figure() { return chosen && STORY[chosen] ? chosen : nextFigure(ORDER, foundNow()); }
export function choose(con) { chosen = STORY[con] ? con : null; heard(); }
export const onFigure = (f) => { heard = f; };
/* How long the picture is looked at before the end card comes by itself. */
const LOOK_S = 14, QUIET_S = 1.6;
let last = null;

export default {
  id: "starbystar",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .,'?",
  hud: [{ id: "stars", label: "Stars" }],
  formatScore: (n, unit) => speedText(n, unit),
  startSay: () => `${nameOf(figure())}, ${COUNTS[figure()]} stars. Type each line. A line with no wrong key leaves a clear star.`,

  create(api) {
    const con = figure(), story = STORY[con], fig = FIGURE[con], { stage, line } = api, typed = document.getElementById("gx-typed");
    chosen = con;
    const game = telling(story), s = game.state, of = story.lines.length;
    stage.classList.add("gx-sbs");
    const sky = createHeavens(stage, { reduced: api.reduced });
    sky.open(fig, story.lines.map(([l]) => fig.stars.findIndex((v) => v[4] === l)));
    line.classList.add("gx-sbs-line");
    typed.innerHTML = `<div class="gx-sbs__now" data-sky="now"></div><div class="gx-sbs__next" data-sky="next"></div>`;
    const now = typed.querySelector("[data-sky=now]"), next = typed.querySelector("[data-sky=next]");
    /* The end's own words, and the way on, outside the hidden line. */
    const tale = document.createElement("div"); tale.className = "gx-sbs__tale"; tale.hidden = true; tale.innerHTML = `<p class="gx-sbs__name">${esc(nameOf(con))}</p><p class="gx-sbs__after">${story.after}</p><button type="button" class="btn gx-sbs__on" tabindex="-1">Go on <kbd>Enter</kbd></button>`;
    const on = tale.querySelector("button"); for (const e of ["pointerdown", "mousedown"]) on.addEventListener(e, (ev) => ev.preventDefault()); on.addEventListener("click", () => leave()); line.append(tale);
    /* The sky is up during the 3, 2, 1, and shows how fast the device is
       before the first key. */
    let begun = api.reduced, warm = 0; const wait = () => { if (begun) return; sky.step(1 / 60); warm = requestAnimationFrame(wait); }; wait();
    let typedMs = 0, looked = 0, over = false;

    /* ---- the line. The letters are changed in place, so a key touches two of them. */
    let drawn = -1, cells = [];
    function paint() {
      if (drawn !== s.line) {
        drawn = s.line; now.innerHTML = game.text.split(" ").map((w) => `<span class="gx-sbs__w">${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}<i class="is-gap"> </i></span>`).join("");
        cells = [...now.querySelectorAll("i")]; if (cells.length) cells.pop().remove(); next.textContent = game.next;
      }
      const a = s.at; if (cells[a - 1]) cells[a - 1].className = `${cells[a - 1].classList.contains("is-gap") ? "is-gap " : ""}is-done`;
      if (cells[a]) cells[a].className = `${cells[a].classList.contains("is-gap") ? "is-gap " : ""}is-cur`;
      line.toggleAttribute("data-bad", s.bad);
    }
    /* The sky keeps one size through a round: the line and the next one are
       given the room of the longest line there is. */
    let roomFor = 0;
    function room() {
      const wide = typed.clientWidth; if (!wide || wide === roomFor) return; roomFor = wide;
      for (const [el, skip] of [[now, 0], [next, 1]]) { const was = [...el.childNodes]; el.style.minHeight = "0"; let tall = 0; for (const [, text] of story.lines.slice(skip)) { el.textContent = text; tall = Math.max(tall, el.offsetHeight); } el.replaceChildren(...was); el.style.minHeight = `${tall}px`; }
    }
    const stars = () => api.hud("stars", `${s.line} of ${of}`);
    const pan = () => { const p = sky.starAt(Math.min(s.line, of - 1)); return p ? (p[0] / Math.max(1, api.width)) * 1.4 - 0.7 : 0; };
    /* Out of the key press that asked for it: the end card's first button
       takes the focus, and the same Enter would press it. */
    function leave() { if (!s.done || over) return; over = true; setTimeout(() => { over = false; api.end({}); }, 0); }

    return {
      start() { begun = true; cancelAnimationFrame(warm); stars(); paint(); api.nextKey(game.want()); api.say(game.text); },
      frame(dt, ms, lastPiece = true) {
        if (!s.done) typedMs = ms; else { looked += dt / 1000; if (looked > LOOK_S) leave(); }
        if (lastPiece) sky.step(Math.min(0.05, dt / 1000));
      },
      want: () => game.want(),
      key(ch) {
        if (s.done) { if (looked > QUIET_S && ch === " ") leave(); return "ignore"; }
        const first = s.at === 0, words = s.lines[s.line].slice(0, s.at + 1).split(" ").length, res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (res === "bad") { sky.slip(); paint(); return "bad"; }
        if (first) api.sound("rise", { pan: pan() });
        if (res === "star" || res === "whole") {
          const clear = s.clears[s.clears.length - 1], at = pan(), star = sky.place(clear);
          api.sound(`star${noteOf(star[2])}`, { pan: at }); if (clear === 1) api.bump("clear");
          api.streak(s.clears.length - 1 - s.clears.map((c) => c === 1).lastIndexOf(false));
          stars();
          if (res === "whole") {
            sky.finish(); api.sound("join"); typed.hidden = true; tale.hidden = false; api.nextKey(null);
            const words_ = document.createElement("p"); words_.innerHTML = story.after; api.say(`${nameOf(con)} is whole. ${words_.textContent} Press Enter to go on.`);
          } else { paint(); api.say(game.text); }
          return "done";
        }
        sky.lift(s.at / s.lines[s.line].length);
        if (res === "word") { sky.word(); api.sound("word", { combo: Math.min(12, words) }); }
        paint(); return "right";
      },
      afterKey() { api.nextKey(game.want()); },
      backspace() {},
      enter() { if (s.done && looked > 0.4) leave(); return "handled"; },
      paintLine() {},
      resize(w, h) { room(); sky.resize(w, h); },
      summary(out) {
        const done = s.done, clear = s.clears.filter((c) => c === 1).length, before = foundNow(), wpm = typedMs > 0 ? ((s.lines.slice(0, s.line).reduce((a, l) => a + l.length, 0) + s.at) / 5) / (typedMs / 60000) : 0;
        const found = done ? withRound(before, con, { wpm, clear }) : before; last = { con, done, clear, of, found, first: done && !before[con] };
        const then = done ? nextFigure(ORDER, found, con) : null;
        return {
          score: wpm, count: s.clears.length, counts: done, typedMs, untilMs: typedMs,
          title: done ? `${nameOf(con)} is whole` : "Round ended",
          rows: [["Stars clear", `${clear} of ${of}`], ["Found", `${Object.keys(found).length} of 88`]],
          tip: !done ? "A figure is kept when its last star is up." : clear < of ? "A star typed with a wrong key hangs in haze. Type the story again to clear it." : "Every star is clear.",
          ...(then ? { next: { label: `Next: ${inLine(then)}`, go: () => choose(then) } } : {}),
          keep(p) { if (done) p.gameStats.starbystar = { figures: found }; },
        };
      },
      destroy() { begun = true; cancelAnimationFrame(warm); sky.remove(); stage.classList.remove("gx-sbs"); line.classList.remove("gx-sbs-line"); line.removeAttribute("data-bad"); tale.remove(); typed.hidden = false; typed.innerHTML = ""; },
      snapshot() { return { con, line: s.line, at: s.at, text: s.done ? "" : s.lines[s.line], slips: s.slips, clears: s.clears.slice(), done: s.done, looked, typedMs, calm: sky.calm }; },
    };
  },
  afterEnd() { heard(last); },
};
