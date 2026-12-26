/* Eyes Ahead: a new way to play Typing Race (plans/new-games.md, board 9).
   The night road. The words you have yet to reach are lit, and the word in
   your hand goes dark as you learn to read ahead of it. A trial, not site
   code. */
import { shell, stage, keys, board, sound, hook, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, ridge, stars, fir, still, dark } from "./kit.js";

const TEXTS = [
  "the road runs out of town past the mill and the last lamp and then there is only the dark and the white line and what the lights can find a gate a hare a sign for a place you have never been and the hills come up slowly on the left like something waking the engine is warm the night is long and nobody is waiting so you let the miles go by one after another until the sky ahead begins to turn",
  "after the bridge the road bends down to the river and follows it for an hour the water shows now and then between the trees flat and pale under the moon a heron stands in the shallows and does not look up you pass a barn with one window lit and a dog that runs beside you to the end of its fence and then the fields open and the wind comes across them smelling of cut hay and rain",
  "the pass is closed in winter but tonight it is clear and the stars sit close on the ridge you climb in low gear past the snow poles and the stone hut where the road men sleep and at the top you stop and turn off the lights below you the valley holds a few small fires and the long thread of the river and far away one train goes by with all its windows bright",
];
const ui = shell({
  title: "Eyes Ahead",
  rule: "Only the road ahead is lit. Read the words before you reach them: after five clean words, the word in your hand goes dark.",
  paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60,
  more: `<p class="small">A pacer, run by the page, drives at your pace.</p>`,
});
const WINDOW = 4, RISE = 5, MAXGAP = 3;
let S = null, round = 0;
function fresh() {
  const words = TEXTS[round++ % TEXTS.length].split(" ").slice(0, 56);
  S = { words, wi: 0, ci: 0, bad: false, lit: new Set(), gap: 0, top: 0, clean: 0, slips: [], slipWord: false, unseen: 0, t0: 0, t1: 0, keys: 0, wrong: 0, pace: ui.pace(), dist: 0, speed: 0, pulse: 0, shake: 0, upAt: -9, stop: null, pacer: 0 };
  hook.state = "play"; hook.info = S; draw();
}
const target = () => (S.ci < S.words[S.wi].length ? S.words[S.wi][S.ci] : " ");
hook.next = () => (S && hook.state === "play" ? S.words[S.wi].slice(S.ci) + (S.wi < S.words.length - 1 ? " " : "") : "");

function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter") ui.go(); return; }
  if (k === "Backspace" || k === "Enter") { S.bad = false; draw(); return; }
  if (!S.t0) { S.t0 = performance.now(); S.stop = sound.ground(55, 1.5, 0.03); }
  const want = target();
  if (k === want || k.toLowerCase() === want) return right(want);
  S.keys++; S.wrong++; S.bad = true; S.shake = 1;
  /* A slip lights the word again; two in five words bring the light nearer. */
  if (!S.slipWord) { S.slipWord = true; S.lit.add(S.wi); S.clean = 0; S.slips.push(S.wi); if (S.slips.filter((w) => w > S.wi - 5).length >= 2 && S.gap > 0) { S.gap--; S.slips = []; ui.say("The light comes nearer."); } }
  sound.tone(92, { dur: 0.16, type: "triangle", gain: 0.1, glide: 0.7 }); draw();
}
function right(k) {
  S.keys++; S.bad = false;
  if (k === " ") { next(); return; }
  S.ci++; S.pulse = 1; sound.tone(sound.step(S.ci + (S.wi % 3), 196), { dur: 0.09, gain: 0.05, type: "sine" });
  if (S.wi === S.words.length - 1 && S.ci === S.words[S.wi].length) { next(true); return; }
  draw();
}
function next(end = false) {
  const hidden = S.wi >= 0 && S.gap > 0 && !S.lit.has(S.wi);
  if (hidden && !S.slipWord) S.unseen++;
  if (!S.slipWord) { S.clean++; if (S.clean >= RISE && S.gap < MAXGAP) { S.gap++; S.top = Math.max(S.top, S.gap); S.clean = 0; S.upAt = performance.now(); sound.tone(sound.step(5, 196), { dur: 0.25, gain: 0.07 }); sound.tone(sound.step(7, 196), { dur: 0.35, gain: 0.07, at: 0.12 }); ui.say("The light reaches farther."); } }
  sound.noise({ dur: 0.07, f: 2600, q: 3, gain: 0.025 });
  S.slipWord = false; S.wi++; S.ci = 0;
  if (end || S.wi >= S.words.length) return finish();
  draw();
}
function finish() {
  S.t1 = performance.now(); hook.state = "end"; if (S.stop) S.stop();
  const min = (S.t1 - S.t0) / 60000, chars = S.words.join(" ").length, wpm = Math.round(chars / 5 / min), acc = Math.round((100 * (S.keys - S.wrong)) / S.keys);
  const pacerSecs = (chars / 5 / S.pace) * 60, mine = (S.t1 - S.t0) / 1000, d = Math.abs(pacerSecs - mine).toFixed(1);
  [0, 2, 4, 7].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 0.9, gain: 0.06, at: i * 0.09 }));
  ui.line.innerHTML = "";
  ui.finish(`<p class="big">${S.unseen} words typed in the dark</p>
    <p>${wpm} wpm, ${acc}% right. The light reached ${S.top} ${S.top === 1 ? "word" : "words"} ahead.</p>
    <p class="small">${mine < pacerSecs ? `You came in ${d} seconds before the pacer.` : `The pacer came in ${d} seconds before you.`} The pacer is run by the page.</p>`);
}

