/* Back and Forth: a trial of a new game (plans/new-games.md). Two players on
   the two banks of a pond, and one ball of light between them. A word typed
   sends it back; a long word sends it back hard, and the other has less
   time. The other player is a pacer, run by the page. A trial, not site
   code. */
import { shell, stage, keys, board, sound, hook, typist, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, ridge, stars, leaf, fir, plate, rr, still, dark } from "./kit.js";

const WORDS = `an at be by do go he if in is it me my no of on or so to up us we
  air all bad bed big bag boy bus car cat cow cup day dog dry ear egg end eye far fly fox gas hat hen hot ice ink job joy key lap leg log map mud net new nut oak old one pen pot red run sea sky sun tea top toy two van way wet win yes zoo
  able army away back ball band bank barn bell bird blue boat book cake calm coat cold cool corn door down drum duck east even farm fish five flag food four game gate gold good hand hill home idea iron jump kind king kite lake lamp leaf long milk moon nest note open over pond rain road rock sail salt seed ship snow soft song tall time town tree upon very wall warm wind wood year zero
  above apple beach bread brown chair clear cloud dance dream early earth field fresh fruit glass grass green happy heart horse house juice knife lemon light maple merry money music night ocean paint paper plant plate river round sheep shell smile spoon stone storm sweet table teach thumb tiger train uncle under visit voice water wheel white world young
  animal autumn basket bottle bridge butter button candle carpet cheese circle corner cotton dinner doctor eleven engine family finger flower forest garden gentle guitar hammer island jacket jungle kettle ladder letter little market middle mirror needle number pencil people planet pocket potato rabbit ribbon school season silver spring summer sunset supper ticket travel turtle valley velvet window winter yellow
  another balloon blanket brother cabinet chicken cottage country diamond evening feather freedom gallery harvest holiday iceberg journey kitchen lantern library machine morning nothing outside passage picture popcorn rainbow sandbox shelter station teacher thunder traffic unicorn village weather whisper
  airplane backpack baseball calendar children daughter dinosaur elephant exercise festival football goldfish hospital internet kindness laughter medicine mountain notebook overcoat painting sandwich shoulder squirrel sunshine tomorrow together umbrella vacation yourself
  adventure afternoon butterfly celebrate chocolate delicious different education furniture gardening happiness important invisible jellyfish landscape newspaper orchestra passenger pineapple snowflake spaghetti telephone waterfall yesterday
  basketball blackberry dictionary earthquake flashlight friendship graduation helicopter instrument lighthouse motorcycle photograph strawberry toothbrush understand vegetables watermelon`.split(/\s+/).filter((w) => /^[a-z]+$/.test(w));
const BY = {}; for (const w of new Set(WORDS)) (BY[w.length] ||= []).push(w);

const PACES = [15, 25, 40, 60, 80, 100, 120, 150];
const ui = shell({
  title: "Back and Forth",
  rule: "Type a word to send the ball back before it falls. The long word comes back hard: the other has less time.",
  paces: PACES, pace: 60,
  more: `<p class="small">Thistle, a pacer run by the page, types at your pace. Each return leaves a little less time.</p>`,
});
const css = document.createElement("style");
css.textContent = `.bf { display: grid; gap: 2px; } .bf__row { display: flex; align-items: center; gap: 0.7em; min-height: 2.1em; }
.bf__w { font-size: 1.5rem; font-weight: 600; line-height: 1.35; white-space: nowrap; } .line .bf__n { font: 0.95rem/1.15 "Iowan Old Style", Palatino, Georgia, serif; color: var(--soft); letter-spacing: 0; }
@media (max-width: 600px) { .head h1 { font-size: 1.12rem; } .hud { font-size: 0.84rem; } .head, .head__tools { gap: 8px; } .bf__w { font-size: 1.35rem; } }
.bf__w.is-off { font-weight: 400; } .line .bf__say { font-size: 1.1rem; color: var(--ink); }`;
document.head.append(css);

/* The clock of a return. LONG is the whole time; HARD and QUICK are what a
   strong return takes off it, and SLIP what a wrong key gives back. HEAT is
   taken off for each return in a rally, so that a rally between two steady
   typists comes to an end. Whoever loses two points or more in a row is
   served with a little longer. Words stop growing at 14 letters and shrinking
   at 4, so span() keeps the time in step with the word at 15 wpm and at
   150: at 25 to 70 wpm it is the time itself. */
const LONG = 3.4, HARD = 0.6, QUICK = 0.25, SLIP = 0.2, LEAST = 2.3, MOST = 3.6, HEAT = 0.36, NAMES = ["You", "Thistle"], TO = 5;
let S = null, R = rng(5), endTimer = 0, seen = [];
const hardLen = (P) => clamp(Math.round(P * 0.2), 4, 14);
const safeLen = (P) => clamp(Math.round(P * 0.11), 2, 9);
const span = (P, a) => 1 + (Math.max(1, a) - 1) * (hardLen(P) / (P * 0.2));
function pick(n, no) {
  const l = BY[clamp(n, 2, 10)].filter((w) => !no.includes(w[0])), f = l.filter((w) => !seen.includes(w)), a = f.length ? f : l, w = a[Math.floor(R() * a.length)];
  seen = [...seen, w].slice(-24); return w;
}
function make(n, no) { if (n <= 10) return pick(n, no); const a = Math.ceil((n - 1) / 2), w = pick(a, no); return w + " " + pick(n - 1 - a, [w[0]]); }

