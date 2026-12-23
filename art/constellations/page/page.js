/* The sketch: a start, a figure typed, its card, and the chart. */
import { shellSounds } from "../../../src/assets/js/fx/shell-sound.js";
import { createHeavens } from "./heavens.js";
import { drawChart } from "./chart.js";
import { FIGURES } from "./sky.js";
import { STORIES, SOURCES } from "./stories.js";
const $ = (id) => document.getElementById(id), body = document.body, FIG = Object.fromEntries(FIGURES.map((f) => [f.con, f])), quiet = matchMedia("(prefers-reduced-motion: reduce)");
let less = quiet.matches, sound = true, ctx = null, loud = null, soft = null, sky = null, story = STORIES[0], line = 0, pos = 0, slips = 0, wrong = 0, keys = 0, began = 0, cards = 0, missed = new Set(), clears = [], done = false;
const store = (() => { let v = {}; try { v = JSON.parse(localStorage.getItem("star-by-star")) || {}; } catch {} return { get: () => v, put(c, r) { const w = v[c]; v[c] = { clear: Math.max(r.clear, w?.clear || 0), wpm: Math.max(r.wpm, w?.wpm || 0) }; try { localStorage.setItem("star-by-star", JSON.stringify(v)); } catch {} return w; } }; })();
const state = (s) => { body.dataset.state = s; };

/* ---- sound: a bell for each star, a climb of small notes for its words ---- */
function hear() { if (!sound) return null; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); loud = loud || shellSounds(ctx, { width: innerWidth, level: 0.3 }); soft = soft || shellSounds(ctx, { width: innerWidth, level: 0.12 }); return ctx.currentTime + 0.01; } catch { return null; } }
function hush() { for (const m of [loud, soft]) if (m) m.stop(); loud = soft = null; }
const bell = (mags, x) => ({ kind: "constellation", lift: 0, x, stars: mags.map((m) => [0, 0, m]) });
const say = { rise(x) { const t = hear(); if (t != null) soft.add({ kind: "shell", x, lift: 0.7, loud: 0, life: 1 }, t); }, word(i, n, x) { const t = hear(); if (t != null) soft.add(bell([4.2 - (i / Math.max(1, n)) * 2.6], x), t); }, slip(x) { const t = hear(); if (t != null) soft.add({ kind: "spray", x, voices: ["thump"], loud: 0.16 }, t); }, star(m, x) { const t = hear(); if (t == null) return; soft.add({ kind: "shell", x, bare: true, lift: 0, loud: 0.3, pitch: 1.3, life: 1 }, t); loud.add(bell([m], x), t); }, whole(ms) { const t = hear(); if (t != null) loud.add(bell(ms, innerWidth / 2), t + 0.75); } };

/* ---- the sky ---- */
const letters = (s) => s.lines.map(([l]) => FIG[s.con].stars.findIndex((v) => v[4] === l));
function raise() { if (sky) sky.remove(); sky = createHeavens($("sky"), { reduced: less }); }
function display(s, cs, all = true) { story = s; sky.open(FIG[s.con], letters(s)); sky.show(cs || s.lines.map(() => 1), all); }
let last = 0; function frame(n) { requestAnimationFrame(frame); if (window.__hold) { last = n; return; } const dt = Math.min(0.05, (n - last) / 1000 || 0.016); last = n; if (body.dataset.state === "chart" || document.hidden || scrollY > innerHeight) return; sky.step(dt); }
new ResizeObserver(() => { const b = $("sky"); if (sky && b.clientWidth && b.clientHeight && (sky.size.w !== b.clientWidth || sky.size.h !== b.clientHeight)) sky.resize(b.clientWidth, b.clientHeight); }).observe($("sky"));
/* With a keyboard on the screen, the game takes what is left; where the page
   is not told of the keyboard, it stays in the upper part. */
function fit() { const g = $("game"), v = window.visualViewport, touch = matchMedia("(pointer: coarse)").matches; if (body.dataset.state === "play" && touch) { g.style.height = `${Math.round(Math.min(v ? v.height : innerHeight, screen.height * 0.6))}px`; g.style.marginTop = v ? `${Math.max(0, v.offsetTop)}px` : ""; } else { g.style.height = g.style.marginTop = ""; } }
if (window.visualViewport) { visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }

/* ---- typing ---- */
const fold = (c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'");
function paint() {
  const text = story.lines[line]?.[1]; if (!text) { $("words").textContent = ""; $("after").textContent = ""; $("count").textContent = ""; return; }
  let i = 0; $("words").innerHTML = text.split(" ").map((w) => { const s = `<span>${[...w, " "].map((c) => { const k = i++, cls = k < pos ? "d" : k === pos ? "n" : ""; return c === " " && k !== pos ? "" : `<i class="${cls}">${c === " " ? (k < text.length ? "&nbsp;" : "") : c}</i>`; }).join("")}</span>`; return s; }).join("");
  $("after").textContent = story.lines[line + 1]?.[1] || ""; $("count").textContent = `${line} of ${story.lines.length} stars`;
}
/* The sky keeps one size through a round: the line and the next one are given
   the room of the longest line there is. */
let roomFor = 0;
function room() { const wide = $("typing").clientWidth; if (!wide || roomFor === wide + story.con) return; roomFor = wide + story.con; for (const [id, skip] of [["words", 0], ["after", 1]]) { const el = $(id), was = el.innerHTML; let tall = 0; el.style.minHeight = "0"; for (const [, text] of story.lines.slice(skip)) { el.innerHTML = id === "words" ? text.split(" ").map((w) => `<span>${w}&nbsp;</span>`).join("") : text; tall = Math.max(tall, el.offsetHeight); } el.style.minHeight = `${tall}px`; el.innerHTML = was; } }
addEventListener("resize", () => { if (body.dataset.state === "play") room(); });
function play(s) { story = s; line = pos = slips = wrong = keys = began = 0; missed = new Set(); clears = []; done = false; clearTimeout(cards); state("play"); scrollTo(0, 0); room(); fit(); sky.open(FIG[s.con], letters(s)); $("words").classList.remove("no"); paint(); $("key").value = ""; $("key").focus({ preventScroll: true }); hear(); }
const across = () => { const p = sky.starAt(Math.min(line, story.lines.length - 1)); return p ? p[0] : innerWidth / 2; };
function press(ch) {
  const text = story.lines[line]?.[1]; if (!text || done) return;
  if (pos === 0 && ch === " ") return; /* a space after a full stop costs nothing */
  if (!began) began = performance.now(); keys++;
  if (fold(ch) !== fold(text[pos])) { wrong++; if (!missed.has(pos)) { missed.add(pos); slips++; } $("words").classList.add("no"); sky.slip(); say.slip(across()); return; }
  $("words").classList.remove("no"); if (pos === 0) say.rise(across()); pos++; sky.lift(pos / text.length);
  const words = text.split(" ").length;
  if (pos === text.length) {
    const clear = [1, 0.6, 0.35, 0.12][Math.min(3, slips)], x = across(), st = sky.place(clear); say.star(st[2], x); clears.push(clear); line++; pos = 0; slips = 0; missed = new Set();
    if (line === story.lines.length) over();
  } else if (text[pos] === " ") { sky.word(); say.word(text.slice(0, pos).split(" ").length, words, across()); }
  paint();
}
$("key").addEventListener("beforeinput", (e) => { e.preventDefault(); if (e.data) for (const c of e.data) press(c); });
$("key").addEventListener("input", () => { $("key").value = ""; });
$("key").addEventListener("keydown", (e) => { if (e.key === "Escape") home(); });

/* ---- the end ---- */
const later = () => { const i = STORIES.indexOf(story), got = store.get(); for (let k = 1; k <= STORIES.length; k++) { const s = STORIES[(i + k) % STORIES.length]; if (!got[s.con]) return s; } return STORIES[(i + 1) % STORIES.length]; };
const nameOf = (s) => FIG[s.con].name, inLine = (n) => n.replace(/^The /, "the ");
function over() {
  done = true; const mins = Math.max(0.001, (performance.now() - began) / 60000), chars = story.lines.reduce((a, l) => a + l[1].length, 0), r = { wpm: Math.round(chars / 5 / mins), acc: Math.round((100 * chars) / keys), clear: clears.filter((c) => c === 1).length }, was = store.put(story.con, r);
  sky.finish(); say.whole(story.lines.map(([l]) => FIG[story.con].stars.find((s) => s[4] === l)[2]));
  cards = setTimeout(() => card(r, was), less ? 500 : 2600);
}
function card(r, was) {
  const n = story.lines.length; $("name").textContent = nameOf(story); $("tale").innerHTML = story.after;
  $("nums").innerHTML = `<b>${r.wpm} wpm</b>, <b>${r.acc}%</b> accuracy, <b>${r.clear} of ${n}</b> stars clear${was && r.wpm > was.wpm ? ". A personal best" : was ? `. Best: ${was.wpm} wpm` : ""}`;
  const s = later(); $("on").textContent = `Next: ${inLine(nameOf(s))}`; $("on").onclick = () => play(s); $("key").blur(); state("end"); fit(); setTimeout(() => { if (body.dataset.state === "end") $("on").focus({ preventScroll: true }); }, 700);
}
function home() { clearTimeout(cards); $("key").blur(); state("start"); fit(); const s = story; display(s); $("go").textContent = `Start with ${inLine(nameOf(s))}`; }
$("go").onclick = () => play(story); $("again").onclick = () => play(story); $("leave").onclick = home;
$("sound").onclick = () => { sound = !sound; if (!sound) hush(); $("sound").setAttribute("aria-pressed", String(sound)); };
$("less").onclick = () => { less = !less; $("less").setAttribute("aria-pressed", String(less)); $("src").innerHTML = Object.values(SOURCES).map(([n, u]) => `<li>${n}. <a href="${u}">${u.replace("https://", "")}</a></li>`).join("");
new MutationObserver(() => { if (body.dataset.state === "chart") chart(given); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

raise(); display(story); }; $("less").setAttribute("aria-pressed", String(less));

/* ---- the chart ---- */
const dark = () => getComputedStyle(document.documentElement).colorScheme === "dark" || (getComputedStyle(document.documentElement).colorScheme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
let maps = [], given = null;
function chart(got = store.get()) {
  given = got;
  state("chart"); scrollTo(0, 0); const wide = $("maps").clientWidth, size = Math.floor(innerWidth > 760 ? (wide - 22) / 2 : Math.min(wide, 640)), n = Object.keys(got).length;
  maps = [["north", 1], ["south", -1]].map(([id, side]) => { const m = drawChart($(id), { size, side, dark: dark(), found: got, next: STORIES.map((s) => s.con), dpr: Math.min(2, devicePixelRatio || 1) }); $(id).onclick = (e) => { const f = m.at(e.offsetX, e.offsetY); if (f) tell(f, got); }; return m; });
  $("found").textContent = `${n} of ${FIGURES.length} found. ${FIGURES.length - n} still faint.`;
  $("all").innerHTML = STORIES.map((s) => `<li><button data-con="${s.con}"><span>${nameOf(s)}</span><small>${got[s.con] ? `${got[s.con].clear} of ${s.lines.length} clear` : `${s.lines.length} stars`}</small></button></li>`).join("");
}
function tell(f, got) { const s = STORIES.find((v) => v.con === f.con); $("said").innerHTML = s ? `<span>${f.name}${got[f.con] ? `, ${got[f.con].wpm} wpm at best` : ""}</span><button class="go" data-con="${f.con}">Type it</button>` : `${f.name}. Its story is not written yet.`; }
$("chart").addEventListener("click", (e) => { const b = e.target.closest("[data-con]"); if (b) play(STORIES.find((s) => s.con === b.dataset.con)); });
document.querySelectorAll("[data-chart]").forEach((b) => (b.onclick = () => chart())); $("back").onclick = home; addEventListener("resize", () => { if (body.dataset.state === "chart") chart(given); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (body.dataset.state === "chart") chart(given); });

$("src").innerHTML = Object.values(SOURCES).map(([n, u]) => `<li>${n}. <a href="${u}">${u.replace("https://", "")}</a></li>`).join("");

$("go").textContent = `Start with ${inLine(nameOf(story))}`; raise(); display(story); requestAnimationFrame(frame);
/* For the pictures and the measurements. */
window.__s = { STORIES, FIG, play: (c) => play(STORIES.find((s) => s.con === c)), press, chart, card: (r) => { clearTimeout(cards); card(r); }, display: (c, cs, all) => display(STORIES.find((s) => s.con === c), cs, all), get sky() { return sky; }, get story() { return story; }, state, fit, set(c) { story = STORIES.find((s) => s.con === c); }, over: () => done };
