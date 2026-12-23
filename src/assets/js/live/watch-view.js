/* The race as a watcher sees it (release 482, L5; plans/duels-and-live-
   races.md, B4): the text, every racer's cursor moving through it, and the
   place list. A watcher has no cursor of their own and no input, so this is
   drawn by hand and not by the typing engine: the text is a paragraph of
   letters, each racer's cursor is a small mark laid over the letter they
   have reached, in the color of their mark and under it, and the place list is the
   same one the race itself uses.

   The clock. A racer's positions are stamped on that racer's own run clock,
   which starts with their first key (B5). A watcher has none, so each
   racer's run clock is worked out here from when their positions arrived:
   the earliest an arrival could have been, which is the arrival time less
   the stamp, kept as the smallest seen. Cursors are drawn a quarter second
   behind that, so they move between positions and not past them. When a
   position is late the cursor goes on at that racer's last speed for up to
   1.5 seconds, then waits. A watcher who comes late gets each racer's last
   position at once and the cursors are there; they move on from it.

   Nothing here decides anything. It reads positions and draws them.
   Pure of the network: the page feeds it.

   A replay (release 483, L5; B4a) is this same view, driven from outside:
   `beginDriven` draws the text and nobody's positions, `setCursor` puts a
   racer's cursor on a letter (with a mark when the last key was a
   mistake), and `showRows` draws the place list from rows the caller
   worked out. The view runs no clock of its own then: live/replay-view.js
   owns the replay's clock and plays the kept keystroke logs through it. */

import { placeList, placeWord, markWord } from "../social/place-list.js";
import { markColor, markNode } from "../util/racer-mark.js";
import { icon } from "../util/icons.js";
import { speedFigure } from "../util/speed-figure.js";
import { liveSpeed, nobodyLeads } from "./replay-plan.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { spokenTime } from "../util/exact-time.js";
import { popupButton } from "../util/popup-button.js";
import { reducedMotion } from "../util/motion.js";

/* Drawn behind the newest position, so a cursor moves and does not jump. */
const LAG_MS = 250;
/* The same 1.5 seconds the race itself coasts for (B5). */
const COAST_MS = 1500;
/* The place list is redrawn twice a second at most, and said at most once
   every 10 seconds (B10). */
const LIST_GAP_MS = 500;
const SAY_GAP_MS = 10_000;

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

/* A speed so far. A letters-a-second unit keeps its two places, since a
   whole number of those says nothing. */
const runningSpeed = (wpm) => { const u = speedUnit(); return speedText(wpm, u, u === "wps" || u === "cps" ? 2 : 0); };

/* How many characters a racer has typed, `t` ms into their own run. */
export function charsAt(tr, t, total) {
  const a = tr.samples;
  if (!a.length) return 0;
  let k = a.length - 1;
  while (k >= 0 && a[k].ms > t) k--;
  if (k < 0) return a[0].ms > 0 ? (a[0].i * Math.max(0, t)) / a[0].ms : 0;
  const lo = a[k], hi = a[k + 1];
  if (hi) return lo.i + (hi.i - lo.i) * ((t - lo.ms) / Math.max(1, hi.ms - lo.ms));
  if (tr.fin !== null) return total;
  const prev = k > 0 ? a[k - 1] : null;
  const rate = prev && lo.ms > prev.ms ? (lo.i - prev.i) / (lo.ms - prev.ms) : lo.ms > 0 ? lo.i / lo.ms : 0;
  return Math.min(total, lo.i + Math.max(0, rate) * Math.min(Math.max(0, t - lo.ms), COAST_MS));
}

/* createWatchRace({ id, speed, racers, say, goAt }):
     id      the element id prefix (tt-lr-watch)
     speed   (wpm) -> "58 wpm", in the person's own unit
     racers  () -> [{ n, handle, pic, rank, here, mark }], the seats racing
     say     (text) -> the page's polite region
     goAt    () -> the start, as this browser's own clock (Date.now), or 0
     follow  true for a live race that is watched (release S5, item 9): a
             Follow control of the racers' codenames, a segmented control for
             three or fewer and a pop-up button for more. The text scrolls
             with the followed racer's cursor and a line beside the control
             gives that racer's speed and place in the text. It starts on the
             leader, and holds still when the lead changes. A replay does not
             follow: it shows every cursor on a text that fits. */
