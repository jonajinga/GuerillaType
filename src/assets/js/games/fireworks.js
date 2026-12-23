/* Fireworks (plans/games.md, section 6): the text is a line under a
   night sky, and the sky is what the typing makes. Nothing falls,
   nothing is aimed, and a show cannot be lost.

   This file joins three parts and holds no rule of its own:
     games/fireworks-rules.js  what a key does, the volley, the fuse,
                               the acts, the score and the twelve shells
     games/fireworks-sky.js    the canvas: skyline, rockets and bursts
     games/fireworks-lines.js  the places and what is typed there

   Sounds are named calls to the shell's game sounds (api.sound), and
   the pace is the shell's Pace (api.pace).

   ENDLESS plays the three places in turn before a crowd
   (fireworks-rules.js). Its further sentences load with it.

   What the sky was told is kept as a list, so the end card can play the
   show again in about twenty seconds without the text. An endless show
   keeps no such list: it would grow for as long as the show does. */

import sounds from "./fireworks-sounds.js";
import { createSky } from "./fireworks-sky.js";
import { shellSvg } from "./fireworks-shapes.js";
import { placeOf, PLACES, FINALE_WORDS } from "./fireworks-lines.js";
import { show, SHELLS, SHELL_ROWS, FUSES, shellFeat, multOf, cleanCareer, afterShow } from "./fireworks-rules.js";
import { PACE } from "./pace.js";
import { lastedText } from "./lasted.js";
import { ruleText } from "../util/speed-unit.js";
import { getActive } from "../profiles.js";
import { reducedMotion } from "../util/motion.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const times = (m) => `x${Math.round(m * 10) / 10}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const careerNow = () => cleanCareer(((getActive() || {}).gameStats || {}).fireworks);

/* A few pairs of stage colors for each act, by their place in the stylesheet. */
const PAIRS = [[[0, 4], [1, 0], [3, 4]], [[2, 4], [3, 0], [4, 2]], [[1, 3], [0, 2], [3, 4], [2, 0]]];
const REPLAY_ACTS_S = 13, REPLAY_FINALE_S = 5, REPLAY_TAIL_S = 2.5;

let last = null;                 // the show just ended, for its end card

