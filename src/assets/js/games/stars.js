/* Star Shooter (release 110; its stage new in 2026-12): words drift in from
   every edge as asteroids toward a ship in the middle. The first letter typed
   picks the asteroid that starts with it (no two on screen share a first
   letter), the ship turns to it and fires with each right key, and the last
   letter breaks it. A big asteroid, a word of SPLIT_MIN letters or more, splits
   in two, each piece carrying part of the word. An asteroid that reaches the
   ship costs a life.

   Classic has three lives and builds with time; Sprint is 60 seconds, the next
   asteroid coming as soon as one is gone, with no lives. A third mode, Survival,
   gave way to Keep the Fire (plans/games.md): its address leads there
   (pages/star-shooter-boot.js) and its best stays in the profile, under Retired
   in Stats.

   This file joins the parts and holds no rule of its own:
     games/stars-rules.js   how often they come, how fast, how a word parts,
                            the points, and where the plates stand
     games/stars-stage.js   the picture and every answer to a key
     games/stars-place.js   the ringed planet
     games/sky-sound.js     the sound, into the shell's own bus
     games/picks.js         which ship, by chance or by choice

   Each asteroid's place is its angle from the ship and how far along its trip
   it is (0 at the edge, 1 at the ship), so a resize or a turn of the phone moves
   nothing a player is reading. With reduced motion nothing flies: the ship faces
   its target at once and a broken asteroid is simply gone. */

import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import { isBlocked } from "../engine/wordfilter.js";
import {
  LIVES, SPRINT_MS, SPLIT_MIN,
  lengths, gapMs, travelMs, maxOnScreen, points, splitWord, edgeDistance, angleGap, sprintDue, placePlates,
} from "./stars-rules.js";
import { createStarsStage, kindOf } from "./stars-stage.js";
import { createSkySound } from "./sky-sound.js";
import { SPACE } from "./score/themes.js";
import { gamePicks } from "./picks.js";
import { gameFolds } from "./folds.js";
import { lookOf } from "./scenery/look.js";
import { sceneEnd } from "./scenery/end.js";
import { ownFigure } from "./own-figure.js";
import { reducedMotion } from "../util/motion.js";

const TAU = Math.PI * 2;
/* An asteroid broken this far along its trip was close. */
const CLOSE = 0.7;
/* The end of a Sprint, for the music. */
const FINAL_MS = 15000;

const picks = gamePicks();
gameFolds();
let last = null;                 // the round just ended, for its end card

