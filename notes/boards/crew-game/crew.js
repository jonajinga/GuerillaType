/* The trial's page: three screens, the glue between the rules, the game
   crew, the stage, and the sounds. Every word a player reads comes from
   crew-words.js, or from LINES_MORE below where that file has none. */

import { voyage, RULES } from "./crew-rules.js";
import { controlTile } from "./crew-controls.js";
import { mate, TEMPERS, person } from "./crew-mates.js";
import { CONTROLS, HANDS, MATES, LEGS, LINES, SET_PHRASES } from "./crew-words.js";
import { createSky, seatShape } from "./crew-scene.js";
import { BANDS } from "./crew-faces.js";
import { player } from "./audio.js";

const LINES_MORE = {
  you: "You",
  modes: { alone: "Alone", four: "Crew of four (trial)", two: "Two (trial)", today: "Today's run" },
  modeLines: {
    alone: "You and three crew played by the game. Three legs here.",
    four: "Four seats. Stand-ins play the other three for this trial.",
    two: "You and one stand-in. More orders are for your own panel.",
    today: "Alone, with the same deal for the whole day. The first finished run is kept.",
  },
  sound: "Sound", pace: "Pace", slower: "Slower pace", faster: "Faster pace", wpm: "{} wpm", start: "Start",
  dark: "Dark", light: "Light", best: "Best {}",
  trial: "For the trial", trialNote: "These are not part of the game.",
  calling: "Calling", open: "Open line", direct: "Direct",
  setting: "Setting", airship: "Airship", raft: "Raft", truck: "Truck",
  drawn: "Crew drawn as", gorillas: "Gorillas", marks: "Marks",
  motion: "Motion", on: "On", off: "Off",
  watch: "Watch a second seat", sees: "What {} sees. Read only.",
  lobby: "The crew", lobbyNote: "The other three seats are stand-ins for the trial. They behave like people.",
  lobbyNoteTwo: "The other seat is a stand-in for the trial. It behaves like a person.",
  standIn: "Stand-in for the trial", ready: "Ready", notReady: "Getting ready", back: "Back",
  typeHere: "Type here", keyboard: "Keyboard", pause: "Pause", paused: "Paused", pausedNote: "The flight waits. Resume counts down from three.",
  resume: "Resume", endRound: "End run", runEnded: "Run ended", workedShort: "Orders", of: "{} of {}", legOf: "Leg {} of {}",
  waiting: "The next order is on its way.",
  full: "The next order comes when a waiting call closes.",
  hintOrder: "Type this to call it to the crew.",
  hintTile: "Type the name, a space, then the setting.",
  hintFirst: "The first letter picks your order or a control. Backspace lets go.",
  fogLine: "Fog: no call rings",
  rangIts: "Rang its control", blank: "blank", say: "Say", close: "Close",
  reconnecting: "Reconnecting. The game plays this seat.",
  missed: "Missed by {}.",
  legDone: "Leg made: {}",
  again: "Fly again", change: "Change crew",
  score: "Score {}", newBest: "Your best for this mode and pace.", oldBest: "Best for this mode and pace: {}",
  reached: "Leg {} of {} reached.", allMade: "Three legs made. The trial stops here; a full run has five.", fiveLegs: "A full run has five.",
  calls: "Calls", clean: "Clean calls", worked: "Controls worked", early: "Worked early",
  speed: "Speed", speedNote: "for the whole round",
  firstRun: "First run at this pace.", today: "Today: {}", todayMade: "made", todayDown: "leg {}",
  todayKept: "Kept as today's result.", todayAlready: "Today's result stays {}.",
  logbook: "Logbook: {} of {} controls worked", logNew: "New this run: {}.", logNone: "No new names this run.",
  lostTip: "Calls with lost words: {}. A clean call rings the control.",
  noTip: "Call each order as soon as it arrives, then look at your panel.",
  person: "Person", paceCol: "{} wpm",
};

const $ = (id) => document.getElementById(id);
const fill = (text, ...args) => args.reduce((t, a) => t.replace("{}", a), text);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

/* A seat's mark: the stage's own shape, as SVG. */
function markPath(seat) {
  let d = "";
  const f = (n) => Math.round(n * 100) / 100;
  seatShape({
    beginPath() {},
    closePath() { d += "Z"; },
    moveTo(x, y) { d += `M${f(x)} ${f(y)}`; },
    lineTo(x, y) { d += `L${f(x)} ${f(y)}`; },
    rect(x, y, w, h) { d += `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`; },
    arc(x, y, r) { d += `M${f(x - r)} ${y}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`; },
  }, seat, 10, 10, 7.6);
  return d;
}
const markSvg = (seat) => `<svg class="mark" viewBox="0 0 20 20" aria-hidden="true"><path fill="${BANDS[seat % BANDS.length]}" d="${markPath(seat)}"/></svg>`;
const BELL = '<svg class="bell" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c.8 0 1.3.5 1.3 1.200v.6c1.9.6 3 2.2 3 4.3v3l1.500 2.1v.9H9.700c0 1-.7 1.900-1.700 1.900s-1.700-.9-1.700-1.900H2.200v-.9l1.500-2.1v-3c0-2.100 1.100-3.700 3-4.3v-.6C6.700 1.5 7.200 1 8 1Z"/></svg>';
const WIND = '<svg class="wind" viewBox="0 0 12 10" aria-hidden="true"><path d="M0 3h6.500a1.6 1.6 0 1 0-1.600-1.800M0 5.500h9.500a1.800 1.800 0 1 1-1.800 2M1.500 8h3"/></svg>';
const GONE = "\u00b7\u00b7\u00b7";
const ARROW = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 0l8 5-8 5Z"/></svg>';

/* ---------------- choices ---------------- */
const q = new URLSearchParams(location.search);
const one = (name, list, other) => (list.includes(q.get(name)) ? q.get(name) : other);
const rate = Math.max(0.25, Math.min(20, Number(q.get("rate")) || 1));
const auto = q.get("auto") === "1";
const measure = q.get("measure") === "1";
const draws = [];
const choice = {
  mode: one("mode", ["alone", "four", "two", "today"], "alone"),
  pace: Math.max(15, Math.min(130, Math.round((Number(q.get("pace")) || 40) / 5) * 5)),
  calling: one("calling", ["open", "direct"], "open"),
  setting: one("setting", ["airship", "raft", "truck"], "airship"),
  crew: one("crew", ["gorillas", "marks"], "gorillas"),
  motion: one("motion", ["on", "off"], "on"),
  watch: q.get("watch") === "1" ? "on" : "off",
  sound: true,
};
const osStill = matchMedia("(prefers-reduced-motion: reduce)");
const reduced = () => choice.motion === "off" || osStill.matches;

const BEST_KEY = "tt:crew-trial";
const bests = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch { return {}; } };
const save = (data) => { try { localStorage.setItem(BEST_KEY, JSON.stringify(data)); } catch {} };
const solo = (mode) => mode === "alone" || mode === "today";
const dayNumber = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const todayText = (t) => fill(LINES_MORE.today, `${t.score}, ${t.made ? LINES_MORE.todayMade : fill(LINES_MORE.todayDown, t.leg)}`);

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sounds = player({ volume: 0.3 });
const play = (id, options) => { if (!R?.silent) sounds.play(id, options); };
let sky = null;
let R = null;          // the round in the air
let screen = "start";

