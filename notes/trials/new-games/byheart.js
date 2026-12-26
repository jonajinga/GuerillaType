/* By Heart (plans/new-games.md). A messenger stands at the gate of a walled
   hill town. A line is shown, then covered, and is typed from memory. Each
   line carried lights a lantern and opens the gate a little. A trial, not
   site code. */
import { shell, stage, keys, board, sound, hook, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, ridge, stars, ape, still, dark } from "./kit.js";

/* Three messages of eight lines, 3 to 10 words long. */
const SETS = [
  ["the river rises", "move the grain uphill", "leave the low mill tonight", "the bridge at alder has fallen", "boats wait for you by the chapel", "bring the old ones first and go slowly", "my brother holds the north road until the morning", "ring the great bell when the last child is safe"],
  ["she comes today", "sweep the market square", "hang lamps at every door", "the baker must make more bread", "her father walks beside her and sings", "they crossed the high pass in deep snow", "save the good chairs for aunts from the coast", "tell the boy at the gate to open it wide"],
  ["peace is signed", "call the shepherds home", "both kings have gone away", "the soldiers left their drums behind", "we found your sons by the lake", "they are thin but they laugh and sing", "give them soup and a bed near the fire", "no one will close this gate again while we live"],
];
/* Spare lines by length, for a line that stays as long as the one before.
   There are enough that no line comes twice in a round. */
const SPARE = {
  3: ["snow is near", "send two carts", "wake the miller", "light the beacon", "the ship landed"],
  4: ["the well is clean", "save me some bread", "your letter reached us", "the fox came back"],
  5: ["the apples are ready now", "my mule will not move", "keep the south door shut"],
  6: ["a stranger left this for you", "the geese flew over before dawn", "put the blue jars in straw"],
  7: ["the judge will be here by friday", "we lost the path in the fog", "the salt is coming by the hill"],
  8: ["the doctor asks for clean cloth and water", "your sister planted the pear tree you sent", "look for a red sail on the bay"],
  9: ["the wolf we heard was only the night wind", "tell the smith his hammer is under my bed", "we will camp here until the moon has set"],
  10: ["the old road is gone so come through the orchard", "my grandmother says your town has the best plums anywhere"],
};
const LINES = 8, LOOK = 1300, COST = 3, BEAT = 350, WALK = 3000;
const len = (s) => s.split(" ").length;

const ui = shell({
  title: "By Heart",
  rule: "Read the line, then type it from memory. Enter gives a look: the first is free, and each one after costs 3 words.",
  paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60,
});
/* The cards sit low, so that the gate is seen above them. Words never break,
   and the longest line has its room from the start, so nothing jumps. */
const css = document.createElement("style");
css.textContent = `.card { top: auto; bottom: 12px; transform: translateX(-50%); }
.line { min-height: 0; } .line[hidden] { display: none; }
.words { min-height: 1.5em; } .words span.w { display: inline-block; white-space: nowrap; }
.line .hid { background: linear-gradient(90deg, color-mix(in srgb, var(--soft) 62%, var(--paper)) calc(100% - 0.1em), transparent 0); }
.foot { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; min-height: 34px; } .line .foot .note { font-size: 0.95rem; }
.foot .quiet { font: 0.95rem/1.4 "Iowan Old Style", Palatino, Georgia, serif; min-width: 44px; }
@media (max-width: 600px) { .words { min-height: 4.5em; } .stagebox { max-height: 51vh; } }`;
document.head.append(css);
ui.line.removeAttribute("aria-live"); // spoken by ui.say, whole, not at every key
ui.line.innerHTML = `<div class="words" id="words" aria-hidden="true"></div><div class="foot"><span class="note" id="note"></span><button type="button" class="quiet" id="look">Look</button></div>`;
const elWords = document.getElementById("words"), elNote = document.getElementById("note"), elLook = document.getElementById("look");
const foot = elNote.parentElement; foot.style.visibility = "hidden";

let S = null, round = 0, lookTimer = 0;
function fresh() {
  clearTimeout(lookTimer);
  S = { set: SETS[round++ % SETS.length], used: new Set(), n: 0, line: "", ci: 0, covered: false, looking: false, looks: 0, bad: "", t0: 0, t1: 0, right: 0, wrong: 0, words: 0, span: 0, openAt: 0, over: 0, stop: null };
  A.lit.fill(0); A.open = 0; A.walk = 0;
  hook.state = "play"; hook.info = S; S.stop = sound.ground(98, 1.5, 0.03); foot.style.visibility = "";
  take(3);
}
/* The next line of this length: the message's own if it is not yet used,
   then a spare one, then one of another message. */
function take(n) {
  const pool = [...S.set, ...(SPARE[n] || []), ...SETS.flat()].filter((l) => len(l) === n);
  S.line = pool.find((l) => !S.used.has(l)) || pool[0]; S.used.add(S.line);
  Object.assign(S, { ci: 0, covered: false, looking: false, looks: 0, bad: "", openAt: performance.now() + (S.n ? BEAT : 0) });
  ui.hud.textContent = `Line ${S.n + 1} of ${LINES}`; ui.say(S.line); draw();
}
const waiting = () => S.over || performance.now() < S.openAt;
hook.next = () => (S && hook.state === "play" && !waiting() ? S.line.slice(S.ci) : "");

/* The first look in a line is free, and each one after costs 3 words. The
   line that stands in full before the first key is not a look. */
const cost = () => COST * Math.max(0, S.looks - 1);
function look() {
  if (hook.state !== "play" || waiting() || !S.covered || S.looking) return;
  S.looks++; S.looking = true; S.bad = ""; ui.say(S.line.slice(S.ci));
  sound.noise({ dur: 0.22, f: 3200, q: 0.8, gain: 0.05, sweep: 0.5 }); sound.noise({ dur: 0.12, f: 4200, q: 1.2, gain: 0.03, at: 0.13 });
  clearTimeout(lookTimer); lookTimer = setTimeout(endLook, LOOK); draw();
}
function endLook() { clearTimeout(lookTimer); if (S.looking) { S.looking = false; draw(); } }