function fresh() {
  clearTimeout(endTimer); if (S && S.stop) S.stop(); R = rng((Math.random() * 1e9) | 0); const P = ui.pace();
  S = { P, score: [0, 0], streak: 0, lastWon: -1, turn: 0, ph: "ready", t: 0, f: 0, dur: 1.1, from: null, hard: false, A: LONG, rally: 0, words: null, sel: -1, typed: 0, wrong: 0, bad: false, done: false, clock: 0, T: 1, them: typist({ wpm: P, slip: 0.03, seed: (R() * 1e6) | 0 }), plan: null, safe: 0, hards: 0, keys: 0, miss: 0, ink: 0, inkT: 0, t0: 0, swing: [9, 9], rings: [], drop: null, trail: [], last: -1, now: performance.now(), stop: sound.ground(98, 1.5, 0.03) };
  hook.state = "play"; hook.info = S; draw();
}
const left = () => S.A - HEAT * S.rally;
function deal() {
  const a = left(), safe = make(safeLen(S.P), "q"), hard = make(hardLen(S.P), "q" + safe[0]);
  S.words = [safe, hard]; S.sel = -1; S.typed = 0; S.wrong = 0; S.bad = false; S.done = false; S.clock = 0; S.T = span(S.P, a); S.t0 = 0; S.plan = null;
  if (S.turn === 1) {
    /* begin is the time to its first key; the rest of the word follows at
       its pace. The hard word when there is time for it, two times in five
       when there may be, and never when there is not. Ahead, it begins a
       little later, and behind, a little sooner, so that a game stays
       close. */
    const i = a >= 3.2 || (a >= 2.6 && R() < 0.4) ? 1 : 0, n = S.words[i].length;
    S.plan = { i, begin: clamp(0.15 + 0.1 * clamp((S.P - 60) / 60) + 0.2 * (S.score[1] - S.score[0]), 0, 1.2) + R() * 0.27, dur: S.them.word(n - 1) / 1000, slip: R() < 0.2 ? 1 + Math.floor(R() * (n - 1)) : -1 };
  }
  draw();
}
hook.next = () => {
  if (!S || hook.state !== "play" || S.turn !== 0 || !S.words || S.done || S.ph !== "fly") return "";
  return S.sel >= 0 ? S.words[S.sel].slice(S.typed) : S.words[left() >= 3 ? 1 : 0];
};
function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter" && !(S && hook.state === "end" && ui.end.hidden)) ui.go(); return; }
  if (S.turn !== 0 || !S.words || S.done || S.ph !== "fly") return;
  if (k === "Backspace") { S.bad = false; return draw(); }
  if (k === "Enter") { S.sel = -1; S.typed = 0; S.bad = false; S.t0 = 0; return draw(); }
  k = k.toLowerCase(); S.keys++;
  const i = S.sel >= 0 ? S.sel : S.words.findIndex((w) => w[0] === k);
  if (i < 0 || S.words[i][S.typed] !== k) { S.miss++; S.bad = true; if (S.sel >= 0) S.wrong++; sound.tone(88, { dur: 0.16, type: "triangle", gain: 0.1, glide: 0.7 }); return draw(); }
  S.sel = i; S.bad = false; S.typed++; if (S.typed === 1) S.t0 = performance.now();
  sound.tone(sound.step(S.typed + (S.rally % 3), 220), { dur: 0.13, gain: 0.05 });
  if (S.typed === S.words[i].length) { S.done = true; S.ink += S.typed - 1; S.inkT += performance.now() - S.t0; S[i ? "hards" : "safe"]++; }
  draw();
}
/* The word is done and the ball is at the bank: back it goes. */
function strike(p) {
  const me = S.turn, hard = S.sel === 1, quick = S.T - S.clock > S.T / 3, b = ballAt(p);
  S.A = clamp(LONG - (hard ? HARD : 0) - (quick ? QUICK : 0) + SLIP * S.wrong, LEAST, MOST);
  sound.tone(hard ? 880 : 587, { dur: 0.13, gain: 0.13, glide: 0.45 }); if (hard) sound.noise({ dur: 0.3, f: 900, q: 0.8, gain: 0.03, sweep: 2 });
  send(me, hard, b, p); S.rally++;
}
function send(me, hard, b, p) {
  S.swing[me] = 0; S.rings.push({ x: b.x / p.w, y: b.y / p.h, t: 0, hard }); S.from = { x: b.x / p.w, y: b.y / p.h };
  S.turn = 1 - me; S.ph = "fly"; S.f = 0; S.hard = hard; S.dur = hard ? 0.86 : 1.1; S.words = null; S.sel = -1; S.typed = 0; S.done = false; S.clock = 0; S.last = me; draw();
}
function tick(dt, p) {
  if (!S || hook.state === "start") return;
  for (const r of S.rings) r.t += dt; S.rings = S.rings.filter((r) => r.t < 0.8); S.swing[0] += dt; S.swing[1] += dt; S.t += dt; if (S.drop) S.drop.t += dt;
  if (hook.state !== "play") return;
  if (S.ph === "ready") { if (S.t > 0.9) { S.last = 1; send(1, false, ballAt(p), p); } return; }
  if (S.ph === "drop") {
    if (S.drop.t > 0.28 && !S.drop.wet) { S.drop.wet = true; sound.noise({ dur: 0.5, f: 520, q: 0.6, gain: 0.09, type: "lowpass", sweep: 0.35 }); const up = S.drop.won === 0; sound.tone(sound.step(up ? 5 : 3, 220), { dur: 0.3, gain: 0.06, at: 0.18 }); sound.tone(sound.step(up ? 8 : 0, 220), { dur: 0.5, gain: 0.06, at: 0.34 }); }
    if (S.drop.t > 1.1 && Math.max(...S.score) >= TO) return finish();
    if (S.drop.t > 1.9) { const won = S.drop.won; S.drop = null; S.ph = "serve"; S.A = LONG + 0.3 * Math.min(3, S.streak - 1); S.rally = 0; S.last = won; S.turn = won; send(won, false, serveAt(p, won), p); }
    return;
  }
  S.f = Math.min(1, S.f + dt / S.dur);
  if (!S.words) { if (S.f >= 0.5) deal(); return; }
  S.clock += dt;
  if (S.turn === 1 && !S.done) {
    const q = S.plan, w = S.words[q.i], n = S.clock < q.begin ? 0 : Math.min(w.length, 1 + Math.floor(((S.clock - q.begin) / q.dur) * (w.length - 1)));
    if (n !== S.typed) { S.sel = q.i; S.typed = n; S.bad = n === q.slip; if (S.bad) S.wrong = 1; sound.tone(sound.step(n % 5, 330), { dur: 0.05, gain: 0.014, type: "triangle" }); if (n === w.length) S.done = true; draw(); }
  }
  if (S.done) { if (S.f >= 1) strike(p); return; }
  if (S.clock >= S.T) {
    const b = ballAt(p), won = 1 - S.turn; S.score[won]++; S.streak = S.lastWon === won ? S.streak + 1 : 1; S.lastWon = won; S.ph = "drop"; S.drop = { t: 0, x: b.x / p.w, y: b.y / p.h, won, wet: false, word: S.sel >= 0 ? S.words[S.sel] : "" }; S.words = null; S.sel = -1; ui.say(won ? "Thistle has the point." : "Your point."); draw();
  }
}
function finish() {
  hook.state = "end"; if (S.stop) S.stop(); S.stop = null; S.drop.end = true;
  [0, 2, 4, 5].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 1.3, gain: 0.05, at: i * 0.08 }));
  const [a, b] = S.score, wpm = S.inkT ? Math.round((S.ink / 5) / (S.inkT / 60000)) : 0, acc = S.keys ? Math.round((100 * (S.keys - S.miss)) / S.keys) : 100;
  draw(); ui.line.innerHTML = "";
  endTimer = setTimeout(() => ui.finish(`<p class="big">${a > b ? `You win, ${a}&nbsp;to&nbsp;${b}` : `Thistle wins, ${b}&nbsp;to&nbsp;${a}`}</p><p>Your returns: ${S.safe} safe, ${S.hards} hard. ${wpm} wpm on the words you typed, ${acc}% right.</p><p class="small">Thistle is a pacer, run by the page.</p>`), still() ? 0 : 500);
}
function draw() {
  ui.hud.textContent = `You ${S.score[0]}, Thistle ${S.score[1]}`;
  const vis = (s) => s.replace(/ /g, "&nbsp;"), hot = (w) => `<span class="done">${vis(w.slice(0, S.typed))}</span><span class="cur${S.bad ? " bad" : ""}">${vis(w[S.typed] || "")}</span>${vis(w.slice(S.typed + 1))}`;
  const row = (a, b = "") => `<div class="bf__row">${a}${b ? `<span class="bf__n">${b}</span>` : ""}</div>`, say = (s) => `<span class="bf__n bf__say">${s}</span>`;
  let h = "";
  if (S.ph === "drop") h = row(say(S.drop.won ? "Thistle has the point." : "Your point.")) + row(S.drop.won && S.drop.word ? `<span class="bf__w is-off">${vis(S.drop.word)}</span>` : "&nbsp;");
  else if (S.turn === 1) h = row(say(S.words ? "Thistle is typing." : S.ph === "fly" ? "The ball is going to Thistle." : "Thistle serves.")) + row(S.words && S.sel >= 0 ? `<span class="bf__w is-off">${S.done ? vis(S.words[S.sel]) : hot(S.words[S.sel])}</span>` : "&nbsp;");
  else if (!S.words) h = row(say("The ball is coming to you.")) + row("&nbsp;");
  else h = S.words.map((w, i) => row(`<span class="bf__w${S.sel >= 0 && S.sel !== i ? " is-off" : ""}">${S.sel === i && !S.done ? hot(w) : S.sel === i ? `<span class="done">${vis(w)}</span>` : vis(w)}</span>`, i ? "Hard, and Thistle has less time" : "Safe")).join("");
  ui.line.innerHTML = `<div class="bf">${h}</div>`;
}

