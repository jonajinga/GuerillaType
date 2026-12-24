/* Skyline Guard on its new stage, for the trial. Every rule is the live game's
   (skyline-rules.js and skyline.js): the waves, the lengths, the time a word
   takes to fall, the points. Only what is seen and heard is new. */
import { loadWords, makePicker, typesLetter, firstKey } from "../../../src/assets/js/games/words.js";
import { CITIES, SPRINT_MS, BONUS_EVERY, REBUILD_MS, WAVE_REST_MS, waveSize, lengths, fallMs, gapMs, maxOnScreen, points, slotX, launcherX, pickCity, startX, stepped } from "../../../src/assets/js/games/skyline-rules.js";
import { createGuardStage, kindOf } from "./guard-stage.js";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export default {
  id: "guard", lineHint: "Type a falling word",
  hud: (mode) => [{ id: "score", label: "Score" }, mode === "sprint" ? { id: "time", label: "Time" } : { id: "cities", label: "Towers" }, { id: "combo", label: "Combo" }],
  async create(api, mode) {
    const { words: pool, lang } = await loadWords("skyline"), pick = makePicker(pool, { lang }), sprint = mode === "sprint", reduced = api.reduced, sound = api.sound;
    const slots = Array.from({ length: CITIES }, (_, i) => slotX(i));
    const stage = createGuardStage(api.stage, { hour: api.place || "dusk", reduced, slots, launcherX: launcherX(), font: api.font });
    const pen = document.createElement("canvas").getContext("2d");
    let W = 0, H = 0, fs = 20, words = [], shot = [], nextId = 1, target = null, score = 0, combo = 0, bestCombo = 0, destroyed = 0, landed = 0, lost = 0, close = 0, over = false, done = false;
    const standing = Array(CITIES).fill(true), downAt = Array(CITIES).fill(0); let wave = 1, sent = 0, spawnIn = 600, rest = 0, title = "Wave 1", titleFor = 1500;
    const standingCount = () => standing.filter(Boolean).length, panOf = (x) => (x / Math.max(1, W)) * 1.4 - 0.7;
    const top = () => fs * 1.5 + 26;
    /* Where a word is: near its tower's top at the end of its fall. */
    const pathOf = (w) => { const x0 = w.x0 * W, x1 = slotX(w.city) * W, y1 = stage.topOf(w.city); return [x0, top(), x1, y1]; };
    function posOf(w) { const p = reduced ? stepped(w.p) : Math.min(1, w.p), [x0, y0, x1, y1] = pathOf(w); return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p]; }
    const measure = (text) => { pen.font = `700 ${fs}px ${api.font}`; return pen.measureText(text).width; };
    function boxOf(w, x, y) { const h = Math.round(fs * 1.5), bw = w.labelW + 16, r = Math.max(15, 22 * Math.min(1.5, Math.max(0.6, H / 720))); return { x: Math.max(3, Math.min(W - bw - 3, x - bw / 2)), y: Math.max(3, y - h - r - 3), w: bw, h }; }
    function view() {
      const list = [], put = (w, isShot) => { const [x, y] = posOf(w), [x0, y0, x1, y1] = pathOf(w), l = Math.hypot(x1 - x0, y1 - y0) || 1; list.push({ id: w.id, text: w.text, x, y, dx: (x1 - x0) / l, dy: (y1 - y0) / l, p: Math.min(1, w.p), typed: w.typed, done: w.typed / [...w.text].length, on: w === target && !isShot, shot: isShot, spent: !standing[w.city], box: boxOf(w, x, y) }); };
      for (const w of shot) put(w, true); for (const w of words) put(w, false);
      /* No plate lies on another: the later one moves up or aside. */
      const by = list.slice().sort((a, b) => b.p - a.p); for (let i = 1; i < by.length; i++) for (let q = 0; q < i; q++) { const a = by[i].box, b = by[q].box; if (a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3) { const up = b.y - a.h - 4; if (up >= 3) a.y = up; else a.x = a.x + a.w / 2 < b.x + b.w / 2 ? Math.max(3, b.x - a.w - 5) : Math.min(W - a.w - 3, b.x + b.w + 5); } }
      return { words: list, standing, fs, streak: combo, title, titleA: done ? 0 : Math.min(1, titleFor / 300) };
    }
    function hud() { api.hud("score", score.toLocaleString()); if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s"); else api.hud("cities", String(standingCount())); api.hud("combo", String(combo)); }
    function streak() { stage.streak(combo); sound.streak(combo); }
    function spawn() { if (words.length >= maxOnScreen(W) || sent >= waveSize(wave)) return false; const used = new Set(words.map((w) => firstKey(w.text))), [min, max] = lengths(wave), text = pick({ min, max, avoid: (w) => used.has(firstKey(w)) }); if (!text) return false; const city = pickCity(standing, words.map((w) => w.city)); words.push({ id: nextId++, text, city, x0: startX(city), p: 0, rate: 1 / fallMs(wave), typed: 0, labelW: measure(text) }); sent++; api.say(text); return true; }
    const drop = (w) => { words = words.filter((o) => o !== w); if (target === w) target = null; };
    function destroy(w) {
      combo++; bestCombo = Math.max(bestCombo, combo); destroyed++; score += points(w.text, combo); w.typed = [...w.text].length; const saved = w.p > 0.72 && standing[w.city]; drop(w); shot.push(w); streak();
      const [x] = posOf(w), kind = kindOf(w.text); sound.fire(0); if (saved) close++;
      stage.fire({ id: w.id, text: w.text }, () => posOf(w), fs, () => { shot = shot.filter((o) => o !== w); sound.burst(kind, { pan: panOf(x), combo }); if (saved) { stage.cheer(w.city); sound.cheer(panOf(x)); } }, { near: saved }); hud();
    }
    function land(w) {
      const was = target === w, [x, y] = posOf(w); drop(w); if (was) { api.setBuffer(""); stage.calm(); } landed++; combo = 0; streak();
      if (standing[w.city]) { standing[w.city] = false; downAt[w.city] = api.gameMs; lost++; api.lost(w.text); stage.lost(w.city, x, y); sound.lost(panOf(x)); } else { stage.landed(x, y); sound.thud(panOf(x)); }
      api.say(`${w.text} landed. ${plural(standingCount(), "tower", "towers")} standing.`); hud(); if (!sprint && !standingCount()) { over = true; end({ title: "Every tower is down" }); }
    }
    function rebuild(i) { standing[i] = true; stage.rebuilt(i); sound.rebuilt(panOf(slotX(i) * W)); hud(); }
    function cleared() { if (!sprint && wave % BONUS_EVERY === 0) { const down = standing.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0); if (down.length) rebuild(down[Math.floor(Math.random() * down.length)]); } stage.waveDone(); sound.wave(); wave++; sent = 0; rest = WAVE_REST_MS; title = `Wave ${wave}`; titleFor = WAVE_REST_MS + 900; api.say(title); }
    function end(out) { if (done) return; done = true; words = []; shot = []; target = null; const won = !over; stage.end({ won, count: destroyed }); sound.end(won); api.end({ ...out, won, wait: reduced ? 900 : 3400 }); }
    return {
      start() { hud(); spawn(); spawnIn = gapMs(wave); },
      resize(w, h) { W = w; H = h; fs = Math.round(Math.max(18, Math.min(26, W / 34))); for (const o of words) o.labelW = measure(o.text); stage.resize(w, h); stage.draw(0, view()); },
      frame(dt) {
        if (done) { stage.draw(dt / 1000, view()); return; }
        if (sprint && api.gameMs >= SPRINT_MS) { hud(); end({ title: "Time is up" }); return; }
        titleFor = Math.max(0, titleFor - dt); for (const w of shot) w.p = Math.min(1, w.p + dt * w.rate);
        for (const w of words.slice()) { w.p += dt * w.rate; if (w.p >= 1) { land(w); if (over) return; } }
        if (sprint) for (let i = 0; i < CITIES; i++) if (!standing[i] && api.gameMs - downAt[i] >= REBUILD_MS) rebuild(i);
        if (rest > 0) { rest -= dt; if (rest <= 0) { rest = 0; spawnIn = 0; } } else if (sent >= waveSize(wave) && !words.length) cleared(); else { spawnIn -= dt; if (spawnIn <= 0) spawnIn = spawn() ? gapMs(wave) : 120; }
        if (sprint) hud(); if (target) { const [x, y] = posOf(target); stage.aim(x, y); } stage.draw(dt / 1000, view());
      },
      key(ch, buf) {
        const bad = () => { combo = 0; streak(); hud(); stage.wrong(); sound.wrong(); return "bad"; };
        if (!buf) { if (ch === " ") return "ignore"; const w = words.find((o) => typesLetter(ch, o.text[0])); if (!w) return bad(); if (target && target !== w) target.typed = 0; target = w; const [x, y] = posOf(w); stage.aim(x, y); w.typed = 1; const n = [...w.text].length; sound.key(0, n, combo, panOf(x)); if (n === 1) { destroy(w); return "done"; } stage.key({ id: w.id, text: w.text, x, y }, 1, n); return "ok"; }
        const w = target; if (!w || !words.includes(w)) return "bad"; const L = [...w.text]; if (!typesLetter(ch, L[buf.length])) return bad(); const [x, y] = posOf(w); sound.key(buf.length, L.length, combo, panOf(x)); if (buf.length + 1 === L.length) { destroy(w); return "done"; } w.typed = buf.length + 1; stage.key({ id: w.id, text: w.text, x, y }, w.typed, L.length); return "ok";
      },
      onBuffer(buf) { if (!target) return; if (!buf) { target.typed = 0; target = null; stage.calm(); } else target.typed = buf.length; },
      place(id) { stage.setHour(id); },
      summary: () => ({ score, count: destroyed, lost: over, rows: [["Shot down", destroyed], ["Close calls", close], ["Towers lost", lost], ["Longest combo", bestCombo], ...(sprint ? [] : [["Waves", wave]])] }),
      destroy() { stage.remove(); },
      view: () => ({ words: words.map((w) => ({ text: w.text, p: w.p })), target: target && target.text, standing: standing.slice(), W, H, kept: stage.kept, stage }),
      test: { wave: (n) => { wave = n; sent = 0; spawnIn = 0; rest = 0; }, count: (n) => { destroyed = n; }, land: () => words[0] && ((words[0].p = 0.999)), combo: (n) => { combo = n; streak(); }, words: () => words, end: () => end({ title: "Time is up" }), down: (i) => { standing[i] = false; downAt[i] = api.gameMs; stage.lost(i, slotX(i) * W, stage.topOf(i)); } },
    };
  },
};