function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter" && performance.now() - endedAt > 500) ui.go(); return; }
  if (waiting()) return;                                   // a key too many at the end of a line
  if (S.looking) { endLook(); if (k === "Enter") return; } // any key ends the look, and Enter buys no other
  if (k === "Enter") return look();
  if (k === "Backspace") { S.bad = ""; draw(); return; }
  if (k === " " && S.ci === 0 && !S.covered) return;       // the space a hand adds after a last word
  const now = performance.now(); if (!S.t0) S.t0 = now;
  S.covered = true;
  if (k.toLowerCase() !== S.line[S.ci]) {
    S.wrong++; S.bad = k; A.slip = 1; sound.tone(88, { dur: 0.14, type: "triangle", gain: 0.1, glide: 0.65 }); draw(); return;
  }
  S.right++; S.bad = ""; S.ci++; A.pulse = 1;
  const f = sound.step(Math.floor((S.ci / S.line.length) * 7) + (S.ci % 3), 196);
  sound.tone(f, { dur: 0.26, type: "triangle", gain: 0.06, attack: 0.002 }); sound.tone(f * 2, { dur: 0.1, gain: 0.02, attack: 0.002 });
  if (S.ci === S.line.length) return carried(now);
  draw();
}
function carried(now) {
  const n = len(S.line); S.words += Math.max(0, n - cost()); if (!S.looks) S.span = Math.max(S.span, n);
  S.n++;
  sound.tone(sound.step(7, 196), { dur: 0.9, gain: 0.07 }); sound.tone(sound.step(5, 196), { dur: 1.3, gain: 0.07, at: 0.2 });
  if (S.n < LINES) return take(S.looks > 1 ? n : n + 1);
  /* The end: the gate stands open and the messenger goes in; then the card. */
  S.t1 = now; S.over = now; draw(); foot.style.visibility = "hidden";
  [0, 2, 4, 7].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 1.6, gain: 0.06, at: 0.5 + i * 0.14 }));
  setTimeout(finish, still() ? 1200 : WALK + 300);
}
let endedAt = 0;
function finish() {
  hook.state = "end"; endedAt = performance.now(); S.stop(); elWords.textContent = "";
  const wpm = Math.round(S.right / 5 / ((S.t1 - S.t0) / 60000)), acc = Math.round((100 * S.right) / (S.right + S.wrong));
  ui.finish(`<p class="big">${S.words} ${S.words === 1 ? "word" : "words"} carried by heart</p><p>Longest line with no look: ${S.span} words. ${wpm} wpm, ${acc}% right.</p>`);
  ui.say(`${S.words} ${S.words === 1 ? "word" : "words"} carried by heart`);
}

/* The line: letters typed show, and the rest is bars. A bar's text is not in
   the page, so it cannot be read by selecting it. */
function draw() {
  const open = !S.covered || S.looking; let i = 0;
  elWords.innerHTML = S.line.split(" ").map((w) => {
    let out = ""; const cells = w + (i + w.length < S.line.length ? " " : "");
    for (const ch of cells) {
      const cur = i === S.ci, bad = cur && S.bad, shown = i < S.ci || open;
      const text = bad ? (S.bad === " " ? "&nbsp;" : S.bad.replace(/&/g, "&amp;").replace(/</g, "&lt;")) : ch === " " ? "&nbsp;" : shown ? ch : "x";
      const cls = [i < S.ci && "done", cur && "cur", bad && "bad", !shown && !bad && ch !== " " && "hid"].filter(Boolean).join(" ");
      out += cls ? `<span class="${cls}">${text}</span>` : text; i++;
    }
    return `<span class="w">${out}</span>`;
  }).join("");
  elNote.textContent = !S.covered ? "Read it. It is covered at your first key." : S.looks ? "A look costs 3 words." : "One free look.";
  elLook.style.visibility = S.covered && !S.over ? "" : "hidden";
}

/* ---------- The gate of the town. */
const A = { lit: new Array(LINES).fill(0), open: 0, walk: 0, paper: 0, pulse: 0, slip: 0 };
const DAY = { sky: [[0, "#5f8fbd"], [0.4, "#a9bdc0"], [0.75, "#f3cd8d"], [1, "#ffe2a4"]], far: "#a69fae", mid: "#8e9582", stone: "#d8b688", shade: "#9c7b5c", seam: "#7b5d44", roofs: ["#b75f3b", "#a34f34", "#c87a4c", "#93503c"], house: "#ecd3a6", houseS: "#b9946b", win: "#6b4a3a", grass: ["#b3a653", "#7d8640", "#45562b"], tuft: "#364522", rim: "#f6d98c", road: ["#f0d6a2", "#c79f68"], edge: "#8f7a42", wood: "#6d4329", leaf: "#59702f", leafLit: "#c3a945", trunk: "#4d3424", ink: "#22252b", edgeLit: "#ffdf96", beam: "#ffeab4", shadow: "#3a3020" };
const NIGHT = { sky: [[0, "#060a1a"], [0.5, "#121b40"], [1, "#35427a"]], far: "#1f2a55", mid: "#18213f", stone: "#5b6490", shade: "#353c63", seam: "#272d4e", roofs: ["#30335c", "#292b4f", "#3a3a66", "#2b2744"], house: "#454c78", houseS: "#2c3258", win: "#ffc766", grass: ["#33406a", "#1f2949", "#0c1123"], tuft: "#080c1a", rim: "#7f8fc6", road: ["#7c86b4", "#4b557f"], edge: "#1d2646", wood: "#33262f", leaf: "#141c36", leafLit: "#33416e", trunk: "#0f1428", ink: "#11131b", edgeLit: "#b9c6f2", beam: "#ffcf7c", shadow: "#04060e" };

