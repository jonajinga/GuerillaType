/* The trial of the course: both games played through on one page, with the
   rules the site has now (games/pace, games/golf-rules.js, race-look.js) and
   the new stage, sounds, and endings. */
import { createRoad, STEP } from "../../../src/assets/js/games/course/road.js";
import { createLinks } from "../../../src/assets/js/games/course/links.js";
import { createTunes } from "../../../src/assets/js/games/course/tunes.js";
import { figureSvgWith } from "../../../lib/og/figure.js";
import { CARS } from "../../../src/assets/js/games/course/cars.js";
import { gamePicks } from "../../../src/assets/js/games/picks.js";
import { gameFolds } from "../../../src/assets/js/games/folds.js";
import { startToday, stopToday } from "./today.js";
import { outfitSvgWith } from "../../../lib/og/outfit-core.js";
import goggles from "../../../lib/og/depot-items/head-goggles.js";
import straw from "../../../lib/og/depot-items/head-straw.js";
import { loadWords, makePicker, typesLetter } from "../../../src/assets/js/games/words.js";
import { linesOf, chase } from "../../../src/assets/js/games/race-look.js";
import { NEXT_MS, pointsFor, resultName, overShort, overWords, course, wordStart } from "../../../src/assets/js/games/golf-rules.js";

const $ = (s, r = document) => r.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ITEMS = { "head-goggles": goggles, "head-straw": straw }, headOf = (o) => outfitSvgWith((id) => ITEMS[id], o);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, tunes = createTunes();
const RIVAL = { easy: "toad", medium: "boar", hard: "wolf", pro: "fox" };
const own = (worn) => ({ id: worn, who: "gorilla", figureOf: (o) => figureSvgWith(headOf, { who: "gorilla", band: "red", worn: [worn], ...o }) });
const GHOST = { easy: 40, medium: 60, hard: 80, pro: 100 };
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };

/* ---- what both games need: a stage, its keys, its clock ---- */
function desk(root, { frame, key, back, stop, size }) {
  const stage = $(".stage", root), cv = $(".scene", root), input = $(".keys", root); let raf = 0, last = 0, on = false, held = false;
  const loop = (t) => { if (!on) return; const dt = Math.min(0.25, Math.max(0, (t - last) / 1000)); last = t; frame(dt); if (on) raf = requestAnimationFrame(loop); };
  const me = {
    root, frame, stage, cv, input, get on() { return on; },
    run() { if (on) return; on = true; held = false; root.classList.remove("held"); last = performance.now(); raf = requestAnimationFrame(loop); },
    halt() { on = false; cancelAnimationFrame(raf); },
    hold() { if (!on || root.dataset.state !== "play") return; me.halt(); held = true; root.classList.add("held"); tunes.hold(true); },
    go() { if (!held) return; tunes.hold(false); me.run(); },
    fit() { const vv = visualViewport, room = (vv ? vv.height : innerHeight), narrow = innerWidth < 700, line = $(".line", root).offsetHeight || $(".over", root).offsetHeight || 90, typing = root.dataset.state === "play" && narrow, h = Math.round(Math.max(150, Math.min(narrow ? 420 : 560, room - line - (narrow ? 6 : 80), typing ? 9999 : 99999, narrow ? 9999 : root.clientWidth * 0.5))); stage.style.height = h + "px"; size(stage.clientWidth, h, devicePixelRatio || 1); },
  };
  input.addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey) return; if (e.key === "Escape") { e.preventDefault(); stop(); input.blur(); return; } if (e.key === "Backspace") { e.preventDefault(); if (held) me.go(); back(e.altKey); } else if ([...e.key].length === 1) { e.preventDefault(); if (held) { me.go(); return; } key(e.key); } });
  input.addEventListener("beforeinput", (e) => { if (!e.cancelable) return; e.preventDefault(); if (/^delete/.test(e.inputType)) back(false); else for (const ch of e.data || "") key(ch); });
  input.addEventListener("blur", () => me.hold()); input.addEventListener("focus", () => me.go());
  $(".line", root).addEventListener("pointerdown", (e) => { if (root.dataset.state === "play") { e.preventDefault(); input.focus({ preventScroll: true }); } });
  stage.addEventListener("pointerdown", (e) => { if (root.dataset.state === "play" && !e.target.closest("button")) { e.preventDefault(); input.focus({ preventScroll: true }); } });
  return me;
}
const begin = (d) => { stopToday(); for (const o of desks) if (o !== d && o.root.dataset.state === "play") o.stop(); d.root.dataset.state = "play"; d.input.value = ""; d.input.focus({ preventScroll: true }); d.fit(); const top = innerWidth < 700 ? d.stage.getBoundingClientRect().top + scrollY : d.root.getBoundingClientRect().top + scrollY - 8; scrollTo({ top, behavior: "instant" }); };
const desks = [];

