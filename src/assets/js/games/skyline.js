/* Skyline Guard (release 127): words fall from the sky toward six
   cities along the ground. The first letter typed picks the falling
   word that starts with it (no two in the sky share a first key), and
   the last letter fires a missile from the launcher in the middle of the
   ground, which meets the word and bursts. A word that reaches the
   ground knocks down the city under it.

   Classic lasts until every city is down; every third wave cleared
   brings back one that fell. Sprint lasts two minutes, and a city that
   falls comes back on its own after ten seconds. In both the words come
   in waves, each faster and longer than the last.

   Everything on the stage is drawn on one <canvas>, in the theme's own
   ink and paper, read from its CSS. Each word's place is where it began
   across the top, its city, and how far along its fall it is (0 at the
   top, 1 on the ground), so a resize or a turn of the phone moves
   nothing a player is reading. anime.js (served from this site,
   scripts/vendor-libs.mjs) moves what is only decoration: the
   launcher's turn, the missiles and the bursts. With reduced motion
   none of that is drawn, a destroyed word is simply gone, and the words
   fall in steps rather than gliding. A new personal best has the
   shell's fireworks (fx/best-fireworks.js), never with reduced motion. */

import { loadWords, makePicker, typesLetter, firstKey } from "./words.js";
import {
  CITIES, SPRINT_MS, BONUS_EVERY, REBUILD_MS, WAVE_REST_MS,
  waveSize, lengths, fallMs, gapMs, maxOnScreen, points, slotX, launcherX, pickCity, startX, stepped,
} from "./skyline-rules.js";

export const ANIME_URL = "/assets/vendor/animejs-4.5.0/anime.js";

const reducedMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
let animeP = null;
function loadAnime() {
  if (!animeP) animeP = import(ANIME_URL).catch(() => { animeP = null; return null; });
  return animeP;
}
/* Asked for while the start screen is up, so the first missile has it. */
if (!reducedMotion()) loadAnime();

