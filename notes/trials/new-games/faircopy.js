/* Fair Copy: a trial of a new game (plans/new-games.md). A clerk copies a
   draft that has mistakes in it, and the player types what should be there.
   The stage is the town office: sun by day, one lamp by night. A trial, not
   site code. */
import { shell, stage, keys, board, sound, hook, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, ridge, stars, leaf, rr, ape, still, dark } from "./kit.js";

/* text is the true line. A flaw is the word at i as the draft has it. Nine
   of each kind: a letter doubled or a double made single, two letters turned
   about, a letter dropped, and a wrong word of the same sound. */
const L = (text, ...f) => ({ text, flaws: f.map(([i, shown]) => ({ i, shown })) });
const LINES = [
  L("the bridge by the mill needs new boards", [1, "brigde"]),
  L("the town will buy a bell for the tower", [3, "by"]),
  L("please meet the clerk in the hall next week", [1, "meat"]),
  L("market day begins at eight and ends at noon", [2, "beginns"], [4, "eihgt"]),
  L("a brown dog was found near the school gate", [7, "scool"]),
  L("the lost dog is here in the town hall", [4, "hear"]),
  L("the library will stay open until nine tonight", [1, "libary"], [5, "untill"]),
  L("every family will receive a letter about the water", [0, "evry"], [3, "recieve"]),
  L("the baker lost his key on the main street", [7, "mane"], [8, "stret"]),
  L("their new roof must be done before winter", [0, "there"], [6, "befor"]),
  L("two men will paint the office this summer", [3, "piant"], [5, "ofice"]),
  L("a friend of the school gave us a piano", [1, "freind"]),
  L("the rain came through a hole in the roof", [1, "rein"]),
  L("the road to the farm is closed again", [1, "rode"], [7, "agian"]),
  L("the new clock is too big for the wall", [2, "clok"], [4, "to"]),
  L("we need your answer before the end of summer", [3, "anser"], [8, "sumer"]),
  L("the old well is full of little green frogs", [6, "litle"]),
  L("children must not run across the field at night", [4, "acros"], [6, "feild"]),
  L("the mayor will speak at the beginning of spring", [6, "begining"]),
  L("the post office opens at seven each morning", [7, "mornig"]),
  L("the bus will wait for the last train", [3, "weight"], [7, "trian"]),
  L("the town hopes for better weather on market day", [4, "beter"]),
  L("please keep your money in a safe place", [3, "mony"], [7, "palce"]),
  L("the government sent a map of the river", [1, "goverment"]),
];
const COPY = new URLSearchParams(location.search).get("copy") === "1";
const ui = shell({ title: "Fair Copy", rule: "The draft has mistakes in it. Type what should be there, not what is there.", paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60 });

/* A word is a column: the correction over the draft over the copy. Each
   column keeps its width from the start, so that nothing ahead moves while
   it is read, and no width gives a mistake away. */
