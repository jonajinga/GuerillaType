/* Fireworks (plans/games.md, section 6): the text is a line under a
   night sky, and the sky is what the typing makes. Nothing falls,
   nothing is aimed, and a show cannot be lost.

   This file joins three parts and holds no rule of its own:
     games/fireworks-rules.js  what a key does, the volley, the fuse,
                               the acts, the score and the twelve shells
     games/fireworks-show.js   the stage: the place, the shells, their
                               sound, and the finale
     games/fireworks-lines.js  the places and what is typed there

   Sounds are named calls to the shell's game sounds (api.sound), and
   the pace is the shell's Pace (api.pace).

   ENDLESS plays the three places in turn before a crowd
   (fireworks-rules.js). Its further sentences load with it.

   WHAT A WORD SENDS UP is chosen by the word (fireworks-shells.js,
   shellFor): its length, a rare letter, a fast word, a chain of clean ones.
   The twelve shells of the end card are sent by no word until they are
   earned, and then come often. A line finished is a piece on the ground,
   and with every word clean its longest word in fire. The finale is made
   from what was typed.

   What the stage was told is kept as a list, so the end card can play the
   show again without the text. An endless show keeps no such list: it would
   grow for as long as the show does. */

import sounds from "./fireworks-sounds.js";
import { createShow } from "./fireworks-show.js";
import { SETS, OWN, LOW, LINE_PIECES, OUR_FIGURES, shellFor, lineFor } from "./fireworks-shells.js";
import { shellSvg } from "./fireworks-shapes.js";
import { PLACES, FINALE_WORDS } from "./fireworks-lines.js";
import { howNow } from "./how-now.js";
import { show, ACTS, ACT_S, SHELLS, SHELL_ROWS, FUSES, shellFeat, multOf, cleanCareer, afterShow, called } from "./fireworks-rules.js";
import { PACE } from "./pace.js";
import { keptOf } from "./kept.js";
import { lastedText } from "./lasted.js";
import { ruleText } from "../util/speed-unit.js";
import { getActive } from "../profiles.js";
import { reducedMotion } from "../util/motion.js";
import { SHOW } from "./score/themes.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const times = (m) => `x${Math.round(m * 10) / 10}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const careerNow = () => cleanCareer(((getActive() || {}).gameStats || {}).fireworks);

/* The drawing of a place, fetched when a show there begins and not before. */
const ART = {
  square: () => import("./scenery/places/square.js"), rooftops: () => import("./scenery/places/rooftops.js"), castle: () => import("./scenery/places/castle.js"),
  harbor: () => import("./scenery/places/harbor.js"), lanterns: () => import("./scenery/places/lanterns.js"), bend: () => import("./scenery/places/endless.js"),
  fair: () => import("./scenery/places/fair.js"), village: () => import("./scenery/places/village.js"), moon: () => import("./scenery/places/moon.js"), mars: () => import("./scenery/places/mars.js"),
  arches: () => import("./scenery/places/arches.js"), reef: () => import("./scenery/places/reef.js"), polar: () => import("./scenery/places/polar.js"), storm: () => import("./scenery/places/storm.js"), jupiter: () => import("./scenery/places/jupiter.js"), rings: () => import("./scenery/places/rings.js"),
  volcano: () => import("./scenery/places/volcano.js"), terraces: () => import("./scenery/places/terraces.js"), jungle: () => import("./scenery/places/jungle.js"), neptune: () => import("./scenery/places/neptune.js"), comet: () => import("./scenery/places/comet.js"), nebula: () => import("./scenery/places/nebula.js"),
};
const drawing = async (id) => (await (ART[id] || ART.square)()).default;
/* The end card's twelve, by their names on the stage. */
const ON_STAGE = { ring: "two-hoops", cross: "crossette" };
const SMALL = ["hoop", "peony", "dahlia", "spider"];
const staged = (id) => ON_STAGE[id] || id;
/* Endless goes on through the evening, the night, and the year. */
const PASSES = [{ hour: "dusk", season: "summer" }, { hour: "night", season: "summer" }, { hour: "night", season: "fall" }, { hour: "dawn", season: "fall" }, { hour: "dusk", season: "winter" }, { hour: "night", season: "winter", weather: "snow" }, { hour: "dawn", season: "spring" }, { hour: "night", season: "spring" }];
const passOf = (part) => ({ weather: "clear", ...PASSES[(part - 1) % PASSES.length] });
/* The notes of rockets that join, while the music plays: the five its chords use. */
const JOINS = [0, 2, 4, 7, 9, 12], ENDS_S = 3;
const REPLAY_ACTS_S = 13, REPLAY_FINALE_S = 5;

