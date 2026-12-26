/* The boards of Typing Golf's match (plans/golf-match.md). They are drawn
   with the game's own course, golfers, and rules, and they stay out of the
   build. board.html#<board>-<light|dark>: start, two, four, wait, end2, end4,
   and three sketches: sky, storm, baskets. `two` can be typed. */
import { createLinks } from "@/games/course/links.js";
import { makeGolfer } from "@/games/course/golfer.js";
import { light } from "@/games/course/paint.js";
import { overShort, resultName } from "@/games/golf-rules.js";
import { typesAs } from "@/engine/plain-keys.js";
import { tree, person, pine } from "@/games/scenery/kit.js";
import { figureSvgWith } from "@/og/figure.js";
import { loadDepotItems, outfitSvgLoaded } from "@/og/outfit-lazy.js";

const [, name = "two", theme = "light"] = /^#([a-z0-9]+)-?(light|dark)?/.exec(location.hash) || [];
document.documentElement.dataset.theme = theme;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const root = document.getElementById("board"), dark = theme === "dark";

/* Four people. Each has a color and a shape, so that neither is needed alone. */
const PEOPLE = [
  { name: "You", who: "gorilla", band: "red", worn: [], color: "var(--ink)", paint: "#f2c14b", shape: "disk" },
  { name: "Otter 21", who: "chimpanzee", band: "blue", worn: ["head-straw"], color: "#2f7fd0", shape: "square" },
  { name: "Fern 8", who: "orangutan", band: "green", worn: ["neck-scarf"], color: "#2e9a5b", shape: "triangle" },
  { name: "Slate 40", who: "female-tuft", band: "purple", worn: ["head-cap"], color: "#8a55c4", shape: "diamond" },
];
const SHAPE = { disk: '<circle cx="8" cy="8" r="6"/>', square: '<rect x="2.6" y="2.6" width="10.8" height="10.8" rx="1.5"/>', triangle: '<path d="M8 1.8 14.6 13.6H1.4Z"/>', diamond: '<path d="M8 1 15 8 8 15 1 8Z"/>' };
const mark = (p) => `<svg class="mark" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" style="fill:${p.color}">${SHAPE[p.shape]}</svg>`;
const ownOf = (p) => ({ id: p.name + theme, who: p.who, band: p.band, worn: p.worn, figureOf: (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: p.who, band: p.band, worn: p.worn, ink: "#0c0f13", paper: "#f4ead6", seed: p.shape, ...o }); } catch { return null; } } });
const TEXTS = ["No rose without a thorn.", "Many hands make light work.", "Still waters run deep.", "Look before you leap.", "A stitch in time saves nine.", "Slow and steady wins the race.", "Let sleeping dogs lie.", "Out of sight, out of mind.", "All roads lead to Rome."];

/* The card: a row for each, nine holes, the total. `null` is a hole not
   played, and `hid` one that is not shown yet. */