/* ---------------- screens ---------------- */
function show(name) {
  screen = name;
  for (const id of ["start", "lobby", "play", "end"]) $(id).hidden = id !== name;
  document.body.style.overflow = name === "play" ? "hidden" : "";
  if (name !== "play") window.scrollTo(0, 0);
  viewport();
}
function viewport() {
  const v = window.visualViewport;
  const h = v ? v.height : innerHeight;
  document.documentElement.style.setProperty("--vvh", `${h}px`);
  document.documentElement.style.setProperty("--vvt", `${v ? v.offsetTop : 0}px`);
  $("play").classList.toggle("short", h < 560 && innerWidth < 900);
  if (R) R.moved = true;
}
window.visualViewport?.addEventListener("resize", viewport);
window.visualViewport?.addEventListener("scroll", viewport);
addEventListener("resize", viewport);

/* ---------------- the start screen ---------------- */
function paintStart() {
  $("title").textContent = LINES.names[0].name;
  document.title = `${LINES.names[0].name}, a trial`;
  $("rule").textContent = LINES.rule;
  paintSound();
  const best = bests();
  for (const b of $("modes").children) {
    const id = b.dataset.mode;
    b.setAttribute("aria-pressed", String(id === choice.mode));
    const got = best[`${id}:${choice.pace}`];
    const day = best.today?.day === dayNumber() ? best.today : null;
    b.querySelector("small").textContent = id === "today" ? (day ? todayText(day) : "") : got === undefined ? "" : fill(LINES_MORE.best, got);
  }
  $("mode-line").textContent = LINES_MORE.modeLines[choice.mode];
  $("pace-out").textContent = fill(LINES_MORE.wpm, choice.pace);
  for (const seg of $("trial-strip").querySelectorAll("[data-opt]")) {
    for (const b of seg.children) b.setAttribute("aria-pressed", String(choice[seg.dataset.opt] === b.dataset.v));
  }
  document.documentElement.dataset.motion = choice.motion;
  $("theme").textContent = document.documentElement.dataset.theme === "dark" ? LINES_MORE.light : LINES_MORE.dark;
}
function paintSound() {
  for (const id of ["sound", "sound2"]) {
    $(id).setAttribute("aria-pressed", String(choice.sound));
    $(id).lastElementChild.textContent = LINES_MORE.sound;
  }
}
function buildStart() {
  for (const id of ["alone", "four", "two", "today"]) {
    const b = el("button");
    b.type = "button";
    b.dataset.mode = id;
    b.append(el("span", "", LINES_MORE.modes[id]), el("small"));
    b.onclick = () => { choice.mode = id; paintStart(); };
    $("modes").append(b);
  }
  $("pace-name").textContent = LINES_MORE.pace;
  $("pace-down").setAttribute("aria-label", LINES_MORE.slower);
  $("pace-up").setAttribute("aria-label", LINES_MORE.faster);
  const pace = (d) => { choice.pace = Math.max(15, Math.min(130, choice.pace + d)); paintStart(); };
  $("pace-down").onclick = () => pace(-5);
  $("pace-up").onclick = () => pace(5);
  for (const id of ["sound", "sound2"]) $(id).onclick = () => { choice.sound = !choice.sound; sounds.set({ on: choice.sound }); paintSound(); };
  $("go").textContent = LINES_MORE.start;
  $("go").onclick = () => (solo(choice.mode) ? begin() : openLobby());
  $("theme").onclick = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    paintStart();
  };
  const strip = $("trial-strip");
  strip.append(el("h2", "", LINES_MORE.trial), el("p", "muted", LINES_MORE.trialNote));
  const opt = (label, key, values, cls = "") => {
    const row = el("div", `opt ${cls}`), seg = el("div", "seg");
    row.append(el("span", "", label), seg);
    seg.dataset.opt = key;
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", label);
    for (const v of values) {
      const b = el("button", "", LINES_MORE[v]);
      b.type = "button";
      b.dataset.v = v;
      b.onclick = () => { choice[key] = v; paintStart(); };
      seg.append(b);
    }
    strip.append(row);
  };
  opt(LINES_MORE.calling, "calling", ["open", "direct"]);
  opt(LINES_MORE.setting, "setting", ["airship", "raft", "truck"]);
  opt(LINES_MORE.drawn, "crew", ["gorillas", "marks"]);
  opt(LINES_MORE.motion, "motion", ["on", "off"]);
  opt(LINES_MORE.watch, "watch", ["on", "off"], "watch");
}

/* ---------------- the crew ---------------- */
const paceOf = (n) => Math.max(15, Math.min(130, Math.round(n / 5) * 5));
const named = (name) => MATES.find((m) => m.name === name);

/* The seats of a mode. Game crew keep their tempers, sized to your pace;
   stand-ins are quicker to look, rougher, and one of them is slow. */
function crewFor(mode) {
  const you = { name: LINES_MORE.you, pace: choice.pace, game: false, you: true };
  if (solo(mode)) {
    return [you, ...["Moss", "Thistle", "Pebble"].map((name) => {
      const m = named(name);
      const pace = paceOf((choice.pace * TEMPERS[m.temper].wpm) / 40);
      return { name, pace, game: true, temper: { ...TEMPERS[m.temper], wpm: pace } };
    })];
  }
  const stand = (name, by, how) => {
    const pace = paceOf(choice.pace + by);
    return { name, pace, game: false, standIn: true, temper: { wpm: pace, ...how } };
  };
  const list = [
    stand("Acorn", 5, { slip: 1 / 20, wake: 0.4, reads: 0.8 }),
    stand("Lichen", 0, { slip: 1 / 35, wake: 0.6, reads: 0.92 }),
    stand("Bramble", -10, { slip: 1 / 25, wake: 1.1, reads: 0.65 }),
  ];
  return [you, ...(mode === "two" ? list.slice(1, 2) : list)];
}

/* ---------------- the lobby ---------------- */
let lobbyTimers = [], lobbyCrew = null;
function openLobby() {
  lobbyCrew = crewFor(choice.mode);
  lobbyTimers.forEach(clearTimeout);
  lobbyTimers = [];
  $("lobby-title").textContent = LINES_MORE.lobby;
  $("lobby-note").textContent = choice.mode === "two" ? LINES_MORE.lobbyNoteTwo : LINES_MORE.lobbyNote;
  $("lobby-go").textContent = LINES_MORE.start;
  $("lobby-back").textContent = LINES_MORE.back;
  $("lobby-go").disabled = true;
  let waiting = lobbyCrew.length - 1;
  $("lobby-seats").replaceChildren(...lobbyCrew.map((s, i) => {
    const li = el("li"), who = el("span", "who"), ready = el("span", "ready");
    li.innerHTML = markSvg(i);
    who.append(el("b", "", s.name), el("small", "", `${fill(LINES_MORE.wpm, s.pace)}${s.standIn ? `. ${LINES_MORE.standIn}` : ""}`));
    const set = (yes) => { ready.textContent = yes ? `\u2713 ${LINES_MORE.ready}` : LINES_MORE.notReady; ready.classList.toggle("yes", yes); };
    set(!!s.you);
    if (!s.you) lobbyTimers.push(setTimeout(() => { set(true); if (!--waiting) { $("lobby-go").disabled = false; $("lobby-go").focus(); } }, (400 + i * 1000) / rate));
    li.append(who, ready);
    return li;
  }));
  show("lobby");
  $("lobby-back").focus();
}
$("lobby-back").onclick = () => { lobbyTimers.forEach(clearTimeout); show("start"); };
$("lobby-go").onclick = () => begin(lobbyCrew);