/* ---- Typing Race ---- */
{
  const root = $("#race"), tapeEl = $(".text", root), hud = $(".speed", root); let road = null, mode = "easy", place = "coast", pool = null, text = "", chars = [], cursor = 0, ms = 0, clean = 0, streak = 0, wrongs = 0, lines = null, places = [], over = "", overAt = 0, shot = null, count = 0, bad = false, hudAt = 0, dim = [0, 0, 1], pace = 0;
  const ghostAt = () => Math.min(text.length, (ms / 1000) * ((GHOST[mode] * 5) / 60));
  const words = async () => { if (!pool) pool = await loadWords("race"); const pick = makePicker(pool.words, { useMissed: false, lang: pool.lang }); return Array.from({ length: 30 }, () => pick({ min: 2, max: 8 }) || "word").join(" "); };
  /* Whole lines of whole words: the one being typed and the next, and on a
     phone the one before as well. */
  const LINE = () => (innerWidth < 480 ? 32 : 40);
  function lay() {
    const w = tapeEl.clientWidth, fs = innerWidth < 480 ? 21 : 26, cw = Math.ceil(fs * 0.6); tapeEl.style.setProperty("--cw", cw + "px"); tapeEl.style.fontSize = fs + "px"; const cols = Math.max(8, Math.floor((w - 4) / cw)); tapeEl.cols = cols; const tape = tapeEl.firstElementChild; if (!tape) return;
    lines = linesOf(text, cols); tape.replaceChildren(...lines.map((from, i) => { const d = document.createElement("div"); d.append(...chars.slice(from, lines[i + 1] ?? chars.length)); return d; })); move();
  }
  function move() { const tape = tapeEl.firstElementChild, before = innerWidth < 480 ? 1 : 0; let at = 0; while (at < lines.length - 1 && cursor >= lines[at + 1]) at++; tape.style.transform = `translate3d(0,${-Math.max(0, at - before) * LINE()}px,0)`; }
  function paintText() { tapeEl.innerHTML = "<div class=tape></div>"; chars = [...text].map((c, i) => { const s = document.createElement("span"); s.textContent = c === " " ? "\u00a0" : c; if (!i) s.className = "cur"; return s; }); lay(); }
  const d = desk(root, {
    size(w, h, dpr) { dim = [w, h, dpr]; if (road) road.resize(w, h, dpr); lay(); }, stop,
    key(ch) {
      if (over || count > 0) return; const want = text[cursor], el = chars[cursor];
      if (!typesLetter(ch, want)) { if (!bad) streak = 0; bad = true; wrongs++; clean = 0; el.classList.add("bad"); road.wrong(); tunes.wrong(); return; }
      if (bad) el.classList.remove("bad"); el.className = "done"; cursor++; places.push([ms, cursor]); streak++; road.key(cursor); tunes.key((road.state.you - road.state.rival) / 900);
      if (cursor < text.length) chars[cursor].className = "cur"; move();
      if (want === " " || cursor === text.length) { clean = bad ? 0 : clean + 1; road.word(!bad && clean > 0); tunes.word(clean); if (clean && clean % 4 === 0) tunes.gull(); } bad = false;
      if (cursor === text.length) finish("won");
    },
    back() {},
    frame(dt) {
      if (count > 0) { const was = Math.ceil(count); count -= dt * 1.7; const now = Math.ceil(count); if (now !== was) { root.dataset.count = now > 0 ? now : ""; tunes.count(now <= 0); } road.step(dt, { you: 0, rival: 0 }); road.draw(); tunes.drive(0.05); return; }
      if (!over) ms += dt * 1000;
      const g = over === "won" ? Math.min(text.length, (overAt / 1000) * ((GHOST[mode] * 5) / 60)) : ghostAt(); road.step(dt, { you: cursor, rival: over === "lost" ? text.length : g }); pace += (Math.min(1, road.state.v / 620) - pace) * Math.min(1, dt * 4); tunes.drive(pace, road.state.near); road.draw();
      const t = performance.now(); if (t - hudAt > 250 && !over) { hudAt = t; hud.textContent = `${ms > 500 ? Math.round((cursor / 5) / (ms / 60000)) : 0} wpm`; }
      if (!over && g >= text.length) finish("lost");
      /* The photograph is taken as the first car crosses the line. */
      if (over && !shot && Math.max(road.state.you, road.state.rival) >= text.length * STEP + 44) { shot = road.photo(); tunes.shutter(); overT = 0; }
      if (over && shot) { overT += dt; if (overT > 1.7) end(); }
    },
  });
  let overT = 0; desks.push(Object.assign(d, { stop }));
  function finish(how) { over = how; overAt = ms; if (how === "won") { road.win(); tunes.won(); } else { road.lose(); tunes.lost(); } }
  async function prepare() { text = await words(); cursor = 0; road = createRoad(d.cv, { rival: { id: RIVAL[mode] }, chars: text.length, place, dark: isDark(), own: own("head-goggles"), reduced, onEvent: (e) => tunes.horn(e === "pass" ? 1.25 : CARS[RIVAL[mode]].honk, e === "pass" ? -0.2 : 0.3) }); paintText(); d.fit(); setTimeout(() => road && !d.on && road.draw(), 250); setTimeout(() => road && !d.on && road.draw(), 900); }
  function stop() { d.halt(); tunes.off(); root.dataset.state = "start"; root.classList.remove("held"); prepare(); }
  async function start() { tunes.on("race"); $(".end", root).hidden = true; if (over || cursor) await prepare(); ms = 0; places = []; clean = streak = wrongs = 0; over = ""; shot = null; bad = false; pace = 0; count = 3; root.dataset.count = 3; hud.textContent = "0 wpm"; begin(d); tunes.count(false); d.run(); }
  function end() {
    d.halt(); tunes.off(); root.dataset.state = "end"; const won = over === "won", N = text.length, secs = overAt / 1000, speed = (cursor / 5) / (secs / 60), c = chase({ places, ms: overAt, N, ghostPerMs: (GHOST[mode] * 5) / 60000, won }), name = CARS[RIVAL[mode]].name, e = $(".end", root), path = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(2)} ${(100 - y * 100).toFixed(2)}`).join("");
    e.innerHTML = `<div class="prints"><figure class="print" style="--a:-2deg"></figure></div><div class="told"><h3>${won ? "You won" : `${name} won`}</h3><p class="big">${speed.toFixed(1)} wpm</p><dl><div><dt>Time</dt><dd>${secs.toFixed(1)} s</dd></div><div><dt>${name}</dt><dd>${GHOST[mode]} wpm</dd></div><div><dt>Wrong keys</dt><dd>${wrongs}</dd></div></dl>${c ? `<svg class="chase" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${esc(c.say)}"><path class="g" d="${path(c.ghost)}"/><path class="y" d="${path(c.you)}"/></svg><p class="cap">${esc(c.line)}</p>` : ""}<button class="go" id="race-again">Race again</button></div>`;
    $(".print", e).append(shot); e.hidden = false; $("#race-again", e).onclick = start; if (innerWidth < 700) d.input.blur(); say(won ? "You won." : `${name} won.`); d.fit(); road.draw();
  }
  const rule = () => { $(".rule", root).textContent = `${CARS[RIVAL[mode]].name} types at ${GHOST[mode]} wpm.`; }; rule();
  const again = () => { if (root.dataset.state !== "play") { root.dataset.state = "start"; $(".end", root).hidden = true; prepare(); } };
  const picks = gamePicks(root); place = picks.now; gameFolds();
  $("#gx-picks").addEventListener("click", () => { place = picks.now; again(); });
  $("#gx-modes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; mode = b.dataset.mode; for (const x of $("#gx-modes").children) x.setAttribute("aria-pressed", String(x === b)); rule(); again(); });
  $(".start", root).onclick = start; prepare(); new MutationObserver(() => { if (root.dataset.state === "start") prepare(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (root.dataset.state === "start") prepare(); });
  window.__race = { whole: () => road.whole(undefined, 1), get text() { return text; }, get road() { return road; }, get cursor() { return cursor; }, get over() { return over; }, start, d };
}

/* ---- Typing Golf ---- */
{
  const root = $("#golf"), textEl = $(".text", root), info = $(".hole", root), card = $(".card", root), round = () => $("#golf-round").value.split("-").map(Number); let first = 1, HOLES = 9; const links = createLinks($(".scene", root), { own: own("head-straw"), reduced });
  const all = JSON.parse($("#gx-holes").textContent).short; let holes = [], h = -1, text = [], spans = [], pos = 0, err = null, strokes = 0, backs = 0, between = 0, done = [], lastAt = 0, t = 0, over = 0, prints = [], ended = false;
  links.on = (e) => { if (e === "strike") tunes.crack(); else { tunes[e](); prints[done.length - 1] = null; landed = 0; } }; let landed = -1;
  const paint = () => { spans.forEach((s, i) => { if (i === pos && err !== null) s.dataset.err = err;  s.className = i < pos ? "done" : i === pos ? (err === null ? "cur" : "bad") : ""; }); const s = spans[pos]; textEl.toggleAttribute("data-bad", err !== null); if (s) { const y = tops[pos]; if (y !== lineAt) { lineAt = y; textEl.firstElementChild.style.transform = `translateY(${-Math.max(0, y - 38)}px)`; } } $(".word", root).textContent = !between && err === null ? "" : between ? `${resultName(done[done.length - 1].over)}, ${done[done.length - 1].strokes} strokes` : "Press Backspace"; };
  const board = () => { info.innerHTML = `Hole ${first + h}<span>Par ${text.length}</span><span>Strokes <b>${strokes}</b></span>`; card.innerHTML = Array.from({ length: HOLES }, (_, i) => `<li${i === h && !between ? ' class="now"' : ""}>${done[i] ? overShort(done[i].over) : ""}</li>`).join(""); };
  function hole(i) { h = i; text = [...holes[i].text]; pos = 0; err = null; strokes = backs = 0; between = 0; lastAt = 0; textEl.innerHTML = `<div>${text.join("").split(" ").map((w, k, a) => `<span class=w>${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}${k < a.length - 1 ? "<i> </i>" : ""}</span>`).join("")}</div>`; spans = [...textEl.querySelectorAll("i")]; shown = 0; lineAt = -1; tops = spans.map((s) => s.offsetTop - spans[0].offsetTop); links.hole(first - 1 + i, text.length); paint(); board(); say(`Hole ${first + i}, par ${text.length}. ${holes[i].text}`); }
  const d = desk(root, {
    size: (w, hh, dpr) => links.resize(w, hh, dpr), stop,
    key(ch) {
      if (between || ended || h < 0) return; if (err !== null) { tunes.knock(); return; }
      if (typesLetter(ch, text[pos])) { pos++; strokes++; const gap = lastAt ? t - lastAt : 0; lastAt = t; const high = links.key(pos, gap, text[pos - 1] === " "); tunes.point(high, (pos / text.length) * 0.9 - 0.45); if (text[pos - 1] === " ") tunes.space(high); if (pos >= text.length) { over = strokes - text.length; done.push({ par: text.length, strokes, over, backs }); between = NEXT_MS / 1000; tunes.swish(); links.strike(over); landed = -1; } paint(); board(); return; }
      err = ch; links.wrong(pos); tunes.knock(); paint();
    },
    back(word) { if (between || h < 0 || (err === null && pos === 0)) return; if (err !== null) { err = null; if (word) pos = wordStart(text.join(""), pos); } else pos = word ? wordStart(text.join(""), pos) : pos - 1; strokes++; backs++; links.back(pos, strokes - pos); tunes.back(); paint(); board(); },
    frame(dt) { t += dt; links.step(dt); links.draw(); if (landed >= 0) { landed += dt; if (landed > 0.3) { prints[done.length - 1] = links.whole(); landed = -1; } } if (between > 0) { between -= dt; if (between <= 0) { if (h >= HOLES - 1) { ended = true; setTimeout(end, 500); } else hole(h + 1); } } },
  });
  desks.push(Object.assign(d, { stop }));
  function stop() { d.halt(); tunes.off(); root.dataset.state = "start"; root.classList.remove("held"); h = -1; links.hole(first - 1, 34); links.step(1); links.draw(); }
  function start() { tunes.on("golf"); $(".end", root).hidden = true; const [a, z] = round(); first = a; HOLES = z - a + 1; holes = course(all, Math.random).slice(0, HOLES); done = []; prints = []; ended = false; t = 0; hole(0); begin(d); d.run(); }
  function end() {
    d.halt(); tunes.off(); root.dataset.state = "end"; const sum = (k) => done.reduce((n, c) => n + c[k], 0), ov = sum("over"), pts = done.reduce((n, c) => n + pointsFor(c.over), 0), e = $(".end", root);
    e.innerHTML = `<div class="prints three">${done.map((c, i) => `<figure class="print" style="--a:${[-2, 1, -1][i % 3]}deg"><figcaption>${first + i}: ${esc(resultName(c.over).toLowerCase())}</figcaption></figure>`).join("")}</div><div class="told"><h3>${overWords(ov)[0].toUpperCase() + overWords(ov).slice(1)}</h3><p class="big">${pts} points</p><table><thead><tr><th>Hole</th>${done.map((_, i) => `<th>${first + i}</th>`).join("")}<th>Total</th></tr></thead><tbody>${[["Par", "par"], ["Strokes", "strokes"]].map(([a, k]) => `<tr><th>${a}</th>${done.map((c) => `<td>${c[k]}</td>`).join("")}<td>${sum(k)}</td></tr>`).join("")}<tr><th>Result</th>${done.map((c) => `<td>${overShort(c.over)}</td>`).join("")}<td>${overShort(ov)}</td></tr></tbody></table><button class="go" id="golf-again">Play again</button></div>`;
    e.querySelectorAll(".print").forEach((f, i) => { if (prints[i]) f.prepend(prints[i]); }); e.hidden = false; $("#golf-again", e).onclick = start; if (innerWidth < 700) d.input.blur(); say(`${overWords(ov)}.`); d.fit(); links.draw();
  }
  $("#golf-round").addEventListener("change", () => { first = round()[0]; if (root.dataset.state !== "play") { root.dataset.state = "start"; $(".end", root).hidden = true; links.hole(first - 1, 34); links.still(); setTimeout(still, 500); } });
  $(".start", root).onclick = start; d.fit(); links.hole(0, 34); function still() { if (!d.on) links.still(); } for (const w of [300, 1200]) setTimeout(still, w);
  window.__golf = { whole: () => links.whole(1), links, get text() { return text.join(""); }, get pos() { return pos; }, get err() { return err; }, get between() { return between; }, get ended() { return ended; }, start, d };
}

function say(s) { $("#say").textContent = s; }
const sounds = document.querySelectorAll(".sound"); sounds.forEach((b) => { b.onclick = () => { tunes.set(!tunes.isOn); sounds.forEach((x) => { x.setAttribute("aria-pressed", String(tunes.isOn)); x.textContent = tunes.isOn ? "Sound on" : "Sound off"; }); }; });
document.querySelectorAll("[data-today]").forEach((b) => { b.onclick = () => { for (const d of desks) if (d.root.dataset.state === "play") d.stop(); startToday(b.dataset.today, $(b.dataset.into), b, b.dataset.mode); }; });
let wide = innerWidth, late = 0; const again = () => { clearTimeout(late); late = setTimeout(() => { for (const d of desks) if (d.root.dataset.state === "play" || innerWidth !== wide) d.fit(); wide = innerWidth; }, 120); }; addEventListener("resize", again); if (window.visualViewport) visualViewport.addEventListener("resize", again);
window.__tunes = tunes;