export function createWatchRace({ id, speed, racers, say, goAt, follow = false }) {
  const root = el("section", "live-watch");
  root.id = id;
  root.setAttribute("aria-label", "The race");
  const textEl = el("p", "live-watch__text");
  textEl.id = `${id}-text`;
  /* The race's text is content, as the text to type is (plans/quiet.md,
     section 5): calm leaves its words out of the interface's count. */
  textEl.dataset.calmContent = "";
  const count = el("span", "live-watch__count");
  count.id = `${id}-count`;
  count.setAttribute("aria-hidden", "true");
  const places = el("div", "live-places live-watch__places");
  places.id = `${id}-places`;
  /* Follow (S5, item 9). */
  const followEl = el("div", "live-follow");
  followEl.id = `${id}-follow`;
  followEl.hidden = true;
  const followLabel = el("span", "live-follow__label", "Follow");
  followLabel.id = `${id}-follow-label`;
  const followHold = el("div", "live-follow__ctl");
  const stats = el("p", "live-follow__stats");
  stats.id = `${id}-follow-stats`;
  followEl.append(followLabel, followHold, stats);
  let followN = null;
  let followLocked = false;
  let followSig = "";
  if (follow) {
    root.classList.add("live-watch--follow");
    textEl.tabIndex = 0;
    textEl.setAttribute("role", "group");
    textEl.setAttribute("aria-label", "The race's text");
    root.append(followEl);
  }
  root.append(textEl, places, count);

  let text = "";
  let tracks = new Map();
  let cursors = new Map();
  let spots = [];
  let frame = 0;
  let lastList = 0;
  let lastSig = "";
  let lastLead = -1;
  let lastSay = 0;
  let done = true;
  let resize = null;
  /* The Motion switch as well as the device (plans/motion-2.md, fault 3). */
  const reduced = () => reducedMotion();

  const track = (n) => { let t = tracks.get(n); if (!t) { t = { samples: [], fin: null, base: null }; tracks.set(n, t); } return t; };

  /* Where each letter sits, so a cursor can be laid over it. Measured
     again when the text wraps differently. */
  function measure() {
    const kids = textEl.querySelectorAll(".live-watch__ch");
    spots = [];
    for (let k = 0; k < kids.length; k++) {
      const c = kids[k];
      spots.push({ x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight });
    }
  }
  function place(node, chars) {
    if (!spots.length) return;
    const total = spots.length;
    const c = Math.max(0, Math.min(total, reduced() ? Math.floor(chars) : chars));
    const i = Math.min(total - 1, Math.floor(c));
    const s = spots[i];
    const frac = c >= total ? 1 : c - i;
    node.style.transform = `translate(${Math.round(s.x + s.w * frac)}px, ${s.y}px)`;
    node.style.height = `${s.h}px`;
  }

  function cursorFor(seat) {
    let c = cursors.get(seat.n);
    if (c) return c;
    const node = el("span", "live-watch__cursor");
    node.dataset.n = String(seat.n);
    node.style.setProperty("--n", String(seat.n));
    node.setAttribute("aria-hidden", "true");
    node.style.borderLeftColor = markColor(seat.mark || 0);
    node.append(markNode(seat.mark || 0, "tt-pace-caret__who"));
    textEl.append(node);
    c = { node };
    cursors.set(seat.n, c);
    return c;
  }

  const runClock = (tr) => (tr.base === null ? 0 : performance.now() - tr.base - LAG_MS);

  function rows() {
    const list = racers();
    const out = list.map((s) => {
      const tr = track(s.n);
      const a = tr.samples;
      const last = a.length ? a[a.length - 1] : null;
      const chars = tr.fin !== null ? text.length : last ? last.i : 0;
      const wpm = last ? liveSpeed(last.i, last.ms) : null;
      return { n: s.n, handle: s.handle, pic: s.pic, rankNo: s.rank || undefined, mark: s.mark, wpm, i: chars, gone: s.here === false, fin: tr.fin };
    });
    out.sort((a, b) => b.i - a.i || a.n - b.n);
    if (nobodyLeads(out)) return out.map((r) => ({ ...r, place: 0 }));
    let p = 0, prev = null;
    out.forEach((r, k) => { if (prev === null || r.i !== prev) p = k + 1; prev = r.i; r.place = p; });
    return out;
  }

  function drawList(force) {
    const now = performance.now();
    if (!force && now - lastList < LIST_GAP_MS) return;
    lastList = now;
    const rs = rows();
    paintRows(rs);
    updateFollow(rs);
  }

  /* The place list for these rows (in order, with `place` set). Redrawn
     only when something it shows changed; the leader is said when it
     changes, at most once every 10 seconds. */
  /* The Recording mark, as the live race shows it (pages/live-run.js). */
  function recMarkNode() {
    const m = el("span", "live-rec");
    m.innerHTML = `${icon("history")}<span>Recording</span>`;
    return m;
  }
  /* Each racer keeps the row they first had (the owner, December 17,
     2026: rows that changed sides as the lead changed were distracting):
     the place number in each row changes, the rows do not move. */
  const rowOrder = new Map();
  const steady = (rs) => {
    for (const r of rs) if (!rowOrder.has(r.handle)) rowOrder.set(r.handle, rowOrder.size);
    return [...rs].sort((a, b) => rowOrder.get(a.handle) - rowOrder.get(b.handle));
  };
  function paintRows(ranked) {
    const now = performance.now();
    const rs = steady(ranked);
    const sig = rs.map((r) => `${r.handle}:${r.place}:${r.wpm === null || r.wpm === undefined ? "-" : speedFigure(r.wpm)}:${r.gone ? 1 : 0}:${r.fin !== null && r.fin !== undefined ? 1 : 0}:${r.final ? 1 : 0}`).join("|");
    if (sig === lastSig) return;
    lastSig = sig;
    const ol = placeList(rs.map((r) => ({ ...r, acc: 0 })));
    ol.classList.add("place-list--race");
    ol.querySelectorAll(".place-list__row").forEach((li, k) => {
      const r = rs[k];
      const acc = li.querySelector(".place-list__acc");
      if (acc) acc.remove();
      const fin = r.fin !== null && r.fin !== undefined;
      /* No speed yet: the cell is empty, and said as "no speed yet". */
      const none = r.wpm === null || r.wpm === undefined;
      const wEl = li.querySelector(".place-list__wpm");
      /* A speed while the race runs is a whole number (liveSpeed), and is
         written as one: "64 wpm", not "64.00 wpm" beside a result of 63.49.
         The result keeps the run's own figure, to the person's places. */
      const shown = none ? "" : r.final ? speed(r.wpm) : runningSpeed(r.wpm);
      if (wEl) wEl.textContent = shown;
      li.setAttribute("aria-label", `${r.tied ? "Tied for " : ""}${placeWord(r.place)}${r.handle}${markWord(r)}${r.rec ? ", recording" : ""}, ${fin ? "finished, " : ""}${none ? "no speed yet" : shown}${r.final && Number(r.ms) > 0 ? `, ${spokenTime(r.ms)}` : ""}`);
      if (r.rec) li.append(recMarkNode());
      if (r.gone) {
        const w = el("span", "live-seat__state");
        w.dataset.here = "0";
        w.innerHTML = `${icon("wifi-off")}<span class="visually-hidden">Reconnecting</span>`;
        li.querySelector(".place-list__who").append(w);
      }
    });
    places.replaceChildren(ol);
    /* The leader is said when it changes, at most once every 10 seconds. */
    const lead = ranked[0];
    if (lead && rs.length > 1 && lead.i > 0 && lead.n !== lastLead && now - lastSay >= SAY_GAP_MS) {
      lastLead = lead.n;
      lastSay = now;
      say(`${lead.handle} is in the lead.`);
    }
  }

  /* The control, built again only when the racers change. A segmented
     control (a radio group, arrow keys choose) for three or fewer; a
     pop-up button, labeled Follow, for more. */
  function chooseFollow(n) {
    followN = n;
    followLocked = true;
    paintFollow();
    drawList(true);
    scrollToFollow(charsNow(n));
  }
  let pop = null;
  function buildFollow(list) {
    followHold.replaceChildren();
    pop = null;
    if (list.length <= 3) {
      const g = el("div", "seg seg--full live-follow__seg");
      g.setAttribute("role", "radiogroup");
      g.setAttribute("aria-labelledby", followLabel.id);
      for (const s of list) {
        const b = el("button", "seg__opt", s.handle);
        b.type = "button";
        b.setAttribute("role", "radio");
        b.dataset.n = String(s.n);
        b.addEventListener("click", () => chooseFollow(s.n));
        b.addEventListener("keydown", (e) => {
          const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
          let k = keys[e.key];
          if (k === undefined && e.key !== "Home" && e.key !== "End") return;
          e.preventDefault();
          const at = list.findIndex((x) => x.n === s.n);
          const to = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (at + k + list.length) % list.length;
          chooseFollow(list[to].n);
          const nb = g.querySelector(`[data-n="${list[to].n}"]`);
          if (nb) nb.focus();
        });
        g.append(b);
      }
      followHold.append(g);
    } else {
      pop = popupButton({
        name: "Follow",
        options: list.map((s) => ({ value: String(s.n), label: s.handle })),
        value: String(followN),
        onChange: (v) => chooseFollow(Number(v)),
      });
      followHold.append(pop.el);
    }
  }
  function paintFollow() {
    for (const b of followHold.querySelectorAll(".seg__opt")) {
      const on = Number(b.dataset.n) === followN;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    if (pop) pop.set(String(followN));
  }
  const charsNow = (n) => charsAt(track(n), runClock(track(n)), text.length);
  /* Keep the followed cursor in view: the text scrolls by lines, only
     when the cursor nears an edge. Text that fits does not scroll. */
  function scrollToFollow(chars) {
    if (!follow || textEl.scrollHeight <= textEl.clientHeight + 1 || !spots.length) return;
    const s = spots[Math.max(0, Math.min(spots.length - 1, Math.floor(chars)))];
    if (!s) return;
    const view = textEl.clientHeight, top = textEl.scrollTop, h = s.h || 24;
    if (s.y < top + h || s.y + 2 * h > top + view) textEl.scrollTop = Math.max(0, s.y - view * 0.35);
  }
  function updateFollow(rs) {
    if (!follow) return;
    const list = racers().slice().sort((a, b) => a.n - b.n);
    if (!list.length) { followEl.hidden = true; return; }
    if (!followLocked) {
      /* The leader, once anyone has typed; until then the first racer. */
      const lead = rs.find((r) => r.i > 0);
      followN = lead ? lead.n : list[0].n;
      if (lead) followLocked = true;
    }
    if (!list.some((s) => s.n === followN)) followN = list[0].n;
    const sig = list.map((s) => `${s.n}:${s.handle}`).join("|");
    if (sig !== followSig) { followSig = sig; buildFollow(list); }
    paintFollow();
    followEl.hidden = false;
    const r = rs.find((x) => x.n === followN);
    if (r) {
      const none = r.wpm === null || r.wpm === undefined;
      stats.textContent = r.fin !== null && r.fin !== undefined
        ? `${r.handle}: finished${none ? "" : `, ${runningSpeed(r.wpm)}`}.`
        : none ? `${r.handle}: no speed yet.` : `${r.handle}: ${runningSpeed(r.wpm)}, ${r.i} of ${text.length} characters.`;
    }
  }

  function tick() {
    frame = 0;
    if (done) return;
    const go = goAt();
    const holding = go && Date.now() < go;
    root.dataset.hold = holding ? "1" : "";
    const n = holding ? Math.ceil((go - Date.now()) / 1000) : 0;
    const label = holding && n <= 3 ? String(n) : "";
    if (count.textContent !== label) count.textContent = label;
    for (const s of racers()) {
      const c = cursorFor(s);
      const at = holding ? 0 : charsAt(track(s.n), runClock(track(s.n)), text.length);
      place(c.node, at);
      if (follow && s.n === followN) scrollToFollow(at);
    }
    drawList(false);
    frame = requestAnimationFrame(tick);
  }

  return {
    el: root,
    /* A new round: this text, and nobody's positions yet. */
    begin(t) {
      text = t;
      tracks = new Map();
      cursors = new Map();
      lastSig = "";
      lastLead = -1;
      lastList = 0;
      done = false;
      followN = null;
      followLocked = false;
      followSig = "";
      textEl.scrollTop = 0;
      textEl.replaceChildren();
      for (let k = 0; k < text.length; k++) textEl.append(el("span", "live-watch__ch", text[k]));
      places.replaceChildren();
      if (resize) { window.removeEventListener("resize", resize); resize = null; }
      resize = () => { measure(); };
      window.addEventListener("resize", resize);
      root.dataset.hold = "";
      /* Laid out only once it is on the page; the first frame measures. */
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { measure(); drawList(true); tick(); });
    },
    /* The panel put this back on the page: measure where the letters are. */
    attached() {
      if (!text) return;
      requestAnimationFrame(() => { measure(); drawList(true); });
      if (done) return;
      if (!frame) frame = requestAnimationFrame(tick);
    },
    sample(n, i, ms) {
      const tr = track(n);
      tr.samples.push({ i, ms });
      const base = performance.now() - ms;
      if (tr.base === null || base < tr.base) tr.base = base;
    },
    fin(n, ms) {
      const tr = track(n);
      tr.fin = ms;
      tr.samples.push({ i: text.length, ms });
      const base = performance.now() - ms;
      if (tr.base === null || base < tr.base) tr.base = base;
      drawList(true);
    },
    /* A replay (release 483): the text, and nobody's positions. The view
       runs no frame loop of its own; the caller moves the cursors. */
    beginDriven(t) {
      text = t;
      tracks = new Map();
      cursors = new Map();
      lastSig = "";
      lastLead = -1;
      lastSay = 0;
      done = true;
      cancelAnimationFrame(frame);
      frame = 0;
      root.dataset.hold = "";
      root.classList.add("live-watch--driven");
      textEl.replaceChildren();
      for (let k = 0; k < text.length; k++) textEl.append(el("span", "live-watch__ch", text[k]));
      places.replaceChildren();
      spots = [];
    },
    /* The text and the place list, for a caller that sets something
       between them (the replay's controls on a phone). */
    get textEl() { return textEl; },
    /* Where every letter sits, measured again; true once there is a
       layout to measure (the view is on the page). */
    layout() { measure(); return spots.length > 0; },
    /* A racer's cursor on the letter after `chars` typed. `wrong`: the last
       key was a mistake, told by a heavier, dotted line and not by color. */
    setCursor(seat, chars, wrong) {
      const c = cursorFor(seat);
      c.node.dataset.wrong = wrong ? "1" : "";
      place(c.node, chars);
      /* Pictures of cursors on one letter stand side by side, never on
         top of each other (release 565). */
      const at = new Map();
      for (const x of cursors.values()) {
        const k = x.node.style.transform;
        const i = at.get(k) || 0;
        x.node.style.setProperty("--dx", `${i * 18}px`);
        at.set(k, i + 1);
      }
    },
    showRows(rs) { paintRows(rs); },
    /* The race is over: the cursors stay where the text was left. */
    stop() {
      done = true;
      cancelAnimationFrame(frame);
      frame = 0;
      if (resize) { window.removeEventListener("resize", resize); resize = null; }
    },
    get active() { return !done; },
    get length() { return text.length; },
  };
}
