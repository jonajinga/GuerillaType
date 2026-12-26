/* The welcome's rooms (src/welcome.njk; plans/home-page.md, W3 and W4). The
   page asks for this file once the words are painted and nothing else is
   waiting. It turns the six links into buttons, each of which opens a room
   in the scene's box: a keyboard, a speed that climbs, a book, the village
   at night, a race, and a picture story. The words of a room are in the
   page. The typing is the page's own: a room gives it lines
   (window.__gtWelcome) and is told of each key, and what it draws waits for
   the next frame, so that no key waits on it. The race and the story are
   files of their own, asked for when their door is first pressed. A cover on
   the shelf under the first screen opens the book room at its own book. */
import { getActive } from "../profiles.js";
import { speedUnit, speedValue } from "../util/speed-unit.js";
import { motionAllowed } from "../util/motion.js";

const root = document.documentElement, scene = document.getElementById("welcome-scene"), status = document.getElementById("welcome-status");
const SVG = "http://www.w3.org/2000/svg";

/* ---- Learn the keys: the letter wanted stands up, and a key typed goes down.
   On a touch screen a key does as little as it can: the one typed is not
   marked, and the one wanted is a second drawing of that key, standing, in a
   picture of its own laid over the board, so that one node changes for each
   key and nothing on the board does. ---- */
const TOUCH = matchMedia("(pointer:coarse)").matches;
const QWERTY = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
function keyboard(stage) {
  let keys, line = "", wanted = null, over = null;
  function build(rows) {
    const lead = [0, 1.5, 1.75, 2.25], svg = document.createElementNS(SVG, "svg");
    keys = new Map(); wanted = null;
    const make = (into, tag, set) => { const e = document.createElementNS(SVG, tag); for (const k in set) e.setAttribute(k, set[k]); into.append(e); return e; };
    const key = (x, y, w, c) => {
      const g = make(svg, "g", c ? { "data-k": c } : {});
      make(g, "rect", { x: x + 0.04, y: y + 0.14, width: w - 0.08, height: 0.84, rx: 0.14 });
      const top = make(g, "g", {});
      make(top, "rect", { class: "is-cap", x: x + 0.04, y: y + 0.11, width: w - 0.08, height: 0.76, rx: 0.14 });
      if (c && c.length === 1 && c !== " ") make(top, "text", { x: x + w / 2, y: y + 0.68 }).textContent = c.toUpperCase();
      /* The two keys a hand finds by touch. */
      if (y === 2 && (x === lead[2] + 3 || x === lead[2] + 6)) make(top, "path", { d: `M${x + 0.38} ${y + 0.79}h.24` });
      if (c) keys.set(c, g);
    };
    svg.setAttribute("class", "welcome-keys");
    svg.setAttribute("viewBox", "0 0 15 5");
    rows.forEach((row, y) => {
      let x = lead[y];
      if (x) key(0, y, x, "");
      Array.from(row).forEach((c, i) => { const w = y === 1 && i === 12 ? 1.5 : 1; key(x, y, w, c); x += w; });
      if (15 - x > 0.1) key(x, y, 15 - x, y ? "" : "Backspace");
    });
    for (const x of [0, 1.25, 2.5, 10, 11.25, 12.5, 13.75]) key(x, 4, 1.25, "");
    key(3.75, 4, 6.25, " ");
    over = TOUCH ? svg.cloneNode() : null;
    stage.replaceChildren(...[svg, over].filter(Boolean));
  }
  build(QWERTY);
  /* The person's own layout, when it has every letter; else QWERTY. */
  const layout = getActive()?.settings?.layout;
  if (layout && layout !== "qwerty") import("../engine/layout-registry.js").then(({ REGISTRY }) => {
    const own = REGISTRY.find((l) => l.id === layout);
    if (own && [..."abcdefghijklmnopqrstuvwxyz;"].every((c) => own.base.join("").includes(c))) { build(own.base); if (line) want(0); }
  }).catch(() => {});
  function want(at) {
    const g = keys.get(line[at]) || null;
    if (g === wanted) return;
    if (over) {
      if (g && !g.stands) { g.stands = g.cloneNode(true); g.stands.classList.add("is-wanted"); }
      over.replaceChildren(...(g ? [g.stands] : []));
      wanted = g;
      return;
    }
    if (wanted) wanted.classList.remove("is-wanted");
    if (g) g.classList.add("is-wanted");
    wanted = g;
  }
  function down(k) {
    if (TOUCH) return;
    const g = keys.get(k.toLowerCase());
    if (!g) return;
    g.classList.add("is-down");
    clearTimeout(g.up);
    g.up = setTimeout(() => g.classList.remove("is-down"), 110);
  }
  return {
    reset(text) { line = text; want(0); },
    progress(past, count, part, k, at) { down(k); want(at); },
    finish(k) { down(k); want(-1); },
  };
}