const css = document.createElement("style");
css.textContent = `
.fc { display: flex; flex-wrap: wrap; row-gap: 6px; letter-spacing: 0; }
.line { min-height: 5.1em; }
.fc__w { display: block; white-space: pre; }
.fc__w > span { display: block; height: 1.36em; line-height: 1.36em; }
.fc__w > .fc__fix { font-size: 0.8em; height: 1.3em; line-height: 1.3em; font-weight: 700; }
.fc__fix svg { width: 0.85em; height: 0.85em; margin-left: 0.25em; vertical-align: -0.05em; }
.fc__draft { color: var(--soft); } .fc__draft s { text-decoration-thickness: 2px; text-decoration-color: var(--ink); }
.fc__w i { font-style: normal; } .fc__w .cur { display: inline-block; height: 1.3em; line-height: 1.3em; min-width: 1ch; } .fc__w .cur.bad { border-bottom-color: transparent; } .fc__w .hint { color: var(--soft); }
@media (max-width: 600px) { .line { font-size: 1rem; min-height: 7.6em; } .fc { row-gap: 2px; } }`;
document.head.append(css);
const svg = (d) => `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MARK = {
  mended: svg(`<path d="M1.5 6.5 4.6 10 10.5 2"/>`),
  copied: svg(`<path d="M1.5 1.5h6v6h-6zM4.5 10.5h6v-6"/>`),
  slip: svg(`<path d="M3 6h6"/>`),
};

let S = null, deck = [], endTimer = 0;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Lines come from a shuffled deck, so that three pages pass before one is
   seen twice. */
function deal(n) {
  if (deck.length < n) deck = [...deck, ...shuffle(LINES.filter((l) => !deck.includes(l)))];
  return deck.splice(0, n).map((l) => {
    const words = l.text.split(" ").map((w) => ({ w, shown: w, flaw: false, at: -1, wrong: 0, copied: false, end: "" }));
    for (const f of l.flaws) { const o = words[f.i]; o.shown = f.shown; o.flaw = true; o.at = [...o.w, " "].findIndex((ch, i) => ch !== (f.shown[i] ?? " ")); }
    return words;
  });
}
function fresh() {
  clearTimeout(endTimer); if (S && S.stop) S.stop();
  const pace = ui.pace(), lines = deal(pace <= 25 ? 4 : pace <= 60 ? 6 : 8);
  S = { lines, li: 0, wi: 0, ci: 0, bad: "", miss: 0, right: 0, keys: 0, t0: 0, t1: 0, pace, blots: [], note: null, pulse: 0, dipAt: -9e9, layAt: -9e9, sealAt: 0, fx: 0, stop: sound.ground(98, 1.5, 0.028) };
  hook.state = "play"; hook.info = S; draw();
}
const word = () => S.lines[S.li][S.wi];
const lastWord = () => S.wi === S.lines[S.li].length - 1;
const target = () => word().w[S.ci] ?? " ";
const flawKey = () => { const o = word(); return o.flaw && S.ci === o.at ? o.shown[S.ci] ?? " " : null; };
hook.next = () => {
  if (!S || hook.state !== "play") return "";
  if (COPY && !word().copied && flawKey()) return flawKey();
  const rest = S.lines[S.li].slice(S.wi).map((o) => o.w).join(" "); return rest.slice(S.ci);
};

function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter") ui.go(); return; }
  if (k === "Backspace" || k === "Enter") { S.bad = ""; draw(); return; }
  if (!S.t0) S.t0 = performance.now();
  const want = target(), got = k.toLowerCase(), o = word(); S.keys++;
  if (got !== want) {
    S.bad = got; S.miss++; o.wrong++; if (got === flawKey()) o.copied = true;
    S.blots.push([0.1 + Math.random() * 0.8, 0.15 + Math.random() * 0.7, 0.6 + Math.random() * 0.7]);
    sound.tone(88, { dur: 0.16, type: "triangle", gain: 0.1, glide: 0.7 }); draw(); return;
  }
  S.right++; S.bad = ""; S.miss = 0; S.pulse = 1;
  sound.noise({ dur: 0.045, f: 4200 + Math.random() * 1400, q: 2, gain: 0.03 });
  if (want === " ") { finishWord(o); S.wi++; S.ci = 0; draw(); return; }
  S.ci++; sound.tone(sound.step((S.ci * 2 + S.wi) % 7, 196), { dur: 0.1, gain: 0.02 });
  if (lastWord() && S.ci === o.w.length) { finishWord(o); nextLine(); return; }
  draw();
}
function finishWord(o) {
  if (!o.flaw) return;
  o.end = o.copied ? "copied" : o.wrong ? "slip" : "mended"; S.note = { ...o, t: performance.now() };
  if (o.end === "mended") { S.dipAt = performance.now(); sound.tone(sound.step(10, 196), { dur: 0.5, gain: 0.05 }); sound.tone(sound.step(12, 196), { dur: 0.8, gain: 0.045, at: 0.1 }); }
  else if (o.end === "copied") { sound.tone(131, { dur: 0.35, type: "triangle", gain: 0.07 }); ui.say(`Copied: ${o.w}`); }
}
function nextLine() {
  S.li++; S.wi = 0; S.ci = 0; S.blots = []; S.layAt = performance.now();
  sound.noise({ dur: 0.16, f: 1500, q: 0.8, gain: 0.03, sweep: 0.5 });
  if (S.li >= S.lines.length) return finish(); draw();
}
function finish() {
  S.t1 = performance.now(); S.sealAt = S.t1; hook.state = "end"; S.stop(); S.stop = null;
  sound.tone(70, { dur: 0.3, type: "sine", gain: 0.16, glide: 0.6, at: 0.3 }); sound.noise({ dur: 0.1, f: 300, q: 0.7, gain: 0.08, at: 0.3 });
  [0, 2, 4, 5].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 1.2, gain: 0.05, at: 0.5 + i * 0.07 }));
  const flaws = S.lines.flat().filter((o) => o.flaw), done = flaws.filter((o) => o.end === "mended"), cop = flaws.filter((o) => o.end === "copied");
  const min = Math.max(1, S.t1 - S.t0) / 60000, wpm = Math.round(S.right / 5 / min), acc = Math.round((100 * S.right) / S.keys);
  ui.line.innerHTML = ""; ui.hud.textContent = `Line ${S.lines.length} of ${S.lines.length}`;
  /* The seal comes down first, and then the card. */
  endTimer = setTimeout(() => ui.finish(`<p class="big">${done.length} of ${flaws.length} mistakes mended</p><p>${wpm} wpm, ${acc}% right.</p>${cop.length ? `<p class="small">Copied: ${cop.map((o) => `${o.shown}, which is ${o.w}`).join(", ")}</p>` : ""}`), still() ? 0 : 600);
}

function draw() {
  const vis = (ch) => (ch === " " ? "&nbsp;" : ch.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  ui.line.innerHTML = `<div class="fc">` + S.lines[S.li].map((o, i) => {
    let copy = "";
    if (i < S.wi) copy = o.w;
    else if (i === S.wi) {
      /* The cell at the cursor holds the wrong key. After two wrong keys in
         one place it shows the right one, so that nobody is stuck. */
      const cell = S.miss >= 2 ? `<i class="hint">${target() === " " ? "␣" : target()}</i>` : S.bad ? vis(S.bad) : "&nbsp;";
      copy = `${o.w.slice(0, S.ci)}<i class="cur${S.bad ? " bad" : ""}">${cell}</i>`;
    }
    return `<div class="fc__w" style="width:${o.shown.length + 1.5}ch"><span class="fc__fix">${o.end ? o.w + MARK[o.end] : ""}</span><span class="fc__draft">${o.end ? `<s>${o.shown}</s>` : o.shown}</span><span>${copy}</span></div>`;
  }).join("") + `</div>`;
  ui.hud.textContent = `Line ${S.li + 1} of ${S.lines.length}`;
}

/* ---------- The town office. */
const DAY = { wall: ["#e6d6ab", "#cdb27c"], rail: "#7d5233", wood: "#8f6039", woodLo: "#6d4527", floor: ["#8a5f3b", "#a87647"], frame: "#f4ead2", frameLo: "#c9b88f", drape: "#3f6a58", drapeLo: "#2f5143", desk: ["#8c5530", "#b27743"], deskFront: "#6e4023", deskLo: "#54301a", paper: "#fdf8e8", paperLo: "#d8caa4", old: "#ecd9a6", oldLo: "#bfa468", ink: "#25272d", blot: "#3d6150", brass: "#c79a3f", shade: "#2f7a58", shelf: "#7a4e2d", shelfIn: "#5a3820" };
const NIGHT = { wall: ["#2a2b41", "#3a3240"], rail: "#33241f", wood: "#3f2b23", woodLo: "#2c1e1a", floor: ["#1f1a20", "#33251f"], frame: "#6a6673", frameLo: "#3d3b4a", drape: "#25403f", drapeLo: "#182c2f", desk: ["#4a2d1e", "#6b4127"], deskFront: "#331f16", deskLo: "#22140f", paper: "#f3e3bd", paperLo: "#a98d60", old: "#cfb07a", oldLo: "#84683f", ink: "#121319", blot: "#24443a", brass: "#d3a045", shade: "#3f9a6c", shelf: "#3b2920", shelfIn: "#1e1718" };
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const box = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const disc = (c, k, x, y, r, ry = r) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); };

function places(w, h) {
  const n = w / h < 1.1;
  return {
    n, floor: h * 0.665, back: h * 0.765, front: h * 0.935, s: h * (n ? 0.43 : 0.48), cx: w * (n ? 0.46 : 0.49),
    win: n ? { x: w * 0.06, y: h * 0.06, w: w * 0.38, h: h * 0.46 } : { x: w * 0.075, y: h * 0.06, w: w * 0.2, h: h * 0.52 },
    clock: n ? { x: w * 0.575, y: h * 0.08, s: h * 0.27 } : { x: w * 0.352, y: h * 0.09, s: h * 0.38 },
    shelf: n ? { x: w * 0.7, y: h * 0.07, w: w * 0.36, h: h * 0.44 } : { x: w * 0.665, y: h * 0.07, w: w * 0.29, h: h * 0.47 },
    map: n ? null : { x: w * 0.42, y: h * 0.09, w: w * 0.185, h: h * 0.25 },
    lamp: { x: w * (n ? 0.8 : 0.645), y: h * 0.805, h: h * (n ? 0.27 : 0.29) },
    draft: { x: w * (n ? 0.155 : 0.24), y: h * 0.905 }, fair: { x: w * (n ? 0.84 : 0.765), y: h * 0.905 },
    pw: n ? w * 0.25 : h * 0.29, pd: h * 0.075, cup: n ? null : { x: w * 0.91, y: h * 0.86 },
  };
}

function paint(c, w, h, time, dt) {
  const D = dark(), P = D ? NIGHT : DAY, mv = !still(), t = mv ? time : 2, now = performance.now(), p = places(w, h);
  if (S) { S.pulse = Math.max(0, S.pulse - dt * 7); S.fx = lerp(S.fx, S.li < S.lines.length ? fracOf() : 0, mv ? clamp(dt * 14) : 1); }
  /* The wall, its rail, and the panels under it. */
  sky(c, w, h, [[0, P.wall[0]], [1, P.wall[1]]], 0, p.floor);
  for (let x = 0; x < w; x += h * 0.05) box(c, alpha(D ? "#8890c0" : "#a8824a", D ? 0.05 : 0.1), x, 0, h * 0.02, p.floor);
  box(c, P.rail, 0, 0, w, h * 0.026); box(c, alpha("#ffffff", D ? 0.05 : 0.18), 0, h * 0.026, w, 1.5);
  const py = h * 0.545; box(c, P.wood, 0, py, w, p.floor - py); box(c, P.rail, 0, py - h * 0.012, w, h * 0.016); box(c, alpha("#ffffff", D ? 0.07 : 0.25), 0, py - h * 0.012, w, 1.5);
  for (let x = h * 0.03; x < w; x += h * 0.17) { box(c, P.woodLo, x, py + h * 0.022, h * 0.14, h * 0.08); box(c, mix(P.wood, "#ffffff", D ? 0.03 : 0.1), x + 2, py + h * 0.022 + 2, h * 0.14 - 2, h * 0.08 - 2); box(c, P.wood, x + 5, py + h * 0.022 + 5, h * 0.14 - 10, h * 0.08 - 10); }
  windowOf(c, p.win, h, P, D, t, mv);
  if (p.map) mapOf(c, p.map, D); shelves(c, p.shelf, P, D); clockOf(c, p.clock, P, D, mv ? Math.sin(time * Math.PI) * 0.16 : 0);
  /* The floor, seen past the desk. */
  sky(c, w, h, [[0, P.floor[0]], [1, P.floor[1]]], p.floor, p.back + 1); box(c, P.woodLo, 0, p.floor - h * 0.014, w, h * 0.016);
  c.strokeStyle = alpha("#000000", D ? 0.3 : 0.18); c.lineWidth = 1; for (let i = -14; i < 30; i++) { c.beginPath(); c.moveTo(w * 0.5 + (i - 8) * h * 0.09, p.floor); c.lineTo(w * 0.5 + (i - 8) * h * 0.13, p.back); c.stroke(); }
  const lampTop = p.lamp.y - p.lamp.h;
  if (D) { glow(c, p.lamp.x, lampTop + h * 0.05, h * 0.75, "#ffb45a", 0.42); glow(c, p.lamp.x, lampTop + h * 0.05, h * 0.3, "#ffd48c", 0.4); }
  else { patch(c, p, w, h, p.floor, p.back, 0.5); }
  if (!D) beam(c, p, w, h, t);
  clerk(c, p, h, P, D, mv, time);
  desk(c, p, w, h, P, D);
  /* The things on the desk, from the back to the front. */
  const n = S ? S.lines.length : 6, li = S ? S.li : 0;
  lampOf(c, p.lamp, h, P, D); if (p.cup) cupOf(c, p.cup, h, D, t, mv);
  const sheet = sheetOf(p, h), well = { x: sheet.x + sheet.w * 0.5 + p.s * (p.n ? 0.13 : 0.2), y: h * 0.822 };
  wellOf(c, well, h, D);
  pile(c, p.draft, p, h, Math.max(0, n - li - (hook.state === "play" ? 1 : 0)), P, D, true);
  const lay = mv ? clamp((now - (S ? S.layAt : -9e9)) / 480) : 1; pile(c, p.fair, p, h, lay < 1 ? li - 1 : li, P, D, false);
  if (!S || S.li < S.lines.length) page(c, sheet, P, S ? S.fx : 0, S ? S.blots : [], 1, D);
  if (lay < 1) { const e = ease(lay), top = p.fair.y - h * 0.014 * (li + 1); flat(c, lerp(sheet.x, p.fair.x, e), lerp(sheet.y, top, e) - Math.sin(e * Math.PI) * h * 0.09, p.pw, p.pd, P.paper, P.paperLo, true); }
  arms(c, p, h, P, D, sheet, well, now, mv);
  if (S && S.sealAt && hook.state === "end") seal(c, p, h, li, mv ? (now - S.sealAt) / 1000 : 9, D);
  if (D) moth(c, p, h, lampTop, time, mv);
  /* The corners fall away from the light. */
  const v = c.createRadialGradient(D ? p.lamp.x : w * 0.42, h * 0.55, h * 0.35, w * 0.5, h * 0.55, Math.max(w, h) * 0.75); v.addColorStop(0, alpha("#0a0812", 0)); v.addColorStop(1, alpha(D ? "#06060f" : "#3a2410", D ? 0.62 : 0.3)); c.fillStyle = v; c.fillRect(0, 0, w, h);
  note(c, p, w, h, now);
}
function fracOf() { const l = S.lines[S.li]; let a = 0, b = 0; l.forEach((o, i) => { b += o.w.length + 1; if (i < S.wi) a += o.w.length + 1; else if (i === S.wi) a += S.ci; }); return a / b; }

/* What the window shows: the town, by morning or by night. */
function windowOf(c, q, h, P, D, t, mv) {
  const { x, y, w, h: hh } = q, arch = w * 0.32, hole = (g) => { c.beginPath(); c.moveTo(x - g, y + hh + g); c.lineTo(x - g, y + arch); c.bezierCurveTo(x - g, y - g - arch * 0.1, x + w + g, y - g - arch * 0.1, x + w + g, y + arch); c.lineTo(x + w + g, y + hh + g); c.closePath(); };
  const f = w * 0.045; c.fillStyle = P.frameLo; hole(f * 1.7); c.fill(); c.fillStyle = P.frame; hole(f * 1.2); c.fill();
  c.save(); hole(0); c.clip();
  sky(c, x + w, h, D ? [[0, "#0d1738"], [0.6, "#24386f"], [1, "#46598c"]] : [[0, "#78b6e2"], [0.55, "#bfe0ee"], [0.85, "#fdecc4"]], y, y + hh);
  c.translate(x, y);
  if (D) { stars(c, w, hh * 0.5, 4, 40, 0.9, mv ? t : 0); glow(c, w * 0.75, hh * 0.24, w * 0.4, "#dfe6ff", 0.35); disc(c, "#f4f0df", w * 0.75, hh * 0.24, w * 0.075); disc(c, "#dcd8c8", w * 0.77, hh * 0.225, w * 0.018); disc(c, "#dcd8c8", w * 0.73, hh * 0.255, w * 0.013); }
  else { glow(c, w * 0.1, hh * 0.08, w * 0.9, "#fff3c0", 0.85); for (const [a, b, s] of [[0.62, 0.2, 0.13], [0.2, 0.36, 0.09]]) { const xx = ((a * w + t * 1.2 + w * 0.3) % (w * 1.6)) - w * 0.3; c.globalAlpha = 0.85; disc(c, "#ffffff", xx, hh * b, w * s, w * s * 0.32); disc(c, "#ffffff", xx + w * s * 0.5, hh * b - w * s * 0.2, w * s * 0.6, w * s * 0.34); c.globalAlpha = 1; } }
  ridge(c, w, hh * 0.72, hh * 0.13, 8, D ? "#1d2c58" : "#a3c0b4", { foot: hh, step: 8 });
  const roofs = (seed, base, size, body, tops, lit) => { const r = rng(seed); let xx = -size * r(); while (xx < w) { const ww = size * (0.75 + r() * 0.5), top = base - size * (0.35 + r() * 0.4), k = tops[Math.floor(r() * tops.length)]; box(c, body[Math.floor(r() * body.length)], xx, top, ww, hh); if (r() < 0.6) box(c, mix(k, "#000000", 0.25), xx + ww * 0.68, top - size * 0.5, size * 0.12, size * 0.4); poly(c, k, [[xx - 2, top], [xx + ww * 0.24, top - size * 0.42], [xx + ww * 0.78, top - size * 0.42], [xx + ww + 2, top]]); poly(c, alpha("#ffffff", D ? 0.05 : 0.18), [[xx - 2, top], [xx + ww * 0.24, top - size * 0.42], [xx + ww * 0.42, top - size * 0.42], [xx + ww * 0.24, top]]); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const on = r() < lit; box(c, D ? (on ? "#ffcf7a" : "#101a35") : "#5d7683", xx + ww * (0.16 + i * 0.27), top + size * (0.14 + j * 0.34), ww * 0.13, size * 0.18); } xx += ww + 1; } };
  roofs(5, hh * 0.76, w * 0.2, D ? ["#1b2850", "#202e58"] : ["#dcc7a2", "#cbb491"], D ? ["#141f42", "#182449"] : ["#b98467", "#a77a6a"], 0.3);
  /* The clock tower. */
  const tx = w * 0.25, tw = w * 0.17, ty = hh * 0.34; box(c, D ? "#2a3763" : "#e2cfa8", tx, ty, tw, hh); box(c, alpha("#000000", 0.14), tx + tw * 0.68, ty, tw * 0.32, hh); box(c, D ? "#36457a" : "#f0e0bd", tx - 2, ty - 2, tw + 4, hh * 0.02); poly(c, D ? "#16224a" : "#5c7f7c", [[tx - 3, ty - 2], [tx + tw / 2, ty - hh * 0.17], [tx + tw + 3, ty - 2]]); box(c, D ? "#16224a" : "#5c7f7c", tx + tw / 2 - 0.75, ty - hh * 0.21, 1.5, hh * 0.05);
  if (D) glow(c, tx + tw / 2, ty + tw * 0.55, tw, "#ffd68a", 0.5); face(c, tx + tw / 2, ty + tw * 0.55, tw * 0.36, D ? "#ffe3a3" : "#fffaf0", "#2a2622", D); box(c, D ? "#101a35" : "#5d5648", tx + tw * 0.36, ty + tw * 1.2, tw * 0.28, tw * 0.5);
  roofs(12, hh * 0.92, w * 0.31, D ? ["#141d3d", "#192347"] : ["#ecd9b4", "#d9a787", "#c9bda0"], D ? ["#0e1530", "#111a38"] : ["#a5523a", "#8f4a3a", "#b5643f"], 0.55);
  leaf(c, w * 0.88, hh * 1.04, hh * 0.46, D ? "#0f1c30" : "#5a8a4a", D ? "#1b2d48" : "#8bb45c", D ? "#0a1222" : "#5a4028");
  c.restore();
  /* Bars, the sill, and the drapes; by day, a bird on the sill. */
  c.save(); hole(0); c.clip(); c.fillStyle = P.frame; c.fillRect(x + w / 2 - f * 0.4, y - arch, f * 0.8, hh + arch); for (const b of [0.3, 0.65]) c.fillRect(x, y + hh * b, w, f * 0.7); c.fillStyle = alpha("#000000", 0.16); c.fillRect(x + w / 2 + f * 0.4, y - arch, f * 0.25, hh + arch); for (const b of [0.3, 0.65]) c.fillRect(x, y + hh * b + f * 0.7, w, f * 0.25); c.restore();
  if (!D) { const hop = mv ? Math.max(0, Math.sin(t * 0.9) - 0.96) * 60 : 0, bx = x + w * 0.64, by = y + hh - hop, b = w * 0.06, nod = mv && Math.sin(t * 0.7) > 0.6 ? b * 0.25 : 0; c.strokeStyle = "#3a2c22"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx - b * 0.2, by - b * 0.5); c.lineTo(bx - b * 0.2, by); c.moveTo(bx + b * 0.2, by - b * 0.5); c.lineTo(bx + b * 0.2, by); c.stroke(); poly(c, "#4b3a33", [[bx + b * 0.5, by - b * 1.1], [bx + b * 2, by - b * 0.9], [bx + b * 0.6, by - b * 0.6]]); disc(c, "#5f4a40", bx, by - b, b, b * 0.72); disc(c, "#d06a43", bx - b * 0.4, by - b * 0.95, b * 0.55, b * 0.52); disc(c, "#5f4a40", bx - b * 0.7, by - b * 1.65 + nod, b * 0.5); poly(c, "#e0a23c", [[bx - b * 1.1, by - b * 1.75 + nod], [bx - b * 1.65, by - b * 1.55 + nod], [bx - b * 1.1, by - b * 1.45 + nod]]); disc(c, "#14110f", bx - b * 0.85, by - b * 1.75 + nod, b * 0.1); }
  box(c, P.frame, x - w * 0.12, y + hh, w * 1.24, h * 0.02); box(c, P.frameLo, x - w * 0.12, y + hh + h * 0.02, w * 1.24, h * 0.009);
  for (const d of [-1, 1]) { const ex = d < 0 ? x - w * 0.17 : x + w * 1.17, X = (u) => ex - d * u * w; c.fillStyle = P.drape; c.beginPath(); c.moveTo(X(-0.03), y - h * 0.03); c.lineTo(X(0.36), y - h * 0.03); c.bezierCurveTo(X(0.32), y + hh * 0.35, X(0.2), y + hh * 0.5, X(0.1), y + hh * 0.62); c.lineTo(X(0.17), y + hh * 1.1); c.lineTo(X(-0.04), y + hh * 1.1); c.closePath(); c.fill(); c.strokeStyle = P.drapeLo; c.lineWidth = Math.max(1.5, w * 0.014); for (const u of [0.05, 0.13, 0.22]) { c.beginPath(); c.moveTo(X(u * 1.2), y - h * 0.03); c.quadraticCurveTo(X(u), y + hh * 0.4, X(0.02 + u * 0.3), y + hh * 0.62); c.lineTo(X(u * 0.65), y + hh * 1.1); c.stroke(); } box(c, P.brass, Math.min(X(-0.04), X(0.12)), y + hh * 0.605, w * 0.16, hh * 0.022); }
  box(c, P.brass, x - w * 0.24, y - h * 0.035, w * 1.48, h * 0.011); disc(c, P.brass, x - w * 0.24, y - h * 0.03, h * 0.011); disc(c, P.brass, x + w * 1.24, y - h * 0.03, h * 0.011);
}
/* One time on every clock: twenty past nine by day, ten to eleven by night. */
function face(c, x, y, r, k, ink, D) {
  disc(c, k, x, y, r); c.strokeStyle = ink; c.lineWidth = Math.max(1, r * 0.09); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  if (r > 12) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76); c.lineTo(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88); c.stroke(); }
  const [H, M] = D ? [10, 50] : [9, 20]; for (const [a, l] of [[((H + M / 60) / 12) * TAU, 0.48], [(M / 60) * TAU, 0.7]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); c.stroke(); }
}
function clockOf(c, q, P, D, swing) {
  const { x, y, s } = q, w = s * 0.38; box(c, alpha("#000000", 0.18), x - w / 2 + 4, y + 5, w, s); poly(c, P.woodLo, [[x - w * 0.6, y + s * 0.07], [x, y - s * 0.07], [x + w * 0.6, y + s * 0.07]]); box(c, P.shelf, x - w / 2, y + s * 0.05, w, s * 0.92); box(c, P.woodLo, x - w * 0.58, y + s * 0.95, w * 1.16, s * 0.05);
  const gx = x - w * 0.34, gy = y + s * 0.47; box(c, D ? "#17131a" : "#3b2616", gx, gy, w * 0.68, s * 0.42);
  c.save(); c.beginPath(); c.rect(gx, gy, w * 0.68, s * 0.42); c.clip(); c.translate(x, y + s * 0.3); c.rotate(swing); box(c, P.brass, -s * 0.006, 0, s * 0.012, s * 0.46); disc(c, P.brass, 0, s * 0.46, s * 0.055); disc(c, alpha("#ffffff", 0.35), -s * 0.015, s * 0.445, s * 0.018); c.restore();
  face(c, x, y + s * 0.26, w * 0.37, D ? "#d9c79c" : "#fbf4df", "#2a2420", D);
}
function mapOf(c, q, D) {
  const { x, y, w, h } = q; box(c, alpha("#000000", 0.2), x + 4, y + 5, w, h); box(c, D ? "#4a3327" : "#70472a", x, y, w, h); const b = h * 0.05, X = x + b, Y = y + b, W = w - b * 2, H = h - b * 2; box(c, D ? "#8f8262" : "#f1e3b8", X, Y, W, H);
  c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip(); c.lineCap = "round";
  c.fillStyle = D ? "#6d7a55" : "#c3d09a"; c.beginPath(); c.ellipse(X + W * 0.2, Y + H * 0.75, W * 0.3, H * 0.36, 0.3, 0, TAU); c.ellipse(X + W * 0.86, Y + H * 0.2, W * 0.24, H * 0.3, 0, 0, TAU); c.fill();
  c.strokeStyle = D ? "#5b7f94" : "#7db2cf"; c.lineWidth = H * 0.08; c.beginPath(); c.moveTo(X - 5, Y + H * 0.25); c.bezierCurveTo(X + W * 0.3, Y + H * 0.1, X + W * 0.4, Y + H * 0.9, X + W * 1.05, Y + H * 0.7); c.stroke();
  c.strokeStyle = D ? "#5e4a38" : "#a98458"; c.lineWidth = Math.max(1, H * 0.018); for (const l of [[0.02, 0.6, 0.98, 0.3], [0.45, 0, 0.6, 1], [0.6, 0.42, 0.95, 0.95], [0.2, 0.98, 0.52, 0.45]]) { c.beginPath(); c.moveTo(X + W * l[0], Y + H * l[1]); c.lineTo(X + W * l[2], Y + H * l[3]); c.stroke(); }
  const r = rng(6); for (let i = 0; i < 22; i++) box(c, D ? "#7a4334" : "#b8583c", X + W * (0.4 + r() * 0.24), Y + H * (0.24 + r() * 0.36), W * 0.018, W * 0.018); c.restore();
}
function shelves(c, q, P, D) {
  const { x, y, w, h } = q, b = h * 0.028, rows = 3, rh = (h - b) / rows, r = rng(31), ks = D ? ["#5b2f2a", "#2d4550", "#54452c", "#33463a", "#4a3448", "#6a5a40"] : ["#9c3f31", "#33617a", "#b0843c", "#4c7455", "#75496a", "#d3b985"];
  box(c, alpha("#000000", 0.2), x + 5, y + 6, w, h); box(c, P.shelfIn, x, y, w, h);
  for (let i = 0; i < rows; i++) {
    const foot = y + rh * (i + 1); let xx = x + b * 1.6; const end = x + w - b * 1.6; let k = 0;
    while (xx < end - rh * 0.08) {
      if (k++ % 9 === 6 && xx < end - rh * 0.7) { /* a bundle of papers tied with tape */ const bw = rh * 0.6; for (let j = 0; j < 6; j++) box(c, j % 2 ? P.old : P.oldLo, xx + (j % 3), foot - rh * 0.06 * (j + 1), bw, rh * 0.055); box(c, D ? "#7a3328" : "#b5412f", xx + bw * 0.45, foot - rh * 0.36, rh * 0.05, rh * 0.36); xx += bw + rh * 0.06; continue; }
      const bw = Math.min(end - xx, rh * (0.1 + r() * 0.12)), bh = rh * (0.6 + r() * 0.22), kk = ks[Math.floor(r() * ks.length)]; box(c, kk, xx, foot - bh, bw - 1, bh); box(c, alpha("#ffffff", D ? 0.07 : 0.2), xx, foot - bh, Math.max(1, bw * 0.18), bh); c.fillStyle = alpha("#f2d58a", D ? 0.4 : 0.8); c.fillRect(xx, foot - bh * 0.84, bw - 1, 1.5); c.fillRect(xx, foot - bh * 0.2, bw - 1, 1.5); if (bw > rh * 0.15) box(c, D ? "#a8946a" : "#f3e6c2", xx + bw * 0.2, foot - bh * 0.68, bw * 0.55, bh * 0.22); xx += bw;
    }
    box(c, alpha("#000000", 0.25), x, foot - rh + b, w, rh * 0.09); box(c, P.shelf, x, foot, w, b); box(c, alpha("#ffffff", D ? 0.06 : 0.2), x, foot, w, 1.5);
  }
  box(c, P.shelf, x, y, b, h); box(c, P.shelf, x + w - b, y, b, h); box(c, P.wood, x - b * 0.7, y - b * 0.4, w + b * 1.4, b * 1.5);
}

/* The sun through the panes: a bright shape on the floor and the desk. */
const cast = (p, w, h, u, v) => { const q = p.win, y = lerp(p.floor, p.front, v), k = 1 + v * 0.75; return [q.x + q.w * 0.5 + (u - 0.5) * q.w * k + w * (p.n ? 0.08 + v * 0.16 : 0.05 + v * 0.13), y]; };
function patch(c, p, w, h, y0, y1, a) {
  c.save(); c.beginPath(); c.rect(0, y0, w, y1 - y0); c.clip();
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const u0 = i * 0.52, u1 = u0 + 0.48, v0 = j * 0.345, v1 = v0 + 0.31; poly(c, alpha("#fff0b4", a), [cast(p, w, h, u0, v0), cast(p, w, h, u1, v0), cast(p, w, h, u1, v1), cast(p, w, h, u0, v1)]); }
  c.restore();
}
function beam(c, p, w, h, t) {
  const q = p.win, a = cast(p, w, h, 0, 0.75), b = cast(p, w, h, 1, 0.75), g = c.createLinearGradient(q.x, q.y, a[0], a[1]); g.addColorStop(0, alpha("#fff3c4", 0.38)); g.addColorStop(1, alpha("#fff3c4", 0.1));
  c.save(); c.beginPath(); c.moveTo(q.x, q.y + q.h); c.lineTo(q.x + q.w * 0.1, q.y + q.w * 0.12); c.lineTo(q.x + q.w, q.y + q.w * 0.2); c.lineTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.closePath(); c.clip(); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = rng(77); for (let i = 0; i < 46; i++) { const x = q.x + r() * (b[0] - q.x) + Math.sin(t * (0.1 + r() * 0.2) + i) * 9, y = q.y + ((r() * h * 0.8 + t * (1 + r() * 3)) % (h * 0.8)); disc(c, alpha("#fffbe6", 0.35 + r() * 0.5), x, y, 0.6 + r() * 1.1); } c.restore();
}

function desk(c, p, w, h, P, D) {
  sky(c, w, h, [[0, P.desk[0]], [1, P.desk[1]]], p.back, p.front); c.save(); c.beginPath(); c.rect(0, p.back, w, p.front - p.back); c.clip(); const r = rng(9);
  for (let i = 0; i < 40; i++) { const v = r(), y = lerp(p.back, p.front, v), x = r() * w * 1.2 - w * 0.2, l = w * (0.12 + r() * 0.3); c.strokeStyle = alpha(r() < 0.5 ? "#000000" : "#ffdca0", 0.04 + r() * 0.07); c.lineWidth = 0.8 + v * 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 8, x + l, y); c.stroke(); } c.restore();
  box(c, alpha("#ffffff", D ? 0.08 : 0.3), 0, p.back, w, 1.5);
  if (D) { c.save(); c.beginPath(); c.rect(0, p.back, w, p.front - p.back); c.clip(); c.translate(p.lamp.x, h * 0.85); c.scale(1, 0.3); glow(c, 0, 0, h * 0.75, "#ffc877", 0.6); c.restore(); } else patch(c, p, w, h, p.back, p.front, 0.42);
  /* The blotter, and the front of the desk with its drawers. */
  const s = sheetOf(p, h), bw = s.w * 1.5; poly(c, alpha("#000000", 0.2), [[s.x - bw * 0.52, s.y + h * 0.016], [s.x - bw * 0.45, s.y - s.d - h * 0.008], [s.x + bw * 0.45, s.y - s.d - h * 0.008], [s.x + bw * 0.52, s.y + h * 0.016]]); poly(c, P.blot, [[s.x - bw * 0.5, s.y + h * 0.011], [s.x - bw * 0.44, s.y - s.d - h * 0.01], [s.x + bw * 0.44, s.y - s.d - h * 0.01], [s.x + bw * 0.5, s.y + h * 0.011]]);
  if (!D) { c.globalAlpha = 0.5; patch(c, p, w, h, p.back, p.front, 0.2); c.globalAlpha = 1; }
  box(c, P.deskFront, 0, p.front, w, h - p.front); box(c, mix(P.desk[1], "#ffffff", D ? 0.08 : 0.25), 0, p.front, w, h * 0.012); box(c, alpha("#000000", 0.3), 0, p.front + h * 0.012, w, h * 0.008);
  const dw = p.n ? w / 2 : w / 4; for (let x = 0; x < w; x += dw) { c.strokeStyle = P.deskLo; c.lineWidth = 2; c.strokeRect(x + 10, p.front + h * 0.03, dw - 20, h); disc(c, P.brass, x + dw / 2, p.front + h * 0.05, h * 0.011); disc(c, alpha("#ffffff", 0.4), x + dw / 2 - 1, p.front + h * 0.047, h * 0.004); }
}
const sheetOf = (p, h) => ({ x: p.cx + p.s * 0.06, y: h * 0.91, w: p.s * 0.56, d: h * 0.085 });
/* A sheet lying on the desk. */
function flat(c, x, y, w, d, k, edge, marks = false, skew = 0, ink = "#4a4a55") {
  poly(c, edge, [[x - w / 2, y + 2], [x + w / 2, y + 2], [x + w / 2, y], [x - w / 2, y]]); poly(c, k, [[x - w / 2, y], [x - w * 0.43 + skew, y - d], [x + w * 0.43 + skew, y - d], [x + w / 2, y]]);
  if (marks) { c.strokeStyle = alpha(ink, 0.55); c.lineWidth = Math.max(1, d * 0.035); for (let i = 0; i < 4; i++) { const v = 0.2 + i * 0.2, ww = lerp(0.36, 0.41, v); c.beginPath(); c.moveTo(x - w * ww + skew * (1 - v), y - d * (1 - v)); c.lineTo(x + w * (i === 3 ? 0.05 : ww) + skew * (1 - v), y - d * (1 - v)); c.stroke(); } }
}
/* The page in hand: the writing grows as the line is typed. */
const spot = (s, f) => { const r = Math.min(3, Math.floor(f * 4)), u = clamp(f * 4 - r), v = 0.2 + r * 0.21, ww = lerp(0.37, 0.43, v) * s.w; return [s.x - ww + ww * 2 * u, s.y - s.d * (1 - v)]; };
function page(c, s, P, f, blots, a, D) {
  poly(c, alpha("#000000", 0.25), [[s.x - s.w * 0.5, s.y + 4], [s.x - s.w * 0.42, s.y - s.d + 2], [s.x + s.w * 0.45, s.y - s.d + 2], [s.x + s.w * 0.52, s.y + 4]]); flat(c, s.x, s.y, s.w, s.d, P.paper, P.paperLo);
  const ink = "#2a3050", r = rng(41); c.lineCap = "round"; for (let i = 0; i < 4; i++) { const v = 0.2 + i * 0.21, ww = lerp(0.37, 0.43, v) * s.w, y = s.y - s.d * (1 - v); c.strokeStyle = alpha("#8a94b0", 0.4); c.lineWidth = 0.7; c.beginPath(); c.moveTo(s.x - ww, y + 1.5); c.lineTo(s.x + ww, y + 1.5); c.stroke(); const to = clamp(f * 4 - i); let u = 0; c.strokeStyle = ink; c.lineWidth = Math.max(1.1, s.d * 0.035); while (u < to) { const e = Math.min(to, u + 0.06 + r() * 0.12), n = 5; c.beginPath(); for (let j = 0; j <= n; j++) { const q = lerp(u, e, j / n), x = s.x - ww + ww * 2 * q, yy = y - (j % 2) * s.d * 0.06; j ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); u = e + 0.035; } }
  for (const [u, v, k] of blots) { const ww = lerp(0.4, 0.46, v) * s.w, x = s.x - ww + ww * 2 * u, y = s.y - s.d * (1 - v); disc(c, ink, x, y, s.d * 0.075 * k, s.d * 0.045 * k); disc(c, ink, x + s.d * 0.11 * k, y + s.d * 0.03, s.d * 0.02); }
}
function pile(c, at, p, h, n, P, D, rough) {
  const th = h * 0.014, r = rng(rough ? 14 : 3), w = p.pw, d = p.pd; poly(c, alpha("#000000", 0.28), [[at.x - w * 0.53, at.y + 5], [at.x - w * 0.42, at.y - d], [at.x + w * 0.5, at.y - d], [at.x + w * 0.6, at.y + 5]]);
  /* The drafts lie in a tray's worth of disorder; the copies on a green board. */
  const base = rough ? "#7c4a35" : "#2f5a4a"; poly(c, D ? mix(base, "#000000", 0.35) : base, [[at.x - w * 0.55, at.y + 3], [at.x - w * 0.47, at.y - d - 3], [at.x + w * 0.47, at.y - d - 3], [at.x + w * 0.55, at.y + 3]]);
  for (let i = 0; i < n; i++) { const y = at.y - th * i, ox = rough ? (r() - 0.5) * w * 0.12 : 0, sk = rough ? (r() - 0.5) * w * 0.14 : 0; box(c, rough ? P.oldLo : P.paperLo, at.x - w / 2 + ox, y - th, w, th); box(c, rough ? mix(P.old, P.oldLo, 0.3) : mix(P.paper, P.paperLo, 0.4), at.x - w / 2 + ox, y - th, w, th * 0.55); flat(c, at.x + ox, y - th, w, d, rough ? P.old : P.paper, rough ? P.oldLo : P.paperLo, i === n - 1, sk); }
  if (rough && n) { const y = at.y - th * n; c.strokeStyle = D ? "#7c2f22" : "#b03a26"; c.lineWidth = Math.max(1.4, h * 0.004); c.beginPath(); c.ellipse(at.x + w * 0.1, y - d * 0.5, w * 0.12, d * 0.15, 0, 0, TAU); c.stroke(); }
}

function clerk(c, p, h, P, D, mv, t) {
  const { cx, s } = p, y = p.back + s * 0.3, br = mv ? Math.sin(t * 1.2) * s * 0.004 : 0;
  /* The chair. */
  c.strokeStyle = D ? "#5a3826" : "#7a4a28"; c.lineCap = "round"; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(cx - s * 0.37, p.back); c.lineTo(cx - s * 0.35, y - s * 0.72); c.quadraticCurveTo(cx - s * 0.02, y - s * 0.86, cx + s * 0.33, y - s * 0.72); c.lineTo(cx + s * 0.35, p.back); c.stroke(); c.lineWidth = s * 0.02; for (const u of [-0.3, 0.3]) { c.beginPath(); c.moveTo(cx + s * u, y - s * 0.74); c.lineTo(cx + s * u, p.back); c.stroke(); }
  ape(c, cx, y + br, s, { ink: P.ink, lean: 0.05 });
  c.save(); c.translate(cx, y + br); c.rotate(0.05);
  /* His face, his glasses, and the light on his edge. */
  c.fillStyle = D ? "#4c4548" : "#5a565a"; c.beginPath(); c.ellipse(s * 0.21, -s * 0.835, s * 0.085, s * 0.062, 0, 0, TAU); c.ellipse(s * 0.225, -s * 0.745, s * 0.09, s * 0.062, 0, 0, TAU); c.fill();
  const blink = mv && t % 4.7 < 0.13; if (!blink) { disc(c, "#f2ead8", s * 0.2, -s * 0.84, s * 0.026, s * 0.03); disc(c, "#14151a", s * 0.208, -s * 0.832, s * 0.014); } else box(c, "#14151a", s * 0.175, -s * 0.84, s * 0.05, s * 0.008);
  c.strokeStyle = P.brass; c.lineWidth = Math.max(1.3, s * 0.011); c.beginPath(); c.arc(s * 0.2, -s * 0.838, s * 0.052, 0, TAU); c.moveTo(s * 0.148, -s * 0.842); c.lineTo(-s * 0.02, -s * 0.855); c.moveTo(s * 0.252, -s * 0.842); c.lineTo(s * 0.285, -s * 0.835); c.stroke();
  disc(c, "#1a1a20", s * 0.285, -s * 0.768, s * 0.013); c.strokeStyle = "#1a1a20"; c.lineWidth = Math.max(1.2, s * 0.009); c.beginPath(); c.moveTo(s * 0.21, -s * 0.722); c.quadraticCurveTo(s * 0.26, -s * 0.712, s * 0.295, -s * 0.73); c.stroke();
  c.strokeStyle = D ? alpha("#ffc27a", 0.75) : alpha("#fff0c4", 0.7); c.lineWidth = s * 0.012; c.beginPath(); if (D) { c.ellipse(0, -s * 0.42, s * 0.293, s * 0.353, 0, -0.62, 0.1); } else { c.arc(s * 0.1, -s * 0.84, s * 0.193, 2.75, 3.5); c.moveTo(-s * 0.29, -s * 0.36); c.ellipse(0, -s * 0.42, s * 0.293, s * 0.353, 0, 2.97, 4.1); } c.stroke();
  c.restore();
}
function arms(c, p, h, P, D, s, well, now, mv) {
  const { cx, s: z } = p, playing = S && hook.state === "play"; let [tx, ty] = playing ? spot(s, S.fx) : [s.x + s.w * 0.1, s.y - s.d * 0.35];
  if (playing && mv) ty -= S.pulse * h * 0.006;
  const dip = S && mv ? clamp((now - S.dipAt) / 620) : 1; if (dip < 1) { const e = Math.pow(Math.sin(dip * Math.PI), 0.7); tx = lerp(tx, well.x, e); ty = lerp(ty, well.y - h * 0.034, e) - Math.sin(dip * TAU * 1) ** 2 * h * 0.03; }
  const hx = tx + z * 0.075, hy = ty - z * 0.05, limb = (ax, ay, bx, by, ex, ey) => { c.strokeStyle = P.ink; c.lineCap = "round"; c.lineWidth = z * 0.125; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(bx, by, ex, ey); c.stroke(); const a = Math.atan2(ey - by, ex - bx), kx = ex - Math.cos(a) * z * 0.085, ky = ey - Math.sin(a) * z * 0.085; c.strokeStyle = P.paper; c.lineCap = "butt"; c.lineWidth = z * 0.135; c.beginPath(); c.moveTo(kx - Math.cos(a) * z * 0.022, ky - Math.sin(a) * z * 0.022); c.lineTo(kx + Math.cos(a) * z * 0.018, ky + Math.sin(a) * z * 0.018); c.stroke(); disc(c, P.ink, ex, ey, z * 0.072, z * 0.058); };
  limb(cx - z * 0.22, p.back - z * 0.17, cx - z * 0.42, p.back + z * 0.06, s.x - s.w * 0.46, s.y - s.d * 0.45);
  limb(cx + z * 0.2, p.back - z * 0.17, cx + z * 0.46, p.back + z * 0.0, hx, hy);
  /* The quill. */
  const qx = tx + z * 0.2, qy = ty - z * 0.36; c.strokeStyle = D ? "#d8c49a" : "#fffdf4"; c.lineWidth = Math.max(1.5, z * 0.012); c.lineCap = "round"; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + z * 0.07, ty - z * 0.16, qx, qy); c.stroke();
  c.fillStyle = D ? "#ecd9b0" : "#ffffff"; c.beginPath(); c.moveTo(tx + z * 0.07, ty - z * 0.14); c.quadraticCurveTo(tx + z * 0.05, ty - z * 0.29, qx, qy); c.quadraticCurveTo(tx + z * 0.23, ty - z * 0.2, tx + z * 0.07, ty - z * 0.14); c.fill(); c.strokeStyle = "#a8946e"; c.lineWidth = 1; c.beginPath(); c.moveTo(tx + z * 0.07, ty - z * 0.14); c.quadraticCurveTo(tx + z * 0.13, ty - z * 0.25, qx, qy); c.stroke(); disc(c, "#1b2040", tx, ty, 1.5);
  disc(c, mix(P.ink, "#ffffff", 0.12), hx - z * 0.02, hy + z * 0.004, z * 0.034, z * 0.026);
}

function lampOf(c, q, h, P, D) {
  const { x, y, h: H } = q, top = y - H, r = h * 0.085; disc(c, alpha("#000000", 0.3), x + 4, y + 3, h * 0.06, h * 0.014); disc(c, mix(P.brass, "#000000", 0.3), x, y, h * 0.055, h * 0.015); disc(c, P.brass, x, y - h * 0.007, h * 0.048, h * 0.012); box(c, P.brass, x - h * 0.006, top + h * 0.06, h * 0.012, H - h * 0.065); box(c, alpha("#ffffff", 0.35), x - h * 0.004, top + h * 0.06, h * 0.003, H - h * 0.07); disc(c, P.brass, x, y - H * 0.35, h * 0.012);
  if (D) { const g = c.createLinearGradient(0, top + h * 0.07, 0, y); g.addColorStop(0, alpha("#ffdf9c", 0.42)); g.addColorStop(1, alpha("#ffdf9c", 0)); poly(c, g, [[x - r, top + h * 0.075], [x + r, top + h * 0.075], [x + r * 1.9, y + h * 0.02], [x - r * 1.9, y + h * 0.02]]); disc(c, "#fff3cf", x, top + h * 0.078, r * 0.9, h * 0.014); }
  const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, mix(P.shade, "#000000", 0.25)); g.addColorStop(0.35, D ? "#8fd79c" : mix(P.shade, "#ffffff", 0.35)); g.addColorStop(1, mix(P.shade, "#000000", D ? 0.15 : 0.35)); c.fillStyle = g; c.beginPath(); c.moveTo(x - r, top + h * 0.078); c.bezierCurveTo(x - r * 0.95, top + h * 0.01, x - r * 0.4, top, x, top); c.bezierCurveTo(x + r * 0.4, top, x + r * 0.95, top + h * 0.01, x + r, top + h * 0.078); c.closePath(); c.fill(); box(c, P.brass, x - r, top + h * 0.073, r * 2, h * 0.007); disc(c, P.brass, x, top - h * 0.006, h * 0.011);
}
function cupOf(c, q, h, D, t, mv) {
  const { x, y } = q, r = h * 0.026, k = D ? "#b9a27c" : "#f7f1e2"; disc(c, alpha("#000000", 0.25), x + 3, y + 3, r * 1.8, r * 0.5); disc(c, mix(k, "#000000", 0.12), x, y, r * 1.7, r * 0.45); c.strokeStyle = k; c.lineWidth = r * 0.25; c.beginPath(); c.arc(x + r * 1.05, y - r * 0.9, r * 0.45, -1.4, 1.5); c.stroke(); c.fillStyle = k; c.beginPath(); c.moveTo(x - r, y - r * 1.6); c.quadraticCurveTo(x - r * 0.9, y, x - r * 0.4, y); c.lineTo(x + r * 0.4, y); c.quadraticCurveTo(x + r * 0.9, y, x + r, y - r * 1.6); c.closePath(); c.fill(); box(c, D ? "#3a5a78" : "#4c7fa6", x - r * 0.95, y - r * 1.2, r * 1.9, r * 0.2); disc(c, mix(k, "#000000", 0.2), x, y - r * 1.6, r, r * 0.3); disc(c, "#5a3218", x, y - r * 1.57, r * 0.82, r * 0.22);
  c.lineCap = "round"; for (let i = 0; i < 3; i++) { c.strokeStyle = alpha("#ffffff", D ? 0.16 : 0.45); c.lineWidth = r * 0.16; c.beginPath(); for (let j = 0; j <= 8; j++) { const v = j / 8, xx = x + (i - 1) * r * 0.5 + Math.sin(v * 5 + i * 2 - (mv ? t * 1.3 : 0)) * r * 0.3 * v, yy = y - r * 2 - v * r * (2 + i * 0.4); j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
}
function wellOf(c, q, h, D) { const { x, y } = q, r = h * 0.024; disc(c, alpha("#000000", 0.28), x + 3, y + 2, r * 1.5, r * 0.45); c.fillStyle = D ? "#33506a" : "#4a7391"; c.beginPath(); c.moveTo(x - r * 1.2, y); c.lineTo(x - r * 0.8, y - r * 1.3); c.lineTo(x + r * 0.8, y - r * 1.3); c.lineTo(x + r * 1.2, y); c.closePath(); c.fill(); poly(c, alpha("#ffffff", 0.3), [[x - r * 0.9, y - 2], [x - r * 0.65, y - r * 1.2], [x - r * 0.35, y - r * 1.2], [x - r * 0.5, y - 2]]); disc(c, D ? "#9a7a3c" : "#d0a74c", x, y - r * 1.35, r * 0.75, r * 0.28); disc(c, "#15182c", x, y - r * 1.37, r * 0.52, r * 0.17); }
/* The seal comes down on the pile, stays a moment, and is set aside. */
function seal(c, p, h, n, t, D) {
  const x = p.fair.x + p.pw * 0.2, y = p.fair.y - h * 0.014 * n - p.pd * 0.38, down = clamp((t - 0.05) / 0.28), up = clamp((t - 0.55) / 0.5), r = h * 0.028;
  if (t > 0.33) { c.fillStyle = "#a82f22"; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, q = i % 2 ? 1 : 0.86; c.lineTo(x + Math.cos(a) * r * q * 1.1, y + Math.sin(a) * r * q * 0.62); } c.fill(); c.strokeStyle = "#e0745c"; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y, r * 0.62, r * 0.33, 0, 0, TAU); c.stroke(); }
  const sx = lerp(x, p.fair.x - p.pw * 0.72, ease(up)), sy = lerp(lerp(y - h * 0.2, y, down * down), p.fair.y - p.pd * 0.4, ease(up)) - Math.sin(up * Math.PI) * h * 0.09;
  disc(c, "#8a6424", sx, sy, r * 0.95, r * 0.5); box(c, "#8a6424", sx - r * 0.95, sy - r * 0.45, r * 1.9, r * 0.45); disc(c, "#d0a040", sx, sy - r * 0.45, r * 0.95, r * 0.45); c.fillStyle = D ? "#5e2f1c" : "#7a3f22"; c.beginPath(); c.moveTo(sx - r * 0.4, sy - r * 0.5); c.quadraticCurveTo(sx - r * 0.15, sy - r * 1.4, sx - r * 0.55, sy - r * 2.1); c.arc(sx, sy - r * 2.2, r * 0.6, Math.PI, 0); c.quadraticCurveTo(sx + r * 0.15, sy - r * 1.4, sx + r * 0.4, sy - r * 0.5); c.closePath(); c.fill();
}
function moth(c, p, h, top, t, mv) { const T = mv ? t : 1.2, x = p.lamp.x + Math.sin(T * 0.9) * h * 0.13 + Math.sin(T * 2.3) * h * 0.02, y = top + h * 0.02 + Math.cos(T * 1.3) * h * 0.06, f = mv ? 0.55 + 0.45 * Math.sin(t * 11) : 0.9, r = h * 0.012; for (const d of [-1, 1]) poly(c, "#f0dcae", [[x, y], [x + d * r * 1.5 * f, y - r], [x + d * r * 1.2 * f, y + r * 0.7]]); disc(c, "#8a7048", x, y, r * 0.25, r * 0.7); }
/* The last correction, on a plate over the clerk: the draft's word struck
   through, the right one, and its mark. */
function note(c, p, w, h, now) {
  if (!S || !S.note || hook.state !== "play") return; const o = S.note, a = clamp((1900 - (now - o.t)) / 250); if (a <= 0) return;
  const z = p.n ? 15 : 18, y = h * 0.345; c.save(); c.globalAlpha = a; c.font = `600 ${z}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; c.textBaseline = "middle"; c.textAlign = "left";
  const wa = c.measureText(o.shown).width, wb = c.measureText(o.w).width, W = wa + wb + z * 3.2, x = clamp(p.cx - W / 2, 8, w - W - 8); c.fillStyle = alpha("#000000", 0.3); rr(c, x + 1, y - z + 3, W, z * 2, 7); c.fill(); c.fillStyle = "#fbf7ee"; rr(c, x, y - z, W, z * 2, 7); c.fill();
  c.fillStyle = "#5d626b"; c.fillText(o.shown, x + z * 0.6, y + 1); c.fillStyle = "#14161a"; c.fillRect(x + z * 0.5, y, wa + z * 0.2, 2); c.fillText(o.w, x + z * 1.2 + wa, y + 1);
  c.strokeStyle = "#14161a"; c.lineWidth = 2.2; c.lineCap = c.lineJoin = "round"; c.translate(x + z * 1.7 + wa + wb, y - z * 0.45); c.scale(z / 13, z / 13); c.stroke(new Path2D({ mended: "M1.5 6.5 4.6 10 10.5 2", copied: "M1.5 1.5h6v6h-6zM4.5 10.5h6v-6", slip: "M3 6h6" }[o.end])); c.restore();
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey, { enter: false });
ui.onStart(fresh);
