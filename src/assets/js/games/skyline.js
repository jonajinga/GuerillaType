/* Skyline Guard (release 127; its stage new in 2026-12): words fall from the
   sky toward six towers along the river. The first letter typed picks the
   falling word that starts with it (no two in the sky share a first key), and
   the last letter fires the launcher in the middle, whose shot meets the word
   and breaks it. A word that reaches a tower brings it down.

   Classic lasts until every tower is down; every third wave cleared brings
   back one that fell. Sprint lasts two minutes, and a tower that falls comes
   back on its own after ten seconds. In both the words come in waves, each
   faster and longer than the last.

   This file joins the parts and holds no rule of its own:
     games/skyline-rules.js   the waves, the lengths, the falls, the points
     games/skyline-stage.js   the picture and every answer to a key
     games/skyline-place.js   the city and its four hours
     games/sky-sound.js       the sound, into the shell's own bus
     games/picks.js           which hour, by chance or by choice

   Each word's place is where it began across the top, its tower, and how far
   along its fall it is (0 at the top, 1 at the tower), so a resize or a turn of
   the phone moves nothing a player is reading. With reduced motion nothing
   flies, a word shot down is simply gone, and the words fall in steps. */

import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import {
  CITIES, SPRINT_MS, BONUS_EVERY, REBUILD_MS, WAVE_REST_MS,
  waveSize, lengths, fallMs, gapMs, maxOnScreen, points, slotX, launcherX, pickCity, startX, stepped,
} from "./skyline-rules.js";
import { createGuardStage, kindOf } from "./skyline-stage.js";
import { createSkySound } from "./sky-sound.js";
import { CITY } from "./score/themes.js";
import { gamePicks } from "./picks.js";
import { gameFolds } from "./folds.js";
import { lookOf } from "./scenery/look.js";
import { sceneEnd } from "./scenery/end.js";
import { ownFigure } from "./own-figure.js";
import { reducedMotion } from "../util/motion.js";

const plural = (n) => `${n} ${n === 1 ? "tower" : "towers"}`;
const SLOTS = Array.from({ length: CITIES }, (_, i) => slotX(i));
/* A word stopped this far down its fall, over a tower that stands, was close. */
const CLOSE = 0.72;
/* The end of a Sprint, for the music. */
const FINAL_MS = 20000;

const picks = gamePicks();
gameFolds();
let last = null;                 // the round just ended, for its end card