/* ---------------- one seat's line, order, and panel ---------------- */
const byLeg = (row, leg) => row[Math.min(leg, row.length - 1)];
/* A clock's bar is scaled, which moves no other thing on the page. */
function drain(bar, share) {
  const to = Math.round(Math.max(0, Math.min(1, share)) * 200) / 200;
  if (bar.share !== to) { bar.share = to; bar.style.transform = `scaleX(${to})`; }
}
function seatView(lineHost, orderHost, panelHost, seat, round) {
  const mine = seat === 0;
  const head = el("div", "line-head"), fog = el("span", "fog-l", LINES_MORE.fogLine);
  head.append(fog);
  fog.hidden = true;
  const lineBox = el("div", "line-box");
  const lineList = el("ul", "line");
  lineList.setAttribute("aria-label", LINES.labels.line);
  const slots = [0, 1, 2, 3].map(() => {
    const li = el("li", "call empty slip");
    lineList.append(li);
    return { li, id: null };
  });
  const order = el("div", "order slip"), oHead = el("div", "order-head"), state = el("span", "order-state");
  oHead.append(el("span", "", LINES.labels.order), state);
  const sentence = el("p", "sentence"), clock = el("span", "clock"), bar = el("i"), hint = el("p", "hint");
  clock.append(bar);
  clock.setAttribute("aria-hidden", "true");
  order.append(oHead, sentence, clock, hint);
  const waitList = el("ul", "waiting");
  const waits = [0, 1].map(() => {
    const li = el("li", "wait empty slip");
    waitList.append(li);
    return { li, id: null, key: "" };
  });
  const awayRow = el("p", "away-row");
  lineBox.append(lineList);
  lineHost.replaceChildren(head, lineBox);
  orderHost.replaceChildren(order, waitList, awayRow);
  const wrap = el("div", "panel-wrap"), panel = el("ul", "panel");
  panel.setAttribute("aria-label", LINES.labels.panel);
  wrap.append(panel);
  panelHost.replaceChildren(wrap);

  let tiles = [], sentenceWas = "", most = 0;
  const names = new Map();   // control name -> when it arrived

  function paintLine(v) {
    const places = byLeg(RULES.LINE_MOST, v.leg);
    if (places !== most) {
      most = places;
      slots.forEach((s, i) => { s.li.hidden = i >= most; if (i >= most) s.id = null; });
      round.moved = true;
    }
    for (const s of slots) if (s.id !== null && !v.line.some((c) => c.id === s.id)) s.id = null;
    for (const c of v.line) {
      if (slots.some((s) => s.id === c.id)) continue;
      const s = slots.find((x, i) => i < most && x.id === null);
      if (!s) continue;
      s.id = c.id;
      s.fresh = true;
    }
    for (const s of slots) {
      const c = s.id === null ? null : v.line.find((x) => x.id === s.id);
      if (!c) {
        s.caller = null;
        if (s.key !== "") { s.key = ""; s.li.className = "call empty slip"; s.li.replaceChildren(); round.moved = true; }
        continue;
      }
      s.caller = c.caller;
      const key = `${c.id}|${c.said}|${c.done}`;
      if (s.key !== key) {
        s.key = key;
        const who = el("span", "who");
        who.innerHTML = markSvg(c.caller);
        who.append(round.crew[c.caller].name);
        const said = el("span", "said");
        c.said.split(" ").forEach((word, i) => {
          if (i) said.append(" ");
          said.append(word === GONE ? el("span", "lost-l", word) : word);
        });
        const cl = el("span", "clock");
        cl.setAttribute("aria-hidden", "true");
        s.bar = el("i");
        cl.append(s.bar);
        s.li.className = `call slip${s.fresh ? " enter" : ""}`;
        s.fresh = false;
        s.li.replaceChildren(who, said, cl);
        /* Beside the name on a computer, at the line's end on a phone. */
        if (c.done) (innerWidth >= 900 && mine ? who : s.li).append(el("span", "done", LINES.labels.called));
        round.moved = true;
      }
      drain(s.bar, c.left / c.total);
    }
    fog.hidden = !(v.fog > 0);
    lineBox.classList.toggle("fog", v.fog > 0);
  }
  /* Where each call's slip begins, to tie it to its caller's window. */
  function anchors() {
    return slots.filter((s) => s.caller !== null && s.caller !== undefined && !s.li.hidden).map((s) => ({
      caller: s.caller, x: lineHost.offsetLeft, y: lineHost.offsetTop + s.li.offsetTop + lineBox.offsetTop + 16,
    }));
  }

  /* A sentence, letter by letter, with each word the wind took marked. */
  function words(text, lost, typed) {
    let at = 0;
    const out = [];
    text.split(" ").forEach((word, w) => {
      const gone = lost.includes(w) && round.calling === "open";
      const host = el("span", gone ? "word gone" : "word");
      [...word].forEach((ch, k) => {
        const i = at + k;
        const cls = typed === null ? "" : i < typed ? "typed" : i === typed ? "cur" : "";
        host.append(cls ? el("span", cls, ch) : ch);
      });
      if (gone) {
        host.insertAdjacentHTML("beforeend", WIND);
        host.append(el("span", "sr", ` (${LINES.labels.lost})`));
      }
      at += word.length;
      out.push(host, typed === at ? el("span", "cur", " ") : " ");
      at++;
    });
    out.pop();
    return out;
  }

  function paintWaiting(v) {
    const gone = round.gone.filter((g) => g.seat === seat && round.t - g.at < 2.5);
    const live = v.waiting.concat(gone.map((g) => ({ ...g, out: true, left: 0, total: 1, rung: false })));
    for (const w of waits) if (w.id !== null && !live.some((o) => o.id === w.id)) w.id = null;
    for (const o of live) {
      if (waits.some((w) => w.id === o.id)) continue;
      const free = waits.find((w) => w.id === null);
      if (free) free.id = o.id;
    }
    for (const w of waits) {
      const o = live.find((x) => x.id === w.id);
      if (!o) {
        if (w.key) { w.key = ""; w.li.className = "wait empty slip"; w.li.replaceChildren(); }
        continue;
      }
      const state = o.out ? LINES.labels.lost : o.rung ? LINES_MORE.rangIts : LINES.labels.called;
      const key = `${o.id}|${state}`;
      if (w.key !== key) {
        w.key = key;
        const text = el("span", "said"), cl = el("span", "clock");
        text.append(...words(o.text, o.lostWords, null));
        cl.setAttribute("aria-hidden", "true");
        w.bar = el("i");
        cl.append(w.bar);
        w.li.className = "wait slip";
        w.li.replaceChildren(text, el("span", "wait-state", state), cl);
      }
      drain(w.bar, o.left / o.total);
    }
  }

  function paintOrder(v) {
    const o = v.order, lostNow = round.ranOut[seat];
    let word = "";
    if (o) {
      const key = `${o.text}|${o.typed}|${o.lostWords.join()}`;
      if (key !== sentenceWas) {
        sentenceWas = key;
        sentence.className = "sentence";
        sentence.replaceChildren(...words(o.text, o.lostWords, o.typed));
      }
      drain(bar, o.left / o.total);
    } else {
      const gone = lostNow && round.t - lostNow.at < 3;
      const key = gone ? `gone|${lostNow.text}` : v.waiting.length >= 2 ? "full" : "idle";
      if (key !== sentenceWas) {
        sentenceWas = key;
        sentence.className = gone ? "sentence" : "sentence idle";
        sentence.textContent = gone ? lostNow.text : v.waiting.length >= 2 ? LINES_MORE.full : LINES_MORE.waiting;
      }
      if (gone) word = LINES.labels.lost;
      drain(bar, 0);
    }
    setText(state, word);
    order.classList.toggle("has-state", !!word);
    let tip = "";
    if (mine) {
      if (round.hintFirst > round.t) tip = LINES_MORE.hintFirst;
      else if (o && v.leg === 0 && round.ordersSeen <= 2) tip = LINES_MORE.hintOrder;
      /* With the keyboard open there is no room in the tile for its hint. */
      else if ($("play").classList.contains("short") && teachTile(v)) tip = LINES_MORE.hintTile;
    }
    setText(hint, tip);
    if (hint.hidden !== !tip) hint.hidden = !tip;
    let gone = "";
    if (mine) {
      const i = round.away.findIndex((a) => a);
      if (i >= 0 && innerWidth < 900) gone = `${round.crew[i].name}: ${round.away[i].gone ? LINES.labels.byGame : LINES_MORE.reconnecting}`;
    }
    setText(awayRow, gone);
    if (awayRow.hidden !== !gone) awayRow.hidden = !gone;
  }
  /* The first control of the run to ring carries the hint, and only it. */
  function teachTile(v) {
    if (round.taught === null) {
      const first = v.panel.find((c) => c.rung >= 0 && c.rung !== c.at);
      if (first) round.taught = first.name;
    }
    const c = v.panel.find((x) => x.name === round.taught);
    if (round.taught && !(c && c.rung >= 0 && c.rung !== c.at)) round.taught = "";
    return round.taught || "";
  }

  /* How hard the order that wants a control is pressing: its share of the
     clock, once the control has rung or half the clock is gone. */
  function urgency(c, rung) {
    let share = 0;
    for (const o of round.game.state.orders) {
      if (o.holder !== seat || o.decoy || o.control.name !== c.name || (round.calling === "direct" && !o.called)) continue;
      const used = 1 - o.left / o.total;
      if (rung || used > 0.5) share = Math.max(share, used);
    }
    return Math.round(share * 10) / 10;
  }
  function paintPanel(v) {
    const sig = v.panel.map((c) => c.name).join();
    if (panel.dataset.sig !== sig) {
      const first = !panel.dataset.sig || panel.dataset.leg !== String(v.leg);
      panel.dataset.sig = sig;
      panel.dataset.leg = String(v.leg);
      for (const c of v.panel) if (!names.has(c.name)) names.set(c.name, first ? -99 : round.t);
      for (const n of [...names.keys()]) if (!v.panel.some((c) => c.name === n)) names.delete(n);
      /* A control keeps its drawing while it stays on the panel. */
      tiles = v.panel.map((c) => {
        const had = tiles.find((t) => t.name === c.name);
        if (had) return had;
        const control = CONTROLS.find((x) => x.name === c.name), tile = controlTile(control);
        const li = el("li");
        li.append(tile.el);
        return { name: c.name, li, tile, key: null, at: c.at, note: null };
      });
      panel.replaceChildren(...tiles.map((t) => t.li));
    }
    v.panel.forEach((c, i) => {
      const t = tiles[i];
      const target = round.game.state.targets[seat];
      const held = target?.kind === "control" && target.control.name === c.name;
      const setting = held ? target.setting : -1;
      const rung = c.rung >= 0 && c.rung !== c.at;
      const teach = mine && teachTile(v) === c.name;
      const fresh = round.t - names.get(c.name) < 4;
      const urgent = urgency(c, rung);
      const key = `${c.at}|${c.rung}|${c.typed}|${held}|${setting}|${urgent}|${teach}|${fresh}`;
      if (t.key === key) return;
      t.key = key;
      const worked = c.at !== t.at;
      t.at = c.at;
      t.tile.update({ at: c.at, wanted: c.rung, typed: c.typed, held, urgent, worked, setting });
      t.li.classList.toggle("new", fresh);
      if (teach && !t.note) { t.note = el("p", "hint", LINES_MORE.hintTile); t.li.append(t.note); }
      if (!teach && t.note) { t.note.remove(); t.note = null; }
    });
  }

  const paint = (v) => { paintLine(v); paintOrder(v); paintWaiting(v); paintPanel(v); };
  paint.anchors = anchors;
  return paint;
}

