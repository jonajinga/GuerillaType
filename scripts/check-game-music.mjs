#!/usr/bin/env node
/* The games' music (assets/js/games/score/; plans/games-score.md), held by
   numbers, since a gate cannot say whether it is good.

     A. Every theme: each layer and both ends peak under 0.9 and over 0.05, a
        loop's end meets its beginning, and no set of layers is over 6 dB more
        than the one before it.
     B. As it is heard, run by its own code in a context that is rendered and not
        played, beside each game's own keys: a beat of the pulse is at least 3 dB
        under a key; the last layers are at least 2 dB under the keys at 40 wpm;
        no click; no more than 5 dB of change over three seconds; at the end a
        silence, then the end, then nothing at all. The steady ground a place
        has of its own is no more than 5 dB over the music at its calmest. A last layer held for a minute
        sinks, and rises again with danger.
     C. In the games: nothing is started before the first key, and the first key
        itself makes no part of the music; a pause is silent;
        each is played to its win and its loss, with the silence and the right
        end, and nothing sounds after. One at a time has no music.
     D. It gives way to a background sound and comes back, and is silent with Mute
        all sounds, at a volume of 0, and turned off. The start screen's one
        switch turns the sounds and the music off, and on again only what it
        turned off; the pause menu and Settings have a switch for each.
     E. With --keys, alone: a key reaches its paint at 390 by 500 with the
        processor slowed four times in no more than 4 ms over what it takes with the
        music silent, at the median, and its first key in 200. What a game takes
        by itself is the games' own gates' to hold.

   --only=A,B,C,D runs some of them, and --keys --game=boss one game's.
   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-music.mjs [--keys] */
import { chromium } from "./lib/gate-browser.mjs";
import { compose } from "../src/assets/js/games/score/notes.js";
import { FIRE, RACE, CITY, SPACE, ORCHARD, GALE, VOYAGE, SHOW, LAIR_NAMES, lairTheme, tugTheme } from "../src/assets/js/games/score/themes.js";
import { PLACES } from "../src/assets/js/games/bout/places.js";
import { TUG_PLACES } from "../src/assets/js/games/tug-rules.js";
import { loud, mean, clicks } from "./lib/loudness.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), RATE = 24000;
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean), keysOnly = process.argv.includes("--keys"), game = (process.argv.find((a) => a.startsWith("--game=")) || "").slice(7);
const doing = (part) => (keysOnly ? part === "E" : part !== "E" && (!only.length || only.includes(part)));
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const f = (v) => v.toFixed(1), peak = (chans) => chans.reduce((m, d) => d.reduce((q, v) => Math.max(q, Math.abs(v)), m), 0);
const THEMES = [FIRE, RACE, CITY, SPACE, ORCHARD, GALE, VOYAGE, SHOW, ...LAIR_NAMES.map((n) => lairTheme(n, PLACES[n].chords)), ...TUG_PLACES.map((n) => tugTheme(n, PLACES[n].chords))];
const DRUMS = ["beat", "more", "most"];

/* ---- A ---- */
if (doing("A")) {
  console.log("\nA. every theme");
  for (const t of THEMES) {
    const m = compose(t, RATE), rows = [["calm", "beat"], ["calm", "beat", "more", "near"], ["calm", ...DRUMS, "near", "last"]];
    const mixed = rows.map((set) => [0, 1].map((c) => { const o = new Float32Array(m.layers.calm[0].length); for (const n of set) { const l = m.layers[n], d = l && (l[c] || l[0]); if (d) for (let i = 0; i < o.length; i++) o[i] += d[i]; } return o; }));
    const peaks = [...mixed, ...Object.values(m.layers), m.win, m.loss].map(peak), l = mixed.map((x) => mean(loud(x, RATE))), len = m.layers.calm[0].length;
    chk(peaks.every((p) => p < 0.9 && p > 0.02) && peaks.slice(0, 3).every((p) => p > 0.05), `${t.name}: peaks`, peaks.map((p) => p.toFixed(2)).join(" "));
    chk(l[1] > l[0] && l[2] > l[1] && l[1] - l[0] < 6 && l[2] - l[1] < 6, `${t.name}: it grows, and never jumps`, l.map(f).join(", "));
    const seam = Object.values(m.layers).every(([d]) => { let most = 0; for (let i = 1; i < d.length; i++) most = Math.max(most, Math.abs(d[i] - d[i - 1])); return d.length === len && Math.abs(d[0] - d[d.length - 1]) <= most; });
    chk(seam, `${t.name}: its layers are of one length, and their ends meet`);
  }
}

