/* The welcome's race, painted off the page's own thread (welcome-race.js
   starts this): Typing Race's road by the coast (games/course/road.js), all
   of it on one canvas. The person's car goes by their right letters; the
   other is the toad's, at the pace it has in the game. No figure or name is
   shown for it.

   The two drive while a line is typed and for three seconds after the last
   key; then everything rests until the next. With motion off nothing is
   eased: both cars are put where they are at each word's end, and stand
   still between.

   The road asks a document for its canvases and for the elements the game
   slides, so it is given one that answers with canvases that need no page
   and with elements that do nothing. */
import { createRoad } from "../games/course/road.js";

const idle = { append() {}, replaceChildren() {}, replaceWith() {}, insertBefore: (e) => e, animate() {}, toBlob() {} };
self.document = { createElement: (tag) => Object.assign(tag === "canvas" ? new OffscreenCanvas(1, 1) : {}, idle, { style: {} }) };

/* The driver's faces are drawn by the page: what the road takes for a figure
   is a name to ask for it by, and is filled in when the picture comes. */
const faces = new Map();
const figureOf = (options) => { const id = String(faces.size), f = { svg: id, box: [], points: { head: [] } }; faces.set(id, { f, options }); return f; };
self.Image = function () {
  const c = new OffscreenCanvas(1, 1);
  Object.defineProperty(c, "src", { set(v) { const id = v.split(",").pop(), face = faces.get(id); face.c = c; self.postMessage(["face", id, face.options]); } });
  return c;
};
function face(id, bitmap, box, head) {
  const { f, c } = faces.get(id);
  if (!bitmap) return c.onerror();
  c.width = bitmap.width; c.height = bitmap.height;
  c.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close();
  f.box.push(...box); f.points.head.push(...head);
  c.onload();
  setTimeout(() => { if (!going) paint(); if (--missing === 0) show(); }, 0);
}

/* The toad's 40 wpm, in letters a millisecond. */
const PACE = 40 * 5 / 60000;
const REST = 3000, ROLL = 2600;
let out = null, own = null, road = null, size = null, made = "", shown = false, missing = 2, res = 1, still = false;
let line = "", right = [], n = 0, words = 0, from = 0, gone = 0, over = false, home = false, until = 0, was = 0, going = false, cost = 6;
const now = () => performance.now();
/* Where the other car is by now; it stays there once the line is done. */
const theirs = () => (from ? Math.min(line.length, (now() - from) * PACE) : 0);

function paint() { if (road) road.whole(undefined, res, out, !over); }
function show() { if (!shown && road) { shown = true; self.postMessage(["ready"]); } }
/* Both cars where they are, at once. */
function put() {
  const s = road.state, all = line.length;
  s.t += 1;
  s.you = s.want = n * road.step1 + (s.over ? 118 : 0);
  s.rival = gone * road.step1 + (gone >= all ? 104 : 0);
  road.step(0, { you: n, rival: gone });
  paint();
}
/* The other car is over the line first: it drives on out of sight, and the
   person types on to the end, as in the game. */
const theyAreIn = () => { if (!home && road && line && gone >= line.length && n < line.length) { home = true; road.rivalHome(); } };
/* The line is done. Over it first, the person's car rolls on, and no paper
   is thrown, which would fall for long after; after the other, it crosses
   the line all the same. */
const end = () => {
  if (n !== line.length) return;
  if (gone < n && !home) return road.win(false);
  if (!home) { home = true; road.rivalHome(); }
  road.arrive();
};

/* The land, painted for this box, this ground, and this length of line; the
   lines are of one length, so that it is painted once. */
function lay() {
  if (!size || !line) return;
  const [w, h, dpr, dark] = size, is = [...size, line.length].join();
  if (is === made) return;
  made = is; going = false;
  res = Math.min(dpr, w < 600 ? 2 : 1.6);
  out.width = Math.round(w * res); out.height = Math.round(h * res);
  road = createRoad({ ...idle }, { rival: { id: "toad" }, place: "coast", chars: line.length, dark, own, reduced: still });
  road.resize(w, h, dpr);
  if (from && !over) gone = theirs();
  if (home) road.rivalHome();
  if (over) end();
  put();
  /* The faces come a moment later; it does not wait for them for ever. */
  setTimeout(show, 1500);
  if (from && !over) go(REST);
}
function frame() {
  if (!going) return;
  const t = now(), dt = Math.min(0.06, (t - was) / 1000);
  /* A device whose frames run long is given 20 a second. */
  if (cost < 12 || dt > 0.045) {
    was = t;
    /* After a rest it makes up the way it has gone since, and does not jump. */
    if (!over) { gone = Math.min(theirs(), gone + dt * 1000 * PACE * 6); theyAreIn(); }
    road.step(dt, { you: n, rival: gone });
    paint();
    cost += (now() - t - cost) * 0.1;
  }
  if (t < until) next(); else going = false;
}
const next = () => (self.requestAnimationFrame ? self.requestAnimationFrame(frame) : setTimeout(frame, 16));
function go(ms) {
  until = now() + ms;
  if (!going && !still) { going = true; was = now(); next(); }
}

/* One key, and whether it was the right one. */
function mark(k, at) {
  if (k === "Backspace") right.length = at;
  else {
    const ok = k === line[at - 1];
    right[at - 1] = ok;
    if (road && !still) { if (ok) road.key(at); else road.wrong(); }
  }
  n = right.filter(Boolean).length;
}

const HEAR = {
  init(canvas, who) { out = canvas; own = { id: "own", who, figureOf }; },
  look(w, h, dpr, dark, off) { still = off; size = [w, h, dpr, dark, off]; lay(); },
  face,
  reset(text) {
    going = false;
    line = text; right = []; n = words = from = gone = 0; over = home = false;
    if (road) { road.again(); put(); }
    lay();
  },
  progress(past, k, at, ms) {
    if (!from) from = now() - ms;
    mark(k, at);
    const word = past !== words;
    if (road && word && past > words && !still) road.word(right.lastIndexOf(false) <= line.lastIndexOf(" ", at - 2));
    words = past;
    if (!road) return;
    if (!still) go(REST); else if (word) { gone = theirs(); theyAreIn(); put(); }
  },
  finish(k, ms) {
    mark(k, line.length);
    over = true; if (!home) gone = Math.min(line.length, ms * PACE);
    if (!road) return;
    end();
    if (still) put(); else go(ROLL);
  },
  leave() { going = false; },
};
self.onmessage = ({ data: [what, ...rest] }) => { try { HEAR[what](...rest); } catch { self.postMessage(["failed"]); } };

/* Where both cars are, for the gate (scripts/check-welcome.mjs). */
self.__race = () => ({ you: road.state.you / road.step1, rival: road.state.rival / road.step1, n, over, going, end: road.state.over, home });