export default {
  id: "skyline",
  needed: (mode, lang = "en") => (lang === "en" ? "abcdefghijklmnopqrstuvwxyz" : ""),
  lineHint: "Type a falling word",
  consts: { CITIES, SPRINT_MS, BONUS_EVERY, REBUILD_MS, WAVE_REST_MS },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "cities", label: "Towers" },
    { id: "combo", label: "Combo" },
  ],
  score: () => CITY,
  startSay: () => "Type a word before it lands.",

  async create(api, mode) {
    const [{ words: pool, lang }, figureOf] = await Promise.all([loadWords("skyline"), ownFigure()]);
    const pick = makePicker(pool, { lang });
    const box = api.stage, sprint = mode === "sprint", reduced = api.reduced, hour = picks.take();
    box.classList.add("gx-sky");
    box.dataset.mode = mode;
    box.innerHTML = "";
    const look = lookOf(box, () => stage.colors(look.now));
    const stage = createGuardStage(box, { hour, reduced, slots: SLOTS, launcherX: launcherX(), figureOf, came: () => still(), look: look.now });
    const sound = createSkySound("city", api.soundBus, api.score && api.score.chord);
    const pen = document.createElement("canvas").getContext("2d");

    let W = api.width, H = api.height, fs = 20;
    let words = [];             // { id, text, x0, city, p, rate, typed, labelW }
    let shot = [];              // typed in full, still falling until the shot arrives
    let nextId = 1, target = null;
    let score = 0, combo = 0, bestCombo = 0, destroyed = 0, landed = 0, lost = 0, rebuilt = 0, over = false;
    const standing = Array(CITIES).fill(true), downAt = Array(CITIES).fill(0);
    let wave = 1, sent = 0, spawnIn = 600, rest = 0, titleFor = 1500, owed = 0;
    const fx = { missiles: 0, bursts: 0, turns: 0 };

    const standingCount = () => standing.filter(Boolean).length;
    const panOf = (x) => (x / Math.max(1, W)) * 1.4 - 0.7;
    const top = () => fs * 1.5 + 26;

    /* ---- where a word is ---- */
    function posOf(w, drawn = false) {
      const p = drawn && reduced ? stepped(w.p) : Math.min(1, w.p), x0 = w.x0 * W, x1 = slotX(w.city) * W, y0 = top(), y1 = stage.topOf(w.city);
      return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p, dx: x1 - x0, dy: y1 - y0 };
    }
    function measure(text) { pen.font = `600 ${fs}px ${look.now.font}`; return pen.measureText(text).width; }
    /* A word's plate stands over what falls, wholly on the stage. */
    function plateOf(w, at) {
      const h = Math.round(fs * 1.5), bw = w.labelW + 16, r = Math.max(15, 22 * Math.min(1.5, Math.max(0.6, H / 720)));
      return { x: Math.max(3, Math.min(W - bw - 3, at.x - bw / 2)), y: Math.max(3, at.y - h - r - 3), w: bw, h };
    }
    /* What the stage draws. No plate lies on another: the later one moves up
       or aside. */
    function view() {
      const list = [];
      const put = (w, isShot) => {
        const at = posOf(w, true), l = Math.hypot(at.dx, at.dy) || 1;
        list.push({ id: w.id, text: w.text, x: at.x, y: at.y, dx: at.dx / l, dy: at.dy / l, p: Math.min(1, w.p), typed: w.typed, done: w.typed / [...w.text].length, on: w === target && !isShot, shot: isShot, spent: !standing[w.city], box: plateOf(w, at) });
      };
      for (const w of shot) put(w, true);
      for (const w of words) put(w, false);
      const by = list.slice().sort((a, b) => b.p - a.p);
      for (let i = 1; i < by.length; i++) for (let q = 0; q < i; q++) {
        const a = by[i].box, b = by[q].box;
        if (!(a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3)) continue;
        const up = b.y - a.h - 4;
        if (up >= 3) a.y = up; else a.x = a.x + a.w / 2 < b.x + b.w / 2 ? Math.max(3, b.x - a.w - 5) : Math.min(W - a.w - 3, b.x + b.w + 5);
      }
      return { words: list, fs, streak: combo, title: `Wave ${wave}`, titleA: Math.min(1, titleFor / 300) };
    }

    /* ---- the round's events ---- */
    /* The stage is drawn once before the count: again when the gorilla's picture comes. */
    let waiting = true;
    function still() { if (waiting && W) stage.draw(0, view()); }
    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("cities", String(standingCount()));
      api.hud("combo", String(combo));
    }
    const streak = () => { stage.streak(combo); sound.streak(combo); };
    function spawnNext() {
      if (words.length >= maxOnScreen(W) || sent >= waveSize(wave)) return false;
      const used = new Set(words.map((w) => firstKey(w.text)));
      const [min, max] = lengths(wave);
      const text = pick({ min, max, avoid: (w) => used.has(firstKey(w)) });
      if (!text) return false;
      const city = pickCity(standing, words.map((w) => w.city));
      words.push({ id: nextId++, text, city, x0: startX(city), p: 0, rate: 1 / fallMs(wave), typed: 0, labelW: measure(text) });
      sent++;
      api.say(text);
      return true;
    }
    function removeWord(w) {
      words = words.filter((o) => o !== w);
      if (target === w) target = null;
    }
    function aimAt(w) { const { x, y } = posOf(w); stage.aim(x, y); if (!reduced) fx.turns++; }
    function destroy(w) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      destroyed++;
      score += points(w.text, combo);
      w.typed = [...w.text].length;
      const close = w.p > CLOSE && standing[w.city], pan = panOf(posOf(w).x), at = combo;
      removeWord(w);
      streak();
      sound.fire();
      const hit = () => { shot = shot.filter((o) => o !== w); sound.burst(kindOf(w.text), { pan, combo: at }); if (!reduced) fx.bursts++; if (close) { stage.cheer(w.city); sound.cheer(pan); } };
      if (!reduced) { shot.push(w); fx.missiles++; }
      stage.fire({ id: w.id, text: w.text }, () => { const { x, y } = posOf(w); return [x, y]; }, fs, hit);
      paintHud();
    }
    function land(w) {
      const was = target === w, { x, y } = posOf(w), pan = panOf(x);
      removeWord(w);
      if (was) { api.setBuffer(""); api.nextKey(null); stage.calm(); }
      landed++;
      combo = 0;
      streak();
      const hit = standing[w.city];
      if (hit) {
        standing[w.city] = false;
        downAt[w.city] = api.gameMs;
        lost++;
        api.lost(w.text);
        stage.lost(w.city, x, y);
        sound.lost(pan);
      } else { stage.landed(x, y); sound.thud(pan); }
      const left = standingCount();
      api.say(hit ? `${w.text} hit a tower. ${plural(left)} left.` : `${w.text} landed.`);
      paintHud();
      if (!sprint && left === 0) { over = true; api.end({ title: "Every tower is down" }); }
    }
    function rebuild(i) {
      standing[i] = true;
      rebuilt++;
      stage.rebuilt(i);
      sound.rebuilt(panOf(slotX(i) * W));
      paintHud();
    }
    function waveCleared() {
      let bonus = "";
      if (!sprint && wave % BONUS_EVERY === 0) {
        const down = standing.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
        if (down.length) { rebuild(down[Math.floor(Math.random() * down.length)]); bonus = `A bonus tower is rebuilt. ${plural(standingCount())} standing. `; }
      }
      wave++;
      stage.waveDone();
      sound.wave();
      sent = 0;
      rest = WAVE_REST_MS;
      titleFor = WAVE_REST_MS + 1200;
      api.say(`${bonus}Wave ${wave}.`);
    }

    return {
      ready: paintHud,
      start() { waiting = false; last = null; paintHud(); spawnNext(); spawnIn = gapMs(wave); stage.draw(0, view()); },
      resize(w, h) {
        W = w; H = h;
        fs = Math.round(Math.max(18, Math.min(26, W / 34)));
        for (const x of words) x.labelW = measure(x.text);
        stage.resize(w, h);
        stage.draw(0, view());
      },
      frame(dt, _ms, lastPiece = true) {
        if (sprint && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        titleFor = Math.max(0, titleFor - dt);
        /* A word already shot keeps falling until the shot arrives. */
        for (const w of shot) w.p = Math.min(1, w.p + dt * w.rate);
        for (const w of words.slice()) {
          w.p += dt * w.rate;
          if (w.p >= 1) { land(w); if (over) return; }
        }
        if (sprint) {
          for (let i = 0; i < CITIES; i++) if (!standing[i] && api.gameMs - downAt[i] >= REBUILD_MS) { rebuild(i); api.say(`A tower is rebuilt. ${plural(standingCount())} standing.`); }
        }
        if (rest > 0) {
          rest -= dt;
          if (rest <= 0) { rest = 0; spawnIn = 0; }
        } else if (sent >= waveSize(wave) && words.length === 0) {
          waveCleared();
        } else {
          spawnIn -= dt;
          if (spawnIn <= 0) spawnIn = spawnNext() ? gapMs(wave) : 120;
        }
        owed += dt;
        if (!lastPiece) return;
        if (sprint) paintHud();
        if (target) { const { x, y } = posOf(target); stage.aim(x, y); }
        sound.keep();
        stage.draw(owed / 1000, view());
        owed = 0;
      },
      key(ch, buf) {
        const bad = () => { combo = 0; streak(); paintHud(); stage.wrong(); return "bad"; };
        const right = (w, n) => {
          const L = [...w.text].length, { x, y } = posOf(w);
          sound.key(n - 1, L, combo, panOf(x));
          if (n === L) { destroy(w); return "done"; }
          w.typed = n;
          stage.key({ id: w.id, text: w.text, x, y }, n, L);
          return "ok";
        };
        if (!buf) {
          if (ch === " ") return "ignore";
          const w = words.find((o) => typesLetter(ch, o.text[0]));
          if (!w) return bad();
          if (target && target !== w) target.typed = 0;
          target = w;
          aimAt(w);
          return right(w, 1);
        }
        const w = target;
        if (!w || !words.includes(w)) return "bad";
        return typesLetter(ch, [...w.text][buf.length]) ? right(w, buf.length + 1) : bad();
      },
      want: (buf) => (target ? [...target.text][buf.length] : null),
      afterKey(buf) { api.nextKey(target ? [...target.text][buf.length] : null); },
      onBuffer(buf) {
        if (!target) return;
        if (!buf) { target.typed = 0; target = null; api.nextKey(null); stage.calm(); }
        else { target.typed = buf.length; stage.show(); }
      },
      summary(out) {
        last = { hour, standing: standing.slice(), count: destroyed, won: !over, figureOf };
        const rows = [["Destroyed", String(destroyed)], ["Towers lost", String(lost)], ["Longest combo", String(bestCombo)]];
        if (!sprint) rows.push(["Waves", String(wave)]);
        return { score, count: destroyed, missed: landed, lost: over, title: out.title || (out.quit ? "Round ended" : "Round over"), rows };
      },
      /* The lowest word over a tower that stands, and the last tower or the end of
         the Sprint (score/music.js). */
      mood() {
        const low = words.reduce((m, w) => (standing[w.city] ? Math.max(m, w.p) : m), 0);
        return { danger: Math.max(0, Math.min(1, (low - 0.5) / 0.45)), last: sprint ? api.gameMs > SPRINT_MS - FINAL_MS : standingCount() === 1 };
      },
      destroy() {
        look.stop();
        sound.quiet();
        stage.remove();
        box.classList.remove("gx-sky");
      },
      snapshot() {
        const list = view().words;
        return {
          score, destroyed, landed, lost, rebuilt, combo, bestCombo, wave, sent, rest, hour, spare: stage.spare,
          standing: standing.slice(), cities: standingCount(),
          fontPx: fs, target: target ? target.text : null, width: W, height: H,
          cityTop: Math.min(...SLOTS.map((_, i) => stage.topOf(i))), ground: stage.size.ground,
          words: words.map((w) => { const { x, y } = posOf(w), o = list.find((v) => v.id === w.id); return { text: w.text, p: w.p, rate: w.rate, city: w.city, spent: !standing[w.city], x, y, drawn: { x: o.x, y: o.y }, label: o.box }; }),
          fx: { ...fx, live: stage.flying, doomed: shot.length },
        };
      },
    };
  },

  /* The city as the round left it, over the end card's figures: a lantern goes
     up for every word shot down. */
  afterEnd({ root }) {
    const old = root.querySelector(".gx-scene-end");
    if (old) old.remove();
    if (!last) return;
    const { hour, standing, count, won, figureOf } = last;
    sceneEnd(root, (box, reduced) => {
      const stage = createGuardStage(box, { hour, reduced, slots: SLOTS, launcherX: launcherX(), figureOf, look: { font: "sans-serif" } });
      stage.resize(box.clientWidth, box.clientHeight);
      stage.set(standing);
      stage.end({ won, count });
      return stage;
    }, reducedMotion());
  },
};
