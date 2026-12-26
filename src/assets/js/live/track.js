/* The race track (release RR6; plans/race-results.md, section 4): where
   everyone is, above the text. Two forms: a lane for each racer, or one
   strip with every racer's mark on it. Loaded when a live race starts,
   never with the typing page.

   createTrack({ id, racers, form, reduced }) -> { el, move, figure, finish, keys, typed, destroy }
     racers  [{ n, name, mark, you, rec }], you first
     form    "lanes" or "strip" (trackForm below)
     move(n, share)        how far along the text, 0 to 1. By transform
                           alone, and only when it moved half a pixel. With
                           reduced motion it steps twice a second.
     figure(n, text)       the racer's speed so far; on the strip only yours
                           is shown
     finish(n, text)       the mark takes the flag and the lane shows the
                           time. Until then a mark stops just short of it,
                           since positions are smoothed between messages and
                           could cross early.

     keys(n, k)            the racer's own keyboard, in their lane (live/lane-keys.js)
     typed(n, i, text)     its key for the last of i letters goes down

   Hidden from screen readers: the place list says who is where, as it did. */
import { icon } from "../util/icons.js";
import { markNode } from "../util/racer-mark.js";
import { exactTime } from "../util/exact-time.js";

export const TRACK_CHOICES = Object.freeze(["lanes", "strip", "off"]);
export const LANES_MOST = 4;
/* Lanes for four or fewer on a screen of 640 px or more, and the strip
   otherwise; the strip always when it is chosen; "" for no track. */
export function trackForm(choice, count, wide) {
  const want = TRACK_CHOICES.includes(choice) ? choice : "lanes";
  if (want === "off" || count < 2) return "";
  return want === "lanes" && wide && count <= LANES_MOST ? "lanes" : "strip";
}

const MARK = 14, SHORT = 8, STEP_MS = 500;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export function createTrack({ id, racers, form, reduced = false }) {
  const root = el("div", `race-track race-track--${form}`);
  root.id = id;
  root.setAttribute("aria-hidden", "true");
  const flag = () => { const f = el("span", "race-track__flag"); f.innerHTML = icon("flag"); return f; };
  const lanes = form === "lanes";
  const by = new Map();
  const boards = new Map(), whos = new Map();
  let shared = null, sharedFigure = null;
  if (!lanes) {
    shared = el("div", "race-track__line");
    shared.append(flag());
    sharedFigure = el("span", "race-track__figure");
    root.append(shared, sharedFigure);
  }
  /* On the strip you are drawn last, so your mark is on top. */
  for (const r of lanes ? racers : [...racers].reverse()) {
    const run = el("span", "race-track__mark");
    run.dataset.n = String(r.n);
    if (r.you) run.dataset.you = "";
    run.append(markNode(r.mark));
    const line = lanes ? el("div", "race-track__line") : shared;
    const figure = lanes ? el("span", "race-track__figure") : r.you ? sharedFigure : null;
    if (lanes) {
      const who = el("span", "race-track__who");
      who.append(markNode(r.mark), el("span", "race-track__name", r.you ? "You" : r.name));
      whos.set(r.n, who);
      if (r.rec) { const h = el("span", "race-track__rec"); h.innerHTML = icon("history"); who.append(h); }
      /* A pacer, played by the site (plans/good-company.md): its own sign, never a recording's. */
      else if (r.pacer) { const h = el("span", "race-track__rec"); h.dataset.pacer = ""; h.innerHTML = icon("pacer"); who.append(h); }
      line.append(flag());
      root.append(who, line, figure);
    }
    line.append(run);
    by.set(r.n, { run, line, figure, share: 0, x: -1, done: false, at: 0 });
  }

  /* The lines' width, read when it changes and never in a frame. */
  let room = 0;
  const one = lanes ? by.values().next().value.line : shared;
  const measure = () => { room = Math.max(0, one.clientWidth - MARK); for (const o of by.values()) put(o); };
  const put = (o) => {
    const x = o.done ? room : Math.min(room - SHORT, Math.max(0, o.share) * room);
    const at = Math.max(0, x);
    if (Math.abs(at - o.x) < 0.5) return;
    o.x = at;
    o.run.style.transform = `translateX(${at.toFixed(1)}px)`;
  };
  const seen = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
  if (seen) seen.observe(one);

  return {
    el: root,
    form,
    measure,
    move(n, share) {
      /* Moved to another place in the page while hidden: measure once more. */
      if (!room) measure();
      const o = by.get(n);
      if (!o || o.done) return;
      if (reduced) { const t = performance.now(); if (t - o.at < STEP_MS) return; o.at = t; }
      o.share = share;
      put(o);
    },
    figure(n, text) {
      const o = by.get(n);
      if (o && o.figure && !o.done && o.figure.textContent !== text) o.figure.textContent = text;
    },
    finish(n, ms) {
      if (!room) measure();
      const o = by.get(n);
      if (!o || o.done) return;
      if (boards.has(n)) boards.get(n).rest();
      o.done = true;
      put(o);
      if (o.figure && ms > 0) { o.figure.textContent = exactTime(ms); o.figure.dataset.time = ""; }
    },
    keys(n, k) { const who = whos.get(n); if (!k || !who || boards.has(n)) return; boards.set(n, k); who.append(k.el); measure(); },
    typed(n, i, text) { const k = boards.get(n); if (k && !reduced && !by.get(n).done) k.at(i, text); },
    destroy() { if (seen) seen.disconnect(); root.remove(); },
  };
}