/* The line: what is behind is done, what is in the dark is a bar of its
   length, and four words are lit. */
function draw() {
  const out = [], from = Math.max(0, S.wi - 3), to = Math.min(S.words.length, S.wi + S.gap + WINDOW + 2);
  const litFrom = S.wi + S.gap, litTo = litFrom + WINDOW;
  for (let i = from; i < to; i++) {
    const w = S.words[i];
    if (i < S.wi) { out.push(`<span class="done">${w}</span>`); continue; }
    const seen = (i >= litFrom && i < litTo) || S.lit.has(i);
    if (i === S.wi) {
      const a = w.slice(0, S.ci), b = w.slice(S.ci, S.ci + 1), c = w.slice(S.ci + 1);
      const rest = seen ? `<span class="cur${S.bad ? " bad" : ""}">${b || "&nbsp;"}</span>${c}` : `<span class="cur hid${S.bad ? " bad" : ""}">${b || "&nbsp;"}</span><span class="hid">${c}</span>`;
      out.push(`<span><span class="done">${a}</span>${rest}</span>`);
    } else out.push(seen ? `<span>${w}</span>` : `<span class="hid">${w}</span>`);
  }
  ui.line.innerHTML = out.join(" ") + `<span class="note">${S.gap === 0 ? "The word in hand is lit." : S.gap === 1 ? "The word in hand is dark." : `The light begins ${S.gap} words ahead.`}</span>`;
  ui.hud.textContent = `${S.wi} of ${S.words.length}`;
}

