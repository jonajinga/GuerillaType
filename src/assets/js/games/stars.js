/* Star Shooter (release 110): words drift in from every edge as
   asteroids toward a ship in the middle. The first letter typed picks
   the asteroid that starts with it (no two on screen share a first
   letter), the ship turns to it and fires with each right key, and the
   last letter destroys it. A big asteroid, a word of SPLIT_MIN letters
   or more, splits in two, each piece carrying part of the word. An
   asteroid that reaches the ship costs a life.

   Classic has three lives and builds with time; Sprint is 60 seconds
   with no lives; Survival has three lives, builds faster, and brings
   two power-ups as special asteroids: shield and slow.

   Everything on the stage is drawn on one <canvas>, in the theme's own
   ink and paper, read from its CSS. Each asteroid's place is its angle
   from the ship and how far along its trip it is (0 at the edge, 1 at
   the ship), so a resize or a turn of the phone moves nothing a player
   is reading. anime.js (served from this site, scripts/vendor-libs.mjs)
   moves what is only decoration: the ship's turn, the shots and the
   bursts. With reduced motion none of that is drawn: the ship faces its
   target at once and a destroyed asteroid is simply gone. fireworks-js
   marks a new personal best on the end screen, and not with reduced
   motion either. */

import { reducedMotion } from "../util/motion.js";
import { getActive } from "../profiles.js";
import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import { isBlocked } from "../engine/wordfilter.js";
import { icon } from "../util/icons.js";
import {
  LIVES, SPRINT_MS, POWER, SURVIVAL_PACE, SPLIT_MIN,
  lengths, gapMs, travelMs, maxOnScreen, points, splitWord, edgeDistance, angleGap,
} from "./stars-rules.js";

export const ANIME_URL = "/assets/vendor/animejs-4.5.0/anime.js";
export const FIREWORKS_URL = "/assets/vendor/fireworks-2.10.8/fireworks.js";

let animeP = null;
function loadAnime() {
  if (!animeP) animeP = import(ANIME_URL).catch(() => { animeP = null; return null; });
  return animeP;
}
/* Asked for while the start screen is up, so the first shot has it. */
if (!reducedMotion()) loadAnime();

const TAU = Math.PI * 2;