/* ---------------- the round ---------------- */
let lastCrew = null;
function begin(crew = crewFor(choice.mode), extra = {}) {
  stopCount();
  lastCrew = crew;
  const seed = Number(q.get("seed")) || (choice.mode === "today" ? dayNumber() : Math.floor(Math.random() * 1e9));
  const rand = mulberry32(seed);
  const round = {
    crew, mode: choice.mode, calling: choice.calling, t: 0, dirty: true, painted: 0, silent: !!extra.silent, frozen: false, paused: false, counting: false,
    mates: crew.map((s) => (s.you ? null : mate((s.live = { ...s.temper }), { rand: mulberry32(Math.floor(rand() * 1e9)), calling: choice.calling }))),
    auto: null, typedAt: crew.map(() => -9), mood: crew.map(() => null), ranOut: [], says: [],
    ordersSeen: 0, hintFirst: 0, taught: null, badRun: 0, gone: [], clear: [], logged: [], fresh: [], combo: 0, keys: 0, myKeys: 0,
    callStart: null, callTimes: [], rungAt: new Map(), rungWaits: [], wrongControl: 0, missedKeys: {},
    live: [], handsEnd: null, legMade: null,
    away: crew.map(() => null), dropDone: false, leaveDone: false, legStarted: 0,
  };
  R = round;
  if (auto || extra.auto) round.auto = mate({ ...person(choice.pace, extra.slip || 30), ...extra.temper }, { rand: mulberry32(seed + 7), calling: choice.calling });
  round.logbook = new Set(bests().logbook || []);
  round.game = voyage({
    seats: crew.map((s) => ({ pace: s.pace, game: s.game })), deck: CONTROLS, hands: HANDS,
    calling: choice.calling, solo: solo(choice.mode), legs: extra.legs || 3, startLeg: extra.startLeg ?? (measure && q.has("leg") ? Math.max(0, Math.min(2, Number(q.get("leg")) - 1 || 0)) : 0),
    rand, on: (name, detail) => heard(round, name, detail),
  });
  /* The hand that types for a seat: the same road for a person and a mate. */
  round.proxy = { view: round.game.view, key: (s, ch) => press(s, ch), letGo: (s) => round.game.letGo(s) };

  show("play");
  $("rest").hidden = $("paused").hidden = true;
  $("input").value = "";
  $("input").setAttribute("aria-label", LINES_MORE.typeHere);
  if (!extra.silent) $("input").focus({ preventScroll: true });
  $("stage").dataset.setting = choice.setting;
  if (!sky) sky = createSky($("sky"), { setting: choice.setting, crew: choice.crew, reduced: reduced() });
  sky.setOptions({ setting: choice.setting, crew: choice.crew, reduced: reduced() });
  sky.on("leg-start");
  sky.resize();
  round.anchors = [];
  round.moved = true;

  round.paint = seatView($("mine-line"), $("mine-order"), $("mine-panel"), 0, round);
  const watching = choice.watch === "on" && innerWidth >= 1000;
    $("second").hidden = !watching;
  if (watching) {
    const body = el("div", "second-body"), line = el("div"), order = el("div", "order-place"), panel = el("div", "console");
    body.append(line, order);
    $("second").replaceChildren(el("h2", "", fill(LINES_MORE.sees, crew[1].name)), body, panel);
    round.paint2 = seatView(line, order, panel, 1, round);
  }

  const crewRow = $("crew-row");
  crewRow.hidden = solo(round.mode);
  round.crewRow = solo(round.mode) ? [] : crew.map((s, i) => {
    const li = el("li"), small = el("small"), say = el("span", "say");
    li.innerHTML = markSvg(i);
    li.append(el("span", "n", s.name), small, say);
    say.hidden = true;
    return { li, small, say };
  });
  crewRow.replaceChildren(...round.crewRow.map((c) => c.li));

  const phrases = $("phrases");
  closeSheet();
  $("say").hidden = solo(round.mode);
  phrases.replaceChildren(...(solo(round.mode) ? [] : SET_PHRASES.map((text, i) => {
    const b = el("button", "btn");
    b.type = "button";
    b.append(el("kbd", "", String(i + 1)), text);
    b.onclick = () => { say(0, text); closeSheet(); $("input").focus({ preventScroll: true }); };
    return b;
  })));

  $("hands").hidden = true;
  setText($("live"), "");
  paint(0);
  if (!extra.silent) countdown();
}