const browser = doing("B") || doing("C") || doing("D") || doing("E") ? await chromium.launch() : null;
/* What is started, and an ear on what reaches the speaker. */
const ears = () => {
  window.__voices = 0; window.__contexts = 0;
  const C = window.AudioContext; window.AudioContext = class extends C { constructor(...a) { super(...a); window.__contexts++; } };
  const live = (n) => !(n.context instanceof OfflineAudioContext);
  for (const K of [OscillatorNode, AudioBufferSourceNode]) { const own = K.prototype.start; K.prototype.start = function (...a) { if (live(this)) window.__voices++; return own.apply(this, a); }; }
  const join = AudioNode.prototype.connect, heard = [];
  AudioNode.prototype.connect = function (to, ...a) { if (live(this) && to === this.context.destination && !(this instanceof AnalyserNode)) { const an = this.context.createAnalyser(); an.fftSize = 8192; join.call(this, an); heard.push(an); } return join.call(this, to, ...a); };
  window.__hear = () => heard.reduce((m, an) => { const d = new Float32Array(8192); an.getFloatTimeDomainData(d); return d.reduce((q, v) => Math.max(q, Math.abs(v)), m); }, 0);
};
async function open(url, prefs = {}, view = { width: 390, height: 500 }) {
  const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.addInitScript(ears);
  await p.addInitScript((prefs) => { if (localStorage.getItem("tt:profiles")) return; localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: { bestFireworks: false, ...prefs }, settings: {}, sessions: [], gameStats: { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }])); localStorage.setItem("tt:active-profile", JSON.stringify("p_gate")); }, prefs);
  await p.goto(B + url, { waitUntil: "load" });
  if (url.startsWith("/practice/")) await p.waitForFunction(() => !!window.__ttGame);
  return { ctx, p, errors };
}
const stateIs = (p, s, timeout = 20000) => p.waitForFunction((s) => window.__ttGame.state === s, s, { timeout });
const music = (p) => p.evaluate(() => { const m = window.__ttGame.music(); return { ...m, heard: (m.log || []).map(([, k, on]) => (on ? "" : "-") + k) }; });
const prefsOf = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences);
const hears = async (p, ms = 500) => { let h = 0; for (let t = 0; t < ms; t += 80) { h = Math.max(h, await p.evaluate(() => window.__hear())); await p.waitForTimeout(80); } return h; };
const playing = (p, want = true, timeout = 15000) => p.waitForFunction((w) => !!window.__ttGame.music().playing === w, want, { timeout }).then(() => true, () => false);

/* The key a good typist presses next, from what the game says of itself. */
const next = () => {
  const s = window.__ttGame.snapshot(); if (s.state !== "play") return null;
  if (s.game === "race") return s.next;
  if (s.game === "crew") {
    if (s.rest > 0 || s.over) return null; if (s.hands) return s.hands.landed ? null : s.hands.word[s.hands.typed];
    const o = s.order, c = s.panel.find((x) => x.typed > 0) || (s.target ? null : s.panel.find((x) => x.rung >= 0 && x.rung !== x.at));
    return c ? `${c.name} ${c.settings[c.rung >= 0 ? c.rung : (c.at + 1) % c.settings.length]}`[c.typed] : o ? o.text[o.typed] : null;
  }
  if (s.game === "boss") { if (s.phase !== "fight" || !s.word) return null; return s.guard && (s.target === "guard" || [...s.word].length - s.typed > 1) ? [...s.guard][s.guarded] : [...s.word][s.typed]; }
  if (s.fuse !== undefined) return ["close", "end", "rest"].includes(s.phase) || !s.word ? null : s.gap ? " " : [...s.word][s.at];
  if (s.fragments) { const f = s.fragments.filter((x) => x.text.startsWith(s.buffer)).sort((a, b) => b.p - a.p)[0]; return f ? f.text[s.buffer.length] : null; }
  if (s.game === "catch") { const w = (s.buffer && s.words.find((x) => x.text === s.target)) || s.words.slice().sort((a, b) => b.p - a.p)[0]; return w ? w.text[s.buffer.length] : null; }
  if (s.rocks || s.standing) { const all = s.rocks || s.words, w = (s.buffer && all.find((x) => x.text === s.target)) || all.slice().sort((a, b) => b.p - a.p)[0]; return w ? [...w.text][s.buffer ? [...s.buffer].length : 0] : null; }
  if (s.phase === "rest") return (s.card || s.cards[0])[s.cardAt];
  if (s.phase !== "wave") return null; if (s.flareAt) return "flare"[s.flareAt];
  const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0];
  return !c ? null : c.gnats ? c.gnats[0] : [...c.text][c.done];
};
async function type(p, { gap = 0, keys = Infinity, limit = 60000 } = {}) {
  for (let n = 0, end = Date.now() + limit; n < keys && Date.now() < end;) {
    const k = await p.evaluate(next); if (k) { n++; await p.keyboard.press(k === " " ? "Space" : k); } else if (["end", "ending"].includes(await p.evaluate(() => window.__ttGame.state))) return;
    await p.waitForTimeout(k ? gap : 15);
  }
}
async function begin(p) { await p.click("#game-start"); await stateIs(p, "play"); }

