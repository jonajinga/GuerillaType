/* One show for several people, to be looked at and played (plans/games-together.md,
   section 5, shape A). One simulation drives two pictures of the same sky, a
   computer's and a phone's. Whoever types here takes a stand; the rest are played. */
import { createShow } from "../../../src/assets/js/games/fireworks-show.js";
import { shellFor, SHELL, NIGHT_COLORS, C } from "../../../src/assets/js/games/fireworks-shells.js";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";

const LINES = ["Gulls settle on the wall and fold their wings.", "The ferry comes in with all its lamps lit.", "Somebody waves from the end of the pier.", "Ropes creak while the tide goes out again.", "A small boat follows the large one home.", "The baker has brought a tray of warm rolls.", "Children count the lights along the shore.", "The water keeps a copy of every spark."];
/* Each stand: its place on the ground, its color, and its flag's own shape. */
const FLAGS = ["M0 0H26L20 7L26 14H0Z", "M0 0L28 7L0 14Z", "M0 0H24V14H0Z", "M0 0H16A7 7 0 0 1 16 14H0Z"], COLORS = [C.GOLD, C.BLUE, C.ROSE, C.GREEN], PACES = [46, 62, 38, 74];
const AT = { 1: [0.5], 2: [0.28, 0.72], 3: [0.18, 0.5, 0.82], 4: [0.13, 0.38, 0.62, 0.87] };
const css = (i) => `rgb(${NIGHT_COLORS[COLORS[i]].join(" ")})`;
const flag = (i, tall = 14) => `<svg viewBox="0 -1 29 16" width="${tall * 1.8}" height="${tall}" aria-hidden="true"><path d="${FLAGS[i]}" fill="${css(i)}" stroke="#10131d" stroke-width="1.4"/>${i === 2 ? '<path d="M0 7H24" stroke="#10131d" stroke-width="3"/>' : ""}</svg>`;