/* ---------- The pond at evening. */
const DAY = { sky: [[0, "#5577ae"], [0.35, "#a9a4b8"], [0.62, "#f0b488"], [0.85, "#ffce7e"], [1, "#ffe2a2"]], hill: ["#c49a9a", "#8d7f7c", "#5b6a50"], tree: ["#3c5540", "#5d6b3c"], lit: "#ffbe62", haze: "#ffd9a0", deep: "#24495a", veil: "#e0a878", grass: ["#8a9a45", "#3f5a35"], blade: "#54703a", bladeLit: "#d9c25e", wood: ["#c08a56", "#8b5b38"], woodLo: "#5c3a26", ink: "#24262c", face: "#5f5a5e", rim: "#ffcf80", pad: ["#5f8a4c", "#3f6a42"], willow: "#5a7238", willowLit: "#c9b850" };
const NIGHT = { sky: [[0, "#070c22"], [0.5, "#142148"], [0.85, "#2a3a70"], [1, "#43558c"]], hill: ["#26356a", "#1a264f", "#111b3a"], tree: ["#0b1430", "#0e1936"], lit: "#5a72b4", haze: "#4a5c98", deep: "#050a1c", veil: "#1c2b5c", grass: ["#22382f", "#0f1d1e"], blade: "#1b3029", bladeLit: "#5c7f78", wood: ["#54443c", "#352a2b"], woodLo: "#1e181c", ink: "#14161f", face: "#4b474f", rim: "#a9bdf5", pad: ["#24493c", "#15302e"], willow: "#152a28", willowLit: "#35564f" };
const BAND = ["#c8452c", "#8a5cc0"], PAPER = "#fbf7ee", INK = "#14161a";
const disc = (c, k, x, y, r, ry = r, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, ry, a, 0, TAU); c.fill(); };
const box = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

function places(w, h) {
  const n = w / h < 1.1, z = n ? clamp(Math.floor((w / 2 - 34) / 8.7), 13, 17) : clamp(Math.round(h * 0.037), 15, 22), pw = z * 0.61 * 14 + 14;
  const p = { w, h, n, wl: h * 0.43, deck: h * 0.795, s: h * (n ? 0.285 : 0.37), px: w * (n ? 0.165 : 0.128), hx: w * (n ? 0.335 : 0.265), end: w * (n ? 0.285 : 0.225), top: h * (n ? 0.35 : 0.33), wet: h * 0.865, peak: h * (n ? 0.285 : 0.11), flat: h * (n ? 0.32 : 0.25), z, r: h * 0.0215 };
  p.lx = Math.max(p.px, pw / 2 + 10); p.y1 = z * 0.9 + 14; p.y2 = p.y1 + z * 1.75 + 9; p.bar = p.y2 + z * 0.9 + 13; p.bw = pw * 0.86;
  p.sun = n ? { x: w * 0.5, y: h * 0.3, r: h * 0.036 } : { x: w * 0.575, y: h * 0.292, r: h * 0.05 }; p.moon = n ? { x: w * 0.5, y: h * 0.085, r: h * 0.03 } : { x: w * 0.6, y: h * 0.13, r: h * 0.042 };
  return p;
}
const hang = (p, side) => (side ? p.w - p.hx : p.hx);
const serveAt = (p, side) => ({ x: hang(p, side), y: p.h * 0.46 });
/* Where the ball is: in its arc, or over the bank and sinking as the time
   runs. With motion off it goes from one place to the other at once. */
function ballAt(p) {
  if (!S || S.ph === "ready") { const b = serveAt(p, 1); return { ...b, on: true }; }
  if (S.ph === "drop") { const d = S.drop, u = clamp(d.t / 0.28); return { x: d.x * p.w, y: lerp(d.y * p.h, p.wet, u * u), on: d.t < 0.28 }; }
  const x1 = hang(p, S.turn), x0 = S.from.x * p.w, y0 = S.from.y * p.h;
  if (S.f < 1) {
    if (still()) return S.f < 0.5 ? { x: x0, y: y0, on: true } : { x: x1, y: p.top, on: true };
    const f = S.f, pk = S.hard ? p.flat : p.peak, m = 2 * pk - (y0 + p.top) / 2; return { x: lerp(x0, x1, f), y: (1 - f) * (1 - f) * y0 + 2 * f * (1 - f) * m + f * f * p.top, on: true };
  }
  const c0 = S.dur / 2, u = clamp((S.clock - c0) / Math.max(0.3, S.T - c0)); return { x: x1, y: lerp(p.top, p.wet - p.r * 1.4, Math.pow(u, 1.25)), on: true };
}

/* The far side is painted once for each size and theme, and the water
   shows it again upside down. */
let far = null, farKey = "";
function farOf(p, D, P) {
  const { w, h, wl } = p, k = Math.min(2, devicePixelRatio || 1), key = [w, h, D, k].join(); if (key === farKey) return far;
  farKey = key; far = document.createElement("canvas"); far.width = Math.round(w * k); far.height = Math.round(wl * k); const c = far.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0);
  sky(c, w, wl, P.sky, 0, wl);
  if (D) {
    stars(c, w, wl * 0.85, 4, p.n ? 90 : 190, 0.75, 0); const m = p.moon; glow(c, m.x, m.y, m.r * 8, "#b9c8ff", 0.4); disc(c, "#f3efdf", m.x, m.y, m.r); disc(c, "#dcd8c9", m.x + m.r * 0.3, m.y - m.r * 0.25, m.r * 0.24); disc(c, "#dcd8c9", m.x - m.r * 0.35, m.y + m.r * 0.2, m.r * 0.17); disc(c, "#e2decf", m.x + m.r * 0.1, m.y + m.r * 0.5, m.r * 0.14);
    for (const [a, b, l] of [[0.3, 0.42, 0.2], [0.72, 0.55, 0.26], [0.5, 0.68, 0.18]]) for (let i = 0; i < 3; i++) disc(c, alpha("#7d90cc", 0.09), w * a + i * w * l * 0.14, wl * b + i * 3, w * l * 0.4, h * 0.011);
  } else {
    const s = p.sun; glow(c, s.x, s.y, h * 0.62, "#fff0b8", 0.75); glow(c, s.x, s.y, h * 0.2, "#fff6cf", 0.7);
    const r = rng(12); for (let i = 0; i < 13; i++) { const y = wl * (0.12 + r() * 0.52), x = r() * w, l = w * (0.07 + r() * 0.13), t = y / wl; c.lineCap = "round"; for (let j = 0; j < 4; j++) { const xx = x + (r() - 0.5) * l, ll = l * (0.35 + r() * 0.5); disc(c, alpha(mix("#7f82a8", "#f79f72", t * 1.5), 0.4), xx, y + j * h * 0.006, ll, h * (0.006 + r() * 0.006)); } disc(c, alpha("#ffe3ad", 0.55), x + l * 0.1, y + h * 0.022, l * 0.55, h * 0.0035); }
    disc(c, "#fffbe0", s.x, s.y, s.r);
  }
  const foot = wl + 2;
  ridge(c, w, wl, h * 0.2, 3, P.hill[0], { foot, step: 10 }); sky(c, w, h, [[0, alpha(P.haze, 0)], [1, alpha(P.haze, D ? 0.35 : 0.6)]], wl - h * 0.12, wl);
  /* Two wooded hills: crowns along a slope, each with its lit side. */
  const wood = (seed, base, amp, size, k, lit, a) => { const r = rng(seed), u = r() * 9; for (let x = -size; x < w + size; x += size * 0.55) { const y = base - amp * (0.55 + 0.45 * Math.sin(x * (4.2 / w) + u) * Math.cos(x * (2.1 / w) + u)), q = size * (0.6 + r() * 0.5), kk = mix(k, lit, r() * a); box(c, k, x - size, y, size * 2, foot - y); disc(c, kk, x, y, q); const d = Math.sign((D ? p.moon : p.sun).x - x); disc(c, alpha(lit, a), x + d * q * 0.38, y - q * 0.38, q * 0.45); } };
  wood(5, wl, h * 0.1, h * 0.021, P.hill[1], P.lit, D ? 0.14 : 0.3); sky(c, w, h, [[0, alpha(P.haze, 0)], [1, alpha(P.haze, D ? 0.22 : 0.42)]], wl - h * 0.08, wl);
  wood(23, wl, h * 0.045, h * 0.018, P.hill[2], P.lit, D ? 0.12 : 0.26);
  const r = rng(31), N = p.n ? 15 : 38; for (let i = 0; i < N; i++) { const x = ((i + r()) / N) * w, d = Math.abs(x / w - 0.52), z = h * (0.045 + r() * 0.05 + d * 0.13); if (d < 0.07) continue; (r() < 0.6 ? leaf : fir)(c, x, wl + 1, z, mix(P.tree[0], P.tree[1], r()), alpha(P.lit, D ? 0.16 : 0.4), D ? "#0a1024" : "#4a3426"); }
  /* A cabin on the far shore with a lamp in its window. */
  const bx = w * (p.n ? 0.6 : 0.655), q = h * 0.05; box(c, D ? "#1c2340" : "#8a5b43", bx, wl - q, q * 1.7, q); box(c, alpha(P.lit, D ? 0.1 : 0.4), bx, wl - q, q * 0.18, q); poly(c, D ? "#0e1530" : "#5e3b34", [[bx - q * 0.2, wl - q], [bx + q * 0.35, wl - q * 1.65], [bx + q * 1.35, wl - q * 1.65], [bx + q * 1.9, wl - q]]); box(c, D ? "#0e1530" : "#6e4a3e", bx + q * 1.1, wl - q * 2, q * 0.2, q * 0.6); box(c, "#ffd27a", bx + q * 0.4, wl - q * 0.72, q * 0.32, q * 0.36); box(c, "#ffd27a", bx + q * 1, wl - q * 0.72, q * 0.32, q * 0.36); glow(c, bx + q * 0.85, wl - q * 0.55, q * 2, "#ffca70", D ? 0.55 : 0.25);
  box(c, D ? "#0a1228" : "#4c4f33", 0, wl - h * 0.006, w, h * 0.01); return far;
}