function announce(text) { R.live.push(text); }

function say(seat, text) {
  if (!R || solo(R.mode)) return;
  R.says[seat] = { text, until: R.t + 2.6 };
  R.dirty = true;
  if (seat === 0) answer(R, text);
}
/* A stand-in answers only with a phrase that fits. */
function answer(round, text) {
  const here = round.crew.map((_, i) => i).filter((i) => i && !round.away[i]);
  if (!here.length) return;
  const s = round.game.state;
  if (text === "Who has it") {
    const mine = s.orders.find((o) => o.caller === 0 && here.includes(o.holder));
    const who = mine ? mine.holder : here[Math.floor(Math.random() * here.length)];
    round.answer = { who, text: mine ? "Mine" : "Not mine", at: round.t + 1.1 };
  } else if (text === "All hands ready") {
    round.answer = { who: here[Math.floor(Math.random() * here.length)], text, at: round.t + 1.1 };
  } else if (text === "Say again") {
    /* No words back: whoever called last takes care over the next call. */
    const shown = round.game.view(0).line.filter((c) => here.includes(c.caller));
    const rough = shown.filter((c) => c.said.includes(GONE));
    const who = (rough.length ? rough : shown).at(-1)?.caller ?? here[0];
    const mid = s.orders.some((o) => o.caller === who && !o.called && o.typed > 0);
    round.clear[who] = mid ? 2 : 1;
    round.crew[who].live.slip = 0;
  }
}

function heard(round, name, d) {
  if (R && R !== round) return;
  round.dirty = true;
  const g = round.game, me = 0;
  if (name === "order") {
    if (d.order.caller === me) {
      round.ordersSeen++;
      round.ranOut[me] = null;
      announce(fill(LINES.live.newOrder, d.order.text));
      play("order");
    }
  } else if (name === "call-done") {
    const caller = d.order.caller;
    if (caller === me && round.callStart !== null) { round.callTimes.push(round.t - round.callStart); round.callStart = null; }
    if (caller === me || d.order.holder === me) play(d.clean ? "call" : "rough", caller === me ? {} : { pan: 0.3 });
    if (round.clear[caller] && !--round.clear[caller]) round.crew[caller].live.slip = round.crew[caller].temper.slip;
    if (caller !== me) {
      /* Spoken once, when the call is finished, and whole. */
      const call = g.view(me).line.find((c) => c.id === d.order.id);
      if (call) announce(fill(LINES.live.onLine, call.said.replaceAll(GONE, LINES_MORE.blank)));
    }
  } else if (name === "gap") {
    if (d.seat === me) play("gap");
  } else if (name === "let-go") {
    if (d.seat === me) { round.callStart = null; round.badRun = 0; }
  } else if (name === "ring") {
    const o = d.order;
    if (o.holder === me) {
      round.rungAt.set(o.id, round.t);
      announce(fill(LINES.live.rang, o.control.name, o.control.settings[o.setting]));
      play("ring");
    }
  } else if (name === "worked") {
    const o = d.order;
    if (round.rungAt.has(o.id)) { round.rungWaits.push(round.t - round.rungAt.get(o.id)); round.rungAt.delete(o.id); }
    round.mood[o.holder] = { mood: "proud", until: round.t + 1.2 };
    if (o.holder === me && !round.logbook.has(o.control.name)) { round.logbook.add(o.control.name); round.fresh.push(o.control.name); }
    if (!o.decoy) {
      sky.on("worked", d);
      play("work", { combo: round.combo++ });
      if (o.holder === me || o.caller === me) announce(fill(LINES.live.worked, Math.round(Math.min(100, g.state.height))));
    }
  } else if (name === "streak") {
    sky.on("streak", d);
  } else if (name === "changed") {
    if (d.seat === me) { round.wrongControl++; play("turn"); }
  } else if (name === "out") {
    const o = d.order;
    round.rungAt.delete(o.id);
    if (!o.called) round.ranOut[o.caller] = { text: o.text, at: round.t };
    else round.gone.push({ id: o.id, seat: o.caller, text: o.text, lostWords: [...o.lost], at: round.t });
    if (!o.decoy) {
      round.combo = 0;
      round.mood[o.holder] = { mood: "missed", until: round.t + 1.4 };
      sky.on("missed", d);
      play("out");
      if (o.caller === me || o.holder === me) announce(fill(LINES.live.ranOut, Math.round(g.state.height)));
    }
  } else if (name === "hands-start") {
    round.hands = { word: d.word, cry: HANDS.find((h) => h.word === d.word)?.cry || LINES.labels.hands };
    round.handsEnd = null;
    sky.on("hands-start", d);
    announce(fill(LINES.live.allHands, d.word));
    play("hands");
  } else if (name === "hands-end") {
    if (d.missed.includes(me)) round.handsMissed = (round.handsMissed || 0) + 1;
    round.handsEnd = { inStep: d.inStep, missed: d.missed, until: round.t + 1.6 };
    sky.on("hands-end", d);
    if (d.inStep) play("step");
    else {
      for (const i of d.missed) round.mood[i] = { mood: "missed", until: round.t + 1.4 };
      sky.on("missed", d);
      play("out");
    }
    announce(d.inStep ? `${LINES.labels.inStep}.` : fill(LINES_MORE.missed, d.missed.map((i) => round.crew[i].name).join(", ")));
  } else if (name === "fog-start" || name === "fog-end") {
    sky.on(name, d);
    if (name === "fog-start") { play("fog"); announce(`${LINES_MORE.fogLine}.`); }
  } else if (name === "swap") {
    sky.on("swap", d);
    play("swap");
  } else if (name === "leg-made") {
    round.legMade = d.leg;
    sky.on("leg-made", d);
    announce(fill(LINES.live.legMade, LEGS[d.leg].name));
    play("leg");
  } else if (name === "leg-start") {
    round.legStarted = round.t;
    sky.on("leg-start", d);
    round.ranOut = [];
  } else if (name === "lost" || name === "made") {
    sky.on(name, d);
    announce(fill(LINES.live.runOver, name === "made" ? g.state.leg + 1 : g.state.leg));
    play(name);
    round.overAt = round.t;
  }
}

/* One key from any seat. */
function press(seat, ch) {
  const round = R, g = round.game;
  const target = g.state.targets[seat], hands = g.state.hands?.seats[seat];
  const inHands = hands && !hands.landed && hands.left > 0;
  const order = g.state.orders.find((o) => o.caller === seat && !o.called);
  /* The key that was wanted, for the worst-key tip. */
  let want = null;
  if (seat === 0) {
    if (inHands) want = g.state.hands.word[hands.typed];
    else if (target?.kind === "order") want = order?.text[order.typed];
    else if (target?.kind === "control" && target.setting >= 0) want = `${target.control.name} ${target.control.settings[target.setting]}`[target.typed];
    else if (target?.kind === "control") want = `${target.control.name} `[target.typed];
  }
  const result = g.key(seat, ch);
  if (seat === 0 || result === "done") round.dirty = true;
  if (result === "ok" || result === "done") {
    round.typedAt[seat] = round.t;
    if (seat === 0) {
      round.badRun = 0;
      round.myKeys++;
      if (!round.silent) sounds.key();
      const now = g.state.targets[seat];
      if (now?.kind === "order" && round.callStart === null) round.callStart = round.t;
      if (result === "done" && inHands) play("landed");
    }
  } else if (result === "bad" && seat === 0) {
    if (!round.silent) sounds.wrong();
    if (want && want !== " ") round.missedKeys[want.toLowerCase()] = (round.missedKeys[want.toLowerCase()] || 0) + 1;
    if (target?.kind === "control" && ++round.badRun >= 2) round.hintFirst = round.t + 5;
  } else if (result === "ignore" && seat === 0 && !g.state.over && g.state.rest <= 0 && !inHands) {
    round.hintFirst = round.t + 5;
  }
  return result;
}