/* ---- B ---- */
if (doing("B")) {
  console.log("\nB. as it is heard, beside the keys");
  const { ctx, p } = await open("/practice/boss/");
  /* One stretch of a round, rendered. The player's timers are run by the clock of
     the context, so it is the player itself that is heard. */
  const render = async (o) => {
    const { out, log } = await p.evaluate(async ({ theme, secs, wpm, scored, plan, end, RATE, burns, air }) => {
      const J = "/assets/js/games/", [{ createPlayer }, { compose }, S, { default: fire }, { createTunes }, { boutSound }, { createSkySound }, W] = await Promise.all(["score/player.js", "score/notes.js", "sounds.js", "fire-sounds.js", "course/tunes.js", "bout/sound.js", "sky-sound.js", "word/sound.js"].map((f) => import(J + f)));
      const c = new OfflineAudioContext(1, RATE * secs, RATE); Object.defineProperty(c, "state", { get: () => "running" });
      const real = { setTimeout, setInterval, clearTimeout, clearInterval }, due = new Map(); let id = 0;
      window.setTimeout = (f, ms = 0) => { due.set(++id, { f, at: c.currentTime + ms / 1000 }); return id; };
      window.setInterval = (f, ms) => { due.set(++id, { f, at: c.currentTime + ms / 1000, ms }); return id; };
      window.clearTimeout = window.clearInterval = (n) => due.delete(n);
      const lev = c.createGain(), lim = c.createDynamicsCompressor(), way = c.createGain(), mus = c.createGain();
      lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12; lev.gain.value = mus.gain.value = 0.3; way.connect(lim); lim.connect(lev); lev.connect(c.destination); mus.connect(c.destination);
      const crew = theme.name === "voyage" && (await import(J + "crew-sounds.js")).default; let quiet = false; const player = createPlayer({ bus: () => ({ c, out: mus }), compose: async (t) => compose(t), quiet: () => quiet });
      if (scored) { await player.theme(theme); player.ready(); player.key(); }
      const bus = () => ({ c, out: way }), chordNow = () => (scored ? player.chord() : null), hz = (n) => n - 69; let k = 0, key;
      if (theme.name === "race") { const t = createTunes({ bus, chordNow }); key = (last) => { t.key(0); if (last) t.word(0); }; }
      else if (theme.name === "fire") { const RUN = [1, 3, 2, 4, 3, 5, 4, 2], one = (n, how) => S.render(c, way, fire[n], how); key = (last) => { const t = scored && player.tones; if (last) { if (t) one("root", { shift: hz(t[1] - 12) }); one("scatter"); } else { if (t) one("note", { shift: hz(t[RUN[k++ % 8]]) }); one(burns ? `spark-${burns}` : "spark", { soft: t ? 0.3 : 0.6 }); } }; }
      /* The word games' keys (games/catch.js, storm.js), over the ground of their place. */
      else if (["orchard", "gale"].includes(theme.name)) {
        const o = theme.name === "orchard", m = W.createSound({ bus, level: 1 }), N = W.scale(o ? 196 : 146.8, o ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10]), P = o ? [[1, 1, 1], [2.98, 0.22, 0.35], [5.9, 0.08, 0.16]] : [[1, 1, 1], [2, 0.3, 0.5], [3.01, 0.12, 0.3]], RUN = [2, 3, 4, 3, 5, 6, 5, 4]; let i = 0;
        key = (last) => { m.note(N(RUN[i++ % 8] + (o ? 5 : 4)), { ms: o ? 260 : 330, peak: 0.2, wave: o ? "sine" : "triangle", parts: P, wet: 0.4 }); if (last) [0, 2, 4].forEach((s, q) => m.note(N(s), { ms: 620, peak: 0.2, at: q * 45, parts: P, wet: 0.5 })); };
      }
      else if (["city", "space"].includes(theme.name)) { const m = createSkySound(theme.name, bus, chordNow); let i = 0; key = (last) => { m.key(i++ % 6, 6, 0, 0); if (last) m.fire(); }; }
      /* All Hands' keys are silent. What is heard over its music is the calling and
         the work: one of them a second, or one to a word. */
      else if (theme.name === "voyage") { const SAID = ["order", "call", "ring", "work"]; key = (last) => { if (last || wpm < 20) S.render(c, way, crew[SAID[k++ % 4]], {}); }; }
      /* Fireworks' keys are silent too: each word is a shell of the middle size, and
         one that joins has its note. */
      else if (theme.name === "show") { const { shellSounds } = await import("/assets/js/fx/shell-sound.js"), m = shellSounds(c, { out: way }), join = (await import(J + "fireworks-sounds.js")).default.join; key = (last) => { if (last || wpm < 20) { m.add({ kind: "shell", x: 300 + (k++ % 5) * 100, lift: 0.4, loud: 0.5, life: 1.4 }, c.currentTime + 0.02); S.render(c, way, join, { combo: [2, 4, 7, 9][k % 4] }); } }; }
      else { const m = boutSound(c, theme.name, { out: way, level: 0.7, ground: false, chordNow }); key = (last) => { m.key(0); if (last) m.word(5, 0); }; }
      const gap = wpm ? 12 / wpm : 0, blows = air.slice(); let nextKey = 0.6, n = 0, ended = false;
      const step = () => {
        const t = c.currentTime; for (const [n2, x] of [...due]) if (x.at <= t + 1e-6) { if (x.ms) x.at = t + x.ms / 1000; else due.delete(n2); x.f(); }
        if (scored && !ended) { const at = plan.filter((q) => q[0] <= t).pop(); if (at) player.follow(at[1]); if (end != null && t >= end) { ended = true; player.end(true); } }
        while (blows.length && t >= blows[0][0]) { const [, name, soft] = blows.shift(); S.render(c, way, (crew || fire)[name], { soft }); }
        if (gap && t >= nextKey && (end == null || t < end)) { nextKey += gap * (0.88 + ((n * 37) % 25) / 100); key(n++ % 6 === 5); }
      };
      for (let t = 0.02; t < secs - 0.05; t += 0.04) { const q = (Math.round((t * RATE) / 128) * 128) / RATE; c.suspend(q).then(() => { step(); c.resume(); }); }
      const d = (await c.startRendering()).getChannelData(0); player.stop(); Object.assign(window, real);
      let str = ""; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768)); return { out: btoa(str), log: player.state.log };
    }, { secs: 44, wpm: 0, scored: true, end: null, plan: [[0, {}]], RATE, burns: "", air: [], ...o });
    const raw = Buffer.from(out, "base64"); return { d: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), log };
  };
  const part = (d, a, z) => mean(loud([d.subarray(a * RATE, z * RATE)], RATE)), db = (v) => 20 * Math.log10(Math.max(1e-7, v));
  /* The music does not go through the sounds' limiter, which would lift it. */
  const calm = { danger: 0, progress: 0, last: false }, plan = [[0, calm], [10, { danger: 0.9, progress: 0.4 }], [20, { danger: 0.9, progress: 0.8, last: true }]];
  for (const t of THEMES) {
    const alone = await render({ theme: t, plan, end: 32 }), slow = await render({ theme: t, wpm: 12, plan, end: 32 }), k40 = await render({ theme: t, wpm: 40, plan, end: 32 }), s = alone.d;
    /* A key a second: what each adds, at its loudest, and the middle one of them. */
    const each = []; for (let i = 0; i < 28; i++) { const a = Math.round((0.5 + i) * RATE), z = a + RATE; each.push(Math.max(...loud([slow.d.subarray(a, z).map((v, j) => v - s[a + j])], RATE))); } each.sort((a, b) => a - b);
    const near = compose(t, RATE).layers.near, pulse = Math.max(...loud(near, RATE)) + db(t.level * 0.3), key = each[14], keys = part(k40.d.map((v, i) => v - s[i]), 3, 31), last = part(s, 24, 32);
    chk(key - pulse >= 3, `${t.name}: a beat of the pulse is under a key`, `${f(key - pulse)} dB under`);
    chk(keys - last >= 2, `${t.name}: at the last it is under the keys at 40 wpm`, `${f(keys - last)} dB under; calm ${f(part(s, 3, 10))}, danger ${f(part(s, 13, 20))}, last ${f(last)}, keys ${f(keys)}`);
    const three = loud([s.subarray(2 * RATE, 32 * RATE)], RATE, 3), change = three.reduce((m, v, i) => (i > 3 ? Math.max(m, Math.abs(v - three[i - 4])) : m), 0);
    chk(clicks(s) === 0 && change <= 5, `${t.name}: no click, and no jump`, `${clicks(s)} clicks, ${f(change)} dB over three seconds`);
    const gapAt = peak([s.subarray(32.2 * RATE, 32.42 * RATE)]), ending = peak([s.subarray(32.5 * RATE, 36 * RATE)]), after = peak([s.subarray(38 * RATE)]);
    chk(gapAt < 0.001 && ending > 0.01 && after < 0.0001, `${t.name}: a silence, then the end, then nothing`, [gapAt, ending, after].map((v) => v.toFixed(5)).join(", "));
  }
  /* The ground a place has of its own, as the game leaves it while the music
     plays: no more than 5 dB over the calm of it, or the music is lost. The
     storm is heard at its worst. */
  for (const t of THEMES.filter((t) => !["fire", "voyage", "show"].includes(t.name))) {
    const bed = await p.evaluate(async ([name, RATE]) => {
      const c = new OfflineAudioContext(1, RATE * 16, RATE); Object.defineProperty(c, "state", { get: () => "running" });
      const real = { setTimeout, setInterval, clearTimeout, clearInterval }, due = new Map(); let id = 0, frame;
      window.setTimeout = (f, ms = 0) => { due.set(++id, { f, at: c.currentTime + ms / 1000 }); return id; }; window.setInterval = (f, ms) => { due.set(++id, { f, at: c.currentTime + ms / 1000, ms }); return id; }; window.clearTimeout = window.clearInterval = (n) => due.delete(n);
      const lev = c.createGain(), lim = c.createDynamicsCompressor(), way = c.createGain(), bus = () => ({ c, out: way }), of = async (f) => import(`/assets/js/games/${f}.js`);
      lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12; lev.gain.value = 0.3; way.connect(lim); lim.connect(lev); lev.connect(c.destination);
      if (["city", "space"].includes(name)) { const m = (await of("sky-sound")).createSkySound(name, bus, () => 0); frame = () => m.keep(); }
      else if (["orchard", "gale"].includes(name)) { const { GROUND_SOUND, UNDER } = await of(name === "orchard" ? "catch" : "storm"), m = (await of("word/sound")).createSound({ bus, level: 1 }); m.start(GROUND_SOUND); frame = () => { m.under(UNDER); if (name === "gale") { m.set("rain", 1.4); m.set("wind", 1.2); } else m.set("crickets", 1); }; }
      else if (name === "race") { const m = (await of("course/tunes")).createTunes({ bus, chordNow: () => 0 }); frame = () => { m.keep("race"); m.drive(0.6, 0); }; }
      else { const m = (await of("bout/sound")).boutSound(c, name, { out: way, level: 0.7 }); frame = () => { m.under(true); m.anger(1); }; }
      for (let t = 0.05; t < 15.9; t += 0.05) c.suspend((Math.round((t * RATE) / 128) * 128) / RATE).then(() => { for (const [n, x] of [...due]) if (x.at <= c.currentTime + 1e-6) { if (x.ms) x.at = c.currentTime + x.ms / 1000; else due.delete(n); x.f(); } frame(); c.resume(); });
      const d = Array.from((await c.startRendering()).getChannelData(0)); Object.assign(window, real); return d;
    }, [t.name, RATE]);
    const L = compose(t, RATE).layers, still = L.calm[0].map((v, i) => (v + (L.beat ? L.beat[0][i] : 0)) * t.level * 0.3).subarray(0, 10 * RATE), under = mean(loud([Float32Array.from(bed).subarray(5 * RATE, 15 * RATE)], RATE)), over = mean(loud([still], RATE));
    chk(under - over <= 5, `${t.name}: the ground of the place leaves room for the music`, `ground ${f(under)}, music at its calmest ${f(over)}`);
  }
  /* Keep the Fire at every fire and place. Only the summit has a sound of its
     own, two gusts of wind, at the loudness the game gives them; the river and the
     snow are silent. Every fire crackles. */
  const crackles = (k) => [2, 6, 11, 17, 21, 27].map((t) => [t, k ? `crackle-${k}` : "crackle", 0.5]), gusts = [[4, "gust-summit", 0.35], [14, "gust-summit-2", 0.35], [25, "gust-summit", 0.35]];
  for (const k of ["", "copper", "driftwood", "charcoal"]) {
    const air = crackles(k), base = { theme: FIRE, plan, end: 32, burns: k, air }, only = await render({ ...base, scored: false }), s = await render({ ...base, air: [] }), k40 = await render({ ...base, wpm: 40, air: [] }), keys = part(k40.d.map((v, i) => v - s.d[i]), 3, 31), last = part(s.d, 24, 32);
    const pop = Math.max(...loud([only.d], RATE)), key = Math.max(...loud([k40.d.map((v, i) => v - s.d[i])], RATE));
    chk(keys - last >= 2 && pop < key, `fire, ${k || "wood"}: the keys stand over the music, and a crackle is under a key`, `music ${f(keys - last)} dB under, crackle ${f(key - pop)} dB under`);
  }
  {
    const base = { theme: FIRE, plan, end: 32 }, wind = await render({ ...base, scored: false, air: gusts }), both = await render({ ...base, wpm: 40, air: [...crackles(""), ...gusts].sort((a, b) => a[0] - b[0]) }), s = await render(base), k40 = await render({ ...base, wpm: 40 });
    const at = (d, t) => Math.max(...loud([d.subarray(t * RATE, (t + 2) * RATE)], RATE)), key = at(k40.d.map((v, i) => v - s.d[i]), 14);
    const rows = gusts.map(([t]) => [at(wind.d, t), at(s.d, t)]);
    chk(rows.every(([w, m]) => w < key && w < m && m - w < 12), "fire, the summit: a gust is under a key, and under the music, but not lost in it", rows.map(([w, m]) => `gust ${f(w)}, music ${f(m)}`).join("; ") + `; key ${f(key)}`);
    chk(peak([both.d]) < 0.9 && clicks(wind.d) === 0, "fire, the summit: all of it together peaks low, and the wind has no click", `${peak([both.d]).toFixed(2)}, ${clicks(wind.d)} clicks`);
  }
  /* All Hands: what a person must act on, the ring of a control and the gust that
     calls all hands, stands over the music at its fullest. */
  {
    const base = { theme: VOYAGE, plan, end: 32 }, s = await render(base), said = await render({ ...base, scored: false, air: [[25, "ring"], [28, "hands"]] }), at = (d, t, z) => Math.max(...loud([d.subarray(t * RATE, z * RATE)], RATE)), full = at(s.d, 24, 32), rows = [["ring", at(said.d, 25, 26)], ["hands", at(said.d, 28, 30)]];
    chk(rows.every(([, v]) => v > full), "voyage: a ring and the call for all hands stand over the music at its fullest", `${rows.map(([n, v]) => `${n} ${f(v)}`).join(", ")}; music ${f(full)}`);
  }
  /* Long at the last: without danger from 4 s, with it again from 66 s. */
  for (const t of THEMES.filter((t) => t.name === "press")) {
    const { d } = await render({ theme: t, secs: 78, plan: [[0, { danger: 0, progress: 0.8, last: false }], [4, { danger: 0, progress: 0.8, last: true }], [66, { danger: 0.9, progress: 0.8, last: true }]] });
    const at = [part(d, 20, 30), part(d, 60, 66), part(d, 70, 77)]; chk(at[0] - at[1] > 0.5 && at[2] > at[0], `${t.name}: held long at the last it sinks, and rises again with danger`, at.map(f).join(", "));
  }
  await ctx.close();
}