function paint(c, w, h, time) {
  const now = performance.now(), p = places(w, h), D = dark(), P = D ? NIGHT : DAY, mv = !still(), T = mv ? time : 2;
  /* The clock is the real one, so that a slow frame is not a gift. */
  if (S) { const dt = Math.min(0.25, (now - S.now) / 1000); S.now = now; tick(dt, p); }
  const b = ballAt(p), { wl } = p; b.on = b.on && hook.state !== "end";
  const img = farOf(p, D, P), k = img.width / w; c.drawImage(img, 0, 0, w, wl);
  if (D) stars(c, w, wl * 0.5, 91, 14, 0.9, mv ? T * 1.2 : 0);
  /* The water: the far side again, in slices that sway. */
  const deep = h - wl, step = 3, vs = deep / wl; c.save(); c.beginPath(); c.rect(0, wl, w, deep); c.clip();
  for (let y = 0; y < deep; y += step) { const d = y / deep, sy = Math.max(0, wl - (y + step) / vs), off = Math.sin(y * 0.16 - T * 1.4) * (0.6 + d * 5) + Math.sin(y * 0.055 + T * 0.8) * (0.5 + d * 4); c.drawImage(img, 0, sy * k, img.width, Math.max(1, (step / vs) * k), off - 10, wl + y, w + 20, step + 0.7); }
  sky(c, w, h, [[0, alpha(P.veil, 0.18)], [0.3, alpha(mix(P.veil, P.deep, 0.4), 0.38)], [1, alpha(P.deep, 0.86)]], wl, h);
  const r = rng(6), L = D ? p.moon : p.sun;
  for (let i = 0; i < 95; i++) { const u = r(), d = u * u, y = wl + 3 + d * deep, l = (10 + r() * 50) * (0.3 + d * 1.4), x = ((r() * (w + 240) + T * (3 + d * 9)) % (w + 240)) - 120; c.strokeStyle = r() < 0.55 ? alpha(D ? "#9fb4f0" : "#ffe6b4", 0.07 + d * 0.14) : alpha(P.deep, 0.16 + d * 0.16); c.lineWidth = 0.8 + d * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 1.5 * d - 0.5, x + l, y); c.stroke(); }
  for (let i = 0; i < 64; i++) { const d = i / 64, y = wl + 2 + d * d * deep * 0.92, ww = L.r * (0.75 + d * 1.5) * (0.5 + 0.5 * Math.sin(i * 2.3 + T * 1.2)); disc(c, alpha(D ? "#dfe6ff" : "#fff0b6", (D ? 0.42 : 0.62) * (1 - d * 0.75)), L.x + Math.sin(i * 1.7 + T * 0.8) * L.r * (0.15 + d * 0.6), y, Math.max(2, ww), 0.7 + d * 1.6); }
  /* A fish rises now and then. */
  if (mv) { const e = Math.floor(T / 7), q = rng(e + 40), a = T % 7, x = w * (0.36 + q() * 0.3), y = h * (0.56 + q() * 0.2); if (a < 2.6) rings(c, x, y, a / 2.6, h * 0.06, D ? "#c3d0ff" : "#fff3d2", 0.55); }
  else rings(c, w * 0.45, h * 0.62, 0.45, h * 0.05, D ? "#c3d0ff" : "#fff3d2", 0.5);
  if (b.on) shine(c, p, b, T, D);
  if (S && S.drop && S.drop.wet) { const a = S.drop.t - 0.28, x = S.drop.x * w; if (!S.drop.end || a < 3) { const fade = clamp(1 - a / 1.7); c.save(); c.translate(x, p.wet + h * 0.01); c.scale(1, 0.32); glow(c, 0, 0, h * 0.2, "#ffc766", 0.75 * fade); c.restore(); rings(c, x, p.wet + h * 0.01, mv ? clamp(a / 1.7) : 0.4, h * 0.17, "#ffe9b8", 0.95); if (mv) for (let i = 0; i < 9; i++) { const v = (i - 4) * h * 0.045, t = a * 1.25, y = -h * (0.3 + (i % 3) * 0.1) * t + h * 0.85 * t * t; if (y < 0) disc(c, alpha("#fff0c8", 0.9), x + v * t, p.wet + y, h * 0.0045); } } }
  c.restore();
  pads(c, p, D, P, T, mv, b);
  for (const side of [0, 1]) { c.save(); if (side) { c.translate(w, 0); c.scale(-1, 1); } shore(c, p, D, P, T, side, b); c.restore(); }
  for (const side of [0, 1]) figure(c, p, side, D, P, T, mv, b);
  if (S) for (const q of S.rings) { const u = mv ? clamp(q.t / (q.hard ? 0.62 : 0.45)) : 0.5, R1 = h * (q.hard ? 0.15 : 0.08); if (u >= 1 || (!mv && q.t > 0.4)) continue; for (const m of q.hard ? [1, 0.62] : [1]) { c.strokeStyle = alpha("#fff0bf", 0.9 * (1 - u)); c.lineWidth = (q.hard ? 4 : 2.5) * (1 - u) + 0.5; c.beginPath(); c.arc(q.x * w, q.y * h, p.r + R1 * m * (1 - (1 - u) * (1 - u)), 0, TAU); c.stroke(); } }
  ball(c, p, b, D, mv, now, T);
  if (D) fireflies(c, p, T, mv); else dragonflies(c, p, T, mv);
  for (const side of [0, 1]) { c.save(); if (side) { c.translate(w, 0); c.scale(-1, 1); } willow(c, p, P, T, side); c.restore(); }
  const v = c.createRadialGradient(w * 0.5, h * 0.5, h * 0.4, w * 0.5, h * 0.5, Math.max(w, h) * 0.72); v.addColorStop(0, alpha("#080a18", 0)); v.addColorStop(1, alpha(D ? "#02040c" : "#3a1c14", D ? 0.55 : 0.32)); c.fillStyle = v; c.fillRect(0, 0, w, h);
  words(c, p);
}
function rings(c, x, y, u, R1, k, a) { for (let i = 0; i < 3; i++) { const q = u - i * 0.16; if (q <= 0) continue; c.strokeStyle = alpha(k, a * (1 - u)); c.lineWidth = 1.8 - i * 0.4; c.beginPath(); c.ellipse(x, y, R1 * q + 2, (R1 * q + 2) * 0.3, 0, 0, TAU); c.stroke(); } }