const poly = (c, k, ...p) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.closePath(); c.fill(); };
/* A long shadow thrown right and toward the viewer. */
const cast = (c, P, x, y, wide, long, a) => { const g = c.createLinearGradient(x, y, x + long, y + long * 0.22); g.addColorStop(0, alpha(P.shadow, a)); g.addColorStop(1, alpha(P.shadow, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x - wide, y); c.lineTo(x + long, y + long * 0.14); c.lineTo(x + long, y + long * 0.3); c.lineTo(x + wide, y + wide * 0.3); c.closePath(); c.fill(); };

function paint(c, w, h, t, dt) {
  const D = dark(), P = D ? NIGHT : DAY, quiet = still(), T = quiet ? 4 : t, go = quiet ? 1 : dt;
  const U = Math.min(w * 1.12, h), cx = w * 0.5, gy = h * 0.565, wide = clamp((w / h - 0.8) / 0.95);
  /* What the round has done so far, eased toward. */
  const n = S ? S.n : 0, part = S && S.line && n < LINES ? S.ci / S.line.length : 0;
  for (let i = 0; i < LINES; i++) A.lit[i] = lerp(A.lit[i], i < n ? 1 : i === n ? part * 0.28 : 0, clamp(go * 4));
  A.open = lerp(A.open, n >= LINES ? 1 : (n / LINES) * 0.6, clamp(go * (n >= LINES ? 2.2 : 3)));
  A.walk = S && S.over ? (quiet ? 0 : clamp((performance.now() - S.over - 250) / WALK)) : 0;
  const held = S && hook.state === "play" && !S.over && (!S.covered || S.looking) ? 1 : 0;
  A.paper = quiet ? held : lerp(A.paper, held, clamp(dt * 14)); A.pulse = Math.max(0, A.pulse - dt * 7); A.slip = Math.max(0, A.slip - dt * 4);

  /* Far: the sky, the light in it, and the ridges. */
  sky(c, w, h, P.sky, 0, gy);
  const lx = w * (D ? 0.17 : 0.13), ly = h * (D ? 0.15 : 0.31), lr = U * (D ? 0.042 : 0.05);
  if (D) stars(c, w, gy * 0.85, 17, Math.round(60 + wide * 70), 0.95, T);
  if (!D) glow(c, lx, ly, U * 0.75, "#ffe08a", 0.65);
  if (!D) glow(c, lx, gy * 0.82, w * 0.4, "#ffdf9c", 0.4);
  glow(c, lx, ly, lr * 5, D ? "#cfd8ff" : "#fff3c4", D ? 0.28 : 0.7);
  c.fillStyle = D ? "#f3efe0" : "#fffdf0"; c.beginPath(); c.arc(lx, ly, lr, 0, TAU); c.fill();
  if (D) { c.fillStyle = "rgba(170,172,190,0.35)"; for (const [a, b, r] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.17], [0.3, -0.35, 0.12]]) { c.beginPath(); c.arc(lx + a * lr, ly + b * lr, r * lr, 0, TAU); c.fill(); } }
  const rc = rng(8); for (let i = 0; i < 6; i++) { // long flat clouds
    const cw = w * (0.16 + rc() * 0.2), x = ((rc() * 1.4 * w + T * (1.2 + rc())) % (w * 1.5)) - w * 0.25, y = h * (0.07 + rc() * 0.26);
    for (let j = 0; j < 3; j++) { c.fillStyle = D ? alpha("#8d9bd0", 0.07) : alpha(j === 2 ? "#fff0c8" : "#f7c99a", 0.22); c.beginPath(); c.ellipse(x + (j - 1) * cw * 0.28, y + j * h * 0.006, cw * (0.5 - j * 0.09), h * (0.011 + j * 0.002), 0, 0, TAU); c.fill(); }
  }
  ridge(c, w, gy * 0.9, h * 0.2, 5, P.far, { foot: gy + 4, step: 12 });
  ridge(c, w, gy * 0.93, h * 0.11, 14, P.mid, { foot: gy + 4, rough: 1, step: 12 });
  if (!D) for (let i = 0; i < 6; i++) { // birds going home
    const x = ((T * w * 0.012 + w * (0.62 + (i % 3) * 0.035 + i * 0.013)) % (w * 1.2)) - w * 0.1, y = h * (0.13 + 0.018 * ((i * 2) % 5) + 0.006 * Math.sin(T + i)), s = U * 0.013, f = 0.5 + 0.5 * Math.sin(T * 5 + i * 1.9);
    c.strokeStyle = "#4a4350"; c.lineWidth = Math.max(1.2, U * 0.003); c.beginPath(); c.moveTo(x - s, y - s * f); c.quadraticCurveTo(x - s * 0.4, y - s * 0.3, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.3, x + s, y - s * f); c.stroke();
  }

  /* Middle: the town goes up its hill behind the wall. */
  const wallY = (x) => gy + h * 0.055 * Math.pow((x - cx) / (w * 0.5), 2), WH = U * 0.125;
  town(c, P, D, cx, gy, U, w, T, WH);
  if (D) { const a = T * 0.7, x = cx + Math.sin(a) * w * 0.27, y = h * 0.2 + Math.sin(a * 2.3) * h * 0.045, s = U * 0.02, f = Math.sin(T * 9) * 0.6; c.fillStyle = "#050813"; c.beginPath(); c.moveTo(x, y + s * 0.4); c.quadraticCurveTo(x - s * 0.5, y - s * 0.1, x - s * 1.3, y - s * f); c.quadraticCurveTo(x - s * 0.7, y - s * 0.5, x - s * 0.15, y - s * 0.2); c.lineTo(x + s * 0.15, y - s * 0.2); c.quadraticCurveTo(x + s * 0.7, y - s * 0.5, x + s * 1.3, y - s * f); c.quadraticCurveTo(x + s * 0.5, y - s * 0.1, x, y + s * 0.4); c.fill(); }
  wall(c, P, cx, wallY, WH, w, U);

  /* The hill before the wall, and the road down it. */
  const g = c.createLinearGradient(0, gy, 0, h); P.grass.forEach((k, i) => g.addColorStop(i / 2, k)); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, wallY(x)); c.lineTo(w, h); c.closePath(); c.fill();
  for (const [bx, by, bw, bh, a] of [[0.86, 0.74, 0.5, 0.1, 0.3], [0.1, 0.8, 0.42, 0.13, 0.3], [0.8, 0.93, 0.55, 0.14, 0.42]]) { // folds of the hill, lit along the top
    const gg = c.createLinearGradient(0, h * (by - bh), 0, h * by); gg.addColorStop(0, alpha(P.rim, a * (D ? 0.5 : 0.9))); gg.addColorStop(0.16, alpha(P.grass[1], a * 0.8)); gg.addColorStop(1, alpha(P.grass[1], 0)); c.fillStyle = gg; c.beginPath(); c.ellipse(w * bx, h * by, w * bw, h * bh, 0, Math.PI, TAU); c.fill();
  }
  const near = w * lerp(0.36, 0.2, wide), swing = w * lerp(0.12, 0.13, wide);
  const ry = (s) => gy + (h * 1.03 - gy) * Math.pow(s, 1.25), rx = (s) => lerp(cx, near, ease(s)) + swing * Math.sin(s * TAU) * (1 - s * 0.45), rh = (s) => U * lerp(0.056, 0.2, Math.pow(s, 1.3));
  const road = (k, m) => { c.fillStyle = k; c.beginPath(); for (let s = 0; s <= 1.001; s += 0.04) s ? c.lineTo(rx(s) - rh(s) * m, ry(s)) : c.moveTo(rx(0) - rh(0) * m, gy); for (let s = 1; s >= -0.001; s -= 0.04) c.lineTo(rx(s) + rh(s) * m, ry(Math.max(0, s))); c.closePath(); c.fill(); };
  road(alpha(P.edge, 0.7), 1.13); const rg = c.createLinearGradient(0, gy, 0, h); rg.addColorStop(0, P.road[0]); rg.addColorStop(1, P.road[1]); road(rg, 1);
  for (const m of [-0.42, 0.42]) { c.strokeStyle = alpha(P.edge, 0.35); for (let s = 0.04; s < 1; s += 0.04) { c.lineWidth = 1 + s * U * 0.018; c.beginPath(); c.moveTo(rx(s - 0.04) + rh(s - 0.04) * m, ry(s - 0.04)); c.lineTo(rx(s) + rh(s) * m, ry(s)); c.stroke(); } } // cart ruts
  const rs = rng(31); for (let i = 0; i < 46; i++) { const s = 0.05 + rs() * 0.95, m = rs() * 1.8 - 0.9, r = U * (0.002 + s * 0.006) * (0.6 + rs()); c.fillStyle = alpha(i % 2 ? P.edge : P.rim, 0.4); c.beginPath(); c.ellipse(rx(s) + rh(s) * m, ry(s), r * 1.6, r * 0.8, 0, 0, TAU); c.fill(); }
  /* Light from the open gate falls down the road. */
  if (A.open > 0.01) { const m = 0.45 + 0.75 * A.open, b = c.createLinearGradient(0, gy, 0, ry(0.5)); b.addColorStop(0, alpha(P.beam, 0.2 + 0.7 * A.open)); b.addColorStop(1, alpha(P.beam, 0)); c.fillStyle = b; c.beginPath(); c.moveTo(rx(0) - rh(0) * m, gy); for (let q = 0.03; q <= 0.51; q += 0.03) c.lineTo(rx(q) - rh(q) * m, ry(q)); for (let q = 0.51; q >= 0; q -= 0.03) c.lineTo(rx(q) + rh(q) * m, ry(q)); c.closePath(); c.fill(); }
  gate(c, P, D, cx, gy, U, A.open);

  /* Eight lanterns along the wall. */
  for (let i = 0; i < LINES; i++) {
    const side = i < 4 ? -1 : 1, q = i < 4 ? 3 - i : i - 4, x = cx + side * lerp(U * 0.245, w * 0.465, q / 3), y = wallY(x) - WH * 0.8, s = U * 0.034, a = A.lit[i], sw = Math.sin(T * 1.1 + i * 1.3) * 0.05;
    c.strokeStyle = P.seam; c.lineWidth = Math.max(1.5, s * 0.12); c.beginPath(); c.moveTo(x - s * 0.5, y); c.lineTo(x + s * 0.12, y); c.stroke();
    if (a > 0.02) { glow(c, x, y + s * 0.8, U * (D ? 0.13 : 0.1) * (0.4 + 0.6 * a), "#ffb648", (D ? 0.62 : 0.7) * a); glow(c, x, wallY(x) + U * 0.012, U * 0.07, "#ffc061", 0.3 * a); }
    c.save(); c.translate(x, y); c.rotate(sw); const k = "#2a1f1c";
    c.fillStyle = k; c.fillRect(-s * 0.05, 0, s * 0.1, s * 0.3); c.beginPath(); c.moveTo(-s * 0.4, s * 0.52); c.lineTo(0, s * 0.2); c.lineTo(s * 0.4, s * 0.52); c.fill();
    c.fillRect(-s * 0.33, s * 0.5, s * 0.66, s * 0.78); c.fillStyle = mix(D ? "#3b3f5c" : "#74665a", "#ffd76e", a); c.fillRect(-s * 0.23, s * 0.58, s * 0.46, s * 0.6);
    if (a > 0.02) { c.fillStyle = alpha("#fffbe6", clamp(a * 1.6)); c.beginPath(); c.ellipse(0, s * 0.93, s * 0.1, s * (0.1 + 0.13 * a), 0, 0, TAU); c.fill(); }
    c.fillStyle = k; c.fillRect(-s * 0.4, s * 1.24, s * 0.8, s * 0.12); c.restore();
  }

  /* Near: a tree, a milestone, the messenger, and the grass at our feet. */
  const tx = w * lerp(0.9, 0.86, wide), ty = h * 0.95, ts = h * lerp(0.31, 0.36, wide);
  tree(c, P, tx, ty, ts, T);
  const mS = lerp(0.62, 0.7, wide), sx = rx(mS) + rh(mS) * 1.42, sy = ry(mS), m = U * 0.075;
  cast(c, P, sx, sy, m * 0.3, m * 2.4, 0.4); c.fillStyle = P.shade; c.beginPath(); c.moveTo(sx - m * 0.34, sy); c.lineTo(sx - m * 0.32, sy - m * 0.75); c.arc(sx, sy - m * 0.75, m * 0.32, Math.PI, 0); c.lineTo(sx + m * 0.36, sy); c.fill();
  c.fillStyle = P.stone; c.beginPath(); c.moveTo(sx - m * 0.34, sy); c.lineTo(sx - m * 0.32, sy - m * 0.75); c.arc(sx - m * 0.06, sy - m * 0.75, m * 0.26, Math.PI, 0); c.lineTo(sx + m * 0.2, sy); c.fill();
  c.fillStyle = P.seam; for (const [i, l] of [[0, 0.26], [1, 0.34], [2, 0.2]]) c.fillRect(sx - m * 0.2, sy - m * (0.76 - i * 0.18), m * l, Math.max(1, m * 0.05));

  const st = lerp(0.84, 0.015, ease(A.walk)), size = lerp(h * 0.215, U * 0.085, ease(A.walk)), step = A.walk > 0 && A.walk < 1 ? Math.sin(A.walk * 44) : 0;
  if (A.walk < 0.97) { c.globalAlpha = clamp((0.97 - A.walk) * 12); messenger(c, P, D, rx(st) + rh(st) * 0.1, ry(st) - Math.abs(step) * size * 0.03 - (quiet ? 0 : A.pulse * size * 0.012), size, A.paper, step * 0.04 - (quiet ? 0 : A.slip * 0.07), T, S && n >= LINES); c.globalAlpha = 1; }

  const rt = rng(77), tufts = Math.round(26 + wide * 44); for (let i = 0; i < tufts; i++) {
    const x = rt() * w, y = h * (0.97 + rt() * 0.05), s = h * (0.03 + rt() * 0.05); if (Math.abs(x - rx(0.97)) < rh(0.97) * 1.05) continue;
    for (let j = -2; j <= 2; j++) { const tip = x + j * s * 0.22 + Math.sin(T * 0.9 + x * 0.02) * s * 0.07; c.fillStyle = j === -2 && i % 3 === 0 ? mix(P.tuft, P.rim, 0.35) : P.tuft; c.beginPath(); c.moveTo(x + j * s * 0.07 - s * 0.045, y); c.quadraticCurveTo(x + j * s * 0.09, y - s * 0.6, tip, y - s * (1 - Math.abs(j) * 0.14)); c.quadraticCurveTo(x + j * s * 0.11 + s * 0.05, y - s * 0.5, x + j * s * 0.07 + s * 0.045, y); c.fill(); }
  }
  /* The hour over all of it: a little gold, or a little dark at the edges. */
  const v = c.createRadialGradient(cx, h * 0.5, U * 0.45, cx, h * 0.5, Math.max(w, h) * 0.72); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, D ? "rgba(2,4,14,0.45)" : "rgba(80,40,10,0.24)"); c.fillStyle = v; c.fillRect(0, 0, w, h);
}