/* A show with an end, and the modes it took the place of (src/_data/games.js). */
const MODE = { key: "fireworks-show", was: ["fireworks-square", "fireworks-harbor", "fireworks-fair"] };
let last = null;                 // the show just ended, for its end card

export default {
  id: "fireworks",
  sounds,
  /* The bursts are the music of the first act. An endless show has no finale to
     swell toward, and has none (plans/games-score.md). */
  score: (mode) => (mode === "endless" ? null : SHOW),
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .",
  hud: (mode) => [...(mode === "endless" ? [{ id: "time", label: "Time" }, { id: "crowd", label: "Crowd" }] : [{ id: "act", label: "Act" }]), { id: "score", label: "Score" }],
  startSay: (mode) => mode === "endless" ? "Type each line. Clean words bring people to watch, and slow typing sends them home. Enter sets off what you hold." : `Type each line. A word with no wrong key launches a rocket. Enter sets off what you hold.`,

  async create(api, mode) {
    const endless = mode === "endless";
    const want = api.place || PLACES[0].id;
    /* An endless show begins where the person chose and then goes round the
       other places as chance has it. */
    const places = endless ? (await import("./fireworks-more.js")).routeFrom(want, api.rand || Math.random) : null;
    const place = endless ? places[0] : PLACES.find((p) => p.id === want) || (await import("./fireworks-far.js")).MORE_PLACES.find((p) => p.id === want) || PLACES[0];
    const nameOf = (id) => places.find((p) => p.id === id).name;
    const art = await drawing(place.id), pace = api.pace || PACE.start;
    const rand = api.rand || Math.random;
    const sound = (name, how) => api.sound(name, how);
    const tuned = () => api.score.chord() !== null;
    const between = (a, b) => a + rand() * (b - a);
    const { stage, line } = api;
    const typed = document.getElementById("gx-typed");
    const before = careerNow();
    const owned = before.shells.slice();
    let deck = [];

    stage.classList.add("gx-fw");
    stage.innerHTML = `<div class="gx-fw__sky" aria-hidden="true"></div><p class="gx-fw__title" data-fw="title"></p>`;
    line.classList.add("gx-fw-line");
    typed.innerHTML = `<div class="gx-fw__held"><span data-fw="volley"></span><span class="gx-fw__fuses">${"<i></i>".repeat(FUSES)}</span><span data-fw="points"></span></div>
      <div class="gx-fw__fuse"><i data-fw="fuse"></i></div>
      <div class="gx-fw__now" data-fw="now"></div>
      <div class="gx-fw__next" data-fw="next"></div>`;
    /* A button of its own, outside the hidden line, for a hand on a
       phone; Enter does the same. Pressing it must not take focus from
       the typing, which would close a phone's keyboard and pause. */
    const off = document.createElement("button");
    off.type = "button";
    off.className = "btn gx-fw__off";
    off.innerHTML = `Set off <kbd>Enter</kbd>`;
    off.tabIndex = -1;
    for (const e of ["pointerdown", "mousedown"]) off.addEventListener(e, (ev) => ev.preventDefault());
    off.addEventListener("click", () => setOff());
    line.append(off);
    const el = (k) => (k === "title" ? stage : typed).querySelector(`[data-fw="${k}"]`);
    const ui = { title: el("title"), volley: el("volley"), points: el("points"), fuse: el("fuse"), now: el("now"), next: el("next"), pips: [...typed.querySelectorAll(".gx-fw__fuses i")] };

    const sky = createShow(stage.querySelector(".gx-fw__sky"), { place: art, id: place.id, ...(endless ? { ...passOf(1), people: 50 } : {}), reduced: api.reduced, bus: api.soundBus });
    const record = [], seen = new Set(), typedWords = [];
    const tell = (kind, o = {}) => { o = { seed: Math.floor(rand() * 2 ** 31), ...o }; if (!endless) record.push({ t: s.t, finale: s.phase !== "acts", kind, o }); return sky.tell(kind, o); };
    const locked = () => new Set(SHELLS.map((k) => k.id).filter((id) => !owned.includes(id)).map(staged));

    let lines = 0, colors = SETS[0], titleLeft = 0, wordAt = 0, fast = false, cleanLines = 0, figures = Math.floor(rand() * 4), inARow = 0;
    function title(text) { ui.title.textContent = text; ui.title.classList.add("is-on"); titleLeft = 1900; }
    /* What a clean word sends: one time in five a shell the person has
       earned, in turn, or else what the word itself asks for. */
    function shellOf(word, chain) {
      if (owned.length && rand() < 0.2) { if (!deck.length) deck = owned.slice().sort(() => rand() - 0.5); return { id: staged(deck.pop()) }; }
      return shellFor(word, { fast, chain, place: endless ? s.place : place.id, seen, locked: locked(), rand });
    }

    const on = {
      act({ n }) {
        api.hud("act", `${n + 1} of 3`);
        title(place.acts[n].name);
        api.say(`${n ? "" : `${place.name}. `}Act ${n + 1}. ${place.acts[n].name}.`);
        if (n) sound("wave");
      },
      line({ text }) {
        colors = SETS[(lines++ * 5) % SETS.length]; wordAt = s.t;
        api.say(text);
      },
      /* Endless: a part, the rest before it, the crowd, and the end. */
      part({ n, place: id }) {
        const name = nameOf(id);
        if (n === 1) { title(name); api.say(`Part 1. ${name}.`); sky.crowd(s.crowd); } else { titleLeft = 1; api.say("Go."); }
        paint(); nextKey();
      },
      rest({ n, place: id, pace: now }) {
        const name = nameOf(id);
        tell("off", {}); drawing(id).then((d) => sky.go({ place: d, ...passOf(n) }, id)).catch(() => {}); sky.cheer(2.4); sound("wave");
        ui.title.innerHTML = `${esc(`Next, ${called(name)}`)}<span class="gx-fw__sub">The pace rises to ${esc(ruleText(now, api.unit))}</span>`;
        ui.title.classList.add("is-on"); titleLeft = Infinity;
        api.say(`Rest. Part ${n} is ${called(name)}, at ${ruleText(now, api.unit)}. ${s.crowd >= 1 ? `${Math.ceil(s.crowd)} are watching.` : ""}`);
      },
      crowd({ n }) {
        api.hud("crowd", String(n)); sky.crowd(n);
        /* Said at each twenty, down and up, and no oftener. */
        const step = Math.ceil(n / 20);
        if (step !== crowdSaid && n) { api.say(step < crowdSaid ? `People are leaving. ${n} left.` : `${n} are watching.`); crowdSaid = step; }
      },
      home() { tell("lapse", {}); sky.crowd(0); title("Everyone has gone home"); },
      launch({ word, letters, at, of, clean, volley, lead }) {
        const from = padX(at, of), x = clamp(from + between(-0.04, 0.04), 0.08, 0.92);
        /* The fuses stop at six; the words in a row go on being counted. */
        inARow = clean ? inARow + 1 : 0;
        if (!clean) { tell("fizz", { x, y: 0.62, from, lead }); sky.after(lead, () => sound("dud")); return; }
        const plain = word.replace(/[^\p{L}]/gu, ""), asked = shellOf(word, inARow),
          /* The ground is still burning there: a small shell answers from the sky. */
          pick = LOW.has(asked.id) && sky.groundIn(asked.id, x) > 0 ? { id: SMALL[lines + at & 3] } : asked, tall = 0.36 - 0.018 * Math.min(9, letters);
        seen.add(pick.id);
        typedWords.push({ id: pick.id, word: plain, colors, letter: pick.letter || plain.slice(-1) || "g" }); if (typedWords.length > 60) typedWords.shift();
        tell("throw", { id: pick.id, x, y: tall + between(-0.03, 0.05), from, size: Math.min(1.25, 0.72 + 0.045 * letters), colors, letter: pick.letter || plain.slice(-1) || "g", word: plain, held: true, lead });
        if (volley > 1) sky.after(lead, () => sound("join", tuned() ? { combo: JOINS[Math.min(volley - 1, 5)], shift: 0 } : { combo: volley - 1 }));
      },
      /* A line finished: a piece on the ground, by how much of it was clean. */
      salute() {
        const best = s.words.map((v) => v.text.replace(/[^\p{L}]/gu, "")).sort((p, q) => q.length - p.length)[0], share = s.words.filter((v) => !v.bad).length / s.words.length, here = endless ? s.place : place.id;
        /* Every third clean line is a word in fire; between them, a piece the
           person has not seen yet, the place's own among them. */
        const pieces = [...(OWN[here] || []).filter((k) => LOW.has(k)), ...LINE_PIECES], fresh = pieces.filter((k) => !seen.has(k)), from = fresh.length ? fresh : pieces;
        const id = share < 1 ? lineFor(share) : cleanLines++ % 3 === 0 ? "set-piece" : from[Math.floor(rand() * from.length)];
        sky.cheer(1.6);
        /* Quick hands finish lines faster than the ground burns. A piece that
           would wait more than two seconds is left out, for a small shell. */
        const wait = sky.groundIn(id, 0.5);
        if (wait > 2) { tell("throw", { id: SMALL[lines & 3], x: between(0.2, 0.8), y: 0.3, size: 0.62, colors: SETS[(lines * 5 + 7) % SETS.length], lead: 0.4 }); return; }
        seen.add(id);
        tell("throw", { id, x: between(0.32, 0.68), y: 0.36, word: best, size: id === "set-piece" ? 0.62 : 1, wait: 0.3 + wait, colors: SETS[(lines * 5 + 7) % SETS.length] });
      },
      off({ volley, mult, points }) {
        tell("off");
        sound("setOff", tuned() ? { shift: 0 } : {});
        sky.cheer(2);
        const grand = owned.filter((id) => id !== "comet"), great = volley >= 10 ? OUR_FIGURES[figures++ % OUR_FIGURES.length] : volley >= 6 && grand.length ? staged(grand[Math.floor(rand() * grand.length)]) : ["brocade", "silver-willow", "chrysanthemum"][Math.floor(rand() * 3)];
        /* The great one stands on the other side of the sky from the words to
           come, and what goes up with it keeps clear of it. */
        const gx = padX(s.wi, s.words.length) < 0.5 ? 0.72 : 0.28;
        tell("throw", { id: great, x: gx, y: 0.3, size: Math.min(1.7, 1.1 + 0.05 * volley), colors, lead: 0.4 });
        /* As many beside it as the stage has room for, one after another. */
        const sides = Math.min(volley >> 1, Math.max(0, Math.floor(api.width / 300) - 1));
        for (let i = 0; i < sides; i++) tell("throw", { id: ["peony", "chrysanthemum", "dahlia", "eye"][i % 4], x: gx > 0.5 ? 0.06 + (0.4 * (i + 0.5)) / sides : 0.54 + (0.4 * (i + 0.5)) / sides, y: between(0.18, 0.4), size: 0.62, colors: SETS[(lines * 5 + i * 7) % SETS.length], lead: 0.6 + i * 0.26 });
        note(`${times(mult)}, ${fmt(points)} points`);
        api.say(`Set off. ${fmt(points)} points.`);
      },
      lapse({ kept }) {
        api.lost("");
        tell("lapse", {});
        sound("lapse");
        note(`Lost. Kept ${fmt(kept)}`);
        api.say("Volley lost.");
      },
      shell({ id }) {
        if (owned.includes(id) || before.shells.includes(id)) return;
        owned.push(id);
        const shell = SHELLS.find((k) => k.id === id);
        title(`New shell: ${shell.name}`);
        tell("throw", { id: staged(id), x: s.wi < s.words.length / 2 ? 0.78 : 0.22, y: 0.28, size: 1.15, colors, lead: 0.7 });
        sound("shell");
      },
      finale() {
        tell("lapse", {});
        api.hud("act", "Finale");
        title("The finale");
        api.say("The finale. Ten seconds, and every right key is a rocket.");
      },
      burst({ end, u, n }) {
        const x = 0.06 + 0.88 * (((n * 7) % 11 + 0.5) / 11);
        if (end) tell("throw", { id: ["peony", "hoop", "dahlia", "spider", "harlequin", "eye"][n % 6], x, y: between(0.14, 0.42), size: 0.5 + 0.2 * u, colors: SETS[(n * 5) % SETS.length], lead: 0.34 });
        else tell("spark", { x, y: between(0.3, 0.55), colors: SETS[(n * 7) % SETS.length], lead: 0.3 });
        if (n === 1) sound("finale");
      },
      close() {
        title(""); sky.cheer(3);
        const kept = typedWords.length >= 4 ? typedWords : FINALE_WORDS.slice(0, 12).map((word, i) => ({ word, id: shellFor(word, { chain: i, place: place.id, locked: locked(), rand }).id, colors: SETS[(i * 5) % SETS.length] }));
        game.closeIn(tell("finale", { typed: kept.slice(-24) }) || 3.9);
      },
      end() { api.end({ ...(endless ? { title: "Everyone has gone home" } : {}) }); },
    };
    let crowdSaid = 3;
    const game = show({ pace, rand, places, acts: endless ? null : place.acts.map((a) => a.lines), finale: FINALE_WORDS, how: howNow(), on: (kind, o) => on[kind](o) });
    const s = game.state;

    /* Where along the stage a word's rocket stands: the line's own order. */
    const padX = (at, of) => 0.13 + 0.74 * (of > 1 ? at / (of - 1) : 0.5);

    /* ---- the line ---- */
    let drawn = null, spans = [], gaps = [], starts = [], said = "", noteLeft = 0, saidErr = false;
    function note(text) { said = text; noteLeft = 1500; paintHeld(); }
    function paintText() {
      if (drawn !== s.words) {
        drawn = s.words;
        ui.now.innerHTML = s.words.map((w) => `<span class="gx-fw__w">${[...w.text].map((c) => `<span>${esc(c)}</span>`).join("")}</span>`).join(`<span class="gx-fw__sp"> </span>`);
        starts = []; s.words.reduce((from, w) => (starts.push(from), from + w.text.length + 1), 0);
        spans = [...ui.now.querySelectorAll(".gx-fw__w")];
        gaps = [...ui.now.querySelectorAll(".gx-fw__sp")];
        ui.next.textContent = s.next && s.words.length ? s.next.text : "";
      }
      spans.forEach((w, i) => {
        const word = s.words[i], now = i === s.wi;
        w.className = "gx-fw__w" + (now ? " is-now" : "") + (word.done ? " is-done" : "") + (word.bad ? " is-dud" : "");
        [...w.children].forEach((c, k) => { const look = s.row.look(starts[i] + k), at = starts[i] + k === s.row.cursor; const name = (at ? "is-cur" : look ? "is-done" : "") + (look === "wrong" ? " is-wrong" : ""); if (c.className !== name) c.className = name; });
      });
      /* The space is a key like any other, so the mark of the next key stands on it. */
      gaps.forEach((g, i) => { g.className = "gx-fw__sp" + (s.gap && i === s.wi - 1 ? " is-cur" : "") + (s.row && s.row.look(starts[i + 1] - 1) === "wrong" ? " is-wrong" : ""); });
    }
    function paintHeld() {
      const acts = s.phase === "acts";
      if (endless && !acts) {
        ui.volley.textContent = s.phase === "rest" ? "Rest your hands" : "";
        ui.points.textContent = s.phase === "rest" ? `${Math.max(1, Math.ceil(s.restAt - s.t))} s` : "";
        ui.pips.forEach((p, i) => p.classList.toggle("is-lit", i < s.chain));
        off.disabled = true; off.hidden = false; line.toggleAttribute("data-low", false);
        return;
      }
      ui.volley.textContent = noteLeft > 0 && !s.volley ? said : acts && s.volley ? `Volley ${s.volley}, ${times(multOf(s.volley))}` : acts ? "Nothing held" : s.phase === "close" ? (endless ? "" : "The finale is yours") : "Every right key is a rocket";
      ui.points.textContent = acts && s.volley ? `${fmt(s.held)} held` : s.phase === "finale" ? `${Math.max(0, Math.ceil(game.fuse() * 10))} s` : "";
      ui.pips.forEach((p, i) => p.classList.toggle("is-lit", i < s.chain));
      const over = !endless && s.phase === "close";
      off.disabled = !over && !(acts && s.volley);
      off.hidden = !acts && !over;
      if (off.dataset.over !== String(over)) { off.dataset.over = String(over); off.innerHTML = over ? "See the score <kbd>Enter</kbd>" : "Set off <kbd>Enter</kbd>"; }
      line.toggleAttribute("data-low", acts && s.volley > 0 && game.fuse() < 0.35);
    }
    function paint() { line.toggleAttribute("data-bad", s.err !== null); paintText(); paintHeld(); api.hud("score", fmt(s.score)); }
    function nextKey() {
      const w = s.words[s.wi];
      api.nextKey(!w || s.phase === "rest" ? null : s.gap ? " " : w.text[s.ci]);
    }
    function setOff() { if (!endless && s.phase === "close") game.closeIn(0); else if (game.setOff()) paint(); }

    /* While the count goes down the place is alive already. It is a pleasure to
       look at, and a slow machine finds out how much of it to draw before the
       first key instead of on it. */
    let waiting = !api.reduced, idleAt = 0;
    const idle = (now) => { if (!waiting) return; sky.ready(); sky.step(idleAt ? Math.min(0.05, (now - idleAt) / 1000) : 0); idleAt = now; requestAnimationFrame(idle); };
    if (waiting) { sky.warm(); requestAnimationFrame(idle); }

    return {
      ready() { if (endless) { api.hud("time", "0:00"); api.hud("crowd", String(s.seen)); } else api.hud("act", "1 of 3"); },
      start() { waiting = false; game.start(); paint(); nextKey(); if (endless) { api.hud("time", "0:00"); api.hud("crowd", String(s.seen)); } },
      frame(dt, _ms, last = true) {
        const d = dt / 1000, held = s.volley, phase = s.phase, from = performance.now();
        game.advance(d);
        if (phase !== "acts" && s.phase === "end") return;
        sky.step(d, last, performance.now() - from);
        ui.fuse.style.transform = `scaleX(${game.fuse().toFixed(3)})`;
        if (titleLeft > 0 && (titleLeft -= dt) <= 0) ui.title.classList.remove("is-on");
        if (noteLeft > 0 && (noteLeft -= dt) <= 0) paintHeld();
        if (endless) api.hud("time", lastedText(s.typed));
        if (held !== s.volley || phase !== s.phase) paint();
        else if (s.phase === "rest") paintHeld();
        else if (s.phase === "finale" || s.volley) paintHeldLight();
      },
      key(ch) {
        /* A word typed a third faster than the show's pace sends one that turns. */
        const w = s.words[s.wi];
        if (w && s.phase === "acts") { if (s.ci === 0) wordAt = s.t; else if (s.ci === w.text.length - 1) fast = w.letters > 3 && w.letters / 5 / (Math.max(0.05, s.t - wordAt) / 60) > s.P.pace * 1.34; }
        const res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (res === "bad") nextKey();
        if (res === "bad" && !saidErr) { saidErr = true; api.say("Wrong key."); }
        api.streak(s.chain);
        paint();
        return res;
      },
      afterKey() { nextKey(); sky.keyed(); },
      ownSlips: true,
      backspace(wide) { if (game.backspace(wide)) { paint(); nextKey(); } },
      enter() { setOff(); return "handled"; },
      paintLine() {},
      resize(w, h) { sky.resize(w, h); },
      /* Soft chords in the second act, the drums one by one in the third, a pulse
         as the finale is named, and all of it from there. It ends with the last
         light. */
      mood() {
        const third = s.act === ACTS - 1, after = s.phase !== "acts";
        return {
          hush: !after && s.act === 0,
          progress: after ? 1 : third ? Math.min(0.99, Math.max(0, s.typed / ACT_S - s.act)) : -1,
          danger: after ? 0.9 : 0, last: s.phase === "finale" || s.phase === "close",
          over: s.phase === "close" && s.closeAt - s.t < ENDS_S ? true : undefined,
        };
      },
      summary(out) {
        if (endless) {
          last = null;
          game.stop();
          const gone = s.crowd <= 0, speed = game.speed(), slower = Math.max(PACE.min, Math.floor((speed * 0.8) / PACE.step) * PACE.step);
          return {
            score: s.score, speedKeys: game.credit(), typedMs: s.typed * 1000, count: s.clean, missed: s.duds,
            title: gone ? "Everyone has gone home" : "Show ended",
            tip: gone && slower < pace ? `From a pace of ${ruleText(slower, api.unit)} the crowd would have stayed longer.` : "A word with no wrong key brings people. Slow down for the hard ones.",
            pace: s.P.pace === pace ? "" : `${ruleText(pace, api.unit).replace(/\s.*$/, "")} to ${ruleText(s.P.pace, api.unit)}`,
            rows: [["Score", fmt(s.score)], ["Clean words", `${s.clean} of ${s.total}`], ["Parts", String(s.part - (s.phase === "rest" ? 1 : 0))]],
          };
        }
        const whole = !out.quit && s.phase === "end";
        const best = Number(keptOf(getActive(), MODE).highScore) || 0;
        const earned = s.shells.filter((id) => !before.shells.includes(id));
        let career = { ...before, shells: [...before.shells, ...earned] };
        const got = earned.slice();
        if (whole) { const r = afterShow(career, { place: place.id, pace, noDuds: s.total > 0 && !s.duds, score: s.score, best }, 3); career = r.career; got.push(...r.got); }
        last = { record, place: place.id, pace, career, got };
        return {
          score: s.score, speedKeys: game.credit(), count: s.clean, ...(whole && game.speed() >= pace ? { won: true } : {}),
          tip: nextShell(career, pace, s),
          title: out.quit ? "Show ended" : "The show is over",
          rows: [["Largest volley", String(s.bestVolley)], ["Best set off", fmt(s.bestOff)], ["Clean words", `${s.clean} of ${s.total}`]],
          keep(p) { p.gameStats.fireworks = career; },
        };
      },
      destroy() {
        waiting = false;
        sky.remove();
        stage.classList.remove("gx-fw");
        line.classList.remove("gx-fw-line");
        line.removeAttribute("data-bad"); line.removeAttribute("data-low");
        off.remove();
        typed.innerHTML = "";
      },
      snapshot() {
        const w = s.words[s.wi];
        return {
          place: endless ? s.place : place.id, name: endless ? nameOf(s.place) : place.name, pace, phase: s.phase,
          ...(endless ? { part: s.part, partPace: s.P.pace, crowd: s.crowd, people: sky.people, typed: s.typed, seen: sky.place } : {}), act: s.act, line: s.line, next: s.next ? s.next.text : "", word: w ? w.text : "", at: s.ci, gap: s.gap, err: s.err,
          volley: s.volley, held: s.held, chain: s.chain, points: Math.round(s.score), fuse: game.fuse(), clean: s.clean, total: s.total, duds: s.duds, lost: s.lost, offs: s.offs,
          shells: s.shells.slice(), hanging: sky.held, stills: sky.stills, pictures: sky.pictures, flying: sky.flying, spare: sky.spare, sent: seen.size, t: s.t,
        };
      },
    };
    /* The figures that move between keys: the held points' fuse running
       low, and the finale's seconds. */
    function paintHeldLight() {
      if (s.phase === "finale") ui.points.textContent = `${Math.max(0, Math.ceil(game.fuse() * 10))} s`;
      line.toggleAttribute("data-low", s.phase === "acts" && s.volley > 0 && game.fuse() < 0.35);
    }
  },

  /* The shells and Watch it again, under the end card's buttons. */
  afterEnd({ root }) {
    const old = root.querySelector(".gx-shells");
    if (old) old.remove();
    if (!last) return;
    root.append(shellsCard(last));
  },
};