/* The ball, its trail, and its light on the water. */
function shine(c, p, b, T, D) {
  const { h } = p, low = clamp((b.y - p.top) / (p.wet - p.top)), y0 = p.wet + h * 0.008, a = (D ? 0.5 : 0.42) + low * 0.4; c.save(); c.translate(b.x, y0); c.scale(1, 0.3); glow(c, 0, 0, h * (0.2 - low * 0.05), "#ffc561", a * 0.8); c.restore();
  for (let i = 0; i < 15; i++) { const d = i / 15; disc(c, alpha("#fff2c4", a * (1 - d)), b.x + Math.sin(i * 1.9 + T * 1.6) * h * 0.012 * (0.4 + d), y0 + d * h * 0.125, p.r * (1.15 - d * 0.5) * (0.6 + 0.4 * Math.sin(i * 2.7 + T * 1.3)), 1.1 + d); }
}
function ball(c, p, b, D, mv, now, T) {
  if (!S) { b.on = true; } const tr = S ? S.trail : [];
  if (S) { if (mv && b.on && S.ph === "fly") tr.push([b.x, b.y, now]); while (tr.length && now - tr[0][2] > 330) tr.shift(); }
  for (const [x, y, t] of tr) { const u = 1 - (now - t) / 330; disc(c, alpha("#ffd987", 0.2 * u), x, y, p.r * (0.3 + 0.65 * u)); }
  if (!b.on) return; const r = p.r * (mv ? 1 + Math.sin(T * 2.2) * 0.04 : 1);
  glow(c, b.x, b.y, r * (D ? 8 : 6), "#ffb347", D ? 0.55 : 0.6); glow(c, b.x, b.y, r * 3, "#ffe7a0", 0.85);
  disc(c, "#f59a2c", b.x, b.y, r * 1.08); disc(c, "#ffd873", b.x, b.y, r * 0.93); disc(c, "#fff9e2", b.x - r * 0.1, b.y - r * 0.12, r * 0.62);
}

/* Lily pads, two in flower, and a frog that watches the ball. */
function pads(c, p, D, P, T, mv, b) {
  const { w, h } = p, l = p.n ? [[0.5, 0.955, 1.35], [0.42, 0.885, 0.7], [0.6, 0.9, 0.8], [0.38, 0.7, 0.42], [0.585, 0.655, 0.36], [0.63, 0.67, 0.3]] : [[0.43, 0.925, 1.5], [0.375, 0.955, 1.05], [0.5, 0.965, 1.1], [0.62, 0.9, 0.95], [0.67, 0.94, 1.25], [0.36, 0.7, 0.5], [0.395, 0.685, 0.38], [0.65, 0.66, 0.4], [0.625, 0.675, 0.5], [0.3, 0.6, 0.28], [0.72, 0.585, 0.25]];
  l.forEach(([u, v, z], i) => {
    const x = w * u + Math.sin(T * 0.35 + i * 2) * 2.5, y = h * v + Math.sin(T * 0.7 + i) * 0.8, rx = h * 0.052 * z, ry = rx * 0.32, a = 0.35 + i * 1.9;
    disc(c, alpha("#04101a", 0.35), x + 2, y + ry * 0.3, rx * 1.03, ry); const wedge = (k, dy, q) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y + dy); c.ellipse(x, y + dy, rx * q, ry * q, 0, a, a + TAU - 0.42); c.closePath(); c.fill(); }; wedge(P.pad[1], 0, 1); wedge(P.pad[0], -ry * 0.13, 0.95);
    c.strokeStyle = alpha(D ? "#6f9c88" : "#d6d67c", 0.4); c.lineWidth = 0.8; for (let j = 1; j < 7; j++) { const e = a + j * 0.86; c.beginPath(); c.moveTo(x, y - ry * 0.13); c.lineTo(x + Math.cos(e) * rx * 0.8, y - ry * 0.13 + Math.sin(e) * ry * 0.8); c.stroke(); }
    if (i === 2 || i === 4) { const fx = x + rx * 0.3, fy = y - ry * 0.4, q = rx * 0.34; for (const [e, kk] of [[-1.15, 0], [1.15, 0], [-0.62, 1], [0.62, 1], [0, 2]]) { c.save(); c.translate(fx, fy); c.rotate(e); disc(c, D ? ["#8f86b4", "#aaa2cc", "#c4bde0"][kk] : ["#ec9fae", "#f6bfc6", "#ffe0df"][kk], 0, -q * 0.6, q * 0.24, q * 0.66); c.restore(); } disc(c, "#ffd873", fx, fy - q * 0.12, q * 0.2, q * 0.14); }
  });
  const f = l[0], x = w * f[0] + Math.sin(T * 0.35) * 2.5, y = h * f[1] - h * 0.004, q = h * (p.n ? 0.026 : 0.031), d = b.x < x ? -1 : 1, puff = mv ? 0.5 + 0.5 * Math.sin(T * 2.4) : 0.4, blink = mv && T % 5.3 < 0.14, k = D ? "#3d7a58" : "#6f9c3e", lo = D ? "#24503e" : "#4b7430";
  c.save(); c.translate(x, y); c.scale(d, 1); disc(c, alpha("#000000", 0.25), 0, q * 0.1, q * 1.5, q * 0.28); disc(c, lo, -q * 0.75, -q * 0.35, q * 0.62, q * 0.4, -0.35); disc(c, k, 0, -q * 0.62, q * 1.02, q * 0.62, -0.32); disc(c, D ? "#9dc4a0" : "#e6e2a4", q * 0.55, -q * 0.52, q * (0.42 + puff * 0.12), q * (0.3 + puff * 0.1)); disc(c, k, q * 0.6, -q * 0.98, q * 0.6, q * 0.4, -0.1); c.strokeStyle = lo; c.lineCap = "round"; c.lineWidth = q * 0.2; c.beginPath(); c.moveTo(q * 0.35, -q * 0.4); c.lineTo(q * 0.5, 0); c.lineTo(q * 0.8, 0); c.stroke(); c.lineWidth = q * 0.07; c.beginPath(); c.moveTo(q * 0.35, -q * 0.82); c.quadraticCurveTo(q * 0.8, -q * 0.7, q * 1.15, -q * 0.94); c.stroke(); disc(c, k, q * 0.52, -q * 1.33, q * 0.25); if (blink) box(c, lo, q * 0.36, -q * 1.36, q * 0.34, q * 0.07); else { disc(c, "#ffe9a0", q * 0.57, -q * 1.35, q * 0.17); disc(c, "#14161a", q * 0.61, -q * 1.35, q * 0.09); } c.restore();
}

/* One bank, drawn for the left; the right is its mirror with a seed of its
   own. The bank, the reeds behind, the jetty, and five floating lanterns,
   one lit for each point. */