function town(c, P, D, cx, gy, U, w, T, WH) {
  const r = rng(43), half = Math.min(w * 0.44, U * 0.78), top = (d) => U * 0.27 * Math.pow(Math.cos(clamp(Math.abs(d)) * Math.PI * 0.5), 1.1);
  /* the hill itself, so that no sky shows between the houses */
  c.fillStyle = mix(P.houseS, P.mid, 0.6); c.beginPath(); c.moveTo(cx - half * 1.1, gy); for (let d = -1; d <= 1.001; d += 0.1) c.lineTo(cx + d * half * 1.08, gy - WH * 0.5 - top(d) * 0.82); c.lineTo(cx + half * 1.1, gy); c.fill();
  /* the bell tower, on the top of the hill, and its flag */
  const bx = cx - U * 0.045, by = gy - U * 0.285, bw = U * 0.066, bh = U * 0.115;
  c.fillStyle = P.house; c.fillRect(bx - bw / 2, by - bh, bw, bh + U * 0.05); c.fillStyle = P.houseS; c.fillRect(bx, by - bh, bw / 2, bh + U * 0.05);
  c.fillStyle = D ? P.win : P.seam; c.beginPath(); c.arc(bx, by - bh * 0.72, bw * 0.2, Math.PI, 0); c.lineTo(bx + bw * 0.2, by - bh * 0.45); c.lineTo(bx - bw * 0.2, by - bh * 0.45); c.fill();
  poly(c, P.roofs[0], bx - bw * 0.68, by - bh, bx, by - bh * 1.62, bx + bw * 0.68, by - bh); poly(c, P.roofs[1], bx, by - bh, bx, by - bh * 1.62, bx + bw * 0.68, by - bh);
  const fy = by - bh * 1.62, fl = U * 0.055; c.strokeStyle = P.seam; c.lineWidth = Math.max(1, U * 0.004); c.beginPath(); c.moveTo(bx, fy + 2); c.lineTo(bx, fy - U * 0.05); c.stroke();
  c.fillStyle = D ? "#a34a42" : "#c8452c"; c.beginPath(); c.moveTo(bx, fy - U * 0.05); for (let i = 1; i <= 8; i++) c.lineTo(bx + (fl * i) / 8, fy - U * 0.05 + Math.sin(T * 2.4 - i * 0.7) * U * 0.0009 * i + i * U * 0.0009); for (let i = 8; i >= 0; i--) c.lineTo(bx + (fl * i) / 8, fy - U * 0.026 + Math.sin(T * 2.4 - i * 0.7) * U * 0.0009 * i - i * U * 0.0004); c.fill();
  /* the houses, from the top of the hill down to the wall */
  for (let row = 0; row < 4; row++) {
    const up = 1 - row / 4, n = Math.max(3, Math.round((half * 2) / (U * 0.098) * (0.42 + row * 0.19)));
    for (let i = 0; i < n; i++) {
      const d = ((i + 0.5) / n * 2 - 1) * (0.36 + row * 0.2) + (r() - 0.5) * 0.05, x = cx + d * half, hw = U * (0.043 + r() * 0.022), hh = U * (0.05 + r() * 0.03), y = gy - WH * 0.62 - top(d) * up * 0.88, k = P.roofs[Math.floor(r() * 4)], haze = up * (D ? 0.12 : 0.2), H = (q) => mix(q, D ? "#35427a" : "#f3d39c", haze), rh = U * (0.034 + r() * 0.018), lit = r(), smoke = row === 2 && i === n - 2;
      if (smoke) for (let q = 0; q < 18; q++) { const a = ((q / 18 + T * 0.04) % 1); c.fillStyle = alpha(D ? "#aab3da" : "#fff3dc", 0.17 * (1 - a) * clamp(a * 6)); c.beginPath(); c.arc(x + hw * 0.5 + a * a * U * 0.1 + Math.sin(T * 0.6 + a * 7) * U * 0.008 * a, y - hh - rh - a * U * 0.17, U * (0.007 + a * 0.024), 0, TAU); c.fill(); }
      if (smoke || lit > 0.7) { c.fillStyle = H(P.houseS); c.fillRect(x + hw * 0.36, y - hh - rh * 1.05, hw * 0.28, rh); }
      c.fillStyle = H(P.house); c.fillRect(x - hw, y - hh, hw * 2, hh + U * 0.05); c.fillStyle = H(P.houseS); c.fillRect(x + hw * 0.25, y - hh, hw * 0.75, hh + U * 0.05);
      poly(c, H(k), x - hw * 1.16, y - hh + 1, x - hw * 0.7, y - hh - rh, x + hw * 0.7, y - hh - rh, x + hw * 1.16, y - hh + 1); poly(c, H(mix(k, "#000000", 0.2)), x + hw * 0.25, y - hh + 1, x + hw * 0.25, y - hh - rh, x + hw * 0.7, y - hh - rh, x + hw * 1.16, y - hh + 1);
      c.fillStyle = alpha(P.edgeLit, D ? 0.35 : 0.6); c.fillRect(x - hw * 0.7, y - hh - rh, hw * 1.4, Math.max(1, U * 0.003));
      for (const q of [-0.62, 0.02, 0.5]) { const on = D ? r() > 0.4 : r() > 0.88; c.fillStyle = on ? "#ffc766" : D ? "#1d2244" : P.win; c.fillRect(x + hw * q, y - hh * 0.7, hw * 0.24, hh * 0.32); if (on && D && q > 0.4) glow(c, x + hw * (q + 0.1), y - hh * 0.55, U * 0.028, "#ffc766", 0.4); }
    }
  }
}