/* The twelve shells: which are the person's, which this show brought,
   and the nearest one left. */
function shellsCard(done) {
  const { career, got, pace } = done;
  const box = document.createElement("section");
  box.className = "gx-shells";
  box.setAttribute("aria-labelledby", "gx-shells-title");
  const item = (k) => {
    const has = career.shells.includes(k.id), fresh = got.includes(k.id);
    return `<li class="gx-shell${has ? " is-mine" : ""}${fresh ? " is-new" : ""}">${shellSvg(k.id)}<span class="gx-shell__name">${esc(k.name)}</span><span class="visually-hidden">${fresh ? ", earned in this show" : has ? ", earned" : `, not yet: ${esc(shellFeat(k.id, pace))}`}</span></li>`;
  };
  box.innerHTML = `<div class="gx-shells__head"><h3 class="gx-shells__title" id="gx-shells-title">Shells, ${career.shells.length} of ${SHELLS.length}</h3>
      <button type="button" class="btn" data-fw-replay>Watch it again</button></div>
    <div class="gx-shells__sky" data-fw-sky role="img" aria-label="The show, played again" hidden></div>
    ${SHELL_ROWS.map((name, row) => `<h4 class="gx-shells__row">${name}</h4><ul class="gx-shells__list">${SHELLS.filter((k) => k.row === row).map(item).join("")}</ul>`).join("")}`;
  box.querySelector("[data-fw-replay]").addEventListener("click", (e) => replay(box, done, e.currentTarget));
  return box;
}
/* The nearest shell left to earn, by how far the show came to it. */
export function nextShell(career, pace, s) {
  const share = {
    palm: 0.8, crown: s.bestMult / 2, cross: (s.bestMult / 3) * 0.9, lantern: s.total ? (s.clean / s.total) ** 3 : 0, pinwheel: s.finaleKeys ? 0.5 / (1 + s.finaleWrong) : 0,
    star: career.clean / 3, flower: career.places.length / 3, moon: career.paces.length / 3, bell: career.beat / 3,
  };
  const left = SHELLS.filter((k) => !career.shells.includes(k.id)).map((k) => ({ k, near: k.volley ? s.bestVolley / k.volley(pace) : share[k.id] || 0 }));
  if (!left.length) return "All twelve shells are yours.";
  const { k } = left.reduce((a, b) => (b.near > a.near ? b : a));
  const feat = shellFeat(k.id, pace);
  return `${feat[0].toUpperCase()}${feat.slice(1)} earns the ${k.name}.`;
}