function shore(c, p, D, P, T, side, b) {
  const { w, h, deck, end } = p, r = rng(side ? 88 : 17), bw = w * (p.n ? 0.25 : 0.19), gx = c.createLinearGradient(0, h * 0.58, 0, h * 0.9); gx.addColorStop(0, P.grass[0]); gx.addColorStop(1, P.grass[1]);
  /* Reeds and cattails behind the bank. */
  for (let i = 0; i < (p.n ? 11 : 22); i++) { const u = r(), x = bw * (0.15 + u * 0.75), y0 = h * (0.68 + u * 0.09), l = h * (0.1 + r() * 0.13) * (1.15 - u * 0.5), sw = Math.sin(T * 0.9 + i * 1.3) * l * 0.05 + (r() - 0.4) * l * 0.25; c.strokeStyle = i % 3 ? P.blade : mix(P.blade, P.bladeLit, 0.4); c.lineWidth = 1.4 + r() * 1.6; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + sw * 0.2, y0 - l * 0.6, x + sw, y0 - l); c.stroke(); if (i % 4 === 1) { disc(c, D ? "#3a2a26" : "#7a4a2a", x + sw, y0 - l - h * 0.012, h * 0.0055, h * 0.02, sw * 0.01); c.lineWidth = 1; c.beginPath(); c.moveTo(x + sw, y0 - l - h * 0.03); c.lineTo(x + sw * 1.05, y0 - l - h * 0.05); c.stroke(); } }
  disc(c, alpha("#03080f", 0.35), 0, h * 0.86, bw * 1.12, h * 0.05);
  c.fillStyle = D ? "#1b1a20" : "#6d4c34"; c.beginPath(); c.moveTo(0, h * 0.62); c.bezierCurveTo(bw * 0.5, h * 0.63, bw * 0.95, h * 0.74, bw * 1.03, h * 0.825); c.bezierCurveTo(bw * 0.9, h * 0.885, bw * 0.4, h * 0.9, 0, h * 0.905); c.closePath(); c.fill();
  c.fillStyle = gx; c.beginPath(); c.moveTo(0, h * 0.61); c.bezierCurveTo(bw * 0.5, h * 0.62, bw * 0.93, h * 0.73, bw, h * 0.805); c.bezierCurveTo(bw * 0.85, h * 0.86, bw * 0.4, h * 0.872, 0, h * 0.878); c.closePath(); c.fill();
  c.strokeStyle = alpha(P.rim, D ? 0.3 : 0.75); c.lineWidth = 2; c.beginPath(); c.moveTo(bw * 0.25, h * 0.622); c.bezierCurveTo(bw * 0.6, h * 0.65, bw * 0.94, h * 0.735, bw, h * 0.803); c.stroke();
  for (let i = 0; i < (p.n ? 34 : 80); i++) { const u = r(), v = r(), x = bw * u * 0.97, y = lerp(h * (0.62 + u * u * 0.17), h * (0.875 - u * u * 0.05), v), l = h * (0.012 + v * 0.018); c.strokeStyle = r() < 0.4 ? alpha(P.bladeLit, D ? 0.35 : 0.65) : alpha(P.blade, 0.9); c.lineWidth = 1.3; for (const q of [-0.5, 0.1, 0.6]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + q * l * 0.8 + Math.sin(T + x) * 0.6, y - l); c.stroke(); } if (i % 9 === 0) { disc(c, D ? "#8d93b8" : side ? "#e9d6f4" : "#fff3d6", x, y - l, h * 0.0052); disc(c, "#e8a83c", x, y - l, h * 0.002); } }
  /* The jetty. */
  const dy = h * 0.024, y0 = deck - dy, y1 = deck + dy, ft = h * 0.02, x0 = -4; disc(c, alpha("#02060c", D ? 0.5 : 0.35), end * 0.55, h * 0.892, end * 0.56, h * 0.018);
  for (const x of [end * 0.16, end * 0.55, end * 0.93]) { box(c, P.woodLo, x, y1, h * 0.018, h * 0.075); box(c, alpha(P.rim, D ? 0.22 : 0.5), x + h * 0.0145, y1 + ft, h * 0.0035, h * 0.055); c.strokeStyle = alpha(D ? "#b9c8ff" : "#fff0cc", 0.5); c.lineWidth = 1.2; c.beginPath(); c.ellipse(x + h * 0.009, y1 + h * 0.075, h * 0.022, h * 0.006, 0, 0, TAU); c.stroke(); }
  const n = p.n ? 8 : 15; for (let i = 0; i < n; i++) { const a = lerp(x0, end, i / n), e = lerp(x0, end, (i + 1) / n), sk = (x) => x - (x / end) * h * 0.012; poly(c, mix(P.wood[0], P.wood[1], r() * 0.6), [[a, y1], [e - 1.2, y1], [sk(e) - 1.2, y0], [sk(a), y0]]); }
  const warm = b.on ? clamp(1 - Math.abs((side ? w - b.x : b.x) - end) / (w * 0.25)) * clamp((b.y - h * 0.3) / (h * 0.4)) : 0; if (warm > 0) { c.save(); c.beginPath(); c.rect(0, y0, end, y1 - y0); c.clip(); glow(c, end, deck, w * 0.12, "#ffca6e", 0.55 * warm); c.restore(); }
  box(c, P.wood[1], x0, y1, end - x0, ft); box(c, P.woodLo, x0, y1 + ft, end - x0, h * 0.006); box(c, alpha(P.rim, D ? 0.35 : 0.7), x0, y1, end - x0, 1.4);
  /* The lanterns. */
  const won = S ? S.score[side] : 0, q = h * (p.n ? 0.026 : 0.029), gap = Math.min((end - w * 0.02) / 5, q * 2.5); for (let i = 0; i < 5; i++) { const x = w * 0.022 + q * 0.6 + i * gap, y = h * 0.957 + Math.sin(T * 0.9 + i * 1.7) * 1.2 + (i % 2) * h * 0.012, on = i < won; if (on) { glow(c, x, y - q * 0.5, q * 2.3, "#ffb84e", 0.7); for (let j = 0; j < 4; j++) disc(c, alpha("#ffdf98", 0.5 - j * 0.1), x + Math.sin(j * 2 + T) * 1.5, y + q * (0.34 + j * 0.16), q * (0.42 - j * 0.07), 1); } disc(c, D ? "#1d1a22" : "#5a3a28", x, y + q * 0.08, q * 0.72, q * 0.2); poly(c, on ? "#ffd678" : D ? "#3a405c" : "#b7a692", [[x - q * 0.46, y], [x - q * 0.36, y - q * 1.05], [x + q * 0.36, y - q * 1.05], [x + q * 0.46, y]]); if (on) disc(c, "#fffbe4", x, y - q * 0.42, q * 0.17, q * 0.3); c.strokeStyle = on ? "#a8641e" : D ? "#222840" : "#7f6d5c"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - q * 0.36, y - q * 1.05); c.lineTo(x + q * 0.36, y - q * 1.05); c.moveTo(x - q * 0.46, y); c.lineTo(x + q * 0.46, y); c.stroke(); }
}
function willow(c, p, P, T, side) {
  const { w, h } = p, r = rng(side ? 61 : 52), W = w * (p.n ? 0.13 : 0.17), n = p.n ? 13 : 30; c.lineCap = "round";
  for (let i = 0; i < n; i++) { const u = r(), x = -4 + u * W, l = h * (0.05 + (1 - u) * 0.3 + r() * 0.09), sw = Math.sin(T * 0.55 + u * 5 + i * 0.4) * l * 0.045, k = r() < 0.35 ? P.willowLit : P.willow; c.strokeStyle = P.willow; c.lineWidth = 1; c.beginPath(); c.moveTo(x, -4); c.quadraticCurveTo(x, l * 0.5, x + sw, l); c.stroke(); for (let y = h * 0.012; y < l; y += h * 0.0155) { const v = y / l, xx = x + sw * v * v, d = (Math.round(y / (h * 0.0155)) % 2) * 2 - 1; disc(c, alpha(k, 0.95), xx + d * h * 0.006, y, h * 0.0033, h * 0.0105, -d * 0.55); } }
}

/* A player: the site's gorilla, in units of its own height, facing the
   pond. The paddle goes back as the word is typed and comes through as the
   ball leaves. */