/* The wall, with its teeth, its seams, and a round tower at each side. */
function wall(c, P, cx, wallY, WH, w, U) {
  const tooth = U * 0.026, g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, mix(P.stone, P.edgeLit, 0.25)); g.addColorStop(0.5, P.stone); g.addColorStop(1, mix(P.stone, P.shade, 0.45));
  c.fillStyle = g; c.beginPath(); c.moveTo(-tooth, wallY(0) + 6); let up = false;
  for (let x = -tooth; x <= w + tooth; x += tooth) { const y = wallY(x) - WH; c.lineTo(x, y - (up ? tooth * 0.75 : 0)); up = !up; c.lineTo(x, y - (up ? tooth * 0.75 : 0)); }
  c.lineTo(w + tooth, wallY(w) + 6); c.closePath(); c.fill();
  c.strokeStyle = alpha(P.seam, 0.5); c.lineWidth = Math.max(1, U * 0.004); c.beginPath(); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, wallY(x) - WH * 0.9); c.stroke();
  const r = rng(12), n = Math.round((w / U) * 60); for (let i = 0; i < n; i++) { const x = r() * w, row = Math.floor(r() * 6), y = wallY(x) - WH * (0.08 + row * 0.13); c.fillStyle = alpha(i % 3 ? P.seam : P.edgeLit, i % 3 ? 0.2 : 0.22); c.fillRect(x, y, U * (0.016 + r() * 0.014), WH * 0.085); }
  const s = c.createLinearGradient(0, wallY(0) - WH * 0.4, 0, wallY(0)); s.addColorStop(0, alpha(P.shadow, 0)); s.addColorStop(1, alpha(P.shadow, 0.28)); c.fillStyle = s; c.beginPath(); c.moveTo(0, wallY(0) - WH * 0.4); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, wallY(x) + 4); c.lineTo(w, wallY(w) - WH * 0.4); c.fill();
  for (const d of [-1, 1]) { const x = cx + d * (w * 0.5 - Math.max(w * 0.105, U * 0.06)); if (w / U > 1.2) tower(c, P, x, wallY(x) + U * 0.012, U * 0.085, U * 0.21, 0.6); }
}
function tower(c, P, x, y, tw, th, roof) {
  const g = c.createLinearGradient(x - tw / 2, 0, x + tw / 2, 0); g.addColorStop(0, mix(P.stone, P.edgeLit, 0.55)); g.addColorStop(0.35, P.stone); g.addColorStop(1, P.shade);
  const sh = c.createLinearGradient(x, 0, x + tw * 1.5, 0); sh.addColorStop(0.3, alpha(P.shadow, 0.34)); sh.addColorStop(1, alpha(P.shadow, 0)); poly(c, sh, x, y - th * 0.52, x + tw * 1.5, y - th * 0.36, x + tw * 1.5, y - tw * 0.1, x, y);
  c.fillStyle = g; c.beginPath(); c.moveTo(x - tw / 2, y - th); c.lineTo(x + tw / 2, y - th); c.lineTo(x + tw * 0.54, y); c.ellipse(x, y, tw * 0.54, tw * 0.09, 0, 0, Math.PI); c.closePath(); c.fill();
  c.fillStyle = alpha(P.seam, 0.28); const r = rng(Math.round(tw * 7)); for (let i = 0; i < 16; i++) c.fillRect(x - tw * 0.42 + r() * tw * 0.66, y - th * (0.06 + Math.floor(r() * 9) * 0.095), tw * 0.17, th * 0.04);
  c.fillStyle = P.seam; c.beginPath(); c.roundRect(x - tw * 0.05, y - th * 0.7, tw * 0.1, th * 0.15, tw * 0.05); c.fill();
  c.fillStyle = g; c.fillRect(x - tw * 0.6, y - th * 1.06, tw * 1.2, th * 0.12); c.fillStyle = alpha(P.seam, 0.5); c.fillRect(x - tw * 0.6, y - th * 0.95, tw * 1.2, Math.max(1, th * 0.014));
  const e = y - th * 1.05, p = e - tw * (0.6 + roof); poly(c, P.roofs[0], x - tw * 0.72, e, x, p, x + tw * 0.72, e); poly(c, P.roofs[1], x + tw * 0.1, e, x, p, x + tw * 0.72, e);
  c.strokeStyle = alpha(P.edgeLit, 0.7); c.lineWidth = Math.max(1, tw * 0.025); c.beginPath(); c.moveTo(x - tw * 0.72, e); c.lineTo(x, p); c.stroke();
}
function gate(c, P, D, x, y, U, open) {
  const aw = U * 0.066, ah = U * 0.115, bh = U * 0.215, bw = U * 0.12;
  const arch = (m = 1) => { c.beginPath(); c.moveTo(x - aw * m, y + 1); c.lineTo(x - aw * m, y - ah); c.arc(x, y - ah, aw * m, Math.PI, 0); c.lineTo(x + aw * m, y + 1); c.closePath(); };
  c.fillStyle = P.stone; c.fillRect(x - bw, y - bh, bw * 2, bh); c.fillStyle = alpha(P.seam, 0.22); const r = rng(5); for (let i = 0; i < 30; i++) c.fillRect(x - bw + r() * bw * 1.8, y - bh * (0.06 + Math.floor(r() * 9) * 0.105), U * 0.022, bh * 0.05);
  for (let i = 0; i < 5; i++) { c.fillStyle = P.stone; c.fillRect(x - bw + i * bw * 0.45, y - bh - U * 0.02, bw * 0.24, U * 0.022); }
  c.fillStyle = P.shade; arch(1.2); c.fill();
  c.strokeStyle = alpha(P.seam, 0.6); c.lineWidth = Math.max(1, U * 0.003); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; c.beginPath(); c.moveTo(x + Math.cos(a) * aw, y - ah + Math.sin(a) * aw); c.lineTo(x + Math.cos(a) * aw * 1.2, y - ah + Math.sin(a) * aw * 1.2); c.stroke(); }
  /* the street inside, full of light */
  c.save(); arch(); c.clip(); sky(c, x + aw, 0, D ? [[0, "#8a4a2c"], [0.55, "#ffb552"], [1, "#ffe2a0"]] : [[0, "#d98f4c"], [0.5, "#ffdc8a"], [1, "#fff6d8"]], y - ah - aw, y + 2);
  const k = D ? "#7a3c28" : "#b97a48"; for (const d of [-1, 1]) { poly(c, k, x + d * aw, y - ah * 1.6, x + d * aw * 0.55, y - ah * 1.15, x + d * aw * 0.42, y - ah * 0.8, x + d * aw * 0.42, y - ah * 0.12, x + d * aw, y); c.fillStyle = "#fff0b8"; c.fillRect(x + d * aw * 0.66 - aw * 0.07, y - ah * 0.8, aw * 0.14, ah * 0.2); }
  glow(c, x, y - ah * 0.5, aw * 1.1, "#fff4cc", 0.8);
  /* two leaves that swing in: each grows narrow, and its far edge short */
  const f = Math.cos(open * Math.PI * 0.46);
  for (const d of [-1, 1]) {
    const x0 = x + d * aw, x1 = x + d * aw * (1 - f), top = y - ah - aw, in1 = (1 - f) * U * 0.02;
    const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, mix(P.wood, "#000000", 0.35)); g.addColorStop(1, P.wood); poly(c, g, x0, y + 2, x0, top, x1, top + in1, x1, y - in1 * 0.6 + 1);
    c.strokeStyle = alpha("#000000", 0.35); c.lineWidth = Math.max(1, U * 0.002); for (let i = 1; i < 4; i++) { const q = lerp(x0, x1, i / 4); c.beginPath(); c.moveTo(q, top); c.lineTo(q, y); c.stroke(); }
    c.fillStyle = D ? "#171522" : "#33221a"; for (const q of [0.35, 1.05]) c.fillRect(Math.min(x0, x1), y - ah * q, Math.abs(x0 - x1), U * 0.008);
    c.fillStyle = alpha("#ffe2a0", 0.25 + 0.6 * open); c.fillRect(x1 - U * 0.0015, top, U * 0.003, y - top);
  }
  c.restore();
  if (open > 0.01) glow(c, x, y - ah * 0.6, U * (0.12 + 0.16 * open), D ? "#ffbf60" : "#ffe6a4", 0.7 * open);
  tower(c, P, x - bw - U * 0.028, y + U * 0.008, U * 0.092, U * 0.27, 0.65); tower(c, P, x + bw + U * 0.028, y + U * 0.008, U * 0.092, U * 0.27, 0.65);
}
function tree(c, P, x, y, s, T) {
  cast(c, P, x, y, s * 0.06, s * 0.9, 0.4); const sw = Math.sin(T * 0.6) * s * 0.008;
  c.strokeStyle = P.trunk; c.lineCap = "round"; for (const [a, b, d, e, l] of [[0, 0, -0.02, -0.5, 0.075], [-0.01, -0.28, -0.2, -0.56, 0.035], [-0.01, -0.34, 0.2, -0.6, 0.035]]) { c.lineWidth = s * l; c.beginPath(); c.moveTo(x + a * s, y + b * s); c.quadraticCurveTo(x + a * s, y + ((b + e) / 2) * s, x + d * s, y + e * s); c.stroke(); } c.lineCap = "butt";
  /* a crown of three masses, each dark below and lit on the side of the light */
  for (const [mx, my, mr, seed] of [[0.17, -0.55, 0.15, 3], [-0.19, -0.56, 0.16, 5], [0.01, -0.74, 0.23, 9]]) for (const [k, ox, oy, m, n] of [[mix(P.leaf, "#000000", 0.38), 0.02, 0.03, 1, 15], [P.leaf, -0.01, -0.01, 0.9, 15], [mix(P.leaf, P.leafLit, 0.4), -0.05, -0.05, 0.62, 13], [mix(P.leaf, P.leafLit, 0.75), -0.085, -0.085, 0.34, 9]]) {
    const r = rng(seed); c.fillStyle = k; c.beginPath(); c.arc(x + (mx + ox) * s + sw, y + (my + oy) * s, mr * m * 0.86 * s, 0, TAU); c.fill();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r() * 0.3, q = mr * m * (0.78 + r() * 0.16); c.beginPath(); c.arc(x + (mx + ox + Math.cos(a) * q) * s + sw * (1.4 - my), y + (my + oy + Math.sin(a) * q * 0.92) * s, mr * (0.16 + r() * 0.12) * (0.55 + m * 0.45) * s, 0, TAU); c.fill(); }
  }
}
/* The messenger: the kit's gorilla, with a satchel, an edge of the hour's
   light, and the paper in the hand or put away. */