export default {
  id: "stars",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type a word to shoot",
  consts: { LIVES, SPRINT_MS, POWER, SPLIT_MIN, SURVIVAL_PACE },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "lives", label: "Lives", hearts: true },
    { id: "combo", label: "Combo" },
  ],
  startSay: () => "Asteroids drift toward your ship from every side.",

  /* A new personal best: fireworks over the end screen for a few
     seconds, never with reduced motion, and never in the way of a
     click or a screen reader. */
  async celebrate({ reduced }) {
    if (reduced) return;
    /* Settings, After a run: Fireworks on a new best (fx/best-fireworks.js). */
    try { if (((getActive() || {}).preferences || {}).bestFireworks === false) return; } catch {}
    let mod = null;
    try { mod = await import(FIREWORKS_URL); } catch { return; }
    if (!mod || !mod.Fireworks) return;
    document.querySelectorAll(".gx-fireworks").forEach((e) => e.remove());
    const box = document.createElement("div");
    box.className = "gx-fireworks";
    box.setAttribute("aria-hidden", "true");
    document.body.appendChild(box);
    const fw = new mod.Fireworks(box, {
      autoresize: true, opacity: 0.5, acceleration: 1.03, friction: 0.97, gravity: 1.5,
      particles: 60, traceLength: 3, explosion: 5, intensity: 24, flickering: 30,
      lineWidth: { explosion: { min: 1, max: 3 }, trace: { min: 1, max: 2 } },
      sound: { enabled: false },
    });
    fw.start();
    setTimeout(() => { try { fw.waitStop(true).then(() => box.remove()); } catch { box.remove(); } }, 3200);
  },

  async create(api, mode) {
    const { words, lang } = await loadWords("stars");
    const pick = makePicker(words, { lang });
    let other = null;
    if (lang !== "en") {
      try { other = (await import("../engine/wordfilter-langs.js")).BLOCKED_BY_LANG[lang] || new Set(); } catch { other = new Set(); }
    }
    const clean = (w) => !(lang === "en" ? isBlocked(w) : isBlocked(w, other));
    const stage = api.stage;
    const sprint = mode === "sprint", survival = mode === "survival";
    const pace = survival ? SURVIVAL_PACE : 1;
    const reduced = api.reduced;
    let A = null;                                 // anime.js, once loaded
    if (!reduced) loadAnime().then((m) => { A = m; });

    let W = api.width, H = api.height, fs = 20, dpr = 1;
    let rocks = [];             // { id, text, theta, omega, p, rate, r, shape, rot, spin, power, piece, labelW }
    let nextId = 1;
    let target = null;
    let score = 0, combo = 0, bestCombo = 0, destroyed = 0, missed = 0, splits = 0, powers = 0, lives = LIVES, over = false;
    let spawnIn = 400;
    let shield = false, slowMs = 0;
    let nextPowerAt = POWER.EVERY, powerCount = 0;
    const ship = { angle: 0 };
    let shots = [], bursts = [], rings = [];
    const fx = { shots: 0, bursts: 0, turns: 0 };
    let dots = [];
    const col = {};

    stage.classList.add("gx-stars");
    stage.dataset.mode = mode;
    stage.innerHTML = `<canvas class="gx-stars__sky"></canvas><div class="gx-stars__banner" hidden></div>`;
    const canvas = stage.querySelector("canvas");
    const banner = stage.querySelector(".gx-stars__banner");
    const ctx = canvas.getContext("2d");

    /* The theme's ink and paper, read again when the theme changes. */
    function readColors() {
      const cs = getComputedStyle(stage);
      const v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
      col.ink = v("--fg-0", "#111"); col.mid = v("--fg-1", "#333"); col.soft = v("--fg-2", "#666");
      col.paper = v("--bg-0", "#fff"); col.raised = v("--bg-2", "#eee");
      col.bad = v("--bad", "#b00"); col.good = v("--good", "#060");
      col.font = v("--font-typing", "monospace");
    }
    readColors();
    const themeWatch = new MutationObserver(() => { readColors(); draw(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const onScheme = () => { readColors(); draw(); };
    if (mq && mq.addEventListener) mq.addEventListener("change", onScheme);

    const cx = () => W / 2, cy = () => H / 2;
    const shipR = () => Math.max(12, Math.min(20, Math.min(W, H) / 24));
    const secs = () => (api.gameMs / 1000) * pace;
    const margin = () => fs * 0.9;
    function posOf(r) {
      const d0 = edgeDistance(W, H, r.theta, margin());
      const d1 = shipR() + r.r * 0.6;
      const d = d0 + (d1 - d0) * Math.min(1, r.p);
      return { x: cx() + Math.cos(r.theta) * d, y: cy() + Math.sin(r.theta) * d };
    }
    const radiusFor = (text) => (10 + [...text].length * 2.6) * (fs / 20);

    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("lives", lives, LIVES);
      api.hud("combo", String(combo));
    }
    function paintBanner() {
      const parts = [];
      if (shield) parts.push(`<span class="gx-stars__chip">${icon("shield")}<span>Shield</span></span>`);
      if (slowMs > 0) parts.push(`<span class="gx-stars__chip">${icon("turtle")}<span>Slow ${Math.ceil(slowMs / 1000)}s</span></span>`);
      const html = parts.join("");
      if (banner.innerHTML !== html) banner.innerHTML = html;
      banner.hidden = !html;
    }

    /* ---- asteroids ---- */
    function makeShape() {
      const n = 9 + Math.floor(Math.random() * 4);
      return Array.from({ length: n }, () => 0.78 + Math.random() * 0.3);
    }
    function measure(text) {
      ctx.font = `${fs}px ${col.font}`;
      return ctx.measureText(text).width;
    }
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
    function addRock(text, { power = null, piece = false, theta = freeAngle(), p = 0, ms = travelMs(secs()), omega = null } = {}) {
      const r = {
        id: nextId++, text, theta, p, rate: (1 - p) / Math.max(1500, ms),
        omega: omega != null ? omega : (Math.random() < 0.5 ? -1 : 1) * (0.00002 + Math.random() * 0.00004),
        r: radiusFor(text) * (piece ? 0.8 : 1), shape: makeShape(), rot: Math.random() * TAU,
        spin: (Math.random() < 0.5 ? -1 : 1) * (0.0004 + Math.random() * 0.0006),
        power, piece, big: !piece && !power && [...text].length >= SPLIT_MIN, labelW: measure(text), typed: 0,
      };
      rocks.push(r);
      return r;
    }
    function spawnNext() {
      if (rocks.length >= maxOnScreen(W)) return;
      const used = new Set(rocks.map((r) => firstKey(r.text)));
      if (survival && destroyed >= nextPowerAt && !rocks.some((r) => r.power)) {
        const kind = POWER.CYCLE[powerCount % POWER.CYCLE.length];
        const word = POWER.WORDS[kind];
        if (!used.has(firstKey(word))) {
          powerCount++;
          nextPowerAt = destroyed + POWER.EVERY;
          addRock(word, { power: kind });
          api.say(`Power-up: ${word}.`);
          return;
        }
      }
      const [min, max] = lengths(secs());
      const powerWords = Object.values(POWER.WORDS);
      const word = pick({ min, max, avoid: (w) => used.has(firstKey(w)) || powerWords.includes(w) });
      if (!word) return;
      addRock(word);
      api.say(word);
    }
    function removeRock(r) {
      rocks = rocks.filter((o) => o !== r);
      if (target === r) target = null;
    }

    /* ---- decoration (anime.js), never with reduced motion ---- */
    function turnTo(r) {
      const { x, y } = posOf(r);
      let want = Math.atan2(y - cy(), x - cx()) + Math.PI / 2;
      while (want - ship.angle > Math.PI) want -= TAU;
      while (want - ship.angle < -Math.PI) want += TAU;
      if (reduced || !A) { ship.angle = want; return; }
      fx.turns++;
      A.animate(ship, { angle: want, duration: 140, ease: "outQuad" });
    }
    function shoot(r) {
      if (reduced || !A) return;
      const { x, y } = posOf(r);
      const n = shipR();
      const s = { x0: cx() + Math.sin(ship.angle) * n, y0: cy() - Math.cos(ship.angle) * n, x1: x, y1: y, t: 0 };
      shots.push(s);
      fx.shots++;
      A.animate(s, { t: 1, duration: 110, ease: "linear", onComplete: () => { shots = shots.filter((o) => o !== s); } });
    }
    function burst(r) {
      if (reduced || !A) return;
      const { x, y } = posOf(r);
      const n = 10;
      const parts = Array.from({ length: n }, (_, i) => ({ x, y, a: 1, ang: (i / n) * TAU + Math.random() * 0.4, d: r.r * (0.9 + Math.random() * 0.9) }));
      const b = { parts };
      bursts.push(b);
      fx.bursts++;
      A.animate(parts, {
        x: (p) => p.x + Math.cos(p.ang) * p.d,
        y: (p) => p.y + Math.sin(p.ang) * p.d,
        a: 0, duration: 520, ease: "outQuad",
        onComplete: () => { bursts = bursts.filter((o) => o !== b); },
      });
    }
    function ring(kind) {
      if (reduced || !A) return;
      const g = { r: shipR(), a: 1, kind };
      rings.push(g);
      A.animate(g, { r: shipR() * 3.2, a: 0, duration: 600, ease: "outQuad", onComplete: () => { rings = rings.filter((o) => o !== g); } });
    }

    /* ---- the round's events ---- */
    function destroy(r) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      destroyed++;
      score += points(r.text, combo);
      const pan = posOf(r).x / Math.max(1, W) * 1.2 - 0.6;
      api.sound("shot", { pan });
      api.sound(r.power ? "power" : r.big ? "destroyBig" : "destroy", { combo, pan });
      burst(r);
      const at = { theta: r.theta, p: r.p, rate: r.rate };
      removeRock(r);
      if (r.power === "shield") { shield = true; powers++; api.say("Shield. It takes the next hit for you."); }
      else if (r.power === "slow") { slowMs = POWER.SLOW_MS; powers++; api.say("Slow. Asteroids move at half speed for 6 seconds."); }
      else if (r.big) {
        const taken = new Set(rocks.map((o) => firstKey(o.text)));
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
      paintBanner();
    }
    function reach(r) {
      const wasTarget = target === r;
      removeRock(r);
      if (wasTarget) { api.setBuffer(""); api.nextKey(null); }
      if (r.power) { api.say(`The ${r.text} power-up passed.`); return; }
      combo = 0;
      if (shield) {
        shield = false;
        ring("shield");
        api.say(`Your shield took the hit from ${r.text}.`);
        paintHud(); paintBanner();
        return;
      }
      missed++;
      api.lost(r.text);
      api.sound("life", { soft: sprint ? 0.5 : 1 });
      ring("hit");
      if (!sprint) lives--;
      stage.classList.remove("is-hit");
      if (!reduced) { void stage.offsetWidth; stage.classList.add("is-hit"); }
      api.say(sprint ? `${r.text} hit your ship.` : `${r.text} hit your ship. ${lives} ${lives === 1 ? "life" : "lives"} left.`);
      paintHud();
      paintBanner();
      if (!sprint && lives <= 0) { over = true; api.end({ title: "Your ship is down" }); }
    }
    function lock(r) {
      if (target && target !== r) target.typed = 0;
      target = r;
      if (r) turnTo(r);
    }

    /* ---- drawing ---- */
    function makeDots() {
      const n = Math.round((W * H) / 9000);
      dots = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() < 0.2 ? 2 : 1 }));
    }
    function roundRect(x, y, w, h, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
    function drawRock(r) {
      const { x, y } = posOf(r);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r.rot);
      ctx.beginPath();
      r.shape.forEach((k, i) => {
        const a = (i / r.shape.length) * TAU;
        const px = Math.cos(a) * r.r * k, py = Math.sin(a) * r.r * k;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = col.paper;
      ctx.fill();
      ctx.lineWidth = r.power ? 2 : 1.5;
      ctx.setLineDash(r.power ? [5, 4] : []);
      ctx.strokeStyle = r === target ? col.ink : col.soft;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    /* A word's plate: over its asteroid, and always wholly on the stage,
       so a word coming in from the side is read in full. */
    const PAD_X = 6;
    function labelBox(r) {
      const { x, y } = posOf(r);
      const h = Math.round(fs * 1.45), w = r.labelW + PAD_X * 2;
      return { x: Math.max(2, Math.min(W - w - 2, x - w / 2)), y: Math.max(2, Math.min(H - h - 2, y - h / 2)), w, h };
    }
    function drawLabel(r) {
      const { x: lx, y: ly, w, h } = labelBox(r);
      const padX = PAD_X;
      const on = r === target;
      roundRect(lx, ly, w, h, 4);
      ctx.fillStyle = on ? col.raised : col.paper;
      ctx.fill();
      ctx.lineWidth = on ? 2 : 1;
      ctx.setLineDash(r.power ? [4, 3] : []);
      ctx.strokeStyle = on || r.power ? col.ink : col.soft;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `${fs}px ${col.font}`;
      ctx.textBaseline = "middle";
      const n = on ? r.typed : 0;
      const done = [...r.text].slice(0, n).join("");
      const rest = [...r.text].slice(n).join("");
      const tx = lx + padX, ty = ly + h / 2 + 1;
      if (done) {
        ctx.fillStyle = col.soft;
        ctx.fillText(done, tx, ty);
        const dw = ctx.measureText(done).width;
        ctx.fillRect(tx, ty + fs * 0.5, dw, 2);
        ctx.fillStyle = col.ink;
        ctx.fillText(rest, tx + dw, ty);
      } else {
        ctx.fillStyle = col.ink;
        ctx.fillText(rest, tx, ty);
      }
    }
    function drawShip() {
      const n = shipR();
      ctx.save();
      ctx.translate(cx(), cy());
      if (shield) {
        ctx.beginPath();
        ctx.arc(0, 0, n * 1.8, 0, TAU);
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = col.ink;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.rotate(ship.angle);
      ctx.beginPath();
      ctx.moveTo(0, -n);
      ctx.lineTo(n * 0.72, n * 0.8);
      ctx.lineTo(0, n * 0.45);
      ctx.lineTo(-n * 0.72, n * 0.8);
      ctx.closePath();
      ctx.fillStyle = col.paper;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.strokeStyle = col.ink;
      ctx.stroke();
      ctx.restore();
    }
    function draw() {
      if (!W || !H) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col.soft;
      ctx.globalAlpha = 0.45;
      for (const d of dots) ctx.fillRect(d.x, d.y, d.s, d.s);
      ctx.globalAlpha = 1;
      for (const r of rocks) drawRock(r);
      ctx.strokeStyle = col.ink;
      ctx.lineWidth = 2;
      for (const s of shots) {
        const t = s.t, x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * t;
        const bx = s.x0 + (s.x1 - s.x0) * Math.max(0, t - 0.15), by = s.y0 + (s.y1 - s.y0) * Math.max(0, t - 0.15);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.fillStyle = col.soft;
      for (const b of bursts) for (const p of b.parts) { ctx.globalAlpha = Math.max(0, p.a); ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
      ctx.globalAlpha = 1;
      for (const g of rings) {
        ctx.globalAlpha = Math.max(0, g.a);
        ctx.strokeStyle = g.kind === "hit" ? col.bad : col.ink;
        ctx.beginPath(); ctx.arc(cx(), cy(), g.r, 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      drawShip();
      for (const r of rocks) if (r !== target) drawLabel(r);
      if (target) drawLabel(target);
    }

    return {
      start() { paintHud(); spawnNext(); spawnIn = gapMs(0); draw(); },
      resize(w, h) {
        W = w; H = h;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        fs = Math.round(Math.max(18, Math.min(26, W / 34)));
        for (const r of rocks) { r.labelW = measure(r.text); r.r = radiusFor(r.text) * (r.piece ? 0.8 : 1); }
        makeDots();
        draw();
      },
      frame(dt) {
        if (sprint && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        let step = dt;
        if (slowMs > 0) { slowMs = Math.max(0, slowMs - dt); step = dt * POWER.SLOW_FACTOR; paintBanner(); }
        for (const r of rocks.slice()) {
          r.p += step * r.rate;
          r.theta += step * r.omega;
          if (!reduced) r.rot += step * r.spin;
          if (r.p >= 1) { reach(r); if (over) return; }
        }
        spawnIn -= step;
        if (spawnIn <= 0) { spawnNext(); spawnIn = gapMs(secs()); }
        if (sprint) paintHud();
        draw();
      },
      key(ch, buf) {
        if (!buf) {
          if (ch === " ") return "ignore";
          const r = rocks.find((o) => typesLetter(ch, o.text[0]));
          if (!r) { combo = 0; paintHud(); return "bad"; }
          lock(r);
          shoot(r);
          if ([...r.text].length === 1) { destroy(r); return "done"; }
          r.typed = 1;
          return "ok";
        }
        const r = target;
        const L = r ? [...r.text] : [];
        if (!r || !rocks.includes(r)) return "bad";
        if (!typesLetter(ch, L[buf.length])) { combo = 0; paintHud(); return "bad"; }
        shoot(r);
        if (buf.length + 1 === L.length) { destroy(r); return "done"; }
        r.typed = buf.length + 1;
        return "ok";
      },
      want: (buf) => (target ? [...target.text][buf.length] : null),
      afterKey(buf) { api.nextKey(target ? [...target.text][buf.length] : null); draw(); },
      onBuffer(buf) {
        if (!target) return;
        if (!buf) { target.typed = 0; target = null; api.nextKey(null); }
        else target.typed = buf.length;
        draw();
      },
      summary(out) {
        const rows = [["Destroyed", String(destroyed)], ["Hits taken", String(missed)], ["Longest combo", String(bestCombo)]];
        if (survival) rows.push(["Power-ups", String(powers)]);
        return { score, count: destroyed, missed, lost: over, title: out.title || (out.quit ? "Round ended" : "Round over"), rows };
      },
      destroy() {
        themeWatch.disconnect();
        if (mq && mq.removeEventListener) mq.removeEventListener("change", onScheme);
        stage.classList.remove("gx-stars", "is-hit");
      },
      snapshot() {
        return {
          score, destroyed, missed, lives, combo, splits, powers, shield, slowMs, powerCount, nextPowerAt,
          fontPx: fs, target: target ? target.text : null,
          width: W, height: H,
          rocks: rocks.map((r) => ({ text: r.text, p: r.p, rate: r.rate, power: r.power, piece: r.piece, big: r.big, ...posOf(r), label: labelBox(r) })),
          fx: { ...fx, live: shots.length + bursts.length + rings.length }, anime: !!A,
        };
      },
    };
  },
};