function cardHtml(rows, { now = -1, total = true } = {}) {
  const best = Array.from({ length: 9 }, (_, i) => { const v = rows.map((r) => r.over[i]).filter((x) => x != null), m = Math.min(...v); return v.length === rows.length && v.filter((x) => x === m).length === 1 ? m : null; });
  return `<table class="card"><caption class="hidden">The card. E is even with par.</caption><thead><tr><th scope="col">Hole</th>${best.map((_, i) => `<th scope="col"${i === now ? ' class="now"' : ""}>${i + 1}</th>`).join("")}${total ? '<th scope="col">Total</th>' : ""}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${mark(r.p)}<span>${esc(r.p.name)}</span></th>${Array.from({ length: 9 }, (_, i) => { const o = r.over[i]; return `<td class="${i === now ? "now " : ""}${o != null && o === best[i] ? "flag" : ""}">${o == null ? "" : overShort(o)}</td>`; }).join("")}${total ? `<td class="sum">${r.over.some((x) => x != null) ? overShort(r.over.reduce((a, b) => a + (b || 0), 0)) : ""}</td>` : ""}</tr>`).join("")}</tbody></table>`;
}
/* Where each person is on the nine. */
const mapHtml = (at) => `<ol class="map" aria-label="Where each of you is">${Array.from({ length: 9 }, (_, i) => `<li><span class="map__at">${at.map((h, j) => (h === i ? mark(PEOPLE[j]) : "")).join("")}</span><span class="map__n">${i + 1}</span></li>`).join("")}</ol>`;
const hud = (hole, par, over) => `<header class="hud"><button class="quiet" type="button" aria-label="Pause">${'<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M6 4v12M14 4v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'}</button><dl><div><dt>Hole</dt><dd id="hole">${hole}</dd></div><div><dt>Par</dt><dd id="par">${par}</dd></div><div><dt>Over par</dt><dd id="over">${over}</dd></div></dl></header>`;

/* A hole with the others' balls on it, where they came down. */
function course(host, p, hole, n, balls) {
  const links = createLinks(host, { own: ownOf(p), reduced: calm }), over = document.createElement("div");
  over.className = "balls";
  const lay = () => {
    links.resize(host.clientWidth, host.clientHeight, Math.min(2, devicePixelRatio || 1)); links.hole(hole, n); links.step(0.016); links.still(); host.append(over);
    const { h, S } = links.size, spots = {}; over.replaceChildren(...balls.map(([q, o]) => {
      const [x, y] = links.land(o), key = Math.min(3, o), k = (spots[key] = (spots[key] || 0) + 1) - 1, e = document.createElement("span");
      e.className = "ball" + (o > 2 ? " ball--sea" : ""); e.style.cssText = `left:${(x + (o === 0 ? 0 : k * 15)) * S}px;top:${h + (y - 4 - (o === 0 ? k * 13 : 0)) * S}px;--c:${q.color}`; e.innerHTML = mark(q); e.title = `${q.name}: ${resultName(o)}`; return e;
    }));
  };
  lay(); setTimeout(() => links.still(), 200); setTimeout(() => links.still(), 700); setTimeout(() => links.still(), 1500);
  let was = 0; addEventListener("resize", lay);
  const loop = (t) => { const dt = Math.min(0.05, (t - was) / 1000 || 0); was = t; if (!document.hidden) { links.step(dt); links.draw(); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return links;
}

/* One hole, typed by the game's rules. */
function playHole(links, text, { onEnd = () => {}, base = 0, hole = 0 } = {}) {
  const box = document.getElementById("text"), field = document.getElementById("field"); let chars = [...text], pos = 0, err = null, strokes = 0, slips = 0, last = 0, done = false;
  const paint = () => { box.innerHTML = chars.map((c, i) => `${i === pos && err !== null ? `<b class="bad">${esc(err === " " ? "\u00a0" : err)}</b>` : ""}<span class="${i < pos ? "done" : i === pos && err === null ? "cur" : ""}">${esc(c)}</span>`).join(""); const o = Math.max(0, strokes - pos); document.getElementById("strokes").textContent = `Strokes ${strokes}`; const ov = document.getElementById("over"); if (ov) ov.textContent = base + o ? `+${base + o}` : "Even"; };
  const key = (c) => {
    if (done) return;
    if (typesAs(c, chars[pos], true)) { if (err !== null) { err = null; strokes++; links.back(pos, Math.max(0, strokes - pos)); } slips = 0; const t = performance.now(), gap = last ? (t - last) / 1000 : 0; last = t; pos++; strokes++; links.key(pos, gap, chars[pos - 1] === " "); if (pos >= chars.length) { done = true; paint(); const o = strokes - chars.length; links.strike(o); setTimeout(() => onEnd(o, strokes), calm ? 200 : 1300); return; } }
    else { slips++; if (err === null) { err = c; links.wrong(pos); } }
    paint();
  };
  const back = () => { if (done) return; if (err === null && slips > 0) { slips--; return; } if (err === null && pos === 0) return; if (err !== null) { err = null; slips--; } else pos--; strokes++; links.back(pos, Math.max(0, strokes - pos)); paint(); };
  field.addEventListener("beforeinput", (e) => { e.preventDefault(); if (e.inputType === "deleteContentBackward") back(); else for (const c of e.data || "") key(c); });
  field.addEventListener("keydown", (e) => { if (e.key === "Backspace") { e.preventDefault(); back(); } });
  field.addEventListener("focus", () => root.classList.add("on")); field.addEventListener("blur", () => root.classList.remove("on"));
  document.querySelector(".line").addEventListener("click", () => field.focus());
  paint();
  return { again(t) { chars = [...t]; pos = 0; err = null; strokes = 0; slips = 0; last = 0; done = false; links.hole(hole, chars.length); paint(); field.focus(); } };
}
const lineHtml = `<label class="line"><input id="field" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type the text above"><span id="strokes">Strokes 0</span><span class="hint">Tap here, then type</span></label>`;