/* The stand-ins who drop and leave, in a crew of four. */
function comings(round) {
  if (round.mode !== "four") return;
  const s = round.game.state, inLeg = round.t - round.legStarted;
  if (s.leg === 1 && !round.dropDone && inLeg > 6 && s.rest <= 0) {
    round.dropDone = true;
    round.away[2] = { until: round.t + 20, gone: false };
  }
  if (s.leg === 2 && !round.leaveDone && inLeg > 8 && s.rest <= 0) {
    round.leaveDone = true;
    round.away[3] = { until: Infinity, gone: true };
    round.mates[3] = mate({ ...TEMPERS.steady, wpm: round.crew[3].pace }, { calling: round.calling });
  }
  if (round.away[2] && !round.away[2].gone && round.t >= round.away[2].until) round.away[2] = null;
}

function advance(dt) {
  const round = R, g = round.game;
  round.t += dt;
  if (g.state.rest <= 0 && !g.state.over) round.playTime = (round.playTime || 0) + dt;
  g.step(dt);
  round.mates.forEach((m, i) => { if (m && !g.state.over) m.step(dt, round.proxy, i); });
  if (round.auto && !g.state.over) round.auto.step(dt, round.proxy, 0);
  if (round.answer && round.t >= round.answer.at) {
    const a = round.answer;
    round.answer = null;
    if (!round.away[a.who]) round.says[a.who] = { text: a.text, until: round.t + 2.6 };
  }
  comings(round);
}

function skyView(round, strain = round.strain || 0) {
  const s = round.game.state;
  return {
    height: s.height, leg: s.leg, progress: s.need ? s.worked / s.need : 0, fog: s.fog > 0, hands: !!s.hands, over: s.over, strain,
    seats: round.crew.map((c, i) => {
      const typing = round.t - round.typedAt[i] < 0.6;
      const m = round.mood[i];
      return { game: c.game, typing, mood: m && m.until > round.t ? m.mood : typing ? "typing" : "rest" };
    }),
  };
}

function paintHands(v) {
  const round = R, s = round.game.state, band = $("hands");
  const ending = round.handsEnd && round.handsEnd.until > round.t ? round.handsEnd : null;
  if (!s.hands && !ending) { band.hidden = true; return; }
  if (band.hidden) band.hidden = false;
  setText($("hands-cry"), round.hands.cry);
  const word = round.hands.word, typed = v.hands ? v.hands.typed : word.length;
  const wk = `${word}|${typed}`;
  if ($("hands-word").dataset.k !== wk) {
    $("hands-word").dataset.k = wk;
    $("hands-word").replaceChildren(el("span", "typed", word.slice(0, typed)), el("span", "cur", word[typed] || ""), word.slice(typed + 1));
  }
  const got = round.crew.map((_, i) => (s.hands ? s.hands.seats[i].landed : !ending.missed.includes(i)));
  const key = got.join();
  if ($("hands-seats").dataset.k !== key + word) {
    $("hands-seats").dataset.k = key + word;
    $("hands-seats").replaceChildren(...round.crew.map((c, i) => {
      const li = el("li", got[i] ? "got" : "");
      li.innerHTML = markSvg(i);
      li.append(c.name, el("span", "sr", got[i] ? " landed" : ""));
      return li;
    }));
  }
  setText($("hands-end"), !ending ? "" : ending.inStep ? LINES.labels.inStep : fill(LINES_MORE.missed, ending.missed.map((i) => round.crew[i].name).join(", ")));
}

function paintPage() {
  const round = R, g = round.game, s = g.state, v = g.view(0);
  round.dirty = false;
  round.painted = performance.now();
  /* Places on the page are read first, while nothing has been written. */
  if (round.moved) {
    round.moved = false;
    round.anchors = innerWidth >= 900 ? round.paint.anchors() : [];
  }
  round.strain = v.strain;
  setText($("hud-name"), LEGS[s.leg].name);
  setText($("hud-of"), fill(LINES_MORE.legOf, s.leg + 1, g.LEGS));
  const pips = `${s.worked}/${s.need}`;
  if ($("hud-pips").dataset.k !== pips) {
    $("hud-pips").dataset.k = pips;
    $("hud-pips").replaceChildren(...Array.from({ length: s.need }, (_, i) => el("i", i < s.worked ? "got" : "")));
    setText($("hud-worked"), `${LINES_MORE.workedShort} ${fill(LINES_MORE.of, s.worked, s.need)}`);
  }
  setText($("hud-height-l"), LINES.labels.height);
  setText($("hud-height"), String(Math.ceil(s.height)));
  const high = Math.round(s.height);
  if ($("gauge").dataset.h !== String(high)) {
    $("gauge").dataset.h = String(high);
    $("hud-bar").style.transform = `scaleY(${high / 100})`;
    $("gauge").classList.toggle("low", s.height < 25);
  }
  round.paint(v);
  round.paint2?.(g.view(1));
  paintHands(v);
  let toast = "";
  round.crewRow.forEach((c, i) => {
    const away = round.away[i];
    setText(c.small, away ? (away.gone ? LINES.labels.byGame : LINES_MORE.reconnecting) : "");
    c.li.classList.toggle("drop", !!away && !away.gone);
    c.li.classList.toggle("away", !!away);
    const bubble = round.says[i] && round.says[i].until > round.t ? round.says[i].text : "";
    if (bubble && (!toast || i)) toast = `${round.crew[i].name}: ${bubble}`;
    setText(c.say, bubble);
    c.say.hidden = !bubble;
  });
  $("crew-row").classList.toggle("none-away", !round.away.some(Boolean));
  const phone = innerWidth < 900;
  setText($("toast"), toast);
  if ($("toast").hidden !== (!phone || !toast)) $("toast").hidden = !phone || !toast;
  const resting = s.rest > 0 && !s.over;
  if (resting && $("rest").hidden) {
    setText($("rest-made"), fill(LINES_MORE.legDone, LEGS[s.leg].name));
    setText($("rest-name"), LEGS[s.leg + 1].name);
    setText($("rest-line"), LEGS[s.leg + 1].line);
  }
  if ($("rest").hidden === resting) $("rest").hidden = !resting;
  if (round.live.length) { $("live").textContent = round.live.join(" "); round.live = []; }
}

/* ---------------- the clock ---------------- */
let before = performance.now();
/* The stage is drawn every frame. The page over it changes far less
   often: on a key or an event, and else a dozen times a second. */
function paint(dt) {
  const round = R;
  if (round.dirty || round.frozen || performance.now() - round.painted >= 80) paintPage();
  sky.draw(skyView(round), dt);
  tethers(round);
}

/* A thin line from each call's slip to the window of who is calling. */
function tethers(round) {
  if (!round.anchors.length) return;
  const windows = sky.layout?.()?.windows;
  if (!windows?.length) return;
  const canvas = $("sky"), c = canvas.getContext("2d"), k = canvas.width / (round.wide || 1);
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  for (const a of round.anchors) {
    const w = windows[a.caller];
    if (!w) continue;
    const x = w.x + w.w / 2, y = w.y + w.h * 0.3, mid = (a.x + x) / 2;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.quadraticCurveTo(mid, Math.max(a.y, y) + 24, x, y);
    c.lineWidth = 3; c.strokeStyle = "rgba(20,16,30,.55)"; c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = "#fff6e4"; c.stroke();
    c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fillStyle = "#fff6e4"; c.fill();
  }
  c.restore();
}