/* ---- Get faster: this line's own speed so far, and its climb by the word ---- */
function speed(stage) {
  const figure = stage.querySelector("span"), unit = stage.querySelector("small"), svg = stage.querySelector("svg"), run = stage.querySelector("polyline");
  let points = [], told = 0;
  const wpm = (at, ms) => at / 5 / (ms / 60000);
  const say = (w) => { told = performance.now(); figure.textContent = speedValue(w, speedUnit()); };
  function plot(x, w) {
    points.push([x, w]);
    const top = Math.max(60, ...points.map((p) => p[1])) * 1.05;
    run.setAttribute("points", points.map(([a, b]) => `${(a * 100).toFixed(1)},${(20 - b / top * 20).toFixed(2)}`).join(" "));
    svg.style.setProperty("--to", `${(x * 100 + (x ? 1 : 0)).toFixed(1)}%`);
  }
  return {
    reset() { points = []; unit.textContent = speedUnit(); plot(0, 0); say(0); },
    /* The first word's end is the first moment there is a speed to tell.
       After it the figure changes four times a second at most, and only at
       a word's end with motion off. */
    progress(past, count, part, k, at, ms) {
      const word = past >= points.length;
      if (word) plot(part, wpm(at, ms));
      if (word || (past && motionAllowed() && performance.now() - told > 250)) say(wpm(at, ms));
    },
    /* The speed at the end is the result's own, which counts whole words. */
    finish(k, ms, w) { plot(1, w); say(w); },
  };
}

/* ---- Read a book: its page, open at the line being typed ---- */
function book(stage) {
  const line = stage.querySelector(".welcome-book__line"), title = stage.querySelector(".welcome-book__title"), by = stage.querySelector(".welcome-book__by"), cover = stage.querySelector("img");
  const own = { title: title.textContent, by: by.textContent, src: cover.getAttribute("src") };
  return {
    /* The book it is open at: one of the shelf's, or its own. A shelf's
       cover is there at once, small, until the whole one has come. */
    show(b = own) {
      title.textContent = b.title; by.textContent = b.by; cover.src = b.src;
      if (!b.full) return;
      const whole = new Image();
      whole.src = b.full;
      whole.decode().then(() => { if (cover.src === b.src) cover.src = whole.src; }).catch(() => {});
    },
    reset(text) { line.textContent = text; }, progress() {}, finish() {},
  };
}

/* ---- Play a game: the village itself, by night, with a rocket for each word ---- */
let say = () => {};
function night() {
  let sent = 0;
  return {
    reset() { sent = 0; },
    /* One for a word, however often it is typed again. */
    progress(past) { while (sent < past) { sent++; say(["rocket"]); } },
    finish() { say(["rocket"]); },
  };
}