const TAU = Math.PI * 2;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default {
  id: "skyline",
  needed: "abcdefghijklmnopqrstuvwxyz",
  lineHint: "Type a falling word",
  consts: { CITIES, SPRINT_MS, BONUS_EVERY, REBUILD_MS, WAVE_REST_MS },
  hud: (mode) => [
    { id: "score", label: "Score" },
    mode === "sprint" ? { id: "time", label: "Time" } : { id: "cities", label: "Cities" },
    { id: "combo", label: "Combo" },
  ],
  startSay: () => `Words fall toward ${CITIES} cities. Type a word to shoot it down.`,

  async create(api, mode) {
    const { words: pool, lang } = await loadWords("skyline");
    const pick = makePicker(pool, { lang });
    const stage = api.stage;
    const sprint = mode === "sprint";
    const reduced = api.reduced;
    let A = null;                                 // anime.js, once loaded
    if (!reduced) loadAnime().then((m) => { A = m; });

    let W = api.width, H = api.height, fs = 20, dpr = 1;
    let words = [];             // { id, text, x0, city, p, rate, typed, labelW }
    let nextId = 1;
    let target = null;
    let score = 0, combo = 0, bestCombo = 0, destroyed = 0, landed = 0, lost = 0, rebuilt = 0, over = false;
    const standing = Array(CITIES).fill(true);
    const downAt = Array(CITIES).fill(0);         // Sprint: game time each city fell
    let wave = 1, sent = 0, spawnIn = 600, rest = 0, waveShownUntil = 0;
    const launcher = { angle: 0 };
    let missiles = [], bursts = [], flashes = [];
    const fx = { missiles: 0, bursts: 0, turns: 0 };
    const skylines = Array.from({ length: CITIES }, () => makeSkyline());
    const col = {};

    stage.classList.add("gx-sky");
    stage.dataset.mode = mode;
    stage.innerHTML = `<canvas class="gx-sky__canvas"></canvas>`;
    const canvas = stage.querySelector("canvas");
    const ctx = canvas.getContext("2d");

    /* The theme's ink and paper, read again when the theme changes. */
    function readColors() {
      const cs = getComputedStyle(stage);
      const v = (n, d) => (cs.getPropertyValue(n) || "").trim() || d;
      col.ink = v("--fg-0", "#111"); col.mid = v("--fg-1", "#333"); col.soft = v("--fg-2", "#666");
      col.paper = v("--bg-0", "#fff"); col.raised = v("--bg-2", "#eee"); col.sunk = v("--bg-1", "#f4f4f4");
      col.bad = v("--bad", "#b00");
      col.font = v("--font-typing", "monospace");
    }
    readColors();
    const themeWatch = new MutationObserver(() => { readColors(); draw(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const onScheme = () => { readColors(); draw(); };
    if (mq && mq.addEventListener) mq.addEventListener("change", onScheme);

    /* ---- the ground ---- */
    const cityH = () => Math.max(22, Math.min(46, H / 9));
    const groundY = () => H - Math.max(8, Math.round(H * 0.025));
    const cityW = () => Math.min(W / (CITIES + 1) * 0.78, 90);
    const cityTop = () => groundY() - cityH();
    const standingCount = () => standing.filter(Boolean).length;
    /* A city's skyline: a few towers of different heights, as fractions
       of the city's width and height, drawn the same for the round. */
    function makeSkyline() {
      const n = 3 + Math.floor(Math.random() * 2);
      let left = 1;
      return Array.from({ length: n }, (_, i) => {
        const w = i === n - 1 ? left : Math.max(0.16, Math.min(left - 0.16 * (n - 1 - i), 0.2 + Math.random() * 0.18));
        left -= w;
        return { w, h: 0.45 + Math.random() * 0.55 };
      });
    }

    /* ---- the words ---- */
    const top = () => fs * 0.9;
    const landY = () => cityTop() + 2;
    function posOf(w, drawn = false) {
      const p = drawn && reduced ? stepped(w.p) : Math.min(1, w.p);
      const x0 = w.x0 * W, x1 = slotX(w.city) * W;
      return { x: x0 + (x1 - x0) * p, y: top() + (landY() - top()) * p };
    }
    function measure(text) {
      ctx.font = `${fs}px ${col.font}`;
      return ctx.measureText(text).width;
    }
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

    /* ---- decoration (anime.js), never with reduced motion ---- */
    const baseX = () => launcherX() * W, baseY = () => groundY() - 6;
    function aimAt(w) {
      const { x, y } = posOf(w);
      const want = Math.atan2(x - baseX(), baseY() - y);
      if (reduced || !A) { launcher.angle = want; return; }
      fx.turns++;
      A.animate(launcher, { angle: want, duration: 120, ease: "outQuad" });
    }
    function fire(w) {
      if (reduced || !A) return;
      const { x, y } = posOf(w);
      const m = { x0: baseX(), y0: baseY() - 22, x1: x, y1: y, t: 0 };
      missiles.push(m);
      fx.missiles++;
      A.animate(m, { t: 1, duration: 200, ease: "inQuad", onComplete: () => { missiles = missiles.filter((o) => o !== m); burst(x, y, w.labelW / 2 + 10); } });
    }
    function burst(x, y, size) {
      if (reduced || !A) return;
      const n = 12;
      const parts = Array.from({ length: n }, (_, i) => ({ x, y, a: 1, ang: (i / n) * TAU + Math.random() * 0.3, d: size * (0.6 + Math.random() * 0.6) }));
      const b = { parts, ring: { r: 2, a: 1, x, y } };
      bursts.push(b);
      fx.bursts++;
      A.animate(parts, {
        x: (q) => q.x + Math.cos(q.ang) * q.d,
        y: (q) => q.y + Math.sin(q.ang) * q.d,
        a: 0, duration: 480, ease: "outQuad",
        onComplete: () => { bursts = bursts.filter((o) => o !== b); },
      });
      A.animate(b.ring, { r: size * 0.9, a: 0, duration: 420, ease: "outQuad" });
    }
    function flash(city) {
      if (reduced || !A) return;
      const f = { city, a: 1 };
      flashes.push(f);
      A.animate(f, { a: 0, duration: 700, ease: "outQuad", onComplete: () => { flashes = flashes.filter((o) => o !== f); } });
    }

    /* ---- the round's events ---- */
    function paintHud() {
      api.hud("score", score.toLocaleString());
      if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s");
      else api.hud("cities", String(standingCount()));
      api.hud("combo", String(combo));
    }
    function destroy(w) {
      combo++;
      if (combo > bestCombo) bestCombo = combo;
      api.streak(combo);
      destroyed++;
      score += points(w.text, combo);
      fire(w);
      removeWord(w);
      paintHud();
    }
    function land(w) {
      const wasTarget = target === w;
      removeWord(w);
      if (wasTarget) { api.setBuffer(""); api.nextKey(null); }
      landed++;
      combo = 0;
      const hit = standing[w.city];
      if (hit) {
        standing[w.city] = false;
        downAt[w.city] = api.gameMs;
        lost++;
        flash(w.city);
        stage.classList.remove("is-hit");
        if (!reduced) { void stage.offsetWidth; stage.classList.add("is-hit"); }
      }
      const left = standingCount();
      api.say(hit ? `${w.text} hit a city. ${plural(left, "city", "cities")} left.` : `${w.text} landed.`);
      paintHud();
      if (!sprint && left === 0) { over = true; api.end({ title: "Every city is down" }); }
    }
    function rebuild(i, why) {
      standing[i] = true;
      rebuilt++;
      api.say(`${why} ${plural(standingCount(), "city", "cities")} standing.`);
      paintHud();
    }
    function waveCleared() {
      let bonus = "";
      if (!sprint && wave % BONUS_EVERY === 0) {
        const down = standing.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
        if (down.length) {
          standing[down[Math.floor(Math.random() * down.length)]] = true;
          rebuilt++;
          paintHud();
          bonus = `A bonus city is rebuilt. ${plural(standingCount(), "city", "cities")} standing. `;
        }
      }
      wave++;
      sent = 0;
      rest = WAVE_REST_MS;
      waveShownUntil = api.gameMs + WAVE_REST_MS + 1200;
      api.say(`${bonus}Wave ${wave}.`);
    }
    function lock(w) {
      if (target && target !== w) target.typed = 0;
      target = w;
      if (w) aimAt(w);
    }

    /* ---- drawing ---- */
    function roundRect(x, y, w, h, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
    function drawCity(i) {
      const cw = cityW(), ch = cityH(), gy = groundY();
      const x0 = slotX(i) * W - cw / 2;
      if (!standing[i]) {
        /* Rubble: a low broken line where the city stood. */
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        const n = 7;
        for (let k = 1; k <= n; k++) ctx.lineTo(x0 + (cw * k) / n, gy - (k % 2 ? ch * 0.18 : ch * 0.06));
        ctx.lineTo(x0 + cw, gy);
        ctx.strokeStyle = col.soft;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        return;
      }
      let x = x0;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = col.ink;
      for (const t of skylines[i]) {
        const w = t.w * cw, h = t.h * ch;
        ctx.fillStyle = col.paper;
        ctx.fillRect(x, gy - h, w, h);
        ctx.strokeRect(x + 0.5, gy - h + 0.5, w - 1, h - 0.5);
        /* A column of windows down the middle of each tower. */
        ctx.fillStyle = col.soft;
        for (let y = gy - h + 5; y < gy - 6; y += 7) ctx.fillRect(x + w / 2 - 1.5, y, 3, 3);
        x += w;
      }
    }
    /* A city hit: a red glow over its rubble that fades. */
    function drawRubbleFlash(i) {
      for (const f of flashes) if (f.city === i) {
        const cw = cityW(), ch = cityH(), gy = groundY();
        ctx.globalAlpha = Math.max(0, f.a);
        ctx.fillStyle = col.bad;
        ctx.beginPath();
        ctx.arc(slotX(i) * W, gy - ch * 0.2, Math.max(cw, ch) * (1.2 - f.a * 0.6) * 0.5, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    function drawLauncher() {
      const x = baseX(), y = groundY();
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-9, -10);
      ctx.lineTo(9, -10);
      ctx.lineTo(14, 0);
      ctx.closePath();
      ctx.fillStyle = col.paper;
      ctx.fill();
      ctx.strokeStyle = col.ink;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.translate(0, -10);
      ctx.rotate(launcher.angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -18);
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
    const PAD_X = 6;
    function labelBox(w) {
      const { x, y } = posOf(w, true);
      const h = Math.round(fs * 1.45), bw = w.labelW + PAD_X * 2;
      return { x: Math.max(2, Math.min(W - bw - 2, x - bw / 2)), y: Math.max(2, Math.min(H - h - 2, y - h)), w: bw, h };
    }
    function drawWord(w) {
      const { x, y } = posOf(w, true);
      const b = labelBox(w);
      const on = w === target;
      /* A faint trail from where the word began. */
      const p0 = { x: w.x0 * W, y: top() };
      ctx.strokeStyle = col.soft;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      roundRect(b.x, b.y, b.w, b.h, 4);
      ctx.fillStyle = on ? col.raised : col.paper;
      ctx.fill();
      ctx.lineWidth = on ? 2 : 1;
      ctx.strokeStyle = on ? col.ink : col.soft;
      ctx.stroke();
      ctx.font = `${fs}px ${col.font}`;
      ctx.textBaseline = "middle";
      const n = on ? w.typed : 0;
      const L = [...w.text];
      const done = L.slice(0, n).join(""), rest = L.slice(n).join("");
      const tx = b.x + PAD_X, ty = b.y + b.h / 2 + 1;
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
    function draw() {
      if (!W || !H) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const gy = groundY();
      ctx.fillStyle = col.sunk;
      ctx.fillRect(0, gy, W, H - gy);
      ctx.strokeStyle = col.ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, gy + 1); ctx.lineTo(W, gy + 1); ctx.stroke();
      for (let i = 0; i < CITIES; i++) { drawRubbleFlash(i); drawCity(i); }
      drawLauncher();
      ctx.strokeStyle = col.ink;
      ctx.lineWidth = 2;
      for (const m of missiles) {
        const t = m.t, x = m.x0 + (m.x1 - m.x0) * t, y = m.y0 + (m.y1 - m.y0) * t;
        const bt = Math.max(0, t - 0.25);
        ctx.beginPath(); ctx.moveTo(m.x0 + (m.x1 - m.x0) * bt, m.y0 + (m.y1 - m.y0) * bt); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = col.ink;
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
      for (const b of bursts) {
        ctx.globalAlpha = Math.max(0, b.ring.a);
        ctx.strokeStyle = col.ink;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(b.ring.x, b.ring.y, b.ring.r, 0, TAU); ctx.stroke();
        ctx.fillStyle = col.soft;
        for (const q of b.parts) { ctx.globalAlpha = Math.max(0, q.a); ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
      }
      ctx.globalAlpha = 1;
      for (const w of words) if (w !== target) drawWord(w);
      if (target) drawWord(target);
      if (api.gameMs < waveShownUntil || rest > 0) {
        ctx.font = `600 ${Math.round(fs * 1.1)}px ${col.font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = col.mid;
        ctx.fillText(`Wave ${wave}`, W / 2, H * 0.4);
        ctx.textAlign = "start";
      }
    }

    return {
      start() { paintHud(); spawnNext(); spawnIn = gapMs(wave); waveShownUntil = 1500; draw(); },
      resize(w, h) {
        W = w; H = h;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        fs = Math.round(Math.max(18, Math.min(26, W / 34)));
        for (const x of words) x.labelW = measure(x.text);
        draw();
      },
      frame(dt) {
        if (sprint && api.gameMs >= SPRINT_MS) { paintHud(); api.end({ title: "Time is up" }); return; }
        for (const w of words.slice()) {
          w.p += dt * w.rate;
          if (w.p >= 1) { land(w); if (over) return; }
        }
        if (sprint) {
          for (let i = 0; i < CITIES; i++) if (!standing[i] && api.gameMs - downAt[i] >= REBUILD_MS) rebuild(i, "A city is rebuilt.");
        }
        if (rest > 0) {
          rest -= dt;
          if (rest <= 0) { rest = 0; spawnIn = 0; }
        } else if (sent >= waveSize(wave) && words.length === 0) {
          waveCleared();
        } else {
          spawnIn -= dt;
          if (spawnIn <= 0 && spawnNext()) spawnIn = gapMs(wave);
          else if (spawnIn <= 0) spawnIn = 120;
        }
        if (sprint) paintHud();
        draw();
      },
      key(ch, buf) {
        if (!buf) {
          if (ch === " ") return "ignore";
          const w = words.find((o) => typesLetter(ch, o.text[0]));
          if (!w) { combo = 0; paintHud(); return "bad"; }
          lock(w);
          if ([...w.text].length === 1) { destroy(w); return "done"; }
          w.typed = 1;
          return "ok";
        }
        const w = target;
        if (!w || !words.includes(w)) return "bad";
        const L = [...w.text];
        if (!typesLetter(ch, L[buf.length])) { combo = 0; paintHud(); return "bad"; }
        if (buf.length + 1 === L.length) { destroy(w); return "done"; }
        w.typed = buf.length + 1;
        return "ok";
      },
      afterKey(buf) { api.nextKey(target ? [...target.text][buf.length] : null); draw(); },
      onBuffer(buf) {
        if (!target) return;
        if (!buf) { target.typed = 0; target = null; api.nextKey(null); }
        else target.typed = buf.length;
        draw();
      },
      summary(out) {
        const rows = [["Destroyed", String(destroyed)], ["Cities lost", String(lost)], ["Longest combo", String(bestCombo)]];
        if (!sprint) rows.push(["Waves", String(wave)]);
        return { score, count: destroyed, missed: landed, title: out.title || (out.quit ? "Round ended" : "Round over"), rows };
      },
      destroy() {
        themeWatch.disconnect();
        if (mq && mq.removeEventListener) mq.removeEventListener("change", onScheme);
        stage.classList.remove("gx-sky", "is-hit");
      },
      snapshot() {
        return {
          score, destroyed, landed, lost, rebuilt, combo, bestCombo, wave, sent, rest, aim: launcher.angle,
          standing: standing.slice(), cities: standingCount(),
          fontPx: fs, target: target ? target.text : null, width: W, height: H,
          cityTop: cityTop(), ground: groundY(),
          words: words.map((w) => ({ text: w.text, p: w.p, rate: w.rate, city: w.city, ...posOf(w), drawn: posOf(w, true), label: labelBox(w) })),
          fx: { ...fx, live: missiles.length + bursts.length + flashes.length }, anime: !!A,
        };
      },
    };
  },
};