/* The show again, in the card: the acts in 13 seconds and the typed finale
   in 5, whatever they took, and then the great one whole. */
/* A quick show in 13 seconds is twenty shells and more in a second, which a
   small sky cannot hold without flashing. So the acts show one in every BEAT_S:
   the greatest of them, of another kind than the two before it if there is one,
   and a word in lights as soon as the last has gone. */
const BEAT_S = 0.36, WORD_S = 3;
function digest(all) {
  const beats = new Map(), keep = []; let sent = -1, word = -9, ids = [];
  for (const v of all) if (v.e.finale || (v.e.kind !== "throw" && v.e.kind !== "fizz")) keep.push(v); else { const b = Math.floor(v.t / BEAT_S); beats.set(b, [...(beats.get(b) || []), v]); }
  for (const some of beats.values()) {
    const worth = ({ e, t }) => (e.kind === "fizz" ? 0 : e.o.id === "set-piece" ? (t > word + WORD_S ? 9 : -1) : (e.o.size || 1) - (ids.includes(e.o.id) ? 0.8 : 0));
    const v = some.reduce((a, b) => (worth(b) > worth(a) ? b : a)); if (worth(v) < 0) continue;
    if (v.e.o.id === "set-piece") word = v.t;
    ids = [v.e.o.id, ids[0]]; sent = Math.max(v.t, sent + BEAT_S * 0.75); keep.push({ e: v.e, t: sent });
  }
  return keep.sort((a, b) => a.t - b.t);
}