/* The stage is measured when its box changes, never in the loop. */
new ResizeObserver(([entry]) => {
  if (!R || !sky || !entry.contentRect.width) return;
  R.wide = entry.contentRect.width;
  R.moved = true;
  sky.resize();
}).observe($("stage"));

function frame(now) {
  const real = Math.min(0.05, Math.max(0, (now - before) / 1000));
  before = now;
  if (R && screen === "play") {
    const from = performance.now();
    const held = R.paused || R.counting || R.frozen;
    if (!held) {
      for (let left = real * rate; left > 1e-6; left -= 0.05) advance(Math.min(0.05, left));
    }
    paint(held ? 0 : real * rate);
    if (measure) {
      /* ?measure=1 waits for the pixels and the layout, so the time is the whole frame's. */
      $("sky").getContext("2d").getImageData(0, 0, 1, 1);
      void $("play").offsetHeight;
      draws.push(performance.now() - from);
      if (draws.length > 900) draws.shift();
    }
    if (R.game.state.over && R.t - R.overAt > 2.2) finish();
  }
  requestAnimationFrame(frame);
}

/* ---------------- countdown and pause ---------------- */
let countTimer = 0;
function stopCount() { clearTimeout(countTimer); $("count").hidden = true; }
function countdown() {
  stopCount();
  const round = R;
  round.counting = true;
  let n = 3;
  const next = () => {
    if (R !== round) return;
    if (!n) { round.counting = false; $("count").hidden = true; return; }
    $("count").hidden = false;
    $("count").textContent = String(n--);
    countTimer = setTimeout(next, 700 / rate);
  };
  next();
}
function pause() {
  if (!R || screen !== "play" || R.paused || R.game.state.over || R.frozen) return;
  stopCount();
  R.counting = false;
  R.paused = true;
  $("paused").hidden = false;
  $("resume").focus();
}
function resume() {
  if (!R?.paused) return;
  R.paused = false;
  $("paused").hidden = true;
  $("input").focus({ preventScroll: true });
  countdown();
}
$("pause").onclick = pause;
$("resume").onclick = resume;
$("quit").onclick = () => finish(true);
$("pause").setAttribute("aria-label", LINES_MORE.pause);
$("paused-title").textContent = LINES_MORE.paused;
$("paused-note").textContent = LINES_MORE.pausedNote;
$("resume").textContent = LINES_MORE.resume;
$("quit").textContent = LINES_MORE.endRound;
document.addEventListener("visibilitychange", () => { if (document.hidden && !auto) pause(); });

/* ---------------- keys ---------------- */
const input = $("input");
let keyAt = 0;
function typed(ch) {
  if (!R || screen !== "play" || R.paused || R.counting || R.frozen) return;
  if (!solo(R.mode) && ch >= "1" && ch <= String(SET_PHRASES.length)) { say(0, SET_PHRASES[Number(ch) - 1]); return; }
  press(0, ch);
}
function letGo() {
  if (!R || screen !== "play" || R.paused || R.counting) return;
  R.game.letGo(0);
  R.callStart = null;
  R.dirty = true;
}
document.addEventListener("keydown", (e) => {
  if (screen !== "play" || !R) return;
  if (e.key === "Escape") { e.preventDefault(); if (!$("sheet").hidden) closeSheet(true); else if (R.paused) resume(); else pause(); return; }
  if (R.paused || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.key === " " || e.key === "Enter") && e.target.closest?.("button")) return;
  if (e.key === "Backspace") { e.preventDefault(); keyAt = performance.now(); letGo(); return; }
  if (e.key.length === 1) {
    e.preventDefault();
    keyAt = performance.now();
    if (!e.repeat) typed(e.key);
  }
});
/* A phone's keyboard may name no key: read what arrived in the box. */
input.addEventListener("beforeinput", (e) => {
  if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") e.preventDefault();
  if (e.inputType === "deleteContentBackward" && performance.now() - keyAt > 50) letGo();
});
input.addEventListener("input", (e) => {
  const text = input.value;
  input.value = "";
  if (e.inputType === "insertFromPaste" || performance.now() - keyAt < 50) return;
  for (const ch of text) typed(ch);
});
$("play").addEventListener("click", (e) => {
  if (!e.target.closest("button, .over")) input.focus({ preventScroll: true });
});

/* The set phrases live in a small sheet behind one button. */
function openSheet() { $("sheet").hidden = false; $("say").setAttribute("aria-expanded", "true"); }
function closeSheet(back = false) {
  $("sheet").hidden = true;
  $("say").setAttribute("aria-expanded", "false");
  if (back) input.focus({ preventScroll: true });
}
$("say").textContent = LINES_MORE.say;
/* A touch screen gets a button that brings its keyboard back. */
$("kbd").hidden = !matchMedia("(pointer: coarse)").matches;
$("kbd").setAttribute("aria-label", LINES_MORE.keyboard);
$("kbd").onclick = () => { input.blur(); input.focus({ preventScroll: true }); };
$("sheet-close").textContent = LINES_MORE.close;
/* The keyboard stays up while the sheet is used. */
for (const id of ["say", "sheet"]) $(id).addEventListener("pointerdown", (e) => e.preventDefault());
$("say").onclick = () => ($("sheet").hidden ? openSheet() : closeSheet(true));
$("sheet-close").onclick = () => closeSheet(true);
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeSheet(true); });