export function together(root, places) {
  let n = 3, place = "harbor", seats = [], shows = [], held = [], lastLand = -9, rings = -9, t = 0, done = [], off = 0, phase = "typing", raf = 0, before = 0, seen = true, mine = false, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = mulberry32(41), $ = (q) => root.querySelector(q), say = (s) => { $(".tg-said").textContent = s; };
  root.innerHTML = `<div class="row"><span role="group" aria-label="People">${[2, 3, 4].map((v) => `<button data-n="${v}" aria-pressed="${v === n}">${["", "", "Two", "Three", "Four"][v]}</button>`).join("")}</span><span role="group" aria-label="Place">${["harbor", "square", "volcano", "village"].map((v) => `<button data-p="${v}" aria-pressed="${v === place}">${places[v].name}</button>`).join("")}</span><button class="tg-off go">Set it off</button><button class="tg-ring">All at once</button><button class="tg-end">The finale</button></div>
    <p class="tg-said" role="status">Three people are typing. Type your own line to take the first stand.</p>
    <div class="tg-two">${["computer", "phone"].map((v) => `<figure class="one tg-${v}"><div class="tg-sky" role="img" aria-label="The shared sky on a ${v}"></div><div class="tg-held"><span class="tg-mix"></span><b></b></div><div class="tg-mine"></div><div class="tg-rest"></div><figcaption>${v === "phone" ? "A small phone" : "A computer"}</figcaption></figure>`).join("")}</div>
    <input class="tg-type" aria-label="Type your line" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
  const boxes = [...root.querySelectorAll(".tg-sky")];

  /* Nobody is given the line another has. */
  const next = () => { const free = LINES.filter((v) => !seats.some((s) => s.line === v)); return free[Math.floor(rand() * free.length)]; };
  let dealt = 0;
  function deal() {
    dealt++;
    seats = AT[n].map((x, i) => ({ i, x, pace: PACES[i], line: LINES[(i * 2 + dealt) % 8], at: 0, chain: 0, last: -9 }));
    for (const b of boxes) { b.querySelectorAll(".tg-stand").forEach((e) => e.remove()); for (const s of seats) b.insertAdjacentHTML("beforeend", `<span class="tg-stand${s.i ? "" : " is-me"}" style="left:${s.x * 100}%">${flag(s.i, s.i ? 13 : 19)}</span>`); }
    held = []; done = []; phase = "typing"; lines();
  }
  function build() { for (const s of shows) s.remove(); shows = boxes.map((b) => { const s = createShow(b, { place: places[place], id: place, reduced }); return s; }); deal(); }
  const tell = (kind, o) => shows.forEach((s) => s.tell(kind, { ...o }));

  /* A word landed: up from its own stand, in its own color, to open over it. */
  function land(s, word) {
    let id = shellFor(word, { chain: 0, place, rand, seen: new Set() }).id; if (!SHELL[id] || ["ground", "stars"].includes(SHELL[id].group) || id === "keycap") id = ["peony", "dahlia", "chrysanthemum", "two-hoops"][Math.floor(rand() * 4)];
    const wide = 0.32 / n, c = COLORS[s.i], colors = [c, C.WHITE, c]; done.push({ id, word: word.replace(/[^A-Za-z]/g, ""), colors });
    tell("throw", { id, x: Math.max(0.08, Math.min(0.92, s.x + (rand() - 0.5) * wide)), y: 0.2 + rand() * 0.22, from: s.x, trail: c, colors, size: n > 3 ? 0.66 : 0.76, held: true, seed: Math.floor(rand() * 1e9), lead: 0.5 });
    held.push(s.i); s.last = t; lastLand = t;
    if (seats.every((q) => t - q.last < 0.9) && t - rings > 9) ring();
    lines();
  }
  /* Everyone's word inside one breath: a ring for each, in one middle. */
  function ring() { rings = t; tell("rings", { stands: seats.map((s) => [s.x, COLORS[s.i]]), held: true, seed: 11 }); say("Everyone at once: a ring for each, one in another."); }
  function setOff() { if (!held.length || phase !== "typing") return; tell("off", {}); shows.forEach((s) => s.cheer(1.4)); say(`Set off: ${held.length} from everyone.`); held = []; off = t; lines(); }
  function finale() { if (phase !== "typing") return; tell("off", {}); held = []; phase = "finale"; let long = 0; for (const s of shows) long = Math.max(long, s.tell("finale", { typed: done.length > 3 ? done.slice(-14) : [{ id: "peony", word: "together", colors: [C.GOLD, C.WHITE, C.GOLD] }], seed: Math.floor(rand() * 1e9), stands: seats.map((s) => [s.x, [COLORS[s.i], C.WHITE, COLORS[s.i]]]) }) || 0); say("The ground opens from every stand, and the word is everyone's, so it is gold."); off = t + long + 1; lines(); }

  /* The lines: one's own large, the others' small on a computer, and on a
     phone only a flag and how far along it is. */
  function lines() {
    const text = (s) => { const ch = [...s.line], at = Math.min(ch.length, Math.floor(s.at)); return `<span class="d">${ch.slice(0, at).join("")}</span><span class="n">${ch[at] || " "}</span>${ch.slice(at + 1).join("")}`; };
    for (const f of root.querySelectorAll("figure")) {
      f.querySelector(".tg-mix").innerHTML = held.slice(-16).map((i) => `<i style="background:${css(i)}"></i>`).join(""); f.querySelector(".tg-held b").textContent = `${held.length} held`;
      f.querySelector(".tg-mine").innerHTML = `${flag(0, 16)}<span>${text(seats[0])}</span>`;
      f.querySelector(".tg-rest").innerHTML = seats.slice(1).map((s) => `<div>${flag(s.i, 12)}<span class="tg-text">${text(s)}</span><span class="tg-bar"><i style="width:${(s.at / s.line.length) * 100}%;background:${css(s.i)}"></i></span></div>`).join("");
    }
  }
  function go(s, by) { const was = Math.floor(s.at); s.at = Math.min(s.line.length, s.at + by); for (let i = was; i < Math.floor(s.at); i++) if (s.line[i] === " " || s.line[i] === ".") { const from = s.line.lastIndexOf(" ", i - 1) + 1; land(s, s.line.slice(from, i)); } if (s.at >= s.line.length) { s.line = next(); s.at = 0; } }
  function frame(now) {
    raf = 0; if (!seen || document.hidden) return; const dt = Math.min(0.05, (now - before) / 1000 || 0.016); before = now; t += dt;
    if (phase === "typing") { const was = seats.map((s) => Math.floor(s.at)).join(); for (const s of seats) if (!(mine && !s.i)) go(s, (s.pace * 5 * dt) / 60); if (held.length >= 6 + n * 2 && t - rings > 3.2) setOff(); if (was !== seats.map((s) => Math.floor(s.at)).join()) lines(); } else if (t > off) deal();
    for (const s of shows) s.step(dt); raf = requestAnimationFrame(frame);
  }
  const alive = () => { if (!raf && seen) { before = performance.now(); raf = requestAnimationFrame(frame); } };
  const type = $(".tg-type"); root.querySelectorAll(".tg-mine").forEach((e) => (e.onclick = () => type.focus({ preventScroll: true })));
  type.addEventListener("input", () => { const s = seats[0]; for (const ch of type.value) if (phase === "typing" && ch.toLowerCase() === (s.line[Math.floor(s.at)] || "").toLowerCase()) { if (!mine) { mine = true; say("The first stand is yours."); } s.at = Math.floor(s.at); go(s, 1); } type.value = ""; lines(); });
  root.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { n = +b.dataset.n; press("n", b); for (const s of shows) s.clear(); deal(); say(`${["", "", "Two", "Three", "Four"][n]} people are typing.`); }));
  root.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { place = b.dataset.p; press("p", b); shows.forEach((s) => s.go({ place: places[place] }, place)); }));
  const press = (g, b) => root.querySelectorAll(`[data-${g}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  $(".tg-off").onclick = setOff; $(".tg-ring").onclick = () => phase === "typing" && ring(); $(".tg-end").onclick = finale;
  new IntersectionObserver((v) => { seen = v[0].isIntersecting; alive(); }).observe(root); document.addEventListener("visibilitychange", alive);
  new ResizeObserver(() => shows.forEach((s, i) => { const b = boxes[i]; if (b.clientWidth && (s.stage.size.w !== b.clientWidth || s.stage.size.h !== b.clientHeight)) s.resize(b.clientWidth, b.clientHeight); })).observe(root);
  build(); alive(); window.__tg = { land: (i) => land(seats[i], "lantern"), ring, setOff, finale, get held() { return held.length; }, get phase() { return phase; }, get shows() { return shows; }, stop() { cancelAnimationFrame(raf); seen = false; } };
}