function figure(c, p, side, D, P, T, mv, b) {
  const { w, h, s, deck } = p, x = side ? w - p.px : p.px, y = deck + h * 0.006, k = P.ink, mine = S && S.turn === side && S.words && S.ph === "fly", br = mv ? Math.sin(T * 1.3 + side * 2) * 0.006 : 0;
  const over = S && S.drop, won = over && S.drop.won === side, lost = over && !won, bx = ((side ? -1 : 1) * (b.x - x)) / s, by = (b.y - y) / s, aim = clamp(Math.atan2(by + 0.62, bx), -1.1, 0.75);
  const rest = -0.45, back = -2.15; let a = rest; if (mine) a = S.sel >= 0 ? lerp(rest - 0.2, back, ease(clamp((S.typed + 1) / S.words[S.sel].length))) : rest - 0.2;
  const sw = S ? S.swing[side] : 9; if (mv && sw < 0.55) a = sw < 0.12 ? lerp(back, 0.55, sw / 0.12) : lerp(0.55, rest, ease((sw - 0.12) / 0.43)); if (won) a = -1.45 + (mv ? Math.sin(S.drop.t * 9) * 0.12 : 0); if (lost) a = 0.95;
  const st = (figure.a ||= [rest, rest]); st[side] = mv && sw > 0.55 ? lerp(st[side], a, 0.3) : a; a = st[side];
  const hop = won && mv && S.drop.t < 1.2 ? Math.abs(Math.sin(S.drop.t * 5.2)) * 0.05 : 0, near = b.on ? clamp(1.25 - Math.hypot(bx, by + 0.55) / 1.7) : 0;
  /* The flag: a circle for you, a square for Thistle. */
  const fx = side ? w - Math.max(7, p.px - s * 0.4) : Math.max(7, p.px - s * 0.4), fd = side ? -1 : 1, fy = deck - s * 1.3, fw = s * 0.25, fh = s * 0.19, wv = Math.sin(T * 1.6 + side) * fh * 0.12; c.lineCap = "round"; c.strokeStyle = P.woodLo; c.lineWidth = Math.max(2, s * 0.02); c.beginPath(); c.moveTo(fx, deck); c.lineTo(fx, fy - s * 0.02); c.stroke(); disc(c, "#d0a040", fx, fy - s * 0.03, s * 0.018);
  c.fillStyle = D ? mix(BAND[side], "#0a0f28", 0.25) : BAND[side]; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + fd * fw * 0.5, fy - wv * 2, fx + fd * fw, fy + wv); c.lineTo(fx + fd * fw, fy + fh + wv); c.quadraticCurveTo(fx + fd * fw * 0.5, fy + fh - wv * 2, fx, fy + fh); c.fill(); if (side) box(c, PAPER, fx - fw * 0.5 - fh * 0.24, fy + fh * 0.26, fh * 0.48, fh * 0.48); else disc(c, PAPER, fx + fw * 0.5, fy + fh * 0.5, fh * 0.27);
  disc(c, alpha("#000000", 0.3), x, y, s * 0.3, s * 0.035);
  c.save(); c.translate(x, y - hop * s); c.scale((side ? -1 : 1) * s, s); c.lineCap = "round"; c.lineJoin = "round";
  const lo = mix(k, "#000000", 0.3), hi = mix(k, "#ffffff", D ? 0.1 : 0.13), sx = 0.02, sy = -0.62 - br, ext = clamp(Math.hypot(bx, by + 0.62) - 0.36, 0.24, 0.37), hx = sx + 0.05 + Math.cos(a) * ext, hy = sy + 0.04 + Math.sin(a) * ext * 0.95;
  /* The far leg, and the far arm held to the paddle or down at the side. */
  disc(c, lo, 0.13, -0.14, 0.1, 0.15); disc(c, lo, 0.2, -0.028, 0.115, 0.034);
  c.strokeStyle = lo; c.lineWidth = 0.115; c.beginPath(); c.moveTo(0.13, -0.6); if (won) c.quadraticCurveTo(0.42, -0.6, 0.47, -0.93); else c.quadraticCurveTo(0.3, -0.42, 0.27, -0.24); c.stroke(); disc(c, lo, won ? 0.475 : 0.27, won ? -0.96 : -0.21, 0.062, 0.055);
  /* The body, its silver back, and the near leg. */
  const body = () => { c.beginPath(); c.moveTo(-0.2, -0.12); c.bezierCurveTo(-0.34, -0.28, -0.35, -0.58, -0.19, -0.73 - br); c.bezierCurveTo(-0.08, -0.82 - br, 0.12, -0.8 - br, 0.19, -0.67 - br); c.bezierCurveTo(0.29, -0.5, 0.29, -0.24, 0.18, -0.11); c.closePath(); };
  c.fillStyle = k; body(); c.fill(); c.save(); body(); c.clip(); disc(c, alpha(D ? "#8d97b8" : "#8b8a92", D ? 0.2 : 0.3), -0.27, -0.42, 0.11, 0.27, 0.12); disc(c, alpha(hi, 0.9), 0.17, -0.44, 0.1, 0.2, -0.1); c.restore();
  disc(c, k, -0.08, -0.17, 0.15, 0.17); disc(c, k, 0.01, -0.032, 0.145, 0.04); c.strokeStyle = alpha(hi, 0.9); c.lineWidth = 0.012; c.beginPath(); c.arc(-0.07, -0.18, 0.145, -1.5, -0.1); c.stroke(); for (const t of [0.09, 0.12]) { c.beginPath(); c.moveTo(t, -0.045); c.lineTo(t + 0.012, -0.02); c.stroke(); }
  /* The head. */
  c.save(); c.translate(0.08, -0.7 - br); c.rotate(lost ? 0.3 : clamp((by + 0.86) * 0.22, -0.16, 0.16)); c.translate(-0.08, 0.7);
  const head = () => { c.beginPath(); c.moveTo(-0.025, -0.79); c.bezierCurveTo(-0.06, -0.97, 0.05, -1.07, 0.16, -1.05); c.bezierCurveTo(0.27, -1.035, 0.33, -0.98, 0.335, -0.91); c.bezierCurveTo(0.39, -0.86, 0.385, -0.71, 0.28, -0.685); c.bezierCurveTo(0.14, -0.65, 0.0, -0.67, -0.025, -0.79); c.closePath(); };
  c.fillStyle = k; head(); c.fill(); disc(c, P.face, 0.045, -0.845, 0.03, 0.042); disc(c, lo, 0.05, -0.842, 0.015, 0.025);
  disc(c, P.face, 0.25, -0.88, 0.085, 0.052, 0.1); disc(c, mix(P.face, "#ffffff", 0.08), 0.29, -0.772, 0.092, 0.072); disc(c, mix(P.face, "#ffffff", 0.16), 0.305, -0.8, 0.055, 0.03, 0.2);
  const wink = mv && (T + side * 1.7) % 4.6 < 0.13, ex = 0.012 * clamp(bx, -1, 1), ey = 0.012 * clamp(by + 0.86, -1, 1); if (wink) { c.strokeStyle = "#121318"; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0.235, -0.875); c.lineTo(0.295, -0.875); c.stroke(); } else { disc(c, "#f5eedd", 0.265, -0.878, 0.031, 0.029); disc(c, "#121318", 0.27 + ex, -0.876 + ey, 0.0165); disc(c, "#ffffff", 0.276 + ex, -0.883 + ey, 0.005); }
  c.strokeStyle = k; c.lineWidth = 0.034; c.beginPath(); c.moveTo(0.18, -0.922); c.quadraticCurveTo(0.27, lost ? -0.945 : -0.932, 0.335, -0.9); c.stroke(); disc(c, "#17181e", 0.345, -0.815, 0.012, 0.009); disc(c, "#17181e", 0.31, -0.818, 0.012, 0.009); c.strokeStyle = "#17181e"; c.lineWidth = 0.011; c.beginPath(); c.moveTo(0.235, -0.755); c.quadraticCurveTo(0.3, lost ? -0.765 : -0.725, 0.36, lost ? -0.735 : -0.76); c.stroke();
  /* The bandana, with its knot and two tails in the air. */
  const bk = BAND[side], fl = Math.sin(T * 2.1 + side) * 0.02; c.fillStyle = mix(bk, "#000000", 0.22); c.beginPath(); c.moveTo(-0.03, -0.9); c.quadraticCurveTo(-0.12, -0.92 + fl, -0.2, -0.85 + fl * 2); c.lineTo(-0.17, -0.81 + fl * 2); c.quadraticCurveTo(-0.1, -0.86 + fl, -0.03, -0.87); c.fill(); c.fillStyle = bk; c.beginPath(); c.moveTo(-0.03, -0.92); c.quadraticCurveTo(-0.13, -0.98 - fl, -0.23, -0.94 - fl * 2); c.lineTo(-0.21, -0.895 - fl * 2); c.quadraticCurveTo(-0.12, -0.92 - fl, -0.03, -0.88); c.fill();
  c.save(); head(); c.clip(); c.fillStyle = bk; c.beginPath(); c.moveTo(-0.08, -0.945); c.quadraticCurveTo(0.15, -1.015, 0.36, -0.985); c.lineTo(0.37, -0.915); c.quadraticCurveTo(0.15, -0.945, -0.08, -0.865); c.closePath(); c.fill(); c.strokeStyle = alpha("#ffffff", 0.3); c.lineWidth = 0.01; c.beginPath(); c.moveTo(-0.06, -0.935); c.quadraticCurveTo(0.15, -1.0, 0.36, -0.972); c.stroke(); for (const [u, v] of [[0.03, -0.933], [0.11, -0.95], [0.19, -0.958], [0.27, -0.955]]) disc(c, alpha(PAPER, 0.85), u, v, 0.009); c.restore(); disc(c, mix(bk, "#000000", 0.12), -0.03, -0.895, 0.026, 0.03);
  const rim = (f, m) => { c.strokeStyle = alpha(P.rim, (D ? 0.4 : 0.75) * m); c.lineWidth = 0.013; c.beginPath(); f(); c.stroke(); if (near > 0) { c.strokeStyle = alpha("#ffcf72", near * 0.95 * m); c.lineWidth = 0.018; c.beginPath(); f(); c.stroke(); } };
  rim(() => { c.moveTo(0.336, -0.9); c.bezierCurveTo(0.385, -0.855, 0.382, -0.715, 0.285, -0.692); }, 1); rim(() => { c.moveTo(0.16, -1.043); c.bezierCurveTo(0.23, -1.036, 0.29, -1.005, 0.31, -0.975); }, 1); c.restore();
  rim(() => { c.moveTo(0.225, -0.58); c.bezierCurveTo(0.275, -0.45, 0.272, -0.26, 0.2, -0.13); }, 0.8);
  /* The paddle and the near arm. */
  c.save(); c.translate(hx, hy); c.rotate(a); c.strokeStyle = D ? "#7a5638" : "#8a5a32"; c.lineWidth = 0.036; c.beginPath(); c.moveTo(-0.07, 0); c.lineTo(0.16, 0); c.stroke(); disc(c, D ? "#6b4a30" : "#7a4e2c", 0.31, 0, 0.17, 0.112); disc(c, D ? "#a57a4c" : "#d9a566", 0.31, 0, 0.153, 0.097); disc(c, alpha("#ffffff", 0.16), 0.34, -0.03, 0.1, 0.05); c.strokeStyle = bk; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.185, -0.055); c.lineTo(0.185, 0.055); c.stroke(); if (near > 0) { c.strokeStyle = alpha("#fff0b8", near); c.lineWidth = 0.014; c.beginPath(); c.ellipse(0.31, 0, 0.165, 0.107, 0, -1.2, 1.2); c.stroke(); } c.restore();
  const drop = 0.13 * clamp(1.15 - Math.abs(a - 0.4) * 0.25), mxx = (sx + hx) / 2 - Math.sin(a) * -0.02, myy = (sy + hy) / 2 + drop; c.strokeStyle = k; c.lineWidth = 0.145; c.beginPath(); c.moveTo(sx, sy + 0.02); c.quadraticCurveTo(mxx, myy, hx, hy); c.stroke(); disc(c, k, sx - 0.02, sy + 0.02, 0.105, 0.11); c.strokeStyle = alpha(hi, 0.95); c.lineWidth = 0.014; c.beginPath(); c.arc(sx - 0.02, sy + 0.02, 0.1, -2.3, -0.5); c.stroke(); c.beginPath(); c.moveTo(lerp(sx, mxx, 0.7), lerp(sy, myy, 0.7) - 0.045); c.quadraticCurveTo(mxx, myy - 0.075, lerp(mxx, hx, 0.8), lerp(myy, hy, 0.8) - 0.055); c.stroke();
  disc(c, k, hx, hy, 0.076, 0.068); c.strokeStyle = hi; c.lineWidth = 0.011; for (const t of [-0.6, 0, 0.6]) { c.beginPath(); c.arc(hx + Math.cos(a + t) * 0.045, hy + Math.sin(a + t) * 0.045, 0.02, a - 1.2, a + 1.2); c.stroke(); }
  c.restore();
}
function fireflies(c, p, T, mv) { const { w, h } = p, r = rng(14); for (let i = 0; i < (p.n ? 11 : 22); i++) { const x = r() * w + Math.sin(T * (0.2 + r() * 0.2) + i) * w * 0.02, y = h * (0.46 + r() * 0.36) + Math.sin(T * (0.3 + r() * 0.3) + i * 2) * h * 0.02, a = mv ? 0.5 + 0.5 * Math.sin(T * (0.5 + r() * 0.5) + i * 1.7) : 0.7; glow(c, x, y, h * 0.02, "#d8f07a", 0.45 * a); disc(c, alpha("#f4ffb8", 0.35 + 0.6 * a), x, y, h * 0.0026); } }
function dragonflies(c, p, T, mv) {
  const { w, h } = p, q = h * 0.021; for (const [i, u, v] of [[0, 0.41, 0.6], [1, 0.6, 0.53]]) { const f = (t) => [w * (u + 0.05 * Math.sin(t * 0.5 + i * 2) + 0.012 * Math.sin(t * 1.9)), h * (v + 0.035 * Math.sin(t * 0.73 + i))], [x, y] = f(T), d = f(T + 0.1)[0] < x ? -1 : 1, fl = mv ? 0.75 + 0.25 * Math.sin(T * 34 + i) : 1; c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(-0.12); for (const [ax, an] of [[0.05, -0.35], [-0.12, 0.3]]) { disc(c, alpha("#fff8e0", 0.65), q * ax, -q * 0.48 * fl, q * 0.17, q * 0.55 * fl, an); disc(c, alpha("#fff8e0", 0.35), q * ax, q * 0.36 * fl, q * 0.15, q * 0.42 * fl, -an); } c.strokeStyle = i ? "#a8402c" : "#236a80"; c.lineWidth = q * 0.13; c.lineCap = "round"; c.beginPath(); c.moveTo(q * 0.3, 0); c.lineTo(-q * 1.15, q * 0.06); c.stroke(); disc(c, i ? "#a8402c" : "#236a80", q * 0.12, 0, q * 0.27, q * 0.15); disc(c, "#1a1c22", q * 0.42, -q * 0.02, q * 0.13); c.restore(); }
}

/* The words, the time left, and whose point it was. */
function words(c, p) {
  if (!S || hook.state !== "play") return; const { w, h, z } = p;
  if (S.ph === "drop") { plate(c, w / 2, h * 0.27, S.drop.won ? "Thistle’s point" : "Your point", { size: z + 1, font: '"Iowan Old Style", Palatino, Georgia, serif', pad: 11 }); return; }
  if (!S.words) return; const x = S.turn ? w - p.lx : p.lx;
  S.words.forEach((s, i) => { const hot = S.sel === i, off = S.sel >= 0 && !hot; plate(c, x, i ? p.y2 : p.y1, s, { size: z, done: hot ? S.typed : 0, hot, wrong: S.bad && (hot || S.sel < 0), ink: off ? "#5d626b" : INK, paper: off ? "#e6e0d2" : PAPER, dim: "#696e77" }); });
  const u = clamp(1 - S.clock / S.T), bw = p.bw; c.fillStyle = INK; rr(c, x - bw / 2 - 2, p.bar - 5, bw + 4, 10, 5); c.fill(); if (u > 0.03) { c.fillStyle = PAPER; rr(c, x - bw / 2, p.bar - 3, bw * u, 6, 3); c.fill(); }
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey);
ui.onStart(fresh);