/* ---------- The night road, seen from behind the car. */
function paint(c, w, h, t, dt) {
  const D = dark(), mv = !still(), hy = h * 0.44, vx = w * 0.5 + (mv ? Math.sin(t * 0.13) * w * 0.03 : 0);
  if (S && hook.state === "play" && S.t0) {
    const el = (performance.now() - S.t0) / 60000, want = S.keys ? (S.keys - S.wrong) / 5 / Math.max(el, 0.02) : 0;
    S.speed = lerp(S.speed, clamp(want / 120, 0.08, 1.4), dt * 1.5); S.dist += S.speed * dt * (mv ? 1 : 0); S.pulse = Math.max(0, S.pulse - dt * 6); S.shake = Math.max(0, S.shake - dt * 4);
    S.pacer = (el * S.pace * 5) / S.words.join(" ").length;
  }
  const dist = S ? S.dist : t * 0.2, gap = S ? S.gap : 1;
  /* The sky: deep night in the dark theme, the last of dusk in the light. */
  sky(c, w, h, D ? [[0, "#070b1a"], [0.3, "#0e1630"], [0.44, "#1d2547"]] : [[0, "#1b2452"], [0.25, "#3b3f7c"], [0.38, "#a2617c"], [0.44, "#f0a469"]], 0, hy + 2);
  stars(c, w, hy * 0.9, 11, D ? 120 : 50, D ? 0.95 : 0.6, mv ? t : 0);
  const mx = w * 0.2, my = h * 0.13, mr = Math.max(13, h * 0.045);
  glow(c, mx, my, mr * 6, "#cfd8ff", D ? 0.22 : 0.16); c.fillStyle = "#f3efe0"; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = D ? "#0b1126" : "#262e62"; c.beginPath(); c.arc(mx + mr * 0.42, my - mr * 0.12, mr * 0.92, 0, TAU); c.fill();
  if (!D) glow(c, vx, hy, w * 0.5, "#ffb56a", 0.5);
  ridge(c, w, hy + 4, h * 0.2, 5, D ? "#141b3a" : "#4b3f73", { foot: hy + 6 });
  ridge(c, w, hy + 4, h * 0.11, 9, D ? "#0d1229" : "#2f2a55", { foot: hy + 6, rough: 1 });
  /* A town far off, and one train of lit windows. */
  const r = rng(21); for (let i = 0; i < 26; i++) { const x = w * (0.56 + r() * 0.32), y = hy - 2 - r() * h * 0.035; c.fillStyle = alpha("#ffd58a", 0.5 + 0.5 * Math.sin(t * (0.3 + r()) + i)); c.fillRect(x, y, 1.6, 1.6); }
  glow(c, w * 0.72, hy - 4, w * 0.16, "#ffc070", 0.16);
  /* The ground. */
  sky(c, w, h, D ? [[0, "#0b1022"], [1, "#05070f"]] : [[0, "#2a2748"], [1, "#12121f"]], hy, h);
  /* The road: z is 0 at the horizon and 1 at the car. */
  const yz = (z) => hy + (h - hy) * Math.pow(z, 1.7), half = (z) => lerp(w * 0.012, w * 0.46, Math.pow(z, 1.7)), cx = (z) => lerp(vx, w * 0.5, Math.pow(z, 1.2));
  c.fillStyle = D ? "#181c2c" : "#2b2b3d"; c.beginPath(); c.moveTo(cx(0) - half(0), yz(0));
  for (let z = 0; z <= 1.001; z += 0.05) c.lineTo(cx(z) - half(z), yz(z)); for (let z = 1; z >= -0.001; z -= 0.05) c.lineTo(cx(z) + half(z), yz(z)); c.closePath(); c.fill();
  /* The beam: it reaches as far as the player reads. */
  const reach = lerp(0.5, 0.06, clamp((gap + 1) / (MAXGAP + 1))) , up = S ? clamp(1 - (performance.now() - S.upAt) / 900) : 0;
  c.save(); c.beginPath(); c.moveTo(cx(0.96) - half(0.96) * 0.5, yz(0.96)); c.lineTo(cx(reach) - half(reach) * 1.5, yz(reach)); c.lineTo(cx(reach) + half(reach) * 1.5, yz(reach)); c.lineTo(cx(0.96) + half(0.96) * 0.5, yz(0.96)); c.closePath();
  const bg = c.createLinearGradient(0, yz(0.96), 0, yz(reach)); bg.addColorStop(0, alpha("#ffe7ad", 0.5 + up * 0.2)); bg.addColorStop(0.7, alpha("#ffe7ad", 0.2 + up * 0.15)); bg.addColorStop(1, alpha("#ffe7ad", 0)); c.fillStyle = bg; c.fill(); c.restore();
  /* Lines and posts that come toward the car. */
  for (let i = 0; i < 16; i++) {
    const z0 = ((i / 16 + dist * 0.5) % 1), z1 = Math.min(1, z0 + 0.035 + z0 * 0.03), a = clamp(z0 * 3) * (z0 > reach ? 1 : 0.35);
    c.fillStyle = alpha("#f4ecd2", 0.85 * a); c.beginPath(); const hw0 = half(z0) * 0.022, hw1 = half(z1) * 0.022; c.moveTo(cx(z0) - hw0, yz(z0)); c.lineTo(cx(z0) + hw0, yz(z0)); c.lineTo(cx(z1) + hw1, yz(z1)); c.lineTo(cx(z1) - hw1, yz(z1)); c.closePath(); c.fill();
  }
  for (const side of [-1, 1]) { c.strokeStyle = alpha("#f4ecd2", 0.5); c.lineWidth = 1.5; c.beginPath(); for (let z = 0; z <= 1.001; z += 0.05) { const x = cx(z) + side * half(z) * 0.94, y = yz(z); z ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  const things = []; for (let i = 0; i < 10; i++) things.push({ z: ((i / 10 + dist * 0.5) % 1), i });
  things.sort((a, b) => a.z - b.z);
  for (const { z, i } of things) {
    if (z < 0.04) continue; const s = Math.pow(z, 1.7), side = i % 2 ? 1 : -1, x = cx(z) + side * half(z) * 1.08, y = yz(z), lit = z > reach;
    /* a post with a reflector, and a fir behind every other one */
    if (i % 3 !== 1) fir(c, x + side * half(z) * (0.35 + (i % 4) * 0.12), y, h * 0.5 * s + 6, D ? "#080c1a" : "#17172a", lit ? alpha("#ffe2a6", 0.1) : null);
    c.fillStyle = "#d9d2c0"; c.fillRect(x - 1.5 * s - 0.5, y - 26 * s - 3, 3 * s + 1, 26 * s + 3); c.fillStyle = lit ? "#ff8a3d" : "#7a3b22"; c.fillRect(x - 2.5 * s - 0.5, y - 26 * s - 3, 5 * s + 1, 5 * s + 1); if (lit) glow(c, x, y - 24 * s, 16 * s + 3, "#ff9a4d", 0.5);
  }
  /* The pacer's car ahead, if it is ahead. */
  if (S && S.t0 && hook.state === "play") {
    const lead = S.pacer - (S.wi + S.ci / Math.max(1, S.words[S.wi].length)) / S.words.length;
    if (lead > 0.004) { const z = clamp(0.8 - lead * 6, 0.12, 0.8), s = Math.pow(z, 1.7), x = cx(z) + half(z) * 0.4, y = yz(z); car(c, x, y, w * 0.2 * s + 5, "#8d97a8", false); }
  }
  /* Our car, with the gorilla at the wheel. */
  const cw = Math.min(w * 0.3, h * 0.42), bob = mv ? Math.sin(t * 9) * 0.6 * (S ? S.speed : 0.3) : 0, sh = S && mv ? Math.sin(t * 60) * 3 * S.shake : 0;
  glow(c, w * 0.5 - cw * 0.34 + sh, h - cw * 0.26, cw * 0.3, "#ff3b2a", 0.5); glow(c, w * 0.5 + cw * 0.34 + sh, h - cw * 0.26, cw * 0.3, "#ff3b2a", 0.5);
  car(c, w * 0.5 + sh, h + cw * 0.06 + bob, cw, D ? "#c8452c" : "#c8452c", true, S ? S.pulse : 0);
}
function car(c, x, y, s, k, mine, pulse = 0) {
  c.fillStyle = "#07080d"; c.beginPath(); c.ellipse(x, y - s * 0.04, s * 0.52, s * 0.06, 0, 0, TAU); c.fill();
  c.fillStyle = mix(k, "#000000", 0.25); c.beginPath(); c.roundRect(x - s * 0.5, y - s * 0.36, s, s * 0.32, s * 0.06); c.fill();
  c.fillStyle = k; c.beginPath(); c.roundRect(x - s * 0.5, y - s * 0.38, s, s * 0.2, s * 0.06); c.fill();
  c.fillStyle = mix(k, "#000000", 0.12); c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.36); c.lineTo(x - s * 0.3, y - s * 0.6); c.lineTo(x + s * 0.3, y - s * 0.6); c.lineTo(x + s * 0.4, y - s * 0.36); c.closePath(); c.fill();
  c.fillStyle = "#1a2238"; c.beginPath(); c.moveTo(x - s * 0.33, y - s * 0.39); c.lineTo(x - s * 0.26, y - s * 0.56); c.lineTo(x + s * 0.26, y - s * 0.56); c.lineTo(x + s * 0.33, y - s * 0.39); c.closePath(); c.fill();
  if (mine) { c.fillStyle = "#0b0d14"; c.beginPath(); c.arc(x - s * 0.12, y - s * 0.44, s * 0.075, 0, TAU); c.fill(); c.fillRect(x - s * 0.2, y - s * 0.43, s * 0.16, s * 0.05); c.fillStyle = "#e0573a"; c.fillRect(x - s * 0.195, y - s * 0.495, s * 0.15, s * 0.028); }
  for (const d of [-1, 1]) { c.fillStyle = mine ? mix("#ff4a36", "#ffd0b0", pulse * 0.6) : "#d24a3a"; c.beginPath(); c.roundRect(x + d * s * 0.4 - s * 0.07, y - s * 0.3, s * 0.14, s * 0.07, s * 0.02); c.fill(); }
  c.fillStyle = "#e9e2d0"; c.fillRect(x - s * 0.11, y - s * 0.22, s * 0.22, s * 0.07);
  c.fillStyle = "#101219"; c.fillRect(x - s * 0.46, y - s * 0.08, s * 0.16, s * 0.08); c.fillRect(x + s * 0.3, y - s * 0.08, s * 0.16, s * 0.08);
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey, { enter: false });
ui.onStart(fresh);