/* ---- C ---- */
if (doing("C")) {
  console.log("\nC. in the games");
  const pace = (id, v) => ({ gamePace: { [id]: v } });
  const jobs = [
    async () => {
      const { ctx, p, errors } = await open("/practice/race/"); await begin(p); await p.waitForTimeout(500);
      const before = await p.evaluate(() => [window.__voices, window.__contexts]); chk(before.join() === "0,1", "nothing is started before the first key, and the way is laid", before.join());
      await type(p, { keys: 8, gap: 90 }); chk(await playing(p), "it begins with the first key");
      await p.keyboard.press("Escape"); await stateIs(p, "pause"); await p.waitForTimeout(1800); const h = await hears(p); chk(h < 0.002, "a pause is silent", h.toFixed(4));
      await p.click("#gx-resume"); await stateIs(p, "play"); chk(await playing(p), "and it goes on after one"); chk(!errors.length, "no page errors", errors.join(" | ")); await ctx.close();
    },
    /* A slow device may take long over the first letter: its frame is held back
       here, and the music has to wait for it. */
    async () => {
      const { ctx, p } = await open("/practice/race/"); await begin(p); await p.waitForTimeout(1500);
      await p.evaluate(() => { const own = window.requestAnimationFrame.bind(window); let typed = 0; addEventListener("keydown", () => { typed ||= performance.now(); }, { once: true, capture: true }); window.__waits = null; window.requestAnimationFrame = (f) => (typed && performance.now() < typed + 400 ? setTimeout(() => own(f), 400) : own(f)); addEventListener("keydown", () => setTimeout(() => { window.__waits = !window.__ttGame.music().playing; }, 250), { once: true }); });
      await type(p, { keys: 1 }); await p.waitForFunction(() => window.__waits !== null); chk(await p.evaluate(() => window.__waits) && await playing(p), "the music begins after the first letter is painted, however long that takes"); await ctx.close();
    },
    /* With the games' sounds off, whatever the first key starts is the music's. */
    async () => {
      const { ctx, p } = await open("/practice/race/", { gameSounds: false }); await begin(p); await p.waitForTimeout(1500);
      await p.evaluate(() => { const made = {}; for (const n of ["createOscillator", "createBufferSource", "createGain", "createBuffer", "createBiquadFilter"]) { const own = BaseAudioContext.prototype[n]; BaseAudioContext.prototype[n] = function (...a) { made[n] = (made[n] || 0) + 1; return own.apply(this, a); }; } window.addEventListener("keydown", () => { setTimeout(() => { window.__first ??= { ...made }; }, 0); }, { once: true, capture: true }); });
      await type(p, { keys: 1 }); await p.waitForFunction(() => window.__first); const first = await p.evaluate(() => window.__first); chk(first && !Object.keys(first).length && await playing(p), "the first key makes no part of the music, which begins just after it", JSON.stringify(first));
      /* Nor does any key after it, a word's last or the one that brings the last layer. */
      await p.evaluate(() => { let within = false; window.__inKey = { keys: 0, made: 0 }; window.addEventListener("keydown", () => { within = true; window.__inKey.keys++; }, true); window.addEventListener("keydown", () => { within = false; }); for (const n of ["createOscillator", "createBufferSource", "createGain", "createBuffer"]) { const own = BaseAudioContext.prototype[n]; BaseAudioContext.prototype[n] = function (...a) { if (within) window.__inKey.made++; return own.apply(this, a); }; } });
      await type(p, { gap: 60 }); const rest = await p.evaluate(() => window.__inKey); chk(rest.keys > 60 && rest.made === 0, "no key of the round makes any part of the music", JSON.stringify(rest)); await ctx.close();
    },
    async () => { for (const url of ["/practice/boss/?mode=calm", "/practice/keep-the-fire/?mode=calm"]) { const { ctx, p } = await open(url); await begin(p); await p.waitForTimeout(url.includes("boss") ? 2600 : 1500); await type(p, { keys: 4, gap: 60 }); await p.waitForTimeout(500); const m = await music(p); chk(!m.playing && !m.heard.length, `${url}: One at a time has no music`); await ctx.close(); } },
  ];
  const played = (name, url, prefs, how, want) => async () => {
    const { ctx, p, errors } = await open(url, prefs);
    if (how.best) { await p.evaluate((key) => { const all = JSON.parse(localStorage.getItem("tt:profiles")); all[0].gameStats.byMode = { [key]: { highScore: 1, rounds: 1 } }; localStorage.setItem("tt:profiles", JSON.stringify(all)); }, how.best); await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); }
    await begin(p); if (how.rate) await p.evaluate((r) => { window.__ttGameRate = r; }, how.rate); if (how.set) await p.evaluate(how.set);
    await type(p, how); await stateIs(p, "end", 60000).catch(() => {});
    const m = await music(p), end = m.heard.slice(-2).join(), last = await p.evaluate(() => window.__ttGame.sounds().last);
    chk(end === `hush,${want}` && !["win", "lose", "best", "wave"].includes(last), `${name}: ${want === "win" ? "won" : "lost"}, with the silence and the end, and no other end`, `${m.heard.slice(-8).join(" ")}; ${last}`);
    const sung = await hears(p, 1200); await p.waitForTimeout(6500); const after = await hears(p, 600); chk(sung > 0.003 && after < 0.0005, `${name}: the end is heard, and then nothing sounds`, `${sung.toFixed(3)}, ${after.toFixed(5)}`);
    chk(!errors.length, "no page errors", errors.join(" | ")); await ctx.close();
  };
  jobs.push(
    played("Typing Race", "/practice/race/", {}, { gap: 60 }, "win"),
    played("Typing Race", "/practice/race/?mode=pro", {}, { gap: 260 }, "loss"),
    played("Boss Battle", "/practice/boss/", pace("boss-battle", 15), { rate: 3, gap: 0, limit: 150000 }, "win"),
    played("Boss Battle", "/practice/boss/", pace("boss-battle", 100), { rate: 2, gap: 700 }, "loss"),
    /* Lost, but the best yet: the bright end. */
    played("Boss Battle, lost with a new best", "/practice/boss/", pace("boss-battle", 100), { rate: 2, gap: 700, best: "boss-battle" }, "win"),
    played("Keep the Fire, the watch lost with a new best", "/practice/keep-the-fire/?mode=watch", pace("fire-watch", 100), { rate: 2, gap: 250, best: "fire-watch" }, "win"),
    played("Keep the Fire", "/practice/keep-the-fire/", pace("fire-short", 15), { rate: 5, gap: 0, limit: 150000 }, "win"),
    played("Keep the Fire", "/practice/keep-the-fire/", pace("fire-short", 100), { rate: 2, gap: 900 }, "loss"),
    played("Skyline Guard", "/practice/guard/", {}, { rate: 6, gap: 2500 }, "loss"),
    played("Star Shooter", "/practice/star-shooter/", {}, { rate: 4, gap: 2500 }, "loss"),
    played("Star Shooter, a new best in a Sprint", "/practice/star-shooter/?mode=sprint", {}, { rate: 3, gap: 0, best: "stars-sprint" }, "win"),
    played("Catch the Word", "/practice/game/", pace("catch-classic-90", 15), { rate: 4, gap: 0, limit: 150000 }, "win"),
    played("Catch the Word", "/practice/game/", pace("catch-classic-90", 100), { rate: 2, gap: 1500 }, "loss"),
    played("Punctuation Storm", "/practice/storm/", pace("storm-mixed-90", 15), { rate: 4, gap: 0, limit: 150000 }, "win"),
    played("Punctuation Storm", "/practice/storm/", pace("storm-mixed-90", 100), { rate: 2, gap: 1500 }, "loss"),
    /* The last orders of the last leg, and a ship left to sink. */
    played("All Hands", "/practice/all-hands/", pace("crew-mail", 15), { rate: 2, gap: 20, limit: 150000, set: () => { const s = window.__ttCrew.run; s.leg = 4; s.worked = s.need - 2; s.height = 90; } }, "win"),
    played("All Hands", "/practice/all-hands/", pace("crew-mail", 100), { rate: 3, gap: 1500 }, "loss"),
    /* A show at its pace, and one slower than it that is still the best yet. */
    played("Fireworks", "/practice/fireworks/", pace("fireworks-show", 15), { rate: 3, gap: 0, limit: 150000 }, "win"),
    played("Fireworks, slower than its pace", "/practice/fireworks/", pace("fireworks-show", 100), { rate: 3, gap: 250, limit: 150000 }, "win"),
    /* It swells: nothing in the first act, then a layer more at a time. */
    async () => {
      const { ctx, p, errors } = await open("/practice/fireworks/", pace("fireworks-show", 30)); await begin(p); await p.evaluate(() => { window.__ttGameRate = 2; window.__was = {}; window.__see = setInterval(() => { const s = window.__ttGame.snapshot(), m = window.__ttGame.music(); if (s.state !== "play") return; const k = s.phase === "acts" ? `act ${s.act + 1}` : s.phase, w = (window.__was[k] ||= []); for (const [n, on] of Object.entries(m.playing ? m.layers : {})) if (on && !w.includes(n)) w.push(n); }, 60); });
      await type(p, { gap: 40, limit: 150000 }); const w = await p.evaluate(() => { clearInterval(window.__see); return window.__was; }), has = (k, n) => (w[k] || []).includes(n);
      chk(w["act 1"] && !w["act 1"].length && w["act 2"].join() === "calm" && has("act 3", "beat") && !has("act 3", "last") && ["most", "near", "last"].every((n) => has("finale", n)), "Fireworks: nothing in the first act, soft chords in the second, drums in the third, and all of it in the finale", JSON.stringify(w)); chk(!errors.length, "no page errors", errors.join(" | ")); await ctx.close();
    },
    async () => { const { ctx, p } = await open("/practice/fireworks/?mode=endless"); await begin(p); await type(p, { keys: 12, gap: 60 }); await p.waitForTimeout(700); const m = await music(p); chk(!m.playing && !m.heard.length, "Fireworks, Endless has no music"); await ctx.close(); },
    /* A round that cannot be won, and one that is lost, end brightly on a new best. */
    played("Skyline Guard, a new best in a Sprint", "/practice/guard/?mode=sprint", {}, { rate: 6, gap: 0, best: "skyline-sprint" }, "win"),
    played("Skyline Guard, a new best with every tower down", "/practice/guard/", {}, { rate: 6, gap: 300, best: "skyline-classic", limit: 150000 }, "win"),
  );
  let at = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (at < jobs.length) { const j = jobs[at++]; try { await j(); } catch (e) { chk(false, "a game could not be played", String(e).split("\n")[0]); } } }));
}