/* ---- Race a friend, Type a story, and For a child: a part that is fetched ---- */
function later(load) {
  return (stage) => {
    let part = null, asked = false, told = [];
    const hear = (what) => (...rest) => {
      if (part) return part[what](...rest);
      if (what === "reset") told = [];
      told.push([what, rest]);
      /* A part that did not come is asked for again with the next line. */
      if (asked || what !== "reset") return;
      asked = true;
      load().then((m) => m.default(stage)).then((made) => { part = made; for (const [w, r] of told) part[w](...r); }).catch(() => { asked = false; });
    };
    return { reset: hear("reset"), progress: hear("progress"), finish: hear("finish"), leave: () => part && part.leave() };
  };
}
const story = later(() => import("./welcome-story.js"));

const DRAW = { learn: keyboard, faster: speed, book, game: night, race: later(() => import("./welcome-race.js")), story, child: story };
let open = null, telling = 0, shelf = null;

function draws(room) {
  const { stage } = room, said = [];
  let asked = false;
  /* Told of a key, this only keeps it; a line's start is drawn at once. */
  return (m) => {
    if (m[0] === "back") return leave();
    if (m[0] === "reset") { said.length = 0; stage.reset(m[1]); return; }
    said.push(m);
    if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; for (const [what, ...rest] of said.splice(0)) if (open === room) stage[what](...rest); }); }
  };
}
function show(room) {
  if (open) { open.node.hidden = true; open.door.setAttribute("aria-expanded", "false"); if (open.stage.leave) open.stage.leave(); }
  open = room;
  if (room) { room.node.hidden = false; room.door.setAttribute("aria-expanded", "true"); }
  /* The village is behind the room, and is not read there; but one room is
     the village. */
  for (const p of scene.querySelectorAll(".welcome-still")) p.toggleAttribute("inert", !!room && !room.village);
  scene.toggleAttribute("data-night", !!room && room.village);
  clearTimeout(telling);
}
/* `book` is the cover on the shelf that was pressed, with its book. */
function enter(room, book) {
  show(room);
  if (room.stage.show) room.stage.show(book);
  room.from = book ? book.link : room.door;
  /* On a short screen the doors may have been scrolled to. */
  scrollTo(0, 0);
  say = window.__gtWelcome(book ? book.lines : room.lines, draws(room), room.village);
  /* The typing takes the focus, but not on a phone, whose keyboard would
     come up over the room unasked. */
  if (root.hasAttribute("data-touch")) room.door.focus({ preventScroll: true });
  telling = setTimeout(() => { status.textContent = book ? book.title : room.name; }, 100);
}
/* Back to the door, or to the cover, wherever on the page it is. */
function leave() {
  const { door, from } = open;
  show(null);
  window.__gtWelcome();
  from.focus({ preventScroll: from === door });
}

for (const link of document.querySelectorAll("a[data-door]")) {
  const id = link.dataset.door, node = document.getElementById(`welcome-room-${id}`), door = document.createElement("button");
  const room = { door, node, village: id === "game", name: link.textContent.trim(), stage: DRAW[id](node.querySelector(".welcome-room__stage")), lines: [...document.querySelectorAll(`[data-room-line~="${id}"]`)].map((p) => p.textContent) };
  const held = document.activeElement === link;
  door.type = "button";
  door.className = link.className;
  door.dataset.door = id;
  door.setAttribute("aria-expanded", "false");
  door.setAttribute("aria-controls", node.id);
  door.append(...link.childNodes);
  link.replaceWith(door);
  if (held) door.focus({ preventScroll: true });
  door.addEventListener("click", () => { if (open !== room) return enter(room); room.from = door; leave(); });
  node.querySelector("[data-room-back]").addEventListener("click", leave);
  if (id === "book") shelf = room;
}

/* A cover stays a link: a press with a key held, or the middle button, opens
   the book's page as any link does. */
for (const link of document.querySelectorAll(".welcome-cover")) link.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  enter(shelf, { link, title: link.textContent.trim(), by: link.dataset.by, src: link.querySelector("img").src, full: link.dataset.full, lines: link.dataset.lines.split("|") });
});
