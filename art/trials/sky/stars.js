/* Star Shooter on its new stage, for the trial. Every rule is the live game's
   (stars-rules.js and stars.js): how often stones come, how long the trip is,
   how a long word parts, the points, the lives. */
import { loadWords, makePicker, typesLetter, firstKey } from "../../../src/assets/js/games/words.js";
import { isBlocked } from "../../../src/assets/js/engine/wordfilter.js";
import { LIVES, SPRINT_MS, SPLIT_MIN, lengths, gapMs, travelMs, maxOnScreen, points, splitWord, edgeDistance, angleGap, sprintDue, placePlates } from "../../../src/assets/js/games/stars-rules.js";
import { createStarsStage, kindOf } from "./stars-stage.js";

const TAU = Math.PI * 2;
export default {
  id: "stars", lineHint: "Type a word to shoot",
  hud: (mode) => [{ id: "score", label: "Score" }, mode === "sprint" ? { id: "time", label: "Time" } : { id: "lives", label: "Lives" }, { id: "combo", label: "Combo" }],
  async create(api, mode) {
    const { words, lang } = await loadWords("stars"), pick = makePicker(words, { lang }), sprint = mode === "sprint", reduced = api.reduced, sound = api.sound;
    const stage = createStarsStage(api.stage, { ship: api.ship || "dart", reduced, lives: sprint ? 0 : LIVES, font: api.font }), pen = document.createElement("canvas").getContext("2d");
    let W = 0, H = 0, fs = 20, rocks = [], nextId = 1, target = null, score = 0, combo = 0, bestCombo = 0, destroyed = 0, missed = 0, splits = 0, lives = LIVES, over = false, done = false, spawnIn = 400, since = 0, owed = 0;
    const secs = () => api.gameMs / 1000, panOf = (x) => (x / Math.max(1, W)) * 1.4 - 0.7, measure = (text) => { pen.font = `700 ${fs}px ${api.font}`; return pen.measureText(text).width; };
    const radius = (text, piece) => (11 + [...text].length * 2.3) * (fs / 20) * (piece ? 0.82 : 1);
    function posOf(r) { const d0 = edgeDistance(W, H, r.theta, fs * 0.9), d1 = stage.shipR * 1.25 + r.r * 0.6, d = d0 + (d1 - d0) * Math.min(1, r.p); return [W / 2 + Math.cos(r.theta) * d, H / 2 + Math.sin(r.theta) * d]; }
    function hud() { api.hud("score", score.toLocaleString()); if (sprint) api.hud("time", Math.max(0, Math.ceil((SPRINT_MS - api.gameMs) / 1000)) + "s"); else api.hud("lives", lives, LIVES); api.hud("combo", String(combo)); }
    const streak = () => { stage.streak(combo); sound.streak(combo); };
    function freeAngle() { let best = Math.random() * TAU, gap = -1; for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, near = rocks.filter((r) => r.p < 0.6), q = near.length ? Math.min(...near.map((r) => angleGap(a, r.theta))) : TAU; if (q > gap) { best = a; gap = q; } } return best; }
    function add(text, { piece = false, theta = freeAngle(), p = 0, ms = travelMs(secs()), omega = null } = {}) { rocks.push({ id: nextId++, text, theta, p, rate: (1 - p) / Math.max(1500, ms), omega: omega ?? (Math.random() < 0.5 ? -1 : 1) * (0.00002 + Math.random() * 0.00004), r: radius(text, piece), piece, big: !piece && [...text].length >= SPLIT_MIN, labelW: measure(text), typed: 0, side: null, box: null }); }
    function spawn() { if (rocks.length >= maxOnScreen(W)) return; const used = new Set(rocks.map((r) => firstKey(r.text))), [min, max] = lengths(secs()), word = pick({ min, max, avoid: (w) => used.has(firstKey(w)) }); if (word) { add(word); api.say(word); } }
    const drop = (r) => { rocks = rocks.filter((o) => o !== r); if (target === r) target = null; };
    const face = (r) => { const [x, y] = posOf(r); return { id: r.id, text: r.text, x, y, r: r.r, p: r.p, piece: r.piece, big: r.big }; };
    function destroy(r) {
      combo++; bestCombo = Math.max(bestCombo, combo); destroyed++; score += points(r.text, combo); const o = face(r); stage.broke(o, o.x, o.y, fs); sound.burst(kindOf(r.text, r.piece), { pan: panOf(o.x), combo }); if (r.p > 0.7) sound.cheer(panOf(o.x)); streak(); const at = { theta: r.theta, p: r.p, rate: r.rate }; drop(r);
      if (r.big) { const pair = splitWord(r.text, { ok: (w) => !isBlocked(w), taken: new Set(rocks.map((q) => firstKey(q.text))) }); if (pair) { splits++; const left = Math.max(2500, (1 - at.p) / at.rate); pair.forEach((t, i) => { const s = i ? 1 : -1; add(t, { piece: true, theta: at.theta + s * 0.3, p: Math.max(0, at.p - 0.08), ms: left, omega: s * 0.00006 }); }); api.say(`Split: ${pair[0]}, ${pair[1]}.`); } } hud();
    }
    function reach(r) { const was = target === r, o = face(r); drop(r); if (was) { api.setBuffer(""); stage.calm(); } combo = 0; streak(); missed++; api.lost(r.text); if (!sprint) lives--; stage.hit(o, o.x, o.y, lives); sound.lost(panOf(o.x)); api.say(sprint ? `${r.text} hit your ship.` : `${r.text} hit your ship. ${lives} ${lives === 1 ? "life" : "lives"} left.`); hud(); if (!sprint && lives <= 0) { over = true; end({ title: "Your ship is down" }); } }
    function end(out) { if (done) return; done = true; rocks = []; target = null; const won = !over; stage.end({ won, count: destroyed }); sound.end(won); api.end({ ...out, won, wait: reduced ? 900 : 3400 }); }
    function lay(dt) { const at = placePlates(rocks.map((r) => { const [x, y] = posOf(r); return { x, y, r: r.r * 1.08, w: r.labelW + 16, h: Math.round(fs * 1.5), side: r.side }; }), { w: W, h: H, ship: stage.shipR * 1.2 }); rocks.forEach((r, i) => { const [x, y] = posOf(r), b = at[i], ox = b.x - x, oy = b.y - y, k = r.box && !reduced ? 1 - Math.exp(-dt / 45) : 1; r.side = b.side; r.ox = k === 1 ? ox : r.ox + (ox - r.ox) * k; r.oy = k === 1 ? oy : r.oy + (oy - r.oy) * k; r.box = { x: Math.max(3, Math.min(W - b.w - 3, x + r.ox)), y: Math.max(3, Math.min(H - b.h - 3, y + r.oy)), w: b.w, h: b.h }; }); }
    const view = () => ({ fs, rocks: rocks.map((r) => ({ ...face(r), typed: r.typed, on: r === target, box: r.box })) });
    return {
      start() { hud(); spawn(); lay(0); spawnIn = gapMs(0); },
      resize(w, h) { W = w; H = h; fs = Math.round(Math.max(18, Math.min(22, W / 38))); for (const r of rocks) { r.labelW = measure(r.text); r.r = radius(r.text, r.piece); r.box = null; } stage.resize(w, h); lay(0); stage.draw(0, view()); },
      frame(dt) {
        if (done) { stage.draw(dt / 1000, view()); return; } if (sprint && api.gameMs >= SPRINT_MS) { hud(); end({ title: "Time is up" }); return; }
        for (const r of rocks.slice()) { r.p += dt * r.rate; r.theta += dt * r.omega; if (r.p >= 1) { reach(r); if (over) return; } }
        if (sprint) { since += dt; if (sprintDue(rocks.length, since)) { since = 0; spawn(); } hud(); } else if ((spawnIn -= dt) <= 0) { spawn(); spawnIn = gapMs(secs()); }
        if (target) stage.aim(...posOf(target)); lay(dt); stage.draw(dt / 1000, view());
      },
      key(ch, buf) {
        const bad = () => { combo = 0; streak(); hud(); stage.wrong(); sound.wrong(); return "bad"; }, go = (r, n) => { const L = [...r.text], [x, y] = posOf(r); stage.aim(x, y); sound.key(n - 1, L.length, combo, panOf(x)); stage.shot(face(r), x, y, n, L.length); if (n === L.length) { destroy(r); return "done"; } r.typed = n; return "ok"; };
        if (!buf) { if (ch === " ") return "ignore"; const r = rocks.find((o) => typesLetter(ch, o.text[0])); if (!r) return bad(); if (target && target !== r) target.typed = 0; target = r; return go(r, 1); }
        const r = target; if (!r || !rocks.includes(r)) return "bad"; if (!typesLetter(ch, [...r.text][buf.length])) return bad(); return go(r, buf.length + 1);
      },
      onBuffer(buf) { if (!target) return; if (!buf) { target.typed = 0; target = null; stage.calm(); } else target.typed = buf.length; },
      place(id) { stage.setShip(id); },
      summary: () => ({ score, count: destroyed, lost: over, rows: [["Broken", destroyed], ["Split in two", splits], ["Hits taken", missed], ["Longest combo", bestCombo]] }),
      destroy() { stage.remove(); },
      view: () => ({ words: rocks.map((r) => ({ text: r.text, p: r.p })), target: target && target.text, lives, W, H, kept: stage.kept, stage }),
      test: { count: (n) => { destroyed = n; }, combo: (n) => { combo = n; streak(); }, hit: () => { if (rocks[0]) rocks[0].p = 0.999; }, end: () => end({ title: "Time is up" }), add, words: () => rocks },
    };
  },
};