export default {
  id: "stars",
  needed: (mode, lang = "en") => (lang === "en" ? "abcdefghijklmnopqrstuvwxyz" : ""),
  lineHint: "Type a word to shoot",
  consts: { LIVES, SPRINT_MS, SPLIT_MIN },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "lives", label: "Lives", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  score: () => SPACE,
  startSay: () => "Type a word before it hits your ship.",

  async create(api, mode) {
    const [{ words, lang }, figureOf] = await Promise.all([loadWords("stars"), ownFigure()]);
    const pick = makePicker(words, { lang });
    let other = null;
    if (lang !== "en") {
      try { other = (await import("../engine/wordfilter-langs.js")).BLOCKED_BY_LANG[lang] || new Set(); } catch { other = new Set(); }
    }
    const clean = (w) => !(lang === "en" ? isBlocked(w) : isBlocked(w, other));
    const box = api.stage, sprint = mode === "sprint", reduced = api.reduced, ship = picks.take();
    box.classList.add("gx-stars");
    box.dataset.mode = mode;
    box.innerHTML = "";
    const look = lookOf(box, () => stage.colors(look.now));
    const stage = createStarsStage(box, { ship, reduced, lives: sprint ? 0 : LIVES, figureOf, came: () => still(), look: look.now });
    const sound = createSkySound("space", api.soundBus, api.score && api.score.chord);
    const pen = document.createElement("canvas").getContext("2d");

    let W = api.width, H = api.height, fs = 20;
    let rocks = [];             // { id, text, theta, omega, p, rate, r, piece, big, labelW, typed, side, plate }
    let nextId = 1, target = null;
    let score = 0, combo = 0, bestCombo = 0, destroyed = 0, missed = 0, splits = 0, lives = LIVES, over = false;
    let spawnIn = 400, since = 0, owed = 0;
    const fx = { shots: 0, bursts: 0, turns: 0 };

    const secs = () => api.gameMs / 1000;
    const panOf = (x) => (x / Math.max(1, W)) * 1.4 - 0.7;
    const radiusFor = (text, piece) => (11 + [...text].length * 2.3) * (fs / 20) * (piece ? 0.82 : 1);
    function measure(text) { pen.font = `600 ${fs}px ${look.now.font}`; return pen.measureText(text).width; }
    function posOf(r) {
      const d0 = edgeDistance(W, H, r.theta, fs * 0.9), d1 = stage.shipR * 1.25 + r.r * 0.6;
      const d = d0 + (d1 - d0) * Math.min(1, r.p);
      return { x: W / 2 + Math.cos(r.theta) * d, y: H / 2 + Math.sin(r.theta) * d };
    }

    /* ---- asteroids ---- */
    function freeAngle() {
      let best = Math.random() * TAU, bestGap = -1;
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * TAU;
        const near = rocks.filter((r) => r.p < 0.6);
        const g = near.length ? Math.min(...near.map((r) => angleGap(a, r.theta))) : TAU;
        if (g > bestGap) { best = a; bestGap = g; }
      }
      return best;
    }
    function addRock(text, { piece = false, theta = freeAngle(), p = 0, ms = travelMs(secs()), omega = null } = {}) {
      rocks.push({
        id: nextId++, text, theta, p, rate: (1 - p) / Math.max(1500, ms),
        omega: omega != null ? omega : (Math.random() < 0.5 ? -1 : 1) * (0.00002 + Math.random() * 0.00004),
        r: radiusFor(text, piece), piece, big: !piece && [...text].length >= SPLIT_MIN, labelW: measure(text), typed: 0, side: null, plate: null,
      });
    }
    function spawnNext() {
      if (rocks.length >= maxOnScreen(W)) return;
      const used = new Set(rocks.map((r) => firstKey(r.text)));
      const [min, max] = lengths(secs());
      const word = pick({ min, max, avoid: (w) => used.has(firstKey(w)) });
      if (!word) return;
      addRock(word);
      api.say(word);
    }
    function removeRock(r) {
      rocks = rocks.filter((o) => o !== r);
      if (target === r) target = null;
    }
    const face = (r) => ({ id: r.id, text: r.text, ...posOf(r), r: r.r, p: r.p, piece: r.piece, big: r.big });
    /* A word's plate: beside its asteroid, clear of the other plates, and
       always wholly on the stage (stars-rules.js, placePlates). One that changes
       sides glides there, and with reduced motion is simply there. */
    function layPlates(dt = 0) {
      const at = placePlates(rocks.map((r) => ({ ...posOf(r), r: r.r * 1.1, w: r.labelW + 12, h: Math.round(fs * 1.36), side: r.side })), { w: W, h: H, ship: stage.shipR * 1.2 });
      rocks.forEach((r, i) => {
        const { x, y } = posOf(r), b = at[i], ox = b.x - x, oy = b.y - y;
        r.side = b.side;
        const k = r.plate && !reduced ? 1 - Math.exp(-dt / 45) : 1;
        r.ox = k === 1 ? ox : r.ox + (ox - r.ox) * k;
        r.oy = k === 1 ? oy : r.oy + (oy - r.oy) * k;
        r.plate = { x: Math.max(3, Math.min(W - b.w - 3, x + r.ox)), y: Math.max(3, Math.min(H - b.h - 3, y + r.oy)), w: b.w, h: b.h };
      });
    }
    const view = () => { if (rocks.some((r) => !r.plate)) layPlates(); return { fs, rocks: rocks.map((r) => ({ ...face(r), typed: r === target ? r.typed : 0, on: r === target, box: r.plate })) }; };

    /* ---- the round's events ---- */
    /* The stage is drawn once before the count: again when the gorilla's picture comes. */
    let waiting = true;
    function still() { if (waiting && W) stage.draw(0, view()); }
    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("lives", lives, LIVES);
      api.hud("combo", String(combo));
    }
    const streak = () => { stage.streak(combo); sound.streak(combo); };
    function destroy(r) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      destroyed++;
      score += points(r.text, combo);
      const o = face(r), pan = panOf(o.x);
      stage.broke(o, o.x, o.y, fs);
      if (!reduced) fx.bursts++;
      sound.burst(kindOf(r.text, r.piece), { pan, combo });
      if (r.p > CLOSE) sound.cheer(pan);
      streak();
      const at = { theta: r.theta, p: r.p, rate: r.rate };
      removeRock(r);
      if (r.big) {
        const taken = new Set(rocks.map((q) => firstKey(q.text)));
        const pair = splitWord(r.text, { ok: clean, taken });
        if (pair) {
          splits++;
          const left = Math.max(2500, (1 - at.p) / at.rate);
          pair.forEach((t, i) => {
            const s = i ? 1 : -1;
            addRock(t, { piece: true, theta: at.theta + s * 0.3, p: Math.max(0, at.p - 0.08), ms: left, omega: s * 0.00006 });
          });
          api.say(`Split: ${pair[0]}, ${pair[1]}.`);
        }
      }
      paintHud();
    }
    function reach(r) {
      const was = target === r, o = face(r);
      removeRock(r);
      if (was) { api.setBuffer(""); api.nextKey(null); stage.calm(); }
      combo = 0;
      streak();
      missed++;
      api.lost(r.text);
      if (!sprint) lives--;
      stage.hit(o, o.x, o.y, lives);
      sound.lost(panOf(o.x));
      api.say(sprint ? `${r.text} hit your ship.` : `${r.text} hit your ship. ${lives} ${lives === 1 ? "life" : "lives"} left.`);
      paintHud();
      if (!sprint && lives <= 0) { over = true; api.end({ title: "Your ship is down" }); }
    }

    return {
      ready: paintHud,
      start() { waiting = false; last = null; paintHud(); spawnNext(); spawnIn = gapMs(0); stage.draw(0, view()); },
      resize(w, h) {
        W = w; H = h;
        fs = Math.round(Math.max(18, Math.min(22, W / 38)));
        for (const r of rocks) { r.labelW = measure(r.text); r.r = radiusFor(r.text, r.piece); r.plate = null; }
        stage.resize(w, h);
        stage.draw(0, view());
      },
      frame(dt, _ms, lastPiece = true) {
        if (sprint && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        for (const r of rocks.slice()) {
          r.p += dt * r.rate;
          r.theta += dt * r.omega;
          if (r.p >= 1) { reach(r); if (over) return; }
        }
        if (sprint) { since += dt; if (sprintDue(rocks.length, since)) { since = 0; spawnNext(); } }
        else if ((spawnIn -= dt) <= 0) { spawnNext(); spawnIn = gapMs(secs()); }
        owed += dt;
        if (!lastPiece) return;
        layPlates(owed);
        if (sprint) paintHud();
        if (target) { const { x, y } = posOf(target); stage.aim(x, y); }
        sound.keep();
        stage.draw(owed / 1000, view());
        owed = 0;
      },
      key(ch, buf) {
        const bad = () => { combo = 0; streak(); paintHud(); stage.wrong(); return "bad"; };
        const right = (r, n) => {
          const L = [...r.text].length, o = face(r);
          stage.aim(o.x, o.y);
          sound.key(n - 1, L, combo, panOf(o.x));
          stage.shot(o, o.x, o.y, n, L);
          if (!reduced) fx.shots++;
          if (n === L) { destroy(r); return "done"; }
          r.typed = n;
          return "ok";
        };
        if (!buf) {
          if (ch === " ") return "ignore";
          const r = rocks.find((o) => typesLetter(ch, o.text[0]));
          if (!r) return bad();
          if (target && target !== r) target.typed = 0;
          target = r;
          if (!reduced) fx.turns++;
          return right(r, 1);
        }
        const r = target;
        if (!r || !rocks.includes(r)) return "bad";
        return typesLetter(ch, [...r.text][buf.length]) ? right(r, buf.length + 1) : bad();
      },
      want: (buf) => (target ? [...target.text][buf.length] : null),
      afterKey(buf) { api.nextKey(target ? [...target.text][buf.length] : null); },
      onBuffer(buf) {
        if (!target) return;
        if (!buf) { target.typed = 0; target = null; api.nextKey(null); stage.calm(); }
        else { target.typed = buf.length; stage.show(); }
      },
      summary(out) {
        last = { ship, count: destroyed, won: !over, figureOf };
        const rows = [["Destroyed", String(destroyed)], ["Hits taken", String(missed)], ["Longest combo", String(bestCombo)]];
        return { score, count: destroyed, missed, lost: over, title: out.title || (out.quit ? "Round ended" : "Round over"), rows };
      },
      /* The nearest asteroid, and the last life or the end of the Sprint
         (score/music.js). */
      mood() {
        const near = rocks.reduce((m, r) => Math.max(m, r.p), 0);
        return { danger: Math.max(0, Math.min(1, (near - 0.5) / 0.45)), last: sprint ? api.gameMs > SPRINT_MS - FINAL_MS : lives === 1 };
      },
      destroy() {
        look.stop();
        sound.quiet();
        stage.remove();
        box.classList.remove("gx-stars");
      },
      snapshot() {
        const list = view().rocks;
        return {
          score, destroyed, missed, lives, combo, splits, ship,
          fontPx: fs, target: target ? target.text : null,
          width: W, height: H,
          rocks: rocks.map((r, i) => ({ text: r.text, p: r.p, rate: r.rate, piece: r.piece, big: r.big, r: r.r, x: list[i].x, y: list[i].y, label: r.plate })),
          fx: { ...fx, live: stage.flying }, spare: stage.spare,
        };
      },
    };
  },

  /* What became of the round, over the end card's figures: the asteroids broken
     join the rings, and the ship flies on, or is come for. */
  afterEnd({ root }) {
    const old = root.querySelector(".gx-scene-end");
    if (old) old.remove();
    if (!last) return;
    const { ship, count, won, figureOf } = last;
    sceneEnd(root, (box, reduced) => {
      const stage = createStarsStage(box, { ship, reduced, figureOf, look: { font: "sans-serif" } });
      stage.resize(box.clientWidth, box.clientHeight);
      stage.end({ won, count });
      return stage;
    }, reducedMotion());
  },
};