let again = null, turn = 0;
async function replay(box, done, btn) {
  const mine = ++turn, frame = box.querySelector("[data-fw-sky]"), art = await drawing(done.place);
  if (again) { again.remove(); again = null; }
  if (mine !== turn || !done.record.length || !box.isConnected) return;
  frame.hidden = false;
  const sky = (again = createShow(frame, { place: art, id: done.place, reduced: reducedMotion() }));
  const list = done.record, t0 = list[0].t, end = list[list.length - 1].t, first = list.find((e) => e.finale), cut = first ? first.t : end;
  const at = (e) => (e.finale ? REPLAY_ACTS_S + 0.4 + ((e.t - cut) / Math.max(0.01, end - cut)) * REPLAY_FINALE_S : ((e.t - t0) / Math.max(0.01, cut - t0)) * REPLAY_ACTS_S);
  const due = digest(list.map((e) => ({ e, t: 0.4 + at(e) })));
  let i = 0, t = 0, before = performance.now(), over = 0.4 + REPLAY_ACTS_S + REPLAY_FINALE_S + 2.5;
  btn.textContent = "Watch from the start";
  frame.scrollIntoView({ block: "nearest", behavior: "instant" });
  const tick = (now) => {
    if (mine !== turn) return;
    if (!box.isConnected || box.closest("[hidden]")) { sky.remove(); again = null; return; }
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now; t += dt;
    while (i < due.length && due[i].t <= t) { const { kind, o } = due[i++].e, lasts = sky.tell(kind, o); if (kind === "finale") over = t + lasts; }
    sky.step(dt);
    if (t < over) requestAnimationFrame(tick); else btn.textContent = "Watch it again";
  };
  requestAnimationFrame(tick);
}