/* ---- D ---- */
if (doing("D")) {
  console.log("\nD. what it gives way to, and its switches");
  await Promise.all([
    (async () => {
      const { ctx, p, errors } = await open("/practice/race/"); await begin(p); await type(p, { keys: 6, gap: 90 }); const was = await playing(p);
      await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/bg-sound\.js/.test(n)) || "/assets/js/engine/bg-sound.js"); window.__bg = m; await m.bgPlay("brown"); });
      const gone = await playing(p, false, 5000); await p.evaluate(() => window.__bg.bgPause({ quick: true })); chk(was && gone && await playing(p, true, 5000), "it gives way to a background sound, and comes back when that is paused"); chk(!errors.length, "no page errors", errors.join(" | ")); await ctx.close();
    })(),
    /* A round begun while a background sound plays: laid in silence, and heard once that is paused. */
    (async () => {
      const { ctx, p } = await open("/practice/race/"); const bg = () => p.evaluate(async () => { window.__bg ||= await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/bg-sound\.js/.test(n)) || "/assets/js/engine/bg-sound.js"); });
      await bg(); await begin(p); await p.evaluate(() => window.__bg.bgPlay("brown")); await type(p, { keys: 6, gap: 90 }); await p.waitForTimeout(1200); const m = await music(p);
      await p.evaluate(() => window.__bg.bgPause({ quick: true })); chk(!m.playing && await playing(p, true, 5000), "a round begun under a background sound is silent, and has its music once that is paused"); await ctx.close();
    })(),
    ...[["Mute all sounds on", { soundMuted: true }], ["Game music off", { gameMusic: false }], ["its volume at 0", { gameMusicVolume: 0 }]].map(async ([name, prefs]) => {
      const { ctx, p } = await open("/practice/race/", prefs); await begin(p); await type(p, { keys: 6, gap: 90 }); await p.waitForTimeout(900); const m = await music(p), got = await p.evaluate(() => performance.getEntriesByType("resource").some((r) => /score\/(player|worker)\.js/.test(r.name))); chk(!m.on && !m.playing && !got, `${name}: no music, and none is loaded`); await ctx.close();
    }),
    (async () => {
      const { ctx, p } = await open("/practice/race/"); const on = () => p.evaluate(() => document.getElementById("gx-sound").getAttribute("aria-pressed"));
      await p.click("#gx-sound"); let pr = await prefsOf(p); const off = (await on()) === "false" && pr.gameSounds === false && pr.gameMusic === false; await p.click("#gx-sound"); pr = await prefsOf(p); chk(off && (await on()) === "true" && pr.gameSounds && pr.gameMusic, "the start screen's switch turns both off, and both on");
      await begin(p); await type(p, { keys: 5, gap: 90 }); await p.keyboard.press("Escape"); await stateIs(p, "pause"); await p.waitForTimeout(100);
      const b = await p.evaluate(() => { const r = document.getElementById("gx-pause-music").getBoundingClientRect(); return { h: r.height, in: r.bottom <= innerHeight }; }); await p.click("#gx-pause-music"); pr = await prefsOf(p); chk(b.h >= 44 && pr.gameMusic === false && pr.gameSounds === true, "the pause menu's turns the music off alone", JSON.stringify(b));
      await p.click("#gx-resume"); await stateIs(p, "play"); await type(p, { keys: 2, gap: 90 }); const silent = !(await music(p)).playing; await p.keyboard.press("Escape"); await stateIs(p, "pause"); await p.click("#gx-pause-music"); await p.click("#gx-resume"); await stateIs(p, "play"); await type(p, { keys: 2, gap: 90 }); chk(silent && await playing(p), "and on again in the middle of a round"); await ctx.close();
    })(),
    (async () => {
      const { ctx, p } = await open("/practice/race/", { gameMusic: false }); await p.click("#gx-sound"); await p.click("#gx-sound"); const pr = await prefsOf(p); chk(pr.gameSounds === true && pr.gameMusic === false, "what a person had turned off stays off"); await ctx.close();
      const s = await open("/settings/sound/", {}, { width: 1280, height: 800 }); await s.p.waitForFunction(() => document.getElementById("pref-gameMusicVolume").value === "30"); chk(await s.p.evaluate(() => document.getElementById("pref-gameMusic").checked), "Settings has the switch, on, and a volume that starts at 30%"); await s.ctx.close();
    })(),
  ]);
}