function messenger(c, P, D, x, y, s, paper, lean, T, done) {
  cast(c, P, x, y, s * 0.2, s * 1.5, D ? 0.5 : 0.42);
  const breath = Math.sin(T * 1.5) * 0.012, arm = lerp(-0.12, -1.75, paper) + breath, e = Math.max(1.2, s * 0.014);
  ape(c, x - e, y - e * 0.5, s, { ink: P.edgeLit, band: P.edgeLit, lean, arm });
  ape(c, x, y, s, { ink: P.ink, band: "#c8452c", lean, arm });
  c.save(); c.translate(x, y); c.rotate(lean);
  c.fillStyle = mix(P.ink, "#c9b7a0", 0.42); c.beginPath(); c.ellipse(s * 0.23, -s * 0.775, s * 0.085, s * 0.065, 0, 0, TAU); c.fill(); c.fillStyle = P.ink; c.beginPath(); c.arc(s * 0.275, -s * 0.8, s * 0.012, 0, TAU); c.fill(); c.fillRect(s * 0.2, -s * 0.757, s * 0.1, Math.max(1, s * 0.01));
  /* the strap and the bag at the hip */
  c.strokeStyle = D ? "#8d6440" : "#a3683a"; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(s * 0.13, -s * 0.68); c.quadraticCurveTo(s * 0.02, -s * 0.5, -s * 0.16, -s * 0.36); c.stroke();
  if (paper < 0.6 && !done) { c.fillStyle = "#fbf3de"; c.save(); c.translate(-s * 0.17, -s * 0.4); c.rotate(-0.2); c.fillRect(-s * 0.06, -s * 0.09 * (1 - paper), s * 0.13, s * 0.14); c.restore(); }
  c.fillStyle = D ? "#74502f" : "#8c5630"; c.beginPath(); c.roundRect(-s * 0.33, -s * 0.39, s * 0.3, s * 0.21, s * 0.03); c.fill(); c.fillStyle = D ? "#94693f" : "#b87842"; c.beginPath(); c.roundRect(-s * 0.33, -s * 0.39, s * 0.3, s * 0.115, s * 0.03); c.fill(); c.fillStyle = "#f0cf7a"; c.fillRect(-s * 0.2, -s * 0.3, s * 0.045, s * 0.045);
  /* the paper, at the end of the arm */
  if (paper > 0.05) { c.translate(s * 0.12 - Math.sin(arm) * s * 0.43, -s * 0.58 + Math.cos(arm) * s * 0.43); c.rotate(0.12); c.scale(1, 0.3 + 0.7 * paper); c.globalAlpha *= clamp(paper * 2); if (D) glow(c, 0, -s * 0.1, s * 0.3, "#ffe9b8", 0.3); c.fillStyle = "#fdf6e2"; c.fillRect(-s * 0.1, -s * 0.24, s * 0.23, s * 0.3); c.fillStyle = "#7d6f5c"; for (let i = 0; i < 4; i++) c.fillRect(-s * 0.07, -s * (0.19 - i * 0.055), s * (i === 3 ? 0.09 : 0.17), Math.max(1, s * 0.014)); c.fillStyle = P.ink; c.beginPath(); c.arc(-s * 0.03, s * 0.055, s * 0.045, 0, TAU); c.fill(); }
  c.restore();
}

/* A held Enter gives one look, not many. */
addEventListener("keydown", (e) => { if (e.repeat && e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey);
elLook.onclick = () => { elLook.blur(); look(); };
/* After a click on the sound switch, the space bar types again. */
document.getElementById("snd").addEventListener("click", (e) => { if (e.detail) e.currentTarget.blur(); });
ui.onStart(fresh);