/* ---------------- the end card ---------------- */
let cardAt = 0;
function tipFor(round) {
  const t = round.game.state.tally[0];
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const missedHands = round.handsMissed || 0;
  const tips = LINES.tips;
  const worst = Object.entries(round.missedKeys).sort((a, b) => b[1] - a[1])[0];
  if (missedHands) return fill(tips.missedHands, missedHands);
  if (t.missed) return fill(tips.ranOut, t.missed);
  if (round.wrongControl > 1) return fill(tips.wrongControl, round.wrongControl);
  if (round.calling === "open" && t.calls - t.clean > 0) return fill(LINES_MORE.lostTip, t.calls - t.clean);
  if (round.rungWaits.length && avg(round.rungWaits) > 5) return fill(tips.slowToWork, Math.round(avg(round.rungWaits)));
  if (worst && worst[1] > 1) return fill(tips.worstKey, worst[0]);
  if (t.calls) return tips.clean;
  return LINES_MORE.noTip;
}
function finish(quit = false) {
  const round = R;
  if (!round || screen !== "play") return;
  stopCount();
  const s = round.game.state, t = s.tally[0];
  const made = s.over === "made";
  $("paused").hidden = $("rest").hidden = true;
  input.blur();
  show("end");
  R = null;
  round.done = true;
  lastRound = round;
  setText($("end-title"), made ? LINES.end.landed : LINES.end.down);
  if (quit) setText($("end-title"), LINES_MORE.runEnded);
  setText($("end-sub"), made ? fill(LINES_MORE.allMade, round.game.LEGS) : `${fill(LINES_MORE.reached, s.leg + 1, round.game.LEGS)} ${LINES_MORE.fiveLegs}`);
  const data = bests(), k = `${round.mode}:${round.crew[0].pace}`, was = data[k];
  const keep = !round.silent;
  let line;
  if (round.mode === "today") {
    const day = dayNumber(), had = data.today?.day === day ? data.today : null;
    if (had) line = fill(LINES_MORE.todayAlready, had.score);
    else {
      line = quit ? "" : LINES_MORE.todayKept;
      if (keep && !quit) data.today = { day, score: t.score, made, leg: s.leg + 1 };
    }
  } else {
    line = was === undefined ? LINES_MORE.firstRun : t.score >= was ? LINES_MORE.newBest : fill(LINES_MORE.oldBest, was);
    if (quit && (was === undefined || t.score > was)) line = "";
    if (keep && !quit && (was === undefined || t.score > was)) data[k] = t.score;
  }
  if (keep) { data.logbook = [...round.logbook]; save(data); }
  setText($("end-best"), line);
  setText($("log-head"), fill(LINES_MORE.logbook, round.logbook.size, CONTROLS.length));
  setText($("log-new"), round.fresh.length ? fill(LINES_MORE.logNew, round.fresh.join(", ")) : LINES_MORE.logNone);
  $("end-score").setAttribute("aria-label", fill(LINES_MORE.score, t.score));
  const counted = performance.now();
  const count = (now) => {
    const f = reduced() || round.silent ? 1 : Math.min(1, (now - counted) / 900);
    $("end-score").textContent = String(Math.round(t.score * (1 - (1 - f) ** 3)));
    if (f < 1) requestAnimationFrame(count);
  };
  count(counted);
  const speed = round.playTime ? Math.round((round.myKeys * 12) / round.playTime) : 0;
  const stats = [[LINES_MORE.calls, t.calls], [LINES_MORE.clean, t.clean], [LINES_MORE.worked, t.worked], [LINES_MORE.early, t.early], [LINES.end.ranOut, t.missed], [LINES_MORE.speed, fill(LINES_MORE.wpm, speed), LINES_MORE.speedNote]];
  $("end-stats").replaceChildren(...stats.map(([label, value, note]) => {
    const d = el("div");
    d.append(el("dt", "", label), el("dd", "num", String(value)));
    if (note) d.append(el("dd", "note", note));
    return d;
  }));
  setText($("tip-head"), LINES.end.tipHeading);
  setText($("tip"), tipFor(round));
  setText($("crew-head"), LINES.end.crew);
  $("end-crew").replaceChildren(...round.crew.map((c, i) => {
    const tr = el("tr"), name = el("td");
    name.innerHTML = markSvg(i);
    name.append(c.name);
    const by = c.game || round.away[i]?.gone ? LINES.labels.byGame : c.standIn ? LINES_MORE.standIn : LINES.labels.byPerson;
    tr.append(name, el("td", "num", fill(LINES_MORE.paceCol, c.pace)), el("td", "", by));
    return tr;
  }));
  setText($("end-note"), "");
  $("again").textContent = LINES_MORE.again;
  $("change").textContent = LINES_MORE.change;
  cardAt = performance.now();
  $("end-title").focus({ preventScroll: true });
}
let lastRound = null;
/* Keys are ignored for a moment after the card comes up. */
const early = () => performance.now() - cardAt < 600;
document.addEventListener("keydown", (e) => { if (screen === "end" && early() && e.key !== "Tab") { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
$("again").onclick = () => { if (!early()) begin(lastCrew); };
$("change").onclick = () => { if (!early()) { paintStart(); show("start"); $("go").focus(); } };

/* ---------------- jumping to a screen, for photographs ---------------- */
const SCREENS = ["play", "rough", "words", "waiting", "hands", "fog", "rest", "pause", "drop", "say", "end", "down", "trouble", "streak"];
async function jump(where) {
  if (where === "lobby") { if (solo(choice.mode)) choice.mode = "four"; paintStart(); openLobby(); return; }
  if (!SCREENS.includes(where)) return;
  if ((where === "drop" || where === "say") && solo(choice.mode)) choice.mode = "four";
  const leg = { rough: 2, hands: 1, fog: 1, drop: 1, waiting: 1 }[where] || 0;
  /* ?leg= may name any of the five places; a height may be set with ?height=. */
  const asked = q.has("leg") ? Math.max(0, Math.min(LEGS.length - 1, Number(q.get("leg")) - 1 || 0)) : leg;
  begin(crewFor(choice.mode), {
    silent: true, auto: true, legs: asked > 2 ? LEGS.length : 3,
    startLeg: asked,
    slip: where === "words" ? 12 : 30,
    /* A typist who is hardly there, for the run that ends in the trees. */
    temper: where === "down" ? { wake: 7, wpm: 30 } : where === "end" ? { wpm: 80, wake: 0.3 } : where === "words" || where === "waiting" ? { wpm: 90 } : where === "play" ? { wake: 2.5 } : {},
  });
  const round = R, s = () => round.game.state;
  const run = (seconds, until) => {
    for (let i = 0; i < seconds * 20 && !s().over; i++) {
      advance(0.05);
      if (until && until()) return true;
    }
    return false;
  };
  /* A slow crew, so that finished calls are still open to be seen. */
  if (where === "words" || where === "waiting") round.crew.forEach((c) => { if (c.live) c.live.wake = 5; });
  const v = () => round.game.view(0);
  const rung = (x) => x.panel.some((c) => c.rung >= 0 && c.rung !== c.at);
  const lineUp = (x) => x.line.length >= 2 && x.order && x.order.typed > 3;
  const reach = {
    /* In the first leg, with the hints up; later, a busy moment. */
    play: () => { const x = v(), first = !q.has("leg") && !q.has("watch"); return (first ? round.ordersSeen <= 2 && rung(x) : round.t > 12) && x.order?.typed > 3 && x.line.length >= 1; },
    rough: () => { const x = v(); return lineUp(x) && x.line.some((c) => c.done && c.said.includes(GONE)); },
    /* An order in hand leaves room for one waiting call, never two. */
    words: () => { const x = v(); return x.order?.lostWords.length && x.order.typed > 5 && x.waiting.length === 1; },
    waiting: () => v().waiting.length === 2 && v().line.length >= 1,
    hands: () => !!s().hands && s().hands.seats[0].typed >= 3 && s().hands.seats.some((h) => h.landed),
    fog: () => s().fog > 0 && s().fog < 10 && v().line.length >= 2,
    rest: () => s().rest > 0 && s().rest < 3.5,
    drop: () => !!round.away[2] && lineUp(v()),
    pause: () => lineUp(v()),
    say: () => lineUp(v()),
    trouble: () => lineUp(v()),
    streak: () => lineUp(v()),
  }[where];
  const reached = run(900, reach);
  if (where === "end" || where === "down") {
    paint(0);
    finish();
  } else {
    round.frozen = true;
    if (where === "pause") $("paused").hidden = false;
    if (where === "say") openSheet();
    if (q.has("height")) s().height = Number(q.get("height")) || s().height;
    if (where === "trouble") {
      s().height = 12;
      for (const o of s().orders) o.left = o.total * 0.08;
      for (let i = 0; i < 3; i++) sky.on("missed");
    }
    if (where === "streak") sky.on("streak", { n: 6 });
    paint(0);
    /* The place may still be painting: wait, then let the stage settle. */
    await sky.prepare?.(s().leg);
    for (let i = 0; i < 90; i++) sky.draw(skyView(round), 0.05);
    paint(0);
  }
  document.documentElement.dataset.ready = reached || !reach ? "yes" : "missed";
}

/* ---------------- ready ---------------- */
buildStart();
paintStart();
viewport();
requestAnimationFrame(frame);
jump(q.get("screen")).then(() => { document.documentElement.dataset.ready ||= "yes"; });

window.__crewTrial = {
  get game() { return (R || lastRound)?.game || null; },
  view: (seat = 0) => (R || lastRound)?.game.view(seat) || null,
  rate,
  draws,
  layout: () => sky?.layout?.() || null,
};