const boards = {
  start() {
    root.className = "page";
    root.innerHTML = `<main class="narrow"><p class="back">Games</p><h1>Typing Golf</h1><p class="lead">Nine short texts, in as few strokes as you can.</p>
      <div class="tabs" role="tablist">${["Short", "Long", "Daily", "Match"].map((t) => `<button type="button" role="tab" aria-selected="${t === "Match"}">${t}</button>`).join("")}</div>
      <p class="say">The same nine holes for two to four of you. The fewest strokes win.</p>
      <div class="rows">
        <button type="button" class="row" aria-pressed="true"><b>Anyone with the link</b><span>Waits seven days</span></button>
        <button type="button" class="row" aria-pressed="false"><b>A friend</b><span>${mark(PEOPLE[1])}Otter 21 ${mark(PEOPLE[2])}Fern 8, and 6 more</span></button>
        <button type="button" class="row" aria-pressed="false"><b>A camp</b><span>Everyone in it may play</span></button>
      </div>
      <button type="button" class="main">Start</button><button type="button" class="quiet wide">Copy the link and play later</button>
      <h2>Your matches</h2>
      <div class="rows"><button type="button" class="row"><b>${mark(PEOPLE[2])}Fern 8 has played</b><span>Your turn, 5 days left</span></button><button type="button" class="row"><b>${mark(PEOPLE[1])}Otter 21 won by 1 stroke</b><span>December 23</span></button></div></main>`;
    root.querySelectorAll(".rows").forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("[aria-pressed]"); if (b) g.querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  },
  two() {
    const mine = [0, 1, 0, 0, null, null, null, null, null], theirs = [0, 0, 2, 0, 1, null, null, null, null], text = TEXTS[4];
    root.className = "game"; root.innerHTML = `${hud("5 of 9", text.length, "+1")}<div class="scene" id="scene"></div><div class="under"><p class="text" id="text"></p>${lineHtml}<div id="card">${cardHtml([{ p: PEOPLE[0], over: mine }, { p: PEOPLE[1], over: theirs }], { now: 4 })}</div><p class="after" id="after" role="status">Otter 21's ball lies beside the cup. Par beats it.</p></div>`;
    const links = course(document.getElementById("scene"), PEOPLE[0], 4, text.length, [[PEOPLE[1], 1]]);
    const play = playHole(links, text, { base: 1, hole: 4, onEnd(o) {
      const now = mine.slice(); now[4] = o; document.getElementById("card").innerHTML = cardHtml([{ p: PEOPLE[0], over: now }, { p: PEOPLE[1], over: theirs }], { now: 4 });
      const say = o === 0 ? "Par. The flag of this hole is yours." : o === 1 ? "One over, as Otter 21. The hole is shared." : `${resultName(o)}. The flag is Otter 21's.`;
      document.getElementById("after").innerHTML = `${say} <button type="button" class="quiet" id="again">Play it again</button>`; document.getElementById("again").onclick = () => { document.getElementById("card").innerHTML = cardHtml([{ p: PEOPLE[0], over: mine }, { p: PEOPLE[1], over: theirs }], { now: 4 }); document.getElementById("after").textContent = "Otter 21's ball lies beside the cup. Par beats it."; play.again(text); };
    } });
  },
  four() {
    const rows = [[0, 1, 0, 0, 0, null], [0, 0, 1, 0, 1, 2, 0, null], [1, 0, 0, null], [0, 0, 2, 1, 0, 0, null]].map((o, i) => ({ p: PEOPLE[i], over: Array.from({ length: 9 }, (_, j) => (o[j] === undefined ? null : o[j])) })), text = TEXTS[5];
    root.className = "game"; root.innerHTML = `${hud("6 of 9", text.length, "+1")}<div class="scene" id="scene">${mapHtml([5, 7, 3, 6])}</div><div class="under"><p class="text" id="text"></p>${lineHtml}${cardHtml(rows, { now: 5 })}<p class="after">Each of you plays at your own pace.</p></div>`;
    const map = root.querySelector(".map"), links = course(document.getElementById("scene"), PEOPLE[0], 5, text.length, [[PEOPLE[1], 2], [PEOPLE[3], 0]]); document.getElementById("scene").append(map);
    playHole(links, text, { base: 1, hole: 5 });
  },
  wait() {
    const rows = [[0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 1, 2, 0, 0, 1], [1, 0, 0, 0, 0, 0, null], [0, 0, 2, 1, 0, 0, 0, 0, null]].map((o, i) => ({ p: PEOPLE[i], over: Array.from({ length: 9 }, (_, j) => (o[j] === undefined ? null : o[j])) })), text = "Waste not, want not.";
    root.className = "game"; root.innerHTML = `<header class="hud"><button class="quiet" type="button">Leave</button><dl><div><dt>Practice green</dt><dd>Nothing here counts</dd></div></dl></header><div class="scene" id="scene">${mapHtml([-1, -1, 6, 8])}</div><div class="under"><p class="text" id="text"></p>${lineHtml}${cardHtml(rows)}<p class="after">${mark(PEOPLE[2])}Fern 8 is on hole 7, and ${mark(PEOPLE[3])}Slate 40 on hole 9.</p><div class="says"><button type="button" class="quiet">Good shot</button><button type="button" class="quiet">Take your time</button></div></div>`;
    const map = root.querySelector(".map"), links = course(document.getElementById("scene"), PEOPLE[0], 1, text.length, []); document.getElementById("scene").append(map);
    const play = playHole(links, text, { hole: 1, onEnd: () => play.again(text) });
  },
  end2: () => end([[0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 2, 0, 1, 0, 0, 1, 0]], "You won by 2 strokes"),
  end4: () => end([[0, 1, 0, 0, 0, 1, 0, 1, 0], [0, 0, 1, 0, 1, 2, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 2, 1, 0, 0, 0, 0, 1]], "Fern 8 won by 1 stroke"),
  sky: () => sketch("Star Shooter", "One sky, and a ship each. A rock wears the color of whoever began its word.", (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#0c1130"); s.addColorStop(1, "#3a3f7a"); g.fillStyle = s; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + (i % 5) * 0.14})`; g.fillRect((i * 97.3) % W, (i * 53.7) % (H * 0.8), 1.6, 1.6); }
    const words = [["harbor", 0.12, 0.22, 0], ["quiet", 0.34, 0.4, -1], ["lantern", 0.55, 0.16, 2], ["ox", 0.72, 0.46, 3], ["meadow", 0.9, 0.24, -1], ["bridge", 0.2, 0.56, 1]]; g.font = "600 15px Inter, sans-serif"; g.textAlign = "center";
    for (const [w, x, y, p] of words) { const X = x * W * 0.92 + W * 0.04, Y = y * H, r = 20; g.fillStyle = "#8d7f86"; g.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, q = r * (0.82 + ((i * 7) % 4) * 0.09); g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.fill(); if (p >= 0) { g.strokeStyle = inkOf(PEOPLE[p]); g.lineWidth = 4; g.stroke(); g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(shipX(p, W), H - 52); g.lineTo(X, Y + r); g.stroke(); g.setLineDash([]); } plate(g, w, X, Y + r + 16); }
    PEOPLE.forEach((p, i) => { const X = shipX(i, W), Y = H - 34; g.fillStyle = "#e9edf5"; g.beginPath(); g.moveTo(X, Y - 26); g.lineTo(X + 17, Y + 12); g.lineTo(X, Y + 5); g.lineTo(X - 17, Y + 12); g.fill(); g.fillStyle = inkOf(p); g.beginPath(); g.arc(X, Y - 4, 5, 0, 7); g.fill(); });
  }),
  storm: () => sketch("Punctuation Storm", "One storm over a coast of houses. Clear the cloud over your own, or help beside you.", (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#3c4358"); s.addColorStop(1, "#8c93a3"); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = "#33606c"; g.fillRect(0, H * 0.72, W, H); g.fillStyle = "#5d7a4c"; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.8); g.quadraticCurveTo(W / 2, H * 0.72, W, H * 0.8); g.lineTo(W, H); g.fill();
    const lines = ["Well, then?", "Yes; no.", "\u201cStay,\u201d she said.", "Now!"]; g.textAlign = "center"; g.font = "600 14px Inter, sans-serif";
    function cloud(i) { const X = shipX(i, W); g.fillStyle = i === 2 ? "#5a5f73" : "#4a4f63"; for (const [dx, dy, r] of [[-34, 0, 22], [0, -12, 30], [34, 0, 22], [0, 8, 24]]) { g.beginPath(); g.arc(X + dx * Math.min(1, W / 700), H * (0.22 + (i % 2) * 0.14) + dy, r, 0, 7); g.fill(); } } for (const i of [0, 1, 2, 3]) cloud(i); PEOPLE.forEach((p, i) => { const X = shipX(i, W), Y = H * 0.82, hh = 34; plate(g, lines[i], Math.max(48, Math.min(W - 40, X)), H * (0.22 + (i % 2) * 0.14) + 44); g.strokeStyle = "rgba(230,238,255,.6)"; g.lineWidth = 1.4; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(X - 28 + k * 8, H * 0.52 + (k % 3) * 12); g.lineTo(X - 34 + k * 8, H * 0.6 + (k % 3) * 12); g.stroke(); } g.fillStyle = "#e8dcc4"; g.fillRect(X - 22, Y - hh, 44, hh); g.fillStyle = inkOf(p); g.beginPath(); g.moveTo(X - 28, Y - hh); g.lineTo(X, Y - hh - 22); g.lineTo(X + 28, Y - hh); g.fill(); g.fillStyle = "#ffd873"; g.fillRect(X - 7, Y - 24, 14, 13); });
  }),
  baskets: () => sketch("Catch the Word", "Two baskets under one orchard. What falls between you goes to whoever ends its word first.", (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "#a9d3e6"); s.addColorStop(1, "#f3ead0"); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = "#8fb35c"; g.fillRect(0, H * 0.8, W, H); g.textAlign = "center"; g.font = "600 15px Inter, sans-serif";
    for (const x of [0.2, 0.5, 0.8]) { const X = x * W; g.fillStyle = "#7a5238"; g.fillRect(X - 9, H * 0.36, 18, H * 0.46); g.fillStyle = "#5c8a48"; for (const [dx, dy, r] of [[-48, 0, 40], [0, -22, 52], [48, 0, 40], [0, 18, 44]]) { g.beginPath(); g.arc(X + dx * Math.min(1, W / 620), H * 0.26 + dy, r * Math.min(1, W / 520), 0, 7); g.fill(); } }
    for (const [w, x, y, c] of [["orchard", 0.22, 0.52, 0], ["barrel", 0.5, 0.6, -1], ["window", 0.79, 0.48, 1]]) { const X = x * W, Y = y * H; g.fillStyle = "#c8402f"; g.beginPath(); g.arc(X, Y, 13, 0, 7); g.fill(); if (c >= 0) { g.strokeStyle = inkOf(PEOPLE[c]); g.lineWidth = 4; g.stroke(); } plate(g, w, X, Y + 30); }
    [0, 1].forEach((i) => { const X = W * (i ? 0.79 : 0.22), Y = H * 0.94; g.fillStyle = "#b98a4e"; g.beginPath(); g.moveTo(X - 38, Y - 30); g.lineTo(X + 38, Y - 30); g.lineTo(X + 28, Y); g.lineTo(X - 28, Y); g.fill(); g.strokeStyle = inkOf(PEOPLE[i]); g.lineWidth = 5; g.beginPath(); g.moveTo(X - 40, Y - 30); g.lineTo(X + 40, Y - 30); g.stroke(); });
  }),
};
const inkOf = (p) => p.paint || p.color;
const shipX = (i, W) => W * (0.14 + i * 0.24);
function plate(g, w, x, y) { const l = g.measureText(w).width / 2 + 8; g.fillStyle = "#fffdf6"; g.beginPath(); g.roundRect(x - l, y - 12, l * 2, 23, 5); g.fill(); g.fillStyle = "#1b1713"; g.fillText(w, x, y + 5); }
function sketch(title, say, paint) {
  root.className = "page"; root.innerHTML = `<main class="sketch"><h1>${title}</h1><p class="lead">${say}</p><canvas></canvas></main>`; const c = root.querySelector("canvas"), k = Math.min(2, devicePixelRatio || 1);
  const go = () => { const w = c.clientWidth, h = c.clientHeight; c.width = w * k; c.height = h * k; const g = c.getContext("2d"); g.scale(k, k); paint(g, w, h); }; go(); addEventListener("resize", go); document.fonts.ready.then(go);
}
/* The green with everybody on it: the best holds the flag. */
function end(overs, line) {
  const rows = overs.map((o, i) => ({ p: PEOPLE[i], over: o, sum: o.reduce((a, b) => a + b, 0) })).sort((a, b) => a.sum - b.sum);
  root.className = "page"; root.innerHTML = `<main class="end"><canvas class="green" role="img" aria-label="The ninth green, with all of you on it"></canvas><h1>${line}</h1>${cardHtml(rows)}<p class="after">A flag marks a hole taken alone.</p><div class="acts"><button type="button" class="main">New match</button><button type="button" class="quiet wide">Play these holes for practice</button></div></main>`;
  const c = root.querySelector("canvas"), k = Math.min(2, devicePixelRatio || 1), host = document.createElement("div");
  const go = () => {
    const w = c.clientWidth, h = c.clientHeight, W = Math.round(w * 2.2), H = Math.round(h * 2.2); host.style.cssText = `position:fixed;left:-9999px;top:0;width:${W}px;height:${H}px`; document.body.append(host); host.replaceChildren();
    const links = createLinks(host, { own: ownOf(PEOPLE[0]), reduced: true }); links.resize(W, H, 1); links.hole(dark ? 7 : 0, 20); links.step(0.016);
    const all = links.whole(1), o = links.scene(), { S } = links.size, cw = w * (w > 600 ? 0.66 : 1.02 * Math.max(1, S / 1.1)), ch = cw * h / w, gx = o.gx * S, gy = H + (o.gy) * S;
    c.width = w * k; c.height = h * k; const g = c.getContext("2d"), x0 = Math.min(W - cw, gx - cw * 0.5), y0 = Math.max(0, gy - ch * 0.8), q = (w * k) / cw; g.drawImage(all, x0, y0, cw, ch, 0, 0, w * k, h * k);
    const L = o.L, n = rows.length, X = (gx - x0) * q, Y = (gy - y0) * q, step = Math.min((w * k) / (n + 0.6), h * k * (n > 2 ? 0.44 : 0.62)), size = Math.min(1.5 * k * 0.62, (step / 150));
    rows.map((r, i) => [r, X + (i - (n - 1) / 2) * step]).reverse().forEach(([r, x], j) => { const best = r === rows[0], gg = makeGolfer({ L, own: ownOf(r.p) }); gg.draw(g, x, Y + (best ? 10 : 2) * k, size * (best ? 1.12 : 1), { q: 0, f: best ? 1 : 0, face: best ? "grin" : "original", joy: 0, t: 0, reduced: true }); });
    host.remove();
  };
  go(); [250, 800, 1600].forEach((t) => setTimeout(go, t)); addEventListener("resize", go);
}

addEventListener("hashchange", () => location.reload());
loadDepotItems(PEOPLE.flatMap((p) => p.worn)).catch(() => {}).then(() => (boards[name] || boards.two)());