/* ---- E ---- */
if (doing("E")) {
  console.log("\nE. a key to its paint");
  for (const [name, url, key] of [["Typing Race", "/practice/race/", null], ["Keep the Fire", "/practice/keep-the-fire/", "fire-short"], ["Boss Battle", "/practice/boss/", "boss-battle"], ["Skyline Guard", "/practice/guard/", null], ["Star Shooter", "/practice/star-shooter/", null], ["Catch the Word", "/practice/game/", null], ["Punctuation Storm", "/practice/storm/", null], ["All Hands", "/practice/all-hands/", "crew-mail"], ["Fireworks", "/practice/fireworks/", "fireworks-show"]].filter(([, u]) => !game || u.includes(game))) {
    const { ctx, p } = await open(url, key ? { gamePace: { [key]: 50 } } : {}), cdp = await ctx.newCDPSession(p);
    await p.evaluate(() => { window.__late = { on: [], off: [], first: [], turned: [] }; let n = 0, was = true; addEventListener("keydown", (e) => { const on = window.__on !== false, at = e.timeStamp, to = !n++ ? "first" : on !== was ? "turned" : on ? "on" : "off"; was = on; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => window.__late[to].push(performance.now() - at); m.port2.postMessage(0); }); }, true); });
    /* Silenced as a background sound silences it: a press of the switch saves the
       profile, which is work of its own. */
    await p.evaluate(async () => { const m = await import(performance.getEntriesByType("resource").map((r) => r.name).find((n) => /engine\/audio-context\.js/.test(n))); window.__give = m.setBackgroundOn || (() => {}); });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await begin(p); if (key === "boss-battle") await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight");
    /* A show's first act has no music: it is run on to the third, whose drums and
       finale are what is measured. */
    const ahead = async () => { if (key !== "fireworks-show") return; await type(p, { keys: 1 }); await p.waitForTimeout(400); await p.evaluate(() => { window.__give(false); window.__ttGameRate = 4; }); while (await p.evaluate(() => { const s = window.__ttGame.snapshot(); return s.state === "play" && s.phase === "acts" && s.act < 2; })) await type(p, { keys: 3, gap: 60, limit: 5000 }); await p.evaluate(() => { window.__ttGameRate = 1; }); await p.waitForTimeout(600); };
    await ahead(); await p.evaluate(() => { window.__late.on = []; window.__late.off = []; });
    /* The music gives way every twelve keys, so that both meet the same scenes. */
    for (let i = 0; i < 24; i++) {
      if (["end", "ending"].includes(await p.evaluate(() => window.__ttGame.state))) { await stateIs(p, "end"); await p.waitForTimeout(1500); await p.click("#gx-again"); await stateIs(p, "play"); if (key === "boss-battle") await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight"); const L = await p.evaluate(() => [window.__late.on.length, window.__late.off.length]); await ahead(); await p.evaluate(([a, b]) => { window.__late.on.length = a; window.__late.off.length = b; }, L); }
      await p.evaluate((on) => { window.__on = on; window.__give(!on); }, i % 2 === 0);
      await type(p, { keys: 12, gap: 105, limit: 15000 });
    }
    const q = await p.evaluate(() => { const at = (a, k) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * k))]; const L = window.__late; return { on: at(L.on, 0.5), off: at(L.off, 0.5), slow: at(L.on, 0.95), slowOff: at(L.off, 0.95), first: L.first[0], n: [L.on.length, L.off.length] }; });
    chk(q.on - q.off <= 4 && q.first < 200 && Math.min(...q.n) > 60, `${name}: median ${f(q.on)} ms with the music, ${f(q.off)} while it is silent`, `slowest twentieth ${f(q.slow)} and ${f(q.slowOff)}, first key ${f(q.first)}, ${q.n.join(" and ")} keys`); await ctx.close();
  }
}

if (browser) await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