export default {
  id: "fireworks",
  sounds,
  ownsLine: true,
  needed: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .",
  hud: (mode) => [...(mode === "endless" ? [{ id: "time", label: "Time" }, { id: "crowd", label: "Crowd" }] : [{ id: "act", label: "Act" }]), { id: "score", label: "Score" }],
  startSay: (mode) => mode === "endless" ? "Type each line. Clean words bring people to watch, and slow typing sends them home. Enter sets off what you hold." : `${placeOf(mode).name}. Type each line. A word with no wrong key launches a rocket. Enter sets off what you hold.`,

  async create(api, mode) {
    const endless = mode === "endless";
    const places = endless ? (await import("./fireworks-more.js")).ENDLESS_PLACES : null;
    const place = placeOf(mode), pace = api.pace || PACE.start;
    const rand = api.rand || Math.random;
    const sound = (name, how) => api.sound(name, how);
    const between = (a, b) => a + rand() * (b - a);
    const { stage, line } = api;
    const typed = document.getElementById("gx-typed");
    const before = careerNow();
    const owned = before.shells.slice();
    let deck = [];

    stage.classList.add("gx-fw");
    stage.innerHTML = `<canvas class="gx-fw__sky"></canvas><p class="gx-fw__title" data-fw="title"></p>`;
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

    const sky = createSky(stage.querySelector("canvas"), { place: place.id, reduced: api.reduced, rand });
    const record = [];
    const tell = (kind, o) => { if (!endless) record.push({ t: s.t, finale: s.phase !== "acts", kind, o }); play(sky, kind, o); };

    let lines = 0, colors = PAIRS[0][0], titleLeft = 0;
    function title(text) { ui.title.textContent = text; ui.title.classList.add("is-on"); titleLeft = 1900; }
    /* A shell the person owns, in turn, or one of the two plain bursts. */
    function shape(volley) {
      if (owned.length && rand() < 0.7) { if (!deck.length) deck = owned.slice().sort(() => rand() - 0.5); return deck.pop(); }
      return volley % 3 === 2 ? "wide" : "plain";
    }

    const on = {
      act({ n }) {
        api.hud("act", `${n + 1} of 3`);
        title(place.acts[n].name);
        api.say(`Act ${n + 1}. ${place.acts[n].name}.`);
        if (n) sound("wave");
      },
      line({ text }) {
        const pairs = PAIRS[endless ? (s.part - 1) % PAIRS.length : Math.min(2, s.act)];
        colors = pairs[lines++ % pairs.length];
        api.say(text);
      },
      /* Endless: a part, the rest before it, the crowd, and the end. */
      part({ n, place: id }) {
        const name = placeOf(id).name;
        if (n === 1) { title(name); api.say(`Part 1. ${name}.`); sky.crowd(s.crowd); } else { titleLeft = 1; api.say("Go."); }
        paint(); nextKey();
      },
      rest({ n, place: id, pace: now }) {
        const name = placeOf(id).name;
        tell("off", {}); sky.go(id); sky.cheer(2.4); sound("wave");
        ui.title.innerHTML = `${esc(`Next, the ${name.toLowerCase()}`)}<span class="gx-fw__sub">The pace rises to ${esc(ruleText(now, api.unit))}</span>`;
        ui.title.classList.add("is-on"); titleLeft = Infinity;
        api.say(`Rest. Part ${n} is the ${name.toLowerCase()}, at ${ruleText(now, api.unit)}. ${s.crowd >= 1 ? `${Math.ceil(s.crowd)} are watching.` : ""}`);
      },
      crowd({ n }) {
        api.hud("crowd", String(n)); sky.crowd(n);
        /* Said at each twenty, down and up, and no oftener. */
        const step = Math.ceil(n / 20);
        if (step !== crowdSaid && n) { api.say(step < crowdSaid ? `People are leaving. ${n} left.` : `${n} are watching.`); crowdSaid = step; }
      },
      home() { tell("lapse", {}); sky.crowd(0); title("Everyone has gone home"); },
      launch({ letters, at, of, clean, volley, chain, lead }) {
        const from = padX(at, of), x = clamp(from + between(-0.04, 0.04), 0.1, 0.9);
        const y = clamp(0.62 - 0.042 * letters + between(-0.04, 0.04), 0.15, 0.62);
        sound("launch");
        if (!clean) {
          tell("launch", { x, y: y + 0.12, from, r: 0.09, shape: "plain", c1: 4, c2: 4, dud: true, lead });
          sky.after(lead, () => sound("dud"));
          return;
        }
        const big = volley >= 14 ? 1.24 : volley >= 7 ? 1.14 : volley >= 3 ? 1.06 : 1;
        tell("launch", { x, y, from, r: (0.13 + 0.015 * letters + 0.006 * chain) * big, shape: shape(volley), c1: colors[0], c2: colors[1], rich: chain >= 4, held: true, lead });
        sky.after(lead, () => {
          sound(letters >= 8 ? "burstLarge" : letters >= 5 ? "burst" : "burstSmall");
          if (volley > 1) sound("join", { combo: volley - 1 });
          if (chain >= 5) sound("crackle");
        });
      },
      salute({ n }) {
        sound("salute");
        for (let i = 0; i < n; i++) tell("launch", { x: 0.1 + (0.8 * (i + 0.5)) / n, y: between(0.2, 0.34) + (Math.abs(i - (n - 1) / 2) / n) * 0.16, r: 0.12 + 0.008 * n, shape: i % 2 ? shape(0) : "wide", c1: colors[i % 2], c2: colors[1 - (i % 2)], held: i % 2 === 0, lead: 0.5 + i * 0.05 });
      },
      off({ volley, mult, points }) {
        tell("off", {});
        sound("setOff");
        sky.cheer();
        const grand = owned.filter((id) => id !== "comet" && id !== "palm");
        tell("launch", { x: clamp(padX(s.wi, s.words.length), 0.28, 0.72), y: 0.36, r: Math.min(0.5, 0.2 + 0.025 * volley), shape: volley >= 6 && grand.length ? grand[Math.floor(rand() * grand.length)] : "crown", c1: colors[0], c2: colors[1], rich: true, life: 1.7, lead: 0.24 });
        const sides = Math.min(8, volley >> 1);
        for (let i = 0; i < sides; i++) tell("launch", { x: 0.08 + (0.84 * (i + 0.5)) / sides, y: between(0.18, 0.5), r: 0.14, shape: i % 2 ? "wide" : "plain", c1: colors[i % 2], c2: colors[1 - (i % 2)], life: 1.4, lead: 0.36 + i * 0.05 });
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
        tell("launch", { x: s.wi < s.words.length / 2 ? 0.8 : 0.2, y: 0.28, r: 0.27, shape: id, c1: colors[0], c2: colors[1], life: 1.6, lead: 0.7 });
        sound("shell");
      },
      finale() {
        tell("lapse", {});
        api.hud("act", "Finale");
        title("The finale");
        api.say("The finale. Ten seconds, and every right key is a rocket.");
      },
      burst({ end, u, n }) {
        const lane = ((n * 7) % 11 + 0.5) / 11, c = Math.floor(rand() * 5);
        const size = end ? 0.2 + 0.05 * u : between(0.1, 0.15) + 0.05 * u;
        for (let i = 0; i < (end ? 2 : 1); i++) tell("launch", { x: 0.06 + 0.88 * ((lane + i * 0.45) % 1), y: between(0.13, 0.6), r: size, shape: end && !i ? shape(1) : rand() < 0.4 ? "wide" : "plain", c1: c, c2: (c + 1 + Math.floor(rand() * 4)) % 5, small: !end, life: 1.1, lead: 0.28 + rand() * 0.1 });
        if (n === 1) sound("finale");
        sky.after(0.3, () => sound(end ? "burst" : "burstSmall"));
      },
      close() {
        title("");
        for (let i = 0; i < 9; i++) tell("launch", { x: 0.08 + (0.84 * ((i * 4) % 9 + 0.5)) / 9, y: between(0.16, 0.42), r: between(0.22, 0.32), shape: shape(i), c1: i % 5, c2: (i + 4) % 5, rich: true, life: 1.7, lead: 0.4 + i * 0.13 });
      },
      end() { api.end({ ...(endless ? { title: "Everyone has gone home" } : {}) }); },
    };
    let crowdSaid = 3;
    const game = show({ pace, rand, places, acts: place.acts.map((a) => a.lines), finale: FINALE_WORDS, on: (kind, o) => on[kind](o) });
    const s = game.state;

    /* Where along the stage a word's rocket stands: the line's own order. */
    const padX = (at, of) => 0.13 + 0.74 * (of > 1 ? at / (of - 1) : 0.5);

    /* ---- the line ---- */
    let drawn = null, spans = [], gaps = [], said = "", noteLeft = 0, saidErr = false;
    function note(text) { said = text; noteLeft = 1500; paintHeld(); }
    function paintText() {
      if (drawn !== s.words) {
        drawn = s.words;
        ui.now.innerHTML = s.words.map((w) => `<span class="gx-fw__w">${[...w.text].map((c) => `<span>${esc(c)}</span>`).join("")}</span>`).join(`<span class="gx-fw__sp"> </span>`);
        spans = [...ui.now.querySelectorAll(".gx-fw__w")];
        gaps = [...ui.now.querySelectorAll(".gx-fw__sp")];
        ui.next.textContent = s.next ? s.next.text : "";
      }
      spans.forEach((w, i) => {
        const word = s.words[i], now = i === s.wi;
        w.className = "gx-fw__w" + (now ? " is-now" : "") + (word.done ? " is-done" : "") + (word.bad ? " is-dud" : "");
        if (!now && !w.dataset.was) return;
        [...w.children].forEach((c, k) => { c.className = !now ? "" : k < s.ci ? "is-done" : k === s.ci && !s.gap ? "is-cur" : ""; if (now) c.textContent = c.classList.contains("is-cur") && s.err !== null && s.err !== " " ? s.err : [...word.text][k]; });
        if (now) w.dataset.was = "1"; else delete w.dataset.was;
      });
      /* The space is a key like any other, so the mark of the next key stands on it. */
      gaps.forEach((g, i) => { g.className = "gx-fw__sp" + (s.gap && i === s.wi - 1 ? " is-cur" : ""); });
      const w = s.words[s.wi];
      sky.stand(s.phase === "acts" && w ? { x: padX(s.wi, s.words.length), of: w.text.length, typed: s.gap ? 0 : s.ci, bad: w.bad, color: colors[0] } : null);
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
      ui.volley.textContent = noteLeft > 0 && !s.volley ? said : acts && s.volley ? `Volley ${s.volley}, ${times(multOf(s.volley))}` : acts ? "Nothing held" : s.phase === "close" ? "The last rockets" : "Every right key is a rocket";
      ui.points.textContent = acts && s.volley ? `${fmt(s.held)} held` : s.phase === "finale" ? `${Math.max(0, Math.ceil(game.fuse() * 10))} s` : "";
      ui.pips.forEach((p, i) => p.classList.toggle("is-lit", i < s.chain));
      off.disabled = !(acts && s.volley);
      off.hidden = !acts;
      line.toggleAttribute("data-low", acts && s.volley > 0 && game.fuse() < 0.35);
    }
    function paint() { line.toggleAttribute("data-bad", s.err !== null); paintText(); paintHeld(); api.hud("score", fmt(s.score)); }
    function nextKey() {
      const w = s.words[s.wi];
      api.nextKey(!w || s.phase === "rest" || s.err !== null ? null : s.gap ? " " : w.text[s.ci]);
    }
    function setOff() { if (game.setOff()) { paint(); } }

    return {
      start() { game.start(); paint(); nextKey(); if (endless) { api.hud("time", "0:00"); api.hud("crowd", String(s.seen)); } },
      frame(dt, _ms, last = true) {
        const d = dt / 1000, held = s.volley, phase = s.phase;
        game.advance(d);
        if (phase !== "acts" && s.phase === "end") return;
        const lights = sky.lightsFor(s.phase === "acts" ? s.volley : 14);
        sky.light(lights);
        sky.step(d);
        if (last) sky.paint();
        ui.fuse.style.transform = `scaleX(${game.fuse().toFixed(3)})`;
        if (titleLeft > 0 && (titleLeft -= dt) <= 0) ui.title.classList.remove("is-on");
        if (noteLeft > 0 && (noteLeft -= dt) <= 0) paintHeld();
        if (endless) api.hud("time", lastedText(s.typed));
        if (held !== s.volley || phase !== s.phase) paint();
        else if (s.phase === "rest") paintHeld();
        else if (s.phase === "finale" || s.volley) paintHeldLight();
      },
      key(ch) {
        const res = game.key(ch);
        if (res === "ignore") return "ignore";
        if (res === "bad" && !saidErr) { saidErr = true; api.say("Wrong key. Backspace takes it out."); }
        api.streak(s.chain);
        paint();
        return res;
      },
      afterKey() { nextKey(); },
      backspace() { if (game.backspace()) { paint(); nextKey(); } },
      enter() { setOff(); return "handled"; },
      paintLine() {},
      resize(w, h) { sky.resize(w, h); },
      summary(out) {
        if (endless) {
          last = null;
          game.stop();
          const gone = s.crowd <= 0, speed = game.speed(), slower = Math.max(PACE.min, Math.floor((speed * 0.8) / PACE.step) * PACE.step);
          return {
            score: s.score, typedMs: s.typed * 1000, count: s.clean, missed: s.duds,
            title: gone ? "Everyone has gone home" : "Show ended",
            tip: gone && slower < pace ? `From a pace of ${ruleText(slower, api.unit)} the crowd would have stayed longer.` : "A word with no wrong key brings people. Slow down for the hard ones.",
            pace: s.P.pace === pace ? "" : `${ruleText(pace, api.unit).replace(/\s.*$/, "")} to ${ruleText(s.P.pace, api.unit)}`,
            rows: [["Score", fmt(s.score)], ["Clean words", `${s.clean} of ${s.total}`], ["Parts", String(s.part - (s.phase === "rest" ? 1 : 0))]],
          };
        }
        const whole = !out.quit && s.phase === "end";
        const best = Number(((((getActive() || {}).gameStats || {}).byMode || {})[`fireworks-${place.id}`] || {}).highScore) || 0;
        const earned = s.shells.filter((id) => !before.shells.includes(id));
        let career = { ...before, shells: [...before.shells, ...earned] };
        const got = earned.slice();
        if (whole) { const r = afterShow(career, { place: place.id, pace, noDuds: s.total > 0 && !s.duds, score: s.score, best }, PLACES.length); career = r.career; got.push(...r.got); }
        last = { record, place: place.id, pace, career, got };
        return {
          score: s.score, count: s.clean, ...(whole && game.speed() >= pace ? { won: true } : {}),
          tip: nextShell(career, pace, s),
          title: out.quit ? "Show ended" : "The show is over",
          rows: [["Largest volley", String(s.bestVolley)], ["Best set off", fmt(s.bestOff)], ["Clean words", `${s.clean} of ${s.total}`]],
          keep(p) { p.gameStats.fireworks = career; },
        };
      },
      destroy() {
        stage.classList.remove("gx-fw");
        line.classList.remove("gx-fw-line");
        line.removeAttribute("data-bad"); line.removeAttribute("data-low");
        off.remove();
        typed.innerHTML = "";
      },
      snapshot() {
        const w = s.words[s.wi];
        return {
          place: endless ? s.place : place.id, pace, phase: s.phase,
          ...(endless ? { part: s.part, partPace: s.P.pace, crowd: s.crowd, people: sky.people, typed: s.typed, seen: sky.place } : {}), act: s.act, line: s.line, next: s.next ? s.next.text : "", word: w ? w.text : "", at: s.ci, gap: s.gap, err: s.err,
          volley: s.volley, held: s.held, chain: s.chain, points: Math.round(s.score), fuse: game.fuse(), clean: s.clean, total: s.total, duds: s.duds, lost: s.lost, offs: s.offs,
          shells: s.shells.slice(), sparks: sky.sparks, stills: sky.stills, rockets: sky.rockets, lit: sky.lit, t: s.t,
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

/* One thing the sky was told, live or played back. */
function play(sky, kind, o) {
  if (kind === "launch") sky.launch(o);
  else sky.release(kind === "off");
}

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
    <div class="gx-shells__sky" data-fw-sky hidden><canvas class="gx-fw__sky" role="img" aria-label="The show, played again"></canvas></div>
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

/* The show's sky again, in the card: the acts in 13 seconds and the
   finale in 5, whatever they took. */
let running = 0;
function replay(box, done, btn) {
  const mine = ++running, frame = box.querySelector("[data-fw-sky]"), canvas = frame.querySelector("canvas");
  frame.hidden = false;
  const sky = createSky(canvas, { place: done.place, reduced: reducedMotion() });
  sky.resize(frame.clientWidth, frame.clientHeight);
  const list = done.record;
  if (!list.length) return;
  const t0 = list[0].t, end = list[list.length - 1].t, first = list.find((e) => e.finale), cut = first ? first.t : end;
  const at = (e) => (e.finale ? REPLAY_ACTS_S + 0.4 + ((e.t - cut) / Math.max(0.01, end - cut)) * REPLAY_FINALE_S : ((e.t - t0) / Math.max(0.01, cut - t0)) * REPLAY_ACTS_S);
  const due = list.map((e) => ({ e, t: 0.4 + at(e) }));
  let i = 0, t = 0, before = performance.now(), held = 0;
  btn.textContent = "Watch from the start";
  frame.scrollIntoView({ block: "nearest", behavior: "instant" });
  const tick = (now) => {
    if (mine !== running || !box.isConnected || box.closest("[hidden]")) return;
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now; t += dt;
    while (i < due.length && due[i].t <= t) { const { kind, o } = due[i++].e; play(sky, kind, o); held = kind === "launch" ? held + (o.held ? 1 : 0) : 0; }
    sky.light(sky.lightsFor(i >= due.length ? 14 : held));
    sky.step(dt); sky.paint();
    if (t < 0.4 + REPLAY_ACTS_S + REPLAY_FINALE_S + REPLAY_TAIL_S) requestAnimationFrame(tick); else btn.textContent = "Watch it again";
  };
  requestAnimationFrame(tick);
}
